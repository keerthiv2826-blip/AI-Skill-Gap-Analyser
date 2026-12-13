
import os
import re
import uuid

from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename

from PyPDF2 import PdfReader
from docx import Document

from app.extensions import db
from app.models.resume import Resume
from app.models.student import Student
from app.services.skill_extractor import (
    extract_skills,
    save_student_skills
)

resume_bp = Blueprint(
    "resume",
    __name__,
    url_prefix="/api/resume"
)

ALLOWED_EXTENSIONS = {"pdf", "docx"}


def allowed_file(filename):
    return (
        "." in filename
        and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS
    )


def extract_resume_text(file_path, extension):

    if extension == "pdf":
        reader = PdfReader(file_path)

        return "\n".join(
            page.extract_text() or ""
            for page in reader.pages
        )

    elif extension == "docx":
        document = Document(file_path)

        return "\n".join(
            paragraph.text
            for paragraph in document.paragraphs
        )

    return ""


def extract_resume_name(text):
    """
    Extract a likely candidate name from the beginning
    of the resume text.
    """

    lines = [
        line.strip()
        for line in text.splitlines()
        if line.strip()
    ]

    # First look for an explicitly labelled name.
    for line in lines[:20]:

        match = re.match(
            r"^(?:name|candidate name)\s*[:\-]\s*(.+)$",
            line,
            re.IGNORECASE
        )

        if match:
            return match.group(1).strip()

    # Otherwise inspect the first few lines.
    ignored_words = {
        "resume", "curriculum vitae", "cv",
        "profile", "contact", "education",
        "technical skills", "professional summary",
        "career objective"
    }

    for line in lines[:8]:

        cleaned = re.sub(
            r"[^A-Za-z .'-]",
            "",
            line
        ).strip()

        if not cleaned:
            continue

        if cleaned.lower() in ignored_words:
            continue

        if "@" in line or "www." in line.lower():
            continue

        if re.search(r"\d", line):
            continue

        words = cleaned.split()

        if 1 <= len(words) <= 4:
            return cleaned

    return None


@resume_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload_resume():

    student_id = int(get_jwt_identity())

    student = db.session.get(Student, student_id)

    if not student:
        return jsonify({
            "status": "error",
            "message": "Student not found."
        }), 404

    if "resume" not in request.files:
        return jsonify({
            "status": "error",
            "message": "Please select a resume file."
        }), 400

    file = request.files["resume"]

    if not file or file.filename == "":
        return jsonify({
            "status": "error",
            "message": "No file selected."
        }), 400

    if not allowed_file(file.filename):
        return jsonify({
            "status": "error",
            "message": "Only PDF and DOCX files are allowed."
        }), 400

    original_filename = secure_filename(file.filename)
    extension = original_filename.rsplit(".", 1)[1].lower()

    upload_folder = os.path.join(
        current_app.root_path,
        "..",
        "uploads",
        "resumes"
    )

    os.makedirs(upload_folder, exist_ok=True)

    stored_filename = f"{uuid.uuid4().hex}.{extension}"

    file_path = os.path.abspath(
        os.path.join(upload_folder, stored_filename)
    )

    try:
        file.save(file_path)

        # Extract resume text
        extracted_text = extract_resume_text(
            file_path,
            extension
        )

        if not extracted_text.strip():
            raise ValueError(
                "No readable text found in the resume."
            )

        # Extract candidate name
        resume_name = extract_resume_name(extracted_text)

        # Extract skills
        extracted_skills = extract_skills(extracted_text)

        # Save skills
        save_student_skills(
            student_id,
            extracted_skills
        )

        # Save resume information
        resume = Resume(
            student_id=student_id,
            original_filename=original_filename,
            stored_filename=stored_filename,
            file_path=file_path,
            extracted_text=extracted_text,
            resume_name=resume_name
        )

        db.session.add(resume)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Resume uploaded successfully!",
            "resume": {
                "id": resume.id,
                "filename": resume.original_filename,
                "resume_name": resume.resume_name,
                "uploaded_at": resume.uploaded_at.isoformat(),
                "extracted_text": resume.extracted_text,
                "extracted_skills": extracted_skills
            }
        }), 201

    except Exception:
        db.session.rollback()

        if os.path.exists(file_path):
            os.remove(file_path)

        current_app.logger.exception(
            "Resume upload failed"
        )

        return jsonify({
            "status": "error",
            "message": "Resume upload failed. Please try again."
        }), 500
