
from datetime import datetime, timezone
from app.extensions import db


class JobOpportunity(db.Model):
    __tablename__ = "job_opportunities"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    company_id = db.Column(
        db.Integer,
        db.ForeignKey("companies.id"),
        nullable=False
    )

    job_title = db.Column(db.String(150), nullable=False)

    job_description = db.Column(db.Text, nullable=False)

    location = db.Column(db.String(150), nullable=True)

    job_type = db.Column(db.String(50), nullable=True)

    application_url = db.Column(db.String(500), nullable=True)

    source = db.Column(db.String(100), nullable=True)

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<JobOpportunity {self.job_title}>"
