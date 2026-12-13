
"""Create resumes table

Revision ID: acffe6e83b1d
Revises:
"""

from alembic import op
import sqlalchemy as sa

revision = 'acffe6e83b1d'
down_revision = None
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        'resumes',
        sa.Column('id', sa.Integer(), primary_key=True),
        sa.Column('student_id', sa.Integer(), nullable=False),
        sa.Column('original_filename', sa.String(255), nullable=False),
        sa.Column('stored_filename', sa.String(255), nullable=False, unique=True),
        sa.Column('file_path', sa.String(500), nullable=False),
        sa.Column('extracted_text', sa.Text(), nullable=True),
        sa.Column('uploaded_at', sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(['student_id'], ['students.id'])
    )


def downgrade():
    op.drop_table('resumes')
