
"""Create skill progress table

Revision ID: bd453dd1b8b3
Revises: edef393ab6e2
"""

from alembic import op
import sqlalchemy as sa


revision = 'bd453dd1b8b3'
down_revision = 'edef393ab6e2'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'skill_progress',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('student_id', sa.Integer(), nullable=False),
        sa.Column('skill_id', sa.Integer(), nullable=False),
        sa.Column('previous_level', sa.Integer(), nullable=True),
        sa.Column('new_level', sa.Integer(), nullable=False),
        sa.Column('updated_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['skill_id'], ['skills.id']),
        sa.ForeignKeyConstraint(['student_id'], ['students.id']),
        sa.PrimaryKeyConstraint('id')
    )


def downgrade():
    op.drop_table('skill_progress')
