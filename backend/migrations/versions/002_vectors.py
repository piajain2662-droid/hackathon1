from alembic import op
from sqlalchemy import Column, LargeBinary, inspect

revision = "002_vectors"
down_revision = "001_academy"


def upgrade():
    if "vector" not in {
        x["name"] for x in inspect(op.get_bind()).get_columns("passages")
    }:
        op.add_column("passages", Column("vector", LargeBinary))


def downgrade():
    op.drop_column("passages", "vector")
