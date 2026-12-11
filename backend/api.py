import hashlib
import io
import json
import os
import secrets
import time
from collections import defaultdict, deque
from datetime import UTC, date, datetime, timedelta
from pathlib import PurePath
from threading import Lock
from typing import Annotated, Literal

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    Request,
    Response,
    UploadFile,
)
from pydantic import BaseModel, Field, StringConstraints
from pypdf import PdfReader
from sqlalchemy import delete, insert, select, update
from sqlalchemy.exc import IntegrityError

from backend.retrieval import embed, nearest
from backend.rubric import summary as rubric_summary
from backend.store import (
    accounts,
    assignments,
    chunks,
    classes,
    docs,
    engine,
    members,
    now,
    reflections,
    reviews,
    runs,
    tasks,
    tokens,
)
from backend.workflow import TOPICS, evaluate, graph, mode, source_question, verify

router = APIRouter(prefix="/api")
Short = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]
Topic = Literal["bst", "search"]
limits = defaultdict(deque)
lock = Lock()


def limit(key, count):
    with lock:
        current = time.monotonic()
        for old in [k for k, q in limits.items() if not q or q[-1] < current - 60]:
            del limits[old]
        q = limits[key]
        while q and q[0] < current - 60:
            q.popleft()
        if len(q) >= count:
            raise HTTPException(429, "Too many requests. Try again in a minute.")
        q.append(current)


def digest(s):
    return hashlib.sha256(s.encode()).hexdigest()


def password(value, salt):
    return hashlib.scrypt(
        value.encode(),
        salt=bytes.fromhex(salt),
        n=2**15,
        r=8,
        p=1,
        maxmem=64 * 1024 * 1024,
    ).hex()


def session(c, uid, response):
    raw = secrets.token_urlsafe(32)
    c.execute(
        insert(tokens).values(
            digest=digest(raw), owner=uid, expires=int(time.time()) + 604800
        )
    )
    response.set_cookie(
        "academy",
        raw,
        httponly=True,
        samesite="strict",
        secure=os.getenv("COOKIE_SECURE") == "true",
        max_age=604800,
    )


def identity(request: Request):
    with engine.connect() as c:
        row = (
            c.execute(
                select(accounts)
                .join(tokens, accounts.c.id == tokens.c.owner)
                .where(
                    tokens.c.digest == digest(request.cookies.get("academy", "")),
                    tokens.c.expires > time.time(),
                )
            )
            .mappings()
            .first()
        )
    if not row:
        raise HTTPException(401, "Sign in to continue.")
    return dict(row)


Account = Annotated[dict, Depends(identity)]


def student(u: Account):
    if u["role"] != "student":
        raise HTTPException(403, "Student account required.")
    return u


def teacher(u: Account):
    if u["role"] != "teacher":
        raise HTTPException(403, "Educator account required.")
    return u


Student = Annotated[dict, Depends(student)]
Teacher = Annotated[dict, Depends(teacher)]


def public(u):
    return {
        **{k: u[k] for k in ("id", "name", "role", "email")},
        "profile": json.loads(u["profile"]),
        "mode": mode(),
    }


class Login(BaseModel):
    email: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True, max_length=254, pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$"
        ),
    ]
    password: str = Field(min_length=8, max_length=128)


class Register(Login):
    name: Short
    role: Literal["student", "teacher"]


@router.post("/auth/register")
def register(body: Register, response: Response, request: Request):
    limit(("register", request.client.host), 15)
    salt = secrets.token_hex(16)
    try:
        with engine.begin() as c:
            uid = c.execute(
                insert(accounts).values(
                    email=body.email.casefold(),
                    name=body.name,
                    role=body.role,
                    password=salt + ":" + password(body.password, salt),
                )
            ).inserted_primary_key[0]
            session(c, uid, response)
            return public(
                c.execute(select(accounts).where(accounts.c.id == uid)).mappings().one()
            )
    except IntegrityError:
        raise HTTPException(409, "This email is already registered.")


@router.post("/auth/login")
def login(body: Login, response: Response, request: Request):
    limit(("login", request.client.host), 30)
    with engine.begin() as c:
        u = (
            c.execute(select(accounts).where(accounts.c.email == body.email.casefold()))
            .mappings()
            .first()
        )
        salt, expected = u["password"].split(":") if u else ("00" * 16, "")
        if not secrets.compare_digest(password(body.password, salt), expected) or not u:
            raise HTTPException(401, "Check your email and password.")
        session(c, u["id"], response)
        return public(u)


@router.get("/auth/me")
def me(u: Account):
    return public(u)


@router.post("/auth/logout")
def logout(request: Request, response: Response):
    with engine.begin() as c:
        c.execute(
            delete(tokens).where(
                tokens.c.digest == digest(request.cookies.get("academy", ""))
            )
        )
    response.delete_cookie("academy")
    return {"ok": True}


@router.delete("/account")
def erase(u: Account):
    with engine.begin() as c:
        c.execute(delete(accounts).where(accounts.c.id == u["id"]))
    return {"ok": True}


class Profile(BaseModel):
    objective: Short
    program: str = Field("", max_length=100)
    level: str = Field("", max_length=80)
    semester: str = Field("", max_length=12)
    exam: date | None = None
    minutes: int = Field(20, ge=5, le=120)
    hours: int = Field(3, ge=1, le=80)
    accessibility: str = Field("", max_length=180)


@router.put("/profile")
def profile(b: Profile, u: Student):
    with engine.begin() as c:
        c.execute(
            update(accounts)
            .where(accounts.c.id == u["id"])
            .values(profile=b.model_dump_json())
        )
    return {"ok": True}


@router.post("/documents")
def upload(
    topic: Annotated[Topic, Form()],
    file: Annotated[UploadFile, File()],
    u: Account,
):
    name = PurePath(file.filename or "").name[:140]
    ext = PurePath(name).suffix.lower()
    if ext not in (".txt", ".md", ".py", ".java", ".js", ".cpp", ".c", ".pdf"):
        raise HTTPException(
            415, "Choose PDF, UTF-8 text, Markdown or a supported source file."
        )
    raw = file.file.read(2_000_001)
    if len(raw) > 2_000_000:
        raise HTTPException(413, "Maximum file size is 2 MB.")
    try:
        if ext == ".pdf":
            reader = PdfReader(io.BytesIO(raw))
            if len(reader.pages) > 60:
                raise ValueError()
            content = "\n".join((p.extract_text() or "")[:15000] for p in reader.pages)
        else:
            content = raw.decode("utf-8-sig")
        if "\x00" in content or not content.strip() or len(content) > 250000:
            raise ValueError()
    except Exception:  # noqa: BLE001 - extraction libraries expose several malformed-file errors
        raise HTTPException(
            422,
            "No usable text. Use a text-based file with up to 60 pages and 250,000 characters.",
        )
    passages = [
        content[i : i + 850]
        for i in range(0, len(content), 750)
        if content[i : i + 850].strip()
    ]
    with engine.begin() as c:
        doc = c.execute(
            insert(docs).values(owner=u["id"], name=name, topic=topic)
        ).inserted_primary_key[0]
        c.execute(
            insert(chunks),
            [
                {"document": doc, "passage": p, "vector": embed(p).tobytes()}
                for p in passages
            ],
        )
    return {"id": doc, "chunks": len(passages)}


def owned(c, table, id, u):
    r = (
        c.execute(select(table).where(table.c.id == id, table.c.owner == u["id"]))
        .mappings()
        .first()
    )
    if not r:
        raise HTTPException(404, "Record unavailable.")
    return r


def retrieve(c, doc, query):
    rows = c.execute(select(chunks).where(chunks.c.document == doc["id"])).all()
    match = nearest(rows, query)
    return {
        "name": doc["name"],
        "passage": match.passage if match else "No matching passage.",
        "id": match.id if match else None,
    }


@router.get("/documents/{id}")
def preview(id: int, u: Account, q: str = ""):
    with engine.connect() as c:
        d = owned(c, docs, id, u)
        if q:
            return retrieve(c, d, q[:300])
        return {
            "name": d["name"],
            "passage": "\n".join(
                c.execute(
                    select(chunks.c.passage)
                    .where(chunks.c.document == id)
                    .order_by(chunks.c.id)
                    .limit(3)
                ).scalars()
            ),
        }


@router.delete("/documents/{id}")
def remove_doc(id: int, u: Account):
    with engine.begin() as c:
        owned(c, docs, id, u)
        c.execute(delete(docs).where(docs.c.id == id))
    return {"ok": True}


class Start(BaseModel):
    topic: Topic
    document: int | None = None
    assignment: int | None = None
    viva_mode: Literal["practice", "assessment"] = "assessment"


def unpack(row):
    return {
        **json.loads(row["state"]),
        "id": row["id"],
        "version": row["version"],
        "created": row["created"],
    }


def approaches(records):
    scores = {"visual": [], "steps": []}
    for run in records:
        if run["stage"] == "complete":
            retained = run.get("retention")
            scores[run["method"]].append(
                int(
                    retained["mark"]["result"] == "supported"
                    if retained
                    else run["recommendation"] == "Spaced revision"
                )
            )
    return scores


@router.post("/runs")
def begin(b: Start, u: Student):
    limit(("start", u["id"]), int(os.getenv("AI_REQUESTS_PER_MINUTE", "20")))
    t = TOPICS[b.topic]
    with engine.begin() as c:
        source = {}
        assigned = None
        if b.assignment:
            assigned = (
                c.execute(
                    select(assignments)
                    .join(members, assignments.c.classroom == members.c.classroom)
                    .where(
                        assignments.c.id == b.assignment, members.c.student == u["id"]
                    )
                )
                .mappings()
                .first()
            )
            if not assigned:
                raise HTTPException(404, "Assignment unavailable.")
            if assigned["topic"] != b.topic:
                raise HTTPException(422, "Assignment topic mismatch.")
            if assigned["document"]:
                doc = (
                    c.execute(select(docs).where(docs.c.id == assigned["document"]))
                    .mappings()
                    .one()
                )
                source = retrieve(c, doc, t["rubric"])
        elif b.document:
            doc = owned(c, docs, b.document, u)
            if doc["topic"] != b.topic:
                raise HTTPException(422, "Choose a material from this topic.")
            source = retrieve(
                c, doc, t["title"] + " " + t["diagnose"] + " " + t["rubric"]
            )
        past = [
            unpack(r)
            for r in c.execute(
                select(runs).where(runs.c.owner == u["id"], runs.c.topic == b.topic)
            ).mappings()
        ]
        scores = approaches(past)
        method = max(
            scores,
            key=lambda k: (
                2 if not scores[k] else sum(scores[k]) / len(scores[k]),
                -len(scores[k]),
            ),
        )
        s = {
            "topic": b.topic,
            "stage": "diagnose",
            "question": source_question(b.topic, source),
            "method": method,
            "source": source,
            "mode": mode(),
            "history": [],
        }
        s["viva_mode"] = "assessment" if assigned else b.viva_mode
        if assigned:
            s.update(
                assignment=assigned["id"],
                teacher_rubric=assigned["rubric"],
                objective=assigned["objective"],
            )
        rid = c.execute(
            insert(runs).values(
                owner=u["id"],
                topic=b.topic,
                stage=s["stage"],
                version=0,
                state=json.dumps(s),
                created=now(),
            )
        ).inserted_primary_key[0]
        return unpack(owned(c, runs, rid, u))


class Answer(BaseModel):
    answer: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1500)
    ]
    version: int = Field(ge=0)
    method: Literal["visual", "steps"]


@router.post("/runs/{id}/practice")
def practice(id: int, b: Answer, u: Student):
    limit(("answer", u["id"]), int(os.getenv("AI_REQUESTS_PER_MINUTE", "20")))
    with engine.connect() as c:
        record = owned(c, runs, id, u)
    s = json.loads(record["state"])
    if s.get("viva_mode") != "practice" or s["stage"] not in ("viva", "followup"):
        raise HTTPException(
            403, "Practice feedback is available in practice viva sessions."
        )
    if record["version"] != b.version:
        raise HTTPException(409, "Refresh your session before retrying.")
    s["answer"] = b.answer
    return verify({**s, **evaluate(s)})["mark"]


@router.post("/runs/{id}/answer")
def answer(id: int, b: Answer, u: Student):
    limit(("answer", u["id"]), int(os.getenv("AI_REQUESTS_PER_MINUTE", "20")))
    with engine.connect() as c:
        r = owned(c, runs, id, u)
    if b.version != r["version"] or r["stage"] == "complete":
        raise HTTPException(409, "This session changed. Refresh to resume.")
    s = json.loads(r["state"])
    if s["stage"] == "check":
        s["method"] = b.method
    s["answer"] = b.answer
    result = graph.invoke(s, {"recursion_limit": 10})
    if result["stage"] == "complete":
        result["completed_at"] = now()
    with engine.begin() as c:
        changed = c.execute(
            update(runs)
            .where(runs.c.id == id, runs.c.version == b.version)
            .values(
                version=b.version + 1, stage=result["stage"], state=json.dumps(result)
            )
        )
        if not changed.rowcount:
            raise HTTPException(409, "This response was already processed.")
        if result["stage"] == "complete":
            title = result["recommendation"]
            due = date.today() + timedelta(days=3 if title == "Spaced revision" else 1)
            profile = json.loads(u["profile"])
            minutes = min(profile.get("minutes", 20), profile.get("hours", 3) * 60)
            if profile.get("exam") and profile["exam"] >= date.today().isoformat():
                due = min(due, date.fromisoformat(profile["exam"]))
            pending = c.execute(
                select(tasks.c.due, tasks.c.minutes).where(
                    tasks.c.owner == u["id"], tasks.c.done == 0
                )
            ).all()
            for _ in range(len(pending) * 7 + 1):
                start = due - timedelta(days=due.weekday())
                weekly = sum(
                    (p.minutes or 20)
                    for p in pending
                    if start.isoformat()
                    <= p.due
                    < (start + timedelta(days=7)).isoformat()
                )
                if weekly + minutes <= profile.get("hours", 3) * 60:
                    break
                due = start + timedelta(days=7)
            c.execute(
                insert(tasks).values(
                    owner=u["id"],
                    attempt=id,
                    minutes=minutes,
                    title=title + " · " + TOPICS[s["topic"]]["concept"],
                    reason=result["mark"]["feedback"],
                    due=due.isoformat(),
                )
            )
        return unpack(owned(c, runs, id, u))


class Challenge(BaseModel):
    text: Short


@router.post("/runs/{id}/challenge")
def challenge(id: int, b: Challenge, u: Student):
    with engine.begin() as c:
        r = owned(c, runs, id, u)
        s = json.loads(r["state"])
        s["challenge"] = b.text
        changed = c.execute(
            update(runs)
            .where(runs.c.id == id, runs.c.version == r["version"])
            .values(state=json.dumps(s), version=r["version"] + 1)
        )
        if not changed.rowcount:
            raise HTTPException(409, "Session changed. Refresh and retry.")
    return {"ok": True}


@router.delete("/demo/history")
def reset_demo(u: Student):
    with engine.begin() as c:
        rows = c.execute(
            select(runs.c.id, runs.c.state).where(runs.c.owner == u["id"])
        ).all()
        ids = [r.id for r in rows if json.loads(r.state).get("mode") == "demo"]
        if ids:
            c.execute(delete(runs).where(runs.c.owner == u["id"], runs.c.id.in_(ids)))
    return {"ok": True}


class TaskInput(BaseModel):
    title: Short
    due: date
    done: bool = False


class Recall(BaseModel):
    answer: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=1500)
    ]


@router.post("/tasks/{id}/recall")
def recall(id: int, b: Recall, u: Student):
    limit(("answer", u["id"]), int(os.getenv("AI_REQUESTS_PER_MINUTE", "20")))
    with engine.connect() as c:
        task = owned(c, tasks, id, u)
        if not task["attempt"]:
            raise HTTPException(422, "Choose a revision linked to an assessment.")
        row = owned(c, runs, task["attempt"], u)
    s = unpack(row)
    if s.get("retention"):
        raise HTTPException(409, "Retention check already recorded.")
    if datetime.now(UTC) - datetime.fromisoformat(
        s.get("completed_at", s["created"])
    ) < timedelta(days=1):
        raise HTTPException(409, "Delayed recall opens 24 hours after your viva.")
    check = {
        **s,
        "stage": "viva",
        "question": TOPICS[s["topic"]]["viva"],
        "answer": b.answer,
    }
    mark = verify({**check, **evaluate(check)})["mark"]
    memory = json.loads(row["state"])
    memory["retention"] = {
        "at": now(),
        "question": check["question"],
        "answer": b.answer,
        "mark": mark,
    }
    with engine.begin() as c:
        changed = c.execute(
            update(runs)
            .where(runs.c.id == row["id"], runs.c.version == row["version"])
            .values(version=row["version"] + 1, state=json.dumps(memory))
        )
        if not changed.rowcount:
            raise HTTPException(409, "Record changed. Refresh the workspace.")
        c.execute(update(tasks).where(tasks.c.id == id).values(done=1))
        if mark["result"] != "supported":
            c.execute(
                update(tasks)
                .where(tasks.c.id == id)
                .values(
                    done=0,
                    title="Revisit " + TOPICS[s["topic"]]["concept"],
                    reason="Delayed recall needs another worked example.",
                    due=(date.today() + timedelta(days=1)).isoformat(),
                )
            )
    return memory["retention"]


@router.post("/tasks")
def task(b: TaskInput, u: Student):
    with engine.begin() as c:
        c.execute(
            insert(tasks).values(
                owner=u["id"],
                title=b.title,
                due=b.due.isoformat(),
                done=b.done,
                reason="Personal study session",
            )
        )
    return {"ok": True}


@router.put("/tasks/{id}")
def edit_task(id: int, b: TaskInput, u: Student):
    with engine.begin() as c:
        owned(c, tasks, id, u)
        c.execute(
            update(tasks)
            .where(tasks.c.id == id)
            .values(title=b.title, due=b.due.isoformat(), done=b.done)
        )
    return {"ok": True}


@router.post("/classrooms")
def classroom(b: Challenge, u: Teacher):
    with engine.begin() as c:
        c.execute(
            insert(classes).values(
                owner=u["id"], name=b.text, code=secrets.token_hex(4).upper()
            )
        )
    return {"ok": True}


@router.post("/classrooms/join")
def join(b: Challenge, u: Student):
    with engine.begin() as c:
        cid = c.execute(
            select(classes.c.id).where(classes.c.code == b.text.upper())
        ).scalar_one_or_none()
        if not cid:
            raise HTTPException(404, "Check the classroom code.")
        if not c.execute(
            select(members).where(
                members.c.classroom == cid, members.c.student == u["id"]
            )
        ).first():
            c.execute(insert(members).values(classroom=cid, student=u["id"]))
    return {"ok": True}


@router.delete("/classrooms/{id}/membership")
def leave(id: int, u: Student):
    with engine.begin() as c:
        c.execute(
            delete(members).where(
                members.c.classroom == id, members.c.student == u["id"]
            )
        )
    return {"ok": True}


@router.get("/workspace")
def workspace(u: Account):
    with engine.connect() as c:

        def mine(table):
            return (
                c.execute(
                    select(table)
                    .where(table.c.owner == u["id"])
                    .order_by(table.c.id.desc())
                )
                .mappings()
                .all()
            )

        data = {
            "user": public(u),
            "topics": TOPICS,
            "documents": [dict(r) for r in mine(docs)],
            "runs": [],
            "tasks": [],
            "classes": [],
        }
        if u["role"] == "student":
            data["reflections"] = [dict(row) for row in mine(reflections)]
            data.update(
                runs=[unpack(r) for r in mine(runs)],
                tasks=[dict(r) for r in mine(tasks)],
                classes=[
                    dict(r)
                    for r in c.execute(
                        select(classes.c.id, classes.c.name)
                        .join(members)
                        .where(members.c.student == u["id"])
                    ).mappings()
                ],
            )
        else:
            for cl in mine(classes):
                people = c.execute(
                    select(accounts.c.id, accounts.c.name)
                    .join(members, members.c.student == accounts.c.id)
                    .where(members.c.classroom == cl["id"])
                ).all()
                reports = []
                for person in people:
                    for r in c.execute(
                        select(runs).where(
                            runs.c.owner == person.id, runs.c.stage == "complete"
                        )
                    ).mappings():
                        s = unpack(r)
                        reports.append(
                            {
                                "id": r["id"],
                                "student": person.name,
                                "topic": s["topic"],
                                "outcome": s["recommendation"],
                                "rubric": rubric_summary(s["history"]),
                                "method": s["method"],
                                "created": s["created"],
                            }
                        )
                data["classes"].append(
                    {**dict(cl), "enrolled": len(people), "reports": reports}
                )
        for room in data["classes"]:
            room["assignments"] = [
                dict(a)
                for a in c.execute(
                    select(assignments).where(assignments.c.classroom == room["id"])
                ).mappings()
            ]
            if u["role"] == "teacher":
                feedback = {
                    r["attempt"]: dict(r)
                    for r in c.execute(
                        select(reviews).where(reviews.c.classroom == room["id"])
                    ).mappings()
                }
                for report in room["reports"]:
                    report["review"] = feedback.get(report["id"])
            else:
                room["feedback"] = [
                    dict(row)
                    for row in c.execute(
                        select(reviews.c.decision, reviews.c.feedback, runs.c.topic)
                        .join(runs, reviews.c.attempt == runs.c.id)
                        .where(
                            reviews.c.classroom == room["id"], runs.c.owner == u["id"]
                        )
                    ).mappings()
                ]
        return data


class AssignmentInput(BaseModel):
    objective: Short
    topic: Topic
    rubric: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
    ]
    due: date
    document: int | None = None


@router.post("/classrooms/{id}/assignments")
def assign(id: int, b: AssignmentInput, u: Teacher):
    with engine.begin() as c:
        owned(c, classes, id, u)
        if b.document and owned(c, docs, b.document, u)["topic"] != b.topic:
            raise HTTPException(422, "The material must match the assessment topic.")
        c.execute(insert(assignments).values(classroom=id, **b.model_dump(mode="json")))
    return {"ok": True}


class ReviewInput(BaseModel):
    decision: Literal["Approved", "Reassessment requested"]
    feedback: Short


@router.post("/reflections")
def reflect(b: Recall, u: Student):
    with engine.begin() as c:
        c.execute(
            insert(reflections).values(owner=u["id"], text=b.answer, created=now())
        )
    return {"ok": True}


@router.put("/classrooms/{cid}/reviews/{rid}")
def review(cid: int, rid: int, b: ReviewInput, u: Teacher):
    with engine.begin() as c:
        owned(c, classes, cid, u)
        permitted = c.execute(
            select(runs.c.id)
            .join(members, runs.c.owner == members.c.student)
            .where(
                runs.c.id == rid, runs.c.stage == "complete", members.c.classroom == cid
            )
        ).first()
        if not permitted:
            raise HTTPException(404, "Assessment unavailable.")
        existing = reviews.c.attempt == rid
        values = b.model_dump()
        if not c.execute(
            update(reviews).where(existing, reviews.c.classroom == cid).values(**values)
        ).rowcount:
            c.execute(insert(reviews).values(attempt=rid, classroom=cid, **values))
    return {"ok": True}
