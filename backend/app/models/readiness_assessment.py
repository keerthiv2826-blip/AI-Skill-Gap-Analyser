
from datetime import datetime, timezone
from app.extensions import db


class ReadinessAssessment(db.Model):
    __tablename__ = "readiness_assessments"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    student_id = db.Column(
        db.Integer,
        db.ForeignKey("students.id"),
        nullable=False
    )

    skill = db.Column(
        db.String(100),
        nullable=False
    )

    total_questions = db.Column(
        db.Integer,
        nullable=False
    )

    correct_answers = db.Column(
        db.Integer,
        nullable=False
    )

    wrong_answers = db.Column(
        db.Integer,
        nullable=False
    )

    percentage = db.Column(
        db.Float,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<ReadinessAssessment {self.skill}>"
