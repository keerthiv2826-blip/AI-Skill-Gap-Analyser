
"""Create interview session and answer tables

Revision ID: 52c35dea859d
Revises: bd453dd1b8b3
Create Date: 2026-11-23 15:14:16.613901

"""

from alembic import op
import sqlalchemy as sa


# Revision identifiers used by Alembic
revision = '52c35dea859d'
down_revision = 'bd453dd1b8b3'
branch_labels = None
depends_on = None


def upgrade():

    # Create interview sessions table
    op.create_table(
        'interview_sessions',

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
            'job_role',
            sa.String(length=100),
            nullable=False
        ),

        sa.Column(
            'interview_mode',
            sa.String(length=30),
            nullable=False
        ),

        sa.Column(
            'total_questions',
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            'answered_count',
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            'average_score',
            sa.Float(),
            nullable=False
        ),

        sa.Column(
            'status',
            sa.String(length=20),
            nullable=False
        ),

        sa.Column(
            'started_at',
            sa.DateTime(),
            nullable=False
        ),

        sa.Column(
            'completed_at',
            sa.DateTime(),
            nullable=True
        ),

        sa.ForeignKeyConstraint(
            ['student_id'],
            ['students.id']
        ),

        sa.PrimaryKeyConstraint('id')
    )


    # Create interview answers table
    op.create_table(
        'interview_answers',

        sa.Column(
            'id',
            sa.Integer(),
            autoincrement=True,
            nullable=False
        ),

        sa.Column(
            'session_id',
            sa.Integer(),
            nullable=False
        ),

        sa.Column(
            'question_text',
            sa.Text(),
            nullable=False
        ),

        sa.Column(
            'difficulty',
            sa.String(length=20),
            nullable=True
        ),

        sa.Column(
            'expected_answer',
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            'user_answer',
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            'clarity_score',
            sa.Float(),
            nullable=True
        ),

        sa.Column(
            'concept_score',
            sa.Float(),
            nullable=True
        ),

        sa.Column(
            'structure_score',
            sa.Float(),
            nullable=True
        ),

        sa.Column(
            'total_score',
            sa.Float(),
            nullable=True
        ),

        sa.Column(
            'detected_keywords',
            sa.JSON(),
            nullable=True
        ),

        sa.Column(
            'feedback',
            sa.Text(),
            nullable=True
        ),

        sa.Column(
            'answered_at',
            sa.DateTime(),
            nullable=True
        ),

        sa.ForeignKeyConstraint(
            ['session_id'],
            ['interview_sessions.id']
        ),

        sa.PrimaryKeyConstraint('id')
    )


def downgrade():

    # Remove interview answers first because they reference sessions
    op.drop_table('interview_answers')

    # Remove interview sessions
    op.drop_table('interview_sessions')
