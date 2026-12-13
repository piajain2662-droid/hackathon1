"""Persist generated subject courses and chapter progress."""

from alembic import op
from sqlalchemy import Column, ForeignKey, Integer, String, Table, Text

revision = "006_courses"
down_revision = "005_reflections"


def upgrade():
    op.create_table(
        "courses",
        Column("id", Integer, primary_key=True),
        Column("owner", Integer, ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True),
        Column("title", Text, nullable=False),
        Column("summary", Text, nullable=False),
        Column("level", String(60), nullable=False),
        Column("age_group", String(12), nullable=False),
        Column("language", String(20), nullable=False),
        Column("state", Text, nullable=False),
        Column("created", Text, nullable=False),
    )
    with op.batch_alter_table("tasks") as batch:
        batch.add_column(Column("course", Integer, ForeignKey("courses.id", ondelete="CASCADE", name="fk_tasks_course"), nullable=True))


def downgrade():
    with op.batch_alter_table("tasks") as batch:
        batch.drop_column("course")
    op.drop_table("courses")
