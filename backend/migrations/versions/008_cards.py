"""Spaced-repetition review deck (key terms and missed questions)."""

from alembic import op
from sqlalchemy import Column, ForeignKey, Integer, String, Text, UniqueConstraint

revision = "008_cards"
down_revision = "007_studio"


def upgrade():
    op.create_table(
        "cards",
        Column("id", Integer, primary_key=True),
        Column("owner", Integer, ForeignKey("accounts.id", ondelete="CASCADE"), nullable=False, index=True),
        Column("lesson", Integer, ForeignKey("lessons.id", ondelete="CASCADE"), nullable=True),
        Column("topic", Text, nullable=False),
        Column("front", Text, nullable=False),
        Column("back", Text, nullable=False),
        Column("kind", String(12), nullable=False),
        Column("box", Integer, nullable=False, server_default="1"),
        Column("due", String(10), nullable=False),
        Column("misses", Integer, nullable=False, server_default="0"),
        Column("created", Text, nullable=False),
        UniqueConstraint("owner", "lesson", "front", name="uq_card"),
    )


def downgrade():
    op.drop_table("cards")
