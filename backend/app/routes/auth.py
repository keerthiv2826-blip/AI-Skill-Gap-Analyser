
from flask import Blueprint, request, jsonify
from app.extensions import db, bcrypt
from app.models import Student
from flask_jwt_extended import create_access_token
from datetime import timedelta

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.route("/register", methods=["POST"])
def register():

    data = request.get_json(silent=True) or {}

    # Get registration details
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    branch = (data.get("branch") or "").strip() or None
    semester = data.get("semester")
    cgpa = data.get("cgpa")

    # Validate required fields
    if not full_name or not email or not password:
        return jsonify({
            "status": "error",
            "message": "Full name, email and password are required."
        }), 400

    # Basic email validation
    if "@" not in email or "." not in email.split("@")[-1]:
        return jsonify({
            "status": "error",
            "message": "Please enter a valid email address."
        }), 400

    # Validate password
    if len(password) < 8:
        return jsonify({
            "status": "error",
            "message": "Password must contain at least 8 characters."
        }), 400

    if len(password.encode("utf-8")) > 72:
        return jsonify({
            "status": "error",
            "message": "Password is too long."
        }), 400

    # Check duplicate email
    existing_student = Student.query.filter_by(email=email).first()

    if existing_student:
        return jsonify({
            "status": "error",
            "message": "Email is already registered."
        }), 409

    # Validate academic details
    try:
        if semester not in (None, ""):
            semester = int(semester)
            if not 1 <= semester <= 12:
                raise ValueError()

        if cgpa not in (None, ""):
            cgpa = float(cgpa)
            if not 0 <= cgpa <= 10:
                raise ValueError()

    except (ValueError, TypeError):
        return jsonify({
            "status": "error",
            "message": "Invalid semester or CGPA."
        }), 400

    try:
        # Hash password
        hashed_password = bcrypt.generate_password_hash(
            password
        ).decode("utf-8")

        # Create student
        student = Student(
            full_name=full_name,
            email=email,
            password_hash=hashed_password,
            branch=branch,
            semester=semester,
            cgpa=cgpa
        )

        db.session.add(student)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Student registered successfully!",
            "student": {
                "id": student.id,
                "full_name": student.full_name,
                "email": student.email,
                "branch": student.branch,
                "semester": student.semester,
                "cgpa": float(student.cgpa) if student.cgpa is not None else None
            }
        }), 201

    except Exception:
        db.session.rollback()

        return jsonify({
            "status": "error",
            "message": "Registration failed. Please try again."
        }), 500
    
@auth_bp.route("/login", methods=["POST"])
def login():

    data = request.get_json(silent=True) or {}

    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    # Validate input
    if not email or not password:
        return jsonify({
            "status": "error",
            "message": "Email and password are required."
        }), 400

    # Find student
    student = Student.query.filter_by(email=email).first()

    if not student:
        return jsonify({
            "status": "error",
            "message": "Invalid email or password."
        }), 401

    # Verify password
    if not bcrypt.check_password_hash(
        student.password_hash, password
    ):
        return jsonify({
            "status": "error",
            "message": "Invalid email or password."
        }), 401

    # Generate JWT access token
    access_token = create_access_token(
        identity=str(student.id),
        expires_delta=timedelta(hours=1)
    )

    return jsonify({
        "status": "success",
        "message": "Login successful!",
        "access_token": access_token,
        "student": {
            "id": student.id,
            "full_name": student.full_name,
            "email": student.email,
            "branch": student.branch,
            "semester": student.semester,
            "cgpa": float(student.cgpa) if student.cgpa is not None else None
        }
    }), 200

