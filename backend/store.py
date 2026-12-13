import os
from datetime import UTC, datetime
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import (
    Column,
    ForeignKey,
    Integer,
    LargeBinary,
    MetaData,
    String,
    Table,
    Text,
    UniqueConstraint,
    create_engine,
    event,
)

ROOT = Path(__file__).resolve().parents[1]
load_dotenv(ROOT / ".env")
url = os.getenv("DATABASE_URL") or f"sqlite:///{ROOT / 'data' / 'academy.sqlite3'}"
engine = create_engine(url)
meta = MetaData()


def now():
    return datetime.now(UTC).isoformat()


if engine.dialect.name == "sqlite":

    @event.listens_for(engine, "connect")
    def foreign_keys(conn, _):
        conn.execute("PRAGMA foreign_keys=ON")


def pk():
    return Column("id", Integer, primary_key=True)


def owner(table="accounts", name="owner"):
    return Column(
        name, ForeignKey(f"{table}.id", ondelete="CASCADE"), nullable=False, index=True
    )


accounts = Table(
    "accounts",
    meta,
    pk(),
    Column("email", String(254), unique=True, nullable=False),
    Column("name", String(100)),
    Column("password", Text),
    Column("role", String(12)),
    Column("profile", Text, default="{}"),
)
tokens = Table(
    "tokens",
    meta,
    Column("digest", String(64), primary_key=True),
    owner(),
    Column("expires", Integer),
)
docs = Table(
    "materials", meta, pk(), owner(), Column("name", Text), Column("topic", Text)
)
chunks = Table(
    "passages",
    meta,
    pk(),
    owner("materials", "document"),
    Column("passage", Text),
    Column("vector", LargeBinary),
)
runs = Table(
    "attempts",
    meta,
    pk(),
    owner(),
    Column("topic", Text),
    Column("stage", Text),
    Column("version", Integer),
    Column("state", Text),
    Column("created", Text),
)
tasks = Table(
    "tasks",
    meta,
    pk(),
    owner(),
    Column("title", Text),
    Column("reason", Text),
    Column("due", String(10)),
    Column("done", Integer, default=0),
    Column("attempt", ForeignKey("attempts.id", ondelete="CASCADE"), unique=True),
    Column("minutes", Integer, default=20),
    Column("course", ForeignKey("courses.id", ondelete="CASCADE")),
    Column("kind", String(12)),
    Column("chapter", Integer),
    Column("missed", Integer, default=0),
)
classes = Table(
    "classrooms",
    meta,
    pk(),
    owner(),
    Column("name", Text),
    Column("code", String(12), unique=True),
)
members = Table(
    "memberships",
    meta,
    owner("accounts", "student"),
    owner("classrooms", "classroom"),
    UniqueConstraint("student", "classroom"),
)
assignments = Table(
    "assignments",
    meta,
    pk(),
    owner("classrooms", "classroom"),
    Column("objective", Text),
    Column("topic", Text),
    Column("rubric", Text),
    Column("due", String(10)),
    Column("document", ForeignKey("materials.id", ondelete="SET NULL")),
)
reviews = Table(
    "teacher_reviews",
    meta,
    pk(),
    owner("attempts", "attempt"),
    owner("classrooms", "classroom"),
    Column("decision", Text),
    Column("feedback", Text),
    UniqueConstraint("attempt", "classroom"),
)
reflections = Table(
    "reflections", meta, pk(), owner(), Column("text", Text), Column("created", Text)
)
courses = Table(
    "courses",
    meta,
    pk(),
    owner(),
    Column("title", Text, nullable=False),
    Column("summary", Text, nullable=False),
    Column("level", String(60), nullable=False),
    Column("age_group", String(12), nullable=False),
    Column("language", String(20), nullable=False),
    Column("state", Text, nullable=False),
    Column("created", Text, nullable=False),
)
lessons = Table(
    "lessons",
    meta,
    pk(),
    owner(),
    Column("course", ForeignKey("courses.id", ondelete="CASCADE")),
    Column("chapter", Integer),
    Column("assignment", ForeignKey("assignments.id", ondelete="SET NULL")),
    Column("goal", Text, nullable=False),
    Column("title", Text, nullable=False),
    Column("emoji", String(16)),
    Column("source", String(12)),
    Column("data", Text, nullable=False),
    Column("checks", Text, nullable=False, default="{}"),
    Column("best", Integer),
    Column("total", Integer),
    Column("attempts", Integer, nullable=False, default=0),
    Column("created", Text, nullable=False),
)
activity = Table(
    "activity",
    meta,
    pk(),
    owner(),
    Column("kind", String(20), nullable=False),
    Column("title", Text),
    Column("lesson", ForeignKey("lessons.id", ondelete="SET NULL")),
    Column("score", Integer),
    Column("total", Integer),
    Column("xp", Integer, nullable=False, default=0),
    Column("day", String(10), nullable=False),
    Column("created", Text, nullable=False),
)
cards = Table(
    "cards",
    meta,
    pk(),
    owner(),
    Column("lesson", ForeignKey("lessons.id", ondelete="CASCADE")),
    Column("topic", Text, nullable=False),
    Column("front", Text, nullable=False),
    Column("back", Text, nullable=False),
    Column("kind", String(12), nullable=False),
    Column("box", Integer, nullable=False, default=1),
    Column("due", String(10), nullable=False),
    Column("misses", Integer, nullable=False, default=0),
    Column("created", Text, nullable=False),
    UniqueConstraint("owner", "lesson", "front", name="uq_card"),
)
