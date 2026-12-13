
"""Create opportunity skills table

Revision ID: b3b70c647e0a
Revises: acffe6e83b1d
Create Date: 2026-11-22 15:26:27.542060

"""

from alembic import op
import sqlalchemy as sa


# Revision identifiers
revision = 'b3b70c647e0a'
down_revision = 'acffe6e83b1d'
branch_labels = None
depends_on = None


def upgrade():
    # Create opportunity_skills table
    op.create_table(
        'opportunity_skills',
        sa.Column('id', sa.Integer(), autoincrement=True, nullable=False),
        sa.Column('opportunity_id', sa.Integer(), nullable=False),
        sa.Column('skill_id', sa.Integer(), nullable=False),

        sa.ForeignKeyConstraint(
            ['opportunity_id'],
            ['job_opportunities.id']
        ),

        sa.ForeignKeyConstraint(
            ['skill_id'],
            ['skills.id']
        ),

        sa.PrimaryKeyConstraint('id'),

        sa.UniqueConstraint(
            'opportunity_id',
            'skill_id',
            name='unique_opportunity_skill'
        )
    )


def downgrade():
    # Remove opportunity_skills table if migration is rolled back
    op.drop_table('opportunity_skills')
