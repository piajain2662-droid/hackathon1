"""Structured shapes for AI-generated lessons, courses and tutor replies."""

import re
from typing import Literal

from pydantic import BaseModel, Field


class VisualItem(BaseModel):
    icon: str = Field("", description="One emoji")
    label: str = Field(description="1-4 words")
    text: str = Field("", description="Under 12 words")


class Visual(BaseModel):
    kind: Literal["icons", "compare", "steps", "stat", "timeline", "myth", "cycle", "bars"] = Field(
        description="icons = 2-4 emoji tiles; compare = 2-3 side-by-side options; steps = 3-5 steps in order; stat = one striking number "
        "(label = the number, text = what it means); timeline = 3-5 dated or ordered events (label = when/what); myth = exactly 2 items, "
        "first the common misconception, second the truth; cycle = 3-5 stages that repeat; bars = 2-4 quantities to compare "
        "(text must contain the number, e.g. '20 steps')"
    )
    items: list[VisualItem] = Field(min_length=1)


class QuickCheck(BaseModel):
    prompt: str = Field(description="A one-line question answerable in a tap")
    options: list[str] = Field(description="2 or 3 short options")
    answer: str = Field(description="Exact text of the correct option")
    why: str = Field(description="One short sentence")


class Section(BaseModel):
    heading: str = Field(min_length=2)
    body: str = Field(min_length=10, description="One-sentence summary of the idea")
    highlight: str = Field("", description="The key takeaway, under 12 words")
    points: list[str] = Field(default_factory=list, description="3-5 points in teaching order (start each with an emoji only if the instructions ask for it)")
    visual: Visual | None = None
    check: QuickCheck | None = None


class Node(BaseModel):
    id: str = Field(min_length=1)
    label: str = Field(min_length=1, description="2-4 words")
    detail: str = Field("", description="One short sentence shown when the learner taps the node.")


class Edge(BaseModel):
    source: str
    target: str
    label: str = ""


class Diagram(BaseModel):
    title: str
    kind: Literal["flow", "cycle", "hierarchy", "compare"] = Field(
        description="flow = steps left to right; cycle = repeating loop; hierarchy = tree from one root; compare = two or more side-by-side items"
    )
    nodes: list[Node] = Field(min_length=2, description="3-7 nodes")
    edges: list[Edge] = Field(default_factory=list)


class Branch(BaseModel):
    label: str
    children: list[str] = Field(default_factory=list, description="1-4 short leaf ideas")


class MindMap(BaseModel):
    center: str
    branches: list[Branch] = Field(min_length=2, description="3-6 branches")


class Example(BaseModel):
    title: str
    steps: list[str] = Field(min_length=1, description="3-8 worked steps with concrete values and intermediate results")


class Card(BaseModel):
    front: str
    back: str


class Question(BaseModel):
    kind: Literal["mcq", "true_false", "fill_blank", "order"]
    prompt: str = Field(description="For fill_blank include ___ where the missing word goes. For order, ask to arrange the steps.")
    choices: list[str] = Field(
        default_factory=list,
        description="mcq: exactly 4 options. true_false: ['True','False']. order: the items in the CORRECT order (the app shuffles them). fill_blank: empty list.",
    )
    answer: str = Field("", description="mcq: the exact text of the correct choice. true_false: 'True' or 'False'. fill_blank: the missing word or short phrase. order: leave empty.")
    explanation: str = Field(min_length=5)
    hint: str = ""


class Lesson(BaseModel):
    title: str
    emoji: str = Field("💡", description="One emoji that represents the topic")
    hook: str = Field(description="One or two inviting sentences that make the learner curious")
    sections: list[Section] = Field(min_length=2, description="3-5 teaching sections in a logical order")
    analogy: str
    example: Example
    diagram: Diagram
    mindmap: MindMap
    flashcards: list[Card] = Field(min_length=2, description="3-6 key terms")
    quiz: list[Question] = Field(min_length=3, description="5 questions mixing mcq, true_false, fill_blank and order")
    next_topics: list[str] = Field(default_factory=list, description="2-4 natural next topics")
    fun_fact: str = ""


class OutlineChapter(BaseModel):
    title: str
    objective: str
    concepts: list[str] = Field(min_length=1)
    minutes: int = Field(20, ge=5, le=120)


class OutlineModule(BaseModel):
    title: str
    chapters: list[OutlineChapter] = Field(min_length=1)


class Outline(BaseModel):
    title: str
    emoji: str = "📘"
    summary: str
    outcomes: list[str] = Field(default_factory=list, description="3-4 things the learner will be able to do")
    modules: list[OutlineModule] = Field(min_length=2, description="2-5 modules in prerequisite order")


class TutorReply(BaseModel):
    answer: str
    follow_up: str = Field("", description="One short question that invites the learner to keep thinking")


def _norm(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", " ", str(text).lower()).strip()


def _distance(a: str, b: str) -> int:
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def clean_lesson(data: dict) -> dict:
    """Repair small inconsistencies so every question is answerable and checkable."""
    quiz = []
    for q in data.get("quiz", []):
        kind = q.get("kind")
        choices = [str(c) for c in q.get("choices", []) if str(c).strip()]
        answer = str(q.get("answer", "")).strip()
        if kind == "true_false":
            choices = ["True", "False"]
            answer = "True" if answer.lower().startswith(("t", "y")) else "False"
        elif kind == "mcq":
            if len(choices) < 2:
                continue
            if answer not in choices:
                match = next((c for c in choices if _norm(c) == _norm(answer)), None)
                if match is None and len(answer) == 1 and answer.upper() in "ABCD":
                    idx = "ABCD".index(answer.upper())
                    match = choices[idx] if idx < len(choices) else None
                if match is None and answer.isdigit() and int(answer) < len(choices):
                    match = choices[int(answer)]
                if match is None:
                    continue
                answer = match
        elif kind == "order":
            if len(choices) < 3:
                continue
            answer = ""
        elif kind == "fill_blank":
            if not answer:
                continue
            choices = []
            if "___" not in q.get("prompt", ""):
                q["prompt"] = q.get("prompt", "").rstrip() + " ___"
        quiz.append({**q, "kind": kind, "choices": choices, "answer": answer})
    data["quiz"] = quiz[:7]
    ids = {n["id"] for n in data.get("diagram", {}).get("nodes", [])}
    if "diagram" in data:
        data["diagram"]["nodes"] = data["diagram"]["nodes"][:8]
        data["diagram"]["edges"] = [
            e for e in data["diagram"].get("edges", []) if e["source"] in ids and e["target"] in ids
        ]
    if "mindmap" in data:
        data["mindmap"]["branches"] = data["mindmap"]["branches"][:6]
        for b in data["mindmap"]["branches"]:
            b["children"] = b.get("children", [])[:4]
    for s in data.get("sections", []):
        if not s.get("points"):
            s["points"] = [p.strip() for p in re.split(r"(?<=[.!?])\s+", s.get("body", "")) if len(p.strip()) > 3][:4]
        s["points"] = [str(p) for p in s["points"]][:6]
        v = s.get("visual")
        if v and not v.get("items"):
            s["visual"] = None
        c = s.get("check")
        if c and (len(c.get("options", [])) < 2 or c.get("answer") not in c.get("options", [])):
            match = next((o for o in (c or {}).get("options", []) if _norm(o) == _norm(c.get("answer", ""))), None) if c else None
            if match:
                c["answer"] = match
            else:
                s["check"] = None
    data["flashcards"] = data.get("flashcards", [])[:8]
    return data


def grade(question: dict, response) -> bool:
    kind = question["kind"]
    if kind == "order":
        return isinstance(response, list) and [str(r) for r in response] == question["choices"]
    if not isinstance(response, str):
        return False
    if kind == "fill_blank":
        given, expected = _norm(response), _norm(question["answer"])
        if not expected:
            return response.strip().lower() == question["answer"].strip().lower()
        if not given:
            return False
        if given == expected:
            return True
        return len(expected) > 4 and _distance(given, expected) <= 1
    return response == question["answer"]


def public_lesson(data: dict) -> dict:
    """Strip answers and explanations; they are revealed one question at a time after checking."""
    out = dict(data)
    out["sections"] = [
        {**sec, "points": sec.get("points") or [p.strip() for p in re.split(r"(?<=[.!?])\s+", sec.get("body", "")) if len(p.strip()) > 3][:4]}
        for sec in data.get("sections", [])
    ]
    out["quiz"] = [
        {k: v for k, v in q.items() if k not in ("answer", "explanation")} for q in data.get("quiz", [])
    ]
    return out
