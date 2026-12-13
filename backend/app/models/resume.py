
from datetime import datetime, timezone

from app.extensions import db


class Resume(db.Model):
    __tablename__ = "resumes"

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    student_id = db.Column(
        db.Integer,
        db.ForeignKey("students.id"),
        nullable=False
    )

    original_filename = db.Column(
        db.String(255),
        nullable=False
    )

    stored_filename = db.Column(
        db.String(255),
        unique=True,
        nullable=False
    )

    file_path = db.Column(
        db.String(500),
        nullable=False
    )

    extracted_text = db.Column(
        db.Text,
        nullable=True
    )

    resume_name = db.Column(
        db.String(150),
        nullable=True
    )

    uploaded_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<Resume {self.original_filename}>"
