
from flask import Blueprint, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.student_skill import StudentSkill
from app.models.skill import Skill
from app.models.skill_progress import SkillProgress


progress_bp = Blueprint(
    "progress",
    __name__,
    url_prefix="/api/progress"
)


def get_level_name(level):
    """Convert proficiency numbers into readable labels."""
    return {
        1: "Beginner",
        2: "Intermediate",
        3: "Advanced"
    }.get(level, "Unknown")


@progress_bp.route("/", methods=["GET"])
@jwt_required()
def get_progress():

    student_id = int(get_jwt_identity())

    try:
        # ---------------------------------------------
        # CURRENT SKILLS
        # ---------------------------------------------

        current_skills = (
            db.session.query(StudentSkill, Skill)
            .join(Skill, StudentSkill.skill_id == Skill.id)
            .filter(StudentSkill.student_id == student_id)
            .all()
        )

        skills_list = []

        for student_skill, skill in current_skills:
            skills_list.append({
                "skill_id": skill.id,
                "skill_name": skill.skill_name,
                "category": skill.category,
                "proficiency_level": student_skill.proficiency_level,
                "level_name": get_level_name(
                    student_skill.proficiency_level
                )
            })

        # ---------------------------------------------
        # SKILL IMPROVEMENT HISTORY
        # ---------------------------------------------

        progress_records = (
            db.session.query(SkillProgress, Skill)
            .join(Skill, SkillProgress.skill_id == Skill.id)
            .filter(SkillProgress.student_id == student_id)
            .order_by(SkillProgress.updated_at.desc())
            .all()
        )

        history_list = []

        for record, skill in progress_records:
            history_list.append({
                "id": record.id,
                "skill_id": skill.id,
                "skill_name": skill.skill_name,
                "category": skill.category,
                "previous_level": record.previous_level,
                "previous_level_name": get_level_name(
                    record.previous_level
                ),
                "new_level": record.new_level,
                "new_level_name": get_level_name(
                    record.new_level
                ),
                "updated_at": record.updated_at.isoformat()
            })

        # ---------------------------------------------
        # SUMMARY STATISTICS
        # ---------------------------------------------

        total_skills = len(skills_list)

        improved_skills = sum(
            1 for record, skill in progress_records
            if record.previous_level is not None
            and record.new_level > record.previous_level
        )

        average_level = (
            round(
                sum(item["proficiency_level"] for item in skills_list)
                / total_skills,
                2
            )
            if total_skills else 0
        )

        return jsonify({
            "status": "success",
            "student_id": student_id,
            "summary": {
                "total_skills": total_skills,
                "total_updates": len(history_list),
                "improvement_records": improved_skills,
                "average_proficiency": average_level
            },
            "skills": skills_list,
            "history": history_list
        }), 200

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Fetching student progress failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve progress information."
        }), 500
