
from app.extensions import db


class StudentSkill(db.Model):
    __tablename__ = "student_skills"

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)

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

    proficiency_level = db.Column(
        db.Integer,
        nullable=False
    )

    def __repr__(self):
        return f"<StudentSkill student={self.student_id}, skill={self.skill_id}>"
