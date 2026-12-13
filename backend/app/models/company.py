
from datetime import datetime, timezone
from app.extensions import db


class Company(db.Model):
    __tablename__ = "companies"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    company_name = db.Column(
        db.String(150),
        unique=True,
        nullable=False
    )

    website = db.Column(db.String(255), nullable=True)

    industry = db.Column(db.String(100), nullable=True)

    created_at = db.Column(
        db.DateTime,
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )

    def __repr__(self):
        return f"<Company {self.company_name}>"
