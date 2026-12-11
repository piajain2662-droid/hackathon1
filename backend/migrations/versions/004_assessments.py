from alembic import op

from backend.store import assignments, reviews

revision = "004_assessments"
down_revision = "003_task_sources"


def upgrade():
    for table in (assignments, reviews):
        table.create(op.get_bind(), checkfirst=True)


def downgrade():
    for table in (reviews, assignments):
        table.drop(op.get_bind())
