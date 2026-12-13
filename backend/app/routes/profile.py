
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.student import Student

profile_bp = Blueprint(
    "profile",
    __name__,
    url_prefix="/api/profile"
)


# GET STUDENT PROFILE
@profile_bp.route("/", methods=["GET"])
@jwt_required()
def get_profile():

    student_id = get_jwt_identity()

    student = db.session.get(Student, int(student_id))

    if not student:
        return jsonify({
            "status": "error",
            "message": "Student not found"
        }), 404

    return jsonify({
        "status": "success",
        "student": {
            "id": student.id,
            "full_name": student.full_name,
            "email": student.email,
            "branch": student.branch,
            "semester": student.semester,
            "cgpa": float(student.cgpa) if student.cgpa is not None else None
        }
    }), 200


# UPDATE STUDENT PROFILE
@profile_bp.route("/", methods=["PUT"])
@jwt_required()
def update_profile():

    student_id = get_jwt_identity()

    student = db.session.get(Student, int(student_id))

    if not student:
        return jsonify({
            "status": "error",
            "message": "Student not found"
        }), 404

    data = request.get_json(silent=True) or {}

    if "full_name" in data:
        full_name = data["full_name"]
        if not isinstance(full_name, str) or not full_name.strip():
            return jsonify({
                "status": "error",
                "message": "Name cannot be empty"
            }), 400
        student.full_name = full_name.strip()

    if "branch" in data:
        student.branch = data["branch"]

    if "semester" in data:
        try:
            semester = int(data["semester"])
            if not 1 <= semester <= 12:
                raise ValueError
            student.semester = semester
        except (ValueError, TypeError):
            return jsonify({
                "status": "error",
                "message": "Semester must be between 1 and 12"
            }), 400

    if "cgpa" in data:
        try:
            cgpa = float(data["cgpa"])
            if not 0 <= cgpa <= 10:
                raise ValueError
            student.cgpa = cgpa
        except (ValueError, TypeError):
            return jsonify({
                "status": "error",
                "message": "CGPA must be between 0 and 10"
            }), 400

    try:
        db.session.commit()
        return jsonify({
            "status": "success",
            "message": "Profile updated successfully!"
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Unable to update profile"
        }), 500
