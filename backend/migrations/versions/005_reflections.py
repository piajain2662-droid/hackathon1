from alembic import op

from backend.store import reflections

revision = "005_reflections"
down_revision = "004_assessments"


def upgrade():
    reflections.create(op.get_bind(), checkfirst=True)


def downgrade():
    reflections.drop(op.get_bind())
