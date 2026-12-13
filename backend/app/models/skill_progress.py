
from datetime import datetime, timezone

from app.extensions import db


class SkillProgress(db.Model):
    __tablename__ = "skill_progress"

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

    skill_id = db.Column(
        db.Integer,
        db.ForeignKey("skills.id"),
        nullable=False
    )

    previous_level = db.Column(
        db.Integer,
        nullable=True
    )

    new_level = db.Column(
        db.Integer,
        nullable=False
    )

    updated_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<SkillProgress skill={self.skill_id}, level={self.new_level}>"
