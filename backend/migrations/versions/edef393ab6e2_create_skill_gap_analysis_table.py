
"""Create skill gap analysis table

Revision ID: edef393ab6e2
Revises: b3b70c647e0a
Create Date: 2026-11-22 20:53:51.173300
"""

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision = 'edef393ab6e2'
down_revision = 'b3b70c647e0a'
branch_labels = None
depends_on = None


def upgrade():

    # Create skill gap analysis table
    op.create_table(
        'skill_gap_analyses',

        sa.Column(
            'id',
            sa.Integer(),
            autoincrement=True,
            nullable=False
        ),

        sa.Column(
            'student_id',
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            'opportunity_id',
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            'match_percentage',
            sa.Float(),
            nullable=False
        ),

        sa.Column(
            'matched_skills',
            sa.JSON(),
            nullable=False
        ),

        sa.Column(
            'missing_skills',
            sa.JSON(),
            nullable=False
        ),

        sa.Column(
            'recommendations',
            sa.JSON(),
            nullable=False
        ),

        sa.Column(
            'created_at',
            sa.DateTime(),
            nullable=False
        ),

        sa.ForeignKeyConstraint(
            ['student_id'],
            ['students.id']
        ),

        sa.ForeignKeyConstraint(
            ['opportunity_id'],
            ['job_opportunities.id']
        ),

        sa.PrimaryKeyConstraint('id')
    )


def downgrade():

    # Remove only the skill gap analysis table
    op.drop_table('skill_gap_analyses')
