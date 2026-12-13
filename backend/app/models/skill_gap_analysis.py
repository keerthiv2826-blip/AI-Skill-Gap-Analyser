
from datetime import datetime, timezone

from app.extensions import db


class SkillGapAnalysis(db.Model):

    __tablename__ = "skill_gap_analyses"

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

    opportunity_id = db.Column(
        db.Integer,
        db.ForeignKey("job_opportunities.id"),
        nullable=False
    )

    match_percentage = db.Column(
        db.Float,
        nullable=False
    )

    matched_skills = db.Column(
        db.JSON,
        nullable=False
    )

    missing_skills = db.Column(
        db.JSON,
        nullable=False
    )

    recommendations = db.Column(
        db.JSON,
        nullable=False
    )

    # Weekly learning roadmap and completion status
    learning_roadmap = db.Column(
        db.JSON,
        nullable=True,
        default=list
    )

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<SkillGapAnalysis {self.id}>"
