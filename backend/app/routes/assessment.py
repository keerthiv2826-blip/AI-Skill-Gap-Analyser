
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.readiness_assessment import ReadinessAssessment


assessment_bp = Blueprint(
    "assessment",
    __name__,
    url_prefix="/api/assessments"
)


# ==========================================
# 1. SAVE ASSESSMENT RESULT
# POST /api/assessments/submit
# ==========================================

@assessment_bp.route("/submit", methods=["POST"])
@jwt_required()
def submit_assessment():

    try:
        student_id = int(get_jwt_identity())
    except (TypeError, ValueError):
        return jsonify({
            "status": "error",
            "message": "Invalid student authentication."
        }), 401

    data = request.get_json(silent=True) or {}

    skill = data.get("skill")
    total_questions = data.get("total_questions")
    correct_answers = data.get("correct_answers")
    wrong_answers = data.get("wrong_answers")

    # Validate skill
    if not isinstance(skill, str) or not skill.strip():
        return jsonify({
            "status": "error",
            "message": "Assessment skill or job role is required."
        }), 400

    # Validate integer fields
    values = [total_questions, correct_answers, wrong_answers]

    if any(type(value) is not int for value in values):
        return jsonify({
            "status": "error",
            "message": "Question counts must be integers."
        }), 400

    if total_questions <= 0:
        return jsonify({
            "status": "error",
            "message": "Total questions must be greater than zero."
        }), 400

    if correct_answers < 0 or wrong_answers < 0:
        return jsonify({
            "status": "error",
            "message": "Answer counts cannot be negative."
        }), 400

    if correct_answers + wrong_answers != total_questions:
        return jsonify({
            "status": "error",
            "message": "Correct and wrong answers must equal total questions."
        }), 400

    percentage = round(
        (correct_answers / total_questions) * 100,
        2
    )

    try:

        assessment = ReadinessAssessment(
            student_id=student_id,
            skill=skill.strip(),
            total_questions=total_questions,
            correct_answers=correct_answers,
            wrong_answers=wrong_answers,
            percentage=percentage
        )

        db.session.add(assessment)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Assessment result saved successfully.",
            "assessment": {
                "id": assessment.id,
                "skill": assessment.skill,
                "total_questions": assessment.total_questions,
                "correct_answers": assessment.correct_answers,
                "wrong_answers": assessment.wrong_answers,
                "percentage": assessment.percentage,
                "created_at": assessment.created_at.isoformat()
            }
        }), 201

    except Exception:

        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to save assessment result."
        }), 500


# ==========================================
# 2. GET STUDENT ASSESSMENT HISTORY
# GET /api/assessments/history
# ==========================================

@assessment_bp.route("/history", methods=["GET"])
@jwt_required()
def get_assessment_history():

    try:
        student_id = int(get_jwt_identity())
    except (TypeError, ValueError):
        return jsonify({
            "status": "error",
            "message": "Invalid student authentication."
        }), 401

    assessments = ReadinessAssessment.query.filter_by(
        student_id=student_id
    ).order_by(
        ReadinessAssessment.created_at.desc()
    ).all()

    history = []

    for item in assessments:

        history.append({
            "id": item.id,
            "skill": item.skill,
            "total_questions": item.total_questions,
            "correct_answers": item.correct_answers,
            "wrong_answers": item.wrong_answers,
            "percentage": item.percentage,
            "created_at": item.created_at.isoformat()
        })

    return jsonify({
        "status": "success",
        "total_assessments": len(history),
        "history": history
    }), 200
