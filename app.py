import os
import sqlite3
from contextlib import asynccontextmanager, closing
from pathlib import Path
from typing import Annotated, Literal
from uuid import UUID

from alembic import command
from alembic.config import Config
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field, StringConstraints

from backend.api import router
from backend.store import engine
from learning import CLASS_SAMPLE, LESSONS, suggest_topic, viva_result

ROOT = Path(__file__).resolve().parent
DB = Path(os.environ.get("EVOLVED_DB_PATH", ROOT / "data" / "progress.sqlite3"))
TOPICS = {"state": "Reading a DP cell", "reuse": "Avoiding item reuse"}


@asynccontextmanager
async def lifespan(_app):
    DB.parent.mkdir(parents=True, exist_ok=True)
    (ROOT / "data").mkdir(exist_ok=True)
    config = Config(str(ROOT / "alembic.ini"))
    config.set_main_option("script_location", str(ROOT / "backend" / "migrations"))
    command.upgrade(config, "head")
    with closing(sqlite3.connect(DB)) as connection, connection:
        connection.execute("""
            CREATE TABLE IF NOT EXISTS progress (
                id TEXT PRIMARY KEY,
                diagnosis TEXT NOT NULL DEFAULT '',
                suggestion TEXT NOT NULL DEFAULT '',
                method TEXT NOT NULL DEFAULT 'visual',
                outcome TEXT NOT NULL DEFAULT '',
                feedback TEXT NOT NULL DEFAULT ''
            )
        """)
    yield
    engine.dispose()


app = FastAPI(title="EvolvEd AI", lifespan=lifespan)
app.include_router(router)
origins = os.getenv("ALLOWED_ORIGINS", "")
if origins:
    app.add_middleware(
        CORSMiddleware,
        allow_origins=origins.split(","),
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE"],
        allow_headers=["Content-Type"],
    )
app.mount(
    "/assets",
    StaticFiles(directory=ROOT / "frontend/dist/assets", check_dir=False),
    name="assets",
)


class Doubt(BaseModel):
    action: Literal["doubt"]
    text: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=400)
    ]


class Diagnosis(BaseModel):
    action: Literal["diagnosis"]
    topic: Literal["state", "reuse"]


class Method(BaseModel):
    action: Literal["method"]
    method: Literal["visual", "analogy"]


class Viva(BaseModel):
    action: Literal["viva"]
    row: Literal["current", "previous"]
    rationale: Literal["earlier", "faster"]


class Reset(BaseModel):
    action: Literal["reset"]


Change = Annotated[
    Doubt | Diagnosis | Method | Viva | Reset, Field(discriminator="action")
]


def session_view(row):
    diagnosis, suggestion, method, outcome, feedback = row
    next_page = "detect"
    if outcome == "verified":
        next_page = "summary"
    elif diagnosis or outcome == "review":
        next_page = "lab"

    if outcome == "verified":
        practice, followup = (
            "Try a fresh knapsack example.",
            "Explain both branches again tomorrow.",
        )
    elif diagnosis == "state" and not outcome:
        practice, followup = (
            "Explain the highlighted cell.",
            "Check your answer in the viva.",
        )
    else:
        practice, followup = (
            "Trace the take-or-skip choices for item B.",
            "Repeat the viva after practice.",
        )

    return {
        "diagnosis": diagnosis,
        "starting_point": TOPICS.get(diagnosis, "Knapsack practice"),
        "suggestion": suggestion,
        "method": method,
        "lesson": LESSONS[diagnosis or "reuse", method],
        "outcome": outcome,
        "reason": feedback,
        "next_page": next_page,
        "practice": practice,
        "followup": followup,
    }


def read_session(connection, session_id):
    row = connection.execute(
        "SELECT diagnosis, suggestion, method, outcome, feedback FROM progress WHERE id = ?",
        (str(session_id),),
    ).fetchone()
    return session_view(row or ("", "", "visual", "", ""))


@app.get("/", include_in_schema=False)
def home():
    return FileResponse(ROOT / "frontend/dist/index.html")


@app.get("/knapsack", include_in_schema=False)
def knapsack():
    return FileResponse(ROOT / "frontend/knapsack.html")


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/educator")
def educator():
    return CLASS_SAMPLE


@app.get("/api/session/{session_id}")
def load_session(session_id: UUID):
    with closing(sqlite3.connect(DB)) as connection:
        return read_session(connection, session_id)


@app.post("/api/session/{session_id}")
def update_session(session_id: UUID, change: Change):
    key = str(session_id)
    with closing(sqlite3.connect(DB)) as connection, connection:
        if isinstance(change, Reset):
            connection.execute("DELETE FROM progress WHERE id = ?", (key,))
            return read_session(connection, session_id)

        connection.execute("INSERT OR IGNORE INTO progress (id) VALUES (?)", (key,))
        if isinstance(change, Doubt):
            suggestion = suggest_topic(change.text)
            connection.execute(
                "UPDATE progress SET suggestion = ? WHERE id = ?", (suggestion, key)
            )
        elif isinstance(change, Diagnosis):
            connection.execute(
                "UPDATE progress SET diagnosis = ?, outcome = '', feedback = '' WHERE id = ?",
                (change.topic, key),
            )
        elif isinstance(change, Method):
            connection.execute(
                "UPDATE progress SET method = ? WHERE id = ?", (change.method, key)
            )
        elif isinstance(change, Viva):
            outcome, feedback = viva_result(change.row, change.rationale)
            connection.execute(
                "UPDATE progress SET outcome = ?, feedback = ? WHERE id = ?",
                (outcome, feedback, key),
            )
        return read_session(connection, session_id)
