from alembic import op
from sqlalchemy import Column, Integer, inspect

revision = "003_task_sources"
down_revision = "002_vectors"


def upgrade():
    existing = {col["name"] for col in inspect(op.get_bind()).get_columns("tasks")}
    if "attempt" not in existing:
        with op.batch_alter_table("tasks") as batch:
            batch.add_column(Column("attempt", Integer))
            batch.add_column(Column("minutes", Integer, server_default="20"))
            batch.create_foreign_key(
                "fk_task_attempt", "attempts", ["attempt"], ["id"], ondelete="CASCADE"
            )
            batch.create_unique_constraint("uq_task_attempt", ["attempt"])


def downgrade():
    with op.batch_alter_table("tasks") as batch:
        batch.drop_column("minutes")
        batch.drop_column("attempt")
