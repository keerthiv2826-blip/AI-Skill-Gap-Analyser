
from app.extensions import db


class OpportunitySkill(db.Model):
    __tablename__ = "opportunity_skills"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

    opportunity_id = db.Column(
        db.Integer,
        db.ForeignKey("job_opportunities.id"),
        nullable=False
    )

    skill_id = db.Column(
        db.Integer,
        db.ForeignKey("skills.id"),
        nullable=False
    )

    __table_args__ = (
        db.UniqueConstraint(
            "opportunity_id",
            "skill_id",
            name="unique_opportunity_skill"
        ),
    )
