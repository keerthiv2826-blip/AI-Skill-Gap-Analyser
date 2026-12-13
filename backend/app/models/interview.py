
from datetime import datetime, timezone

from app.extensions import db


class InterviewSession(db.Model):

    __tablename__ = "interview_sessions"

    id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    student_id = db.Column(
        db.Integer,
        db.ForeignKey("students.id"),
        nullable=False
    )

    job_role = db.Column(
        db.String(100),
        nullable=False
    )

    interview_mode = db.Column(
        db.String(30),
        nullable=False
    )

    total_questions = db.Column(
        db.Integer,
        default=5,
        nullable=False
    )

    answered_count = db.Column(
        db.Integer,
        default=0,
        nullable=False
    )

    average_score = db.Column(
        db.Float,
        default=0.0,
        nullable=False
    )

    status = db.Column(
        db.String(20),
        default="in_progress",
        nullable=False
    )

    started_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    completed_at = db.Column(
        db.DateTime,
        nullable=True
    )

    answers = db.relationship(
        "InterviewAnswer",
        backref="session",
        lazy=True,
        cascade="all, delete-orphan"
    )

    def __repr__(self):
        return f"<InterviewSession {self.id}>"


class InterviewAnswer(db.Model):

    __tablename__ = "interview_answers"

    id = db.Column(
        db.Integer,
        primary_key=True,
        autoincrement=True
    )

    session_id = db.Column(
        db.Integer,
        db.ForeignKey("interview_sessions.id"),
        nullable=False
    )

    question_text = db.Column(
        db.Text,
        nullable=False
    )

    difficulty = db.Column(
        db.String(20),
        nullable=True
    )

    expected_answer = db.Column(
        db.Text,
        nullable=True
    )

    user_answer = db.Column(
        db.Text,
        nullable=True
    )

    clarity_score = db.Column(
        db.Float,
        default=0.0
    )

    concept_score = db.Column(
        db.Float,
        default=0.0
    )

    structure_score = db.Column(
        db.Float,
        default=0.0
    )

    total_score = db.Column(
        db.Float,
        default=0.0
    )

    detected_keywords = db.Column(
        db.JSON,
        nullable=True
    )

    feedback = db.Column(
        db.Text,
        nullable=True
    )

    answered_at = db.Column(
        db.DateTime,
        nullable=True
    )

    def __repr__(self):
        return f"<InterviewAnswer {self.id}>"
