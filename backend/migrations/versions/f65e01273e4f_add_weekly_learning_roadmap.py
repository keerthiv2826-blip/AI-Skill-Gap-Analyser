"""Add weekly learning roadmap

Revision ID: f65e01273e4f
Revises: 52c35dea859d
"""

from alembic import op
import sqlalchemy as sa

revision = 'f65e01273e4f'
down_revision = '52c35dea859d'
branch_labels = None
depends_on = None


def upgrade():
    pass


def downgrade():
    with op.batch_alter_table('skill_gap_analyses') as batch_op:
        batch_op.drop_column('learning_roadmap')