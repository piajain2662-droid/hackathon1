"""Initial, immutable learning workspace schema."""

from alembic import op
from sqlalchemy import (
    Column,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    UniqueConstraint,
)

revision = "001_academy"
down_revision = None
meta = MetaData()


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
    "passages", meta, pk(), owner("materials", "document"), Column("passage", Text)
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


def upgrade():
    meta.create_all(op.get_bind())


def downgrade():
    meta.drop_all(op.get_bind())
