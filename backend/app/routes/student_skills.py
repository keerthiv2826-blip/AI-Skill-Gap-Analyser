
from flask import Blueprint, jsonify, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.models.student_skill import StudentSkill
from app.models.skill import Skill
from app.models.skill_progress import SkillProgress
from app.extensions import db


student_skills_bp = Blueprint(
    "student_skills",
    __name__,
    url_prefix="/api/student-skills"
)


# =====================================================
# GET ALL SKILLS OF LOGGED-IN STUDENT
# =====================================================

@student_skills_bp.route("/", methods=["GET"])
@jwt_required()
def get_student_skills():

    student_id = int(get_jwt_identity())

    student_skills = (
        StudentSkill.query
        .filter_by(student_id=student_id)
        .all()
    )

    skills_list = []

    for student_skill in student_skills:

        skill = db.session.get(Skill, student_skill.skill_id)

        if skill:
            skills_list.append({
                "id": skill.id,
                "skill_name": skill.skill_name,
                "category": skill.category,
                "proficiency_level": student_skill.proficiency_level
            })

    return jsonify({
        "status": "success",
        "student_id": student_id,
        "total_skills": len(skills_list),
        "skills": skills_list
    }), 200


# =====================================================
# UPDATE SKILL PROFICIENCY AND RECORD PROGRESS
# =====================================================

@student_skills_bp.route("/<int:skill_id>", methods=["PUT"])
@jwt_required()
def update_student_skill(skill_id):

    student_id = int(get_jwt_identity())

    data = request.get_json(silent=True)

    if not data or "proficiency_level" not in data:
        return jsonify({
            "status": "error",
            "message": "Proficiency level is required."
        }), 400

    proficiency_level = data.get("proficiency_level")

    if (
        not isinstance(proficiency_level, int)
        or isinstance(proficiency_level, bool)
        or proficiency_level not in [1, 2, 3]
    ):
        return jsonify({
            "status": "error",
            "message": "Proficiency level must be 1, 2, or 3."
        }), 400

    student_skill = StudentSkill.query.filter_by(
        student_id=student_id,
        skill_id=skill_id
    ).first()

    if not student_skill:
        return jsonify({
            "status": "error",
            "message": "Student skill not found."
        }), 404

    previous_level = student_skill.proficiency_level

    try:

        # Record progress only when the level actually changes.
        if previous_level != proficiency_level:

            progress = SkillProgress(
                student_id=student_id,
                skill_id=skill_id,
                previous_level=previous_level,
                new_level=proficiency_level
            )

            db.session.add(progress)

            student_skill.proficiency_level = proficiency_level

            db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Skill proficiency updated successfully!",
            "skill": {
                "skill_id": skill_id,
                "previous_level": previous_level,
                "proficiency_level": proficiency_level
            }
        }), 200

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Updating student skill progress failed"
        )

        return jsonify({
            "status": "error",
            "message": "Failed to update skill proficiency."
        }), 500


# =====================================================
# ADD NEW STUDENT SKILL
# =====================================================

@student_skills_bp.route("/", methods=["POST"])
@jwt_required()
def add_student_skill():

    student_id = int(get_jwt_identity())

    data = request.get_json(silent=True)

    if not data or not data.get("skill_name"):
        return jsonify({
            "status": "error",
            "message": "Skill name is required."
        }), 400

    skill_name = data["skill_name"].strip()

    if not skill_name:
        return jsonify({
            "status": "error",
            "message": "Skill name cannot be empty."
        }), 400

    if len(skill_name) > 100:
        return jsonify({
            "status": "error",
            "message": "Skill name cannot exceed 100 characters."
        }), 400

    proficiency_level = data.get("proficiency_level", 1)

    if (
        not isinstance(proficiency_level, int)
        or isinstance(proficiency_level, bool)
        or proficiency_level not in [1, 2, 3]
    ):
        return jsonify({
            "status": "error",
            "message": "Proficiency level must be 1, 2, or 3."
        }), 400

    try:

        # Find existing global skill.
        skill = Skill.query.filter(
            db.func.lower(Skill.skill_name) == skill_name.lower()
        ).first()

        if not skill:

            skill = Skill(skill_name=skill_name)

            db.session.add(skill)
            db.session.flush()

        # Check if student already has this skill.
        existing = StudentSkill.query.filter_by(
            student_id=student_id,
            skill_id=skill.id
        ).first()

        if existing:
            return jsonify({
                "status": "error",
                "message": "You have already added this skill."
            }), 409

        student_skill = StudentSkill(
            student_id=student_id,
            skill_id=skill.id,
            proficiency_level=proficiency_level
        )

        db.session.add(student_skill)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Student skill added successfully!",
            "skill": {
                "id": skill.id,
                "skill_name": skill.skill_name,
                "proficiency_level": student_skill.proficiency_level
            }
        }), 201

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Adding student skill failed"
        )

        return jsonify({
            "status": "error",
            "message": "Failed to add student skill."
        }), 500


# =====================================================
# DELETE STUDENT SKILL
# =====================================================

@student_skills_bp.route("/<int:skill_id>", methods=["DELETE"])
@jwt_required()
def delete_student_skill(skill_id):

    student_id = int(get_jwt_identity())

    student_skill = StudentSkill.query.filter_by(
        student_id=student_id,
        skill_id=skill_id
    ).first()

    if not student_skill:
        return jsonify({
            "status": "error",
            "message": "Student skill not found."
        }), 404

    try:

        db.session.delete(student_skill)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Student skill deleted successfully!",
            "skill_id": skill_id
        }), 200

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Deleting student skill failed"
        )

        return jsonify({
            "status": "error",
            "message": "Failed to delete student skill."
        }), 500
