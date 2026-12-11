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
