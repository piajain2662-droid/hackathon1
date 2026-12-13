"""Interactive lessons, activity log (XP/streaks) and richer planner sessions."""

from alembic import op
from sqlalchemy import Column, ForeignKey, Integer, String, Text

revision = "007_studio"
down_revision = "006_courses"


def upgrade():
    op.create_table(
        "lessons",
        Column("id", Integer, primary_key=True),
        Column("owner", Integer, ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True),
        Column("course", Integer, ForeignKey("courses.id", ondelete="CASCADE"), nullable=True),
        Column("chapter", Integer, nullable=True),
        Column("assignment", Integer, ForeignKey("assignments.id", ondelete="SET NULL"), nullable=True),
        Column("goal", Text, nullable=False),
        Column("title", Text, nullable=False),
        Column("emoji", String(16)),
        Column("source", String(12)),
        Column("data", Text, nullable=False),
        Column("checks", Text, nullable=False, server_default="{}"),
        Column("best", Integer),
        Column("total", Integer),
        Column("attempts", Integer, nullable=False, server_default="0"),
        Column("created", Text, nullable=False),
    )
    op.create_table(
        "activity",
        Column("id", Integer, primary_key=True),
        Column("owner", Integer, ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True),
        Column("kind", String(20), nullable=False),
        Column("title", Text),
        Column("lesson", Integer, ForeignKey("lessons.id", ondelete="SET NULL"), nullable=True),
        Column("score", Integer),
        Column("total", Integer),
        Column("xp", Integer, nullable=False, server_default="0"),
        Column("day", String(10), nullable=False),
        Column("created", Text, nullable=False),
    )
    with op.batch_alter_table("tasks") as batch:
        batch.add_column(Column("kind", String(12), nullable=True))
        batch.add_column(Column("chapter", Integer, nullable=True))
        batch.add_column(Column("missed", Integer, nullable=False, server_default="0"))


def downgrade():
    with op.batch_alter_table("tasks") as batch:
        batch.drop_column("missed")
        batch.drop_column("chapter")
        batch.drop_column("kind")
    op.drop_table("activity")
    op.drop_table("lessons")
