
from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.student import Student
from app.models.interview import InterviewSession, InterviewAnswer

from app.services.question_bank import get_questions

from app.services.interview_service import (
    start_interview,
    get_interview_question,
    submit_interview_answer,
    get_interview_summary
)


interview_bp = Blueprint(
    "interview",
    __name__,
    url_prefix="/api/interview"
)


def get_current_student_id():
    """Get the authenticated student ID from JWT."""
    try:
        return int(get_jwt_identity())
    except (TypeError, ValueError):
        return None


# =====================================================
# 1. START INTERVIEW
# POST /api/interview/start
# =====================================================

@interview_bp.route("/start", methods=["POST"])
@jwt_required()
def start_interview_api():

    student_id = get_current_student_id()

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Invalid student authentication."
        }), 401

    data = request.get_json(silent=True) or {}

    job_role = data.get("job_role")
    interview_mode = data.get("interview_mode")
    total_questions = data.get("total_questions", 5)

    if not isinstance(job_role, str) or not job_role.strip():
        return jsonify({
            "status": "error",
            "message": "Job role is required."
        }), 400

    if not isinstance(interview_mode, str):
        return jsonify({
            "status": "error",
            "message": "Interview mode is required."
        }), 400

    job_role = job_role.strip()
    interview_mode = interview_mode.strip().lower()

    if type(total_questions) is not int:
        return jsonify({
            "status": "error",
            "message": "Question count must be an integer."
        }), 400

    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({
            "status": "error",
            "message": "Student account not found."
        }), 404

    try:

        result = start_interview(
            student_id=student_id,
            job_role=job_role,
            interview_mode=interview_mode,
            total_questions=total_questions
        )

        # Include the first question
        first_question = get_interview_question(
            session_id=result["session_id"],
            student_id=student_id,
            question_number=1
        )

        # Include optional reference choices from the question bank
        questions = get_questions(
            job_role,
            interview_mode,
            total_questions
        )

        # Match the stored first question to its options
        first_question["options"] = []

        for question in questions:
            if question["question"] == first_question["question"]:
                first_question["options"] = question.get("options", [])
                break

        return jsonify({
            "status": "success",
            "message": "Interview started successfully.",
            "session": result,
            "first_question": first_question
        }), 201

    except ValueError as error:

        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:

        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to start interview."
        }), 500


# =====================================================
# 2. GET INTERVIEW QUESTION
# GET /api/interview/session/1/question/1
# =====================================================

@interview_bp.route(
    "/session/<int:session_id>/question/<int:question_number>",
    methods=["GET"]
)
@jwt_required()
def get_question_api(session_id, question_number):

    student_id = get_current_student_id()

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Invalid authentication."
        }), 401

    try:

        result = get_interview_question(
            session_id,
            student_id,
            question_number
        )

        return jsonify({
            "status": "success",
            "question": result
        }), 200

    except ValueError as error:

        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve question."
        }), 500


# =====================================================
# 3. SUBMIT ANSWER
# POST /api/interview/session/1/answer
# =====================================================

@interview_bp.route(
    "/session/<int:session_id>/answer",
    methods=["POST"]
)
@jwt_required()
def submit_answer_api(session_id):

    student_id = get_current_student_id()

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Invalid authentication."
        }), 401

    data = request.get_json(silent=True) or {}

    question_id = data.get("question_id")
    answer = data.get("answer")

    if type(question_id) is not int:
        return jsonify({
            "status": "error",
            "message": "A valid question ID is required."
        }), 400

    if not isinstance(answer, str) or not answer.strip():
        return jsonify({
            "status": "error",
            "message": "Please enter your answer."
        }), 400

    try:

        result = submit_interview_answer(
            session_id=session_id,
            student_id=student_id,
            question_id=question_id,
            answer=answer
        )

        return jsonify({
            "status": "success",
            "message": "Answer evaluated successfully.",
            "evaluation": result
        }), 200

    except ValueError as error:

        return jsonify({
            "status": "error",
            "message": str(error)
        }), 400

    except Exception:

        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Unable to evaluate answer."
        }), 500


# =====================================================
# 4. GET INTERVIEW SUMMARY
# GET /api/interview/session/1/summary
# =====================================================

@interview_bp.route(
    "/session/<int:session_id>/summary",
    methods=["GET"]
)
@jwt_required()
def interview_summary_api(session_id):

    student_id = get_current_student_id()

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Invalid authentication."
        }), 401

    try:

        result = get_interview_summary(
            session_id,
            student_id
        )

        return jsonify({
            "status": "success",
            "summary": result
        }), 200

    except ValueError as error:

        return jsonify({
            "status": "error",
            "message": str(error)
        }), 404

    except Exception:

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve interview summary."
        }), 500


# =====================================================
# 5. GET STUDENT INTERVIEW HISTORY
# GET /api/interview/history
# =====================================================

@interview_bp.route("/history", methods=["GET"])
@jwt_required()
def interview_history_api():

    student_id = get_current_student_id()

    if not student_id:
        return jsonify({
            "status": "error",
            "message": "Invalid authentication."
        }), 401

    sessions = InterviewSession.query.filter_by(
        student_id=student_id
    ).order_by(
        InterviewSession.started_at.desc()
    ).all()

    history = []

    for session in sessions:

        history.append({
            "session_id": session.id,
            "job_role": session.job_role,
            "interview_mode": session.interview_mode,
            "total_questions": session.total_questions,
            "answered_count": session.answered_count,
            "average_score": session.average_score,
            "status": session.status,
            "started_at": session.started_at.isoformat()
        })

    return jsonify({
        "status": "success",
        "total_sessions": len(history),
        "history": history
    }), 200
