
from collections import Counter
from urllib.parse import urlparse

from flask import Blueprint, jsonify, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.student import Student
from app.models.skill import Skill
from app.models.student_skill import StudentSkill
from app.models.job_opportunity import JobOpportunity
from app.models.company import Company
from app.models.readiness_assessment import ReadinessAssessment
from app.models.interview import InterviewSession
from app.models.resume import Resume

from app.services.skill_matcher import calculate_skill_match
from app.services.adzuna_service import search_jobs


dashboard_bp = Blueprint(
    "dashboard",
    __name__,
    url_prefix="/api/dashboard"
)


def is_valid_application_url(url):
    if not url or not isinstance(url, str):
        return False

    try:
        parsed_url = urlparse(url.strip())

        return (
            parsed_url.scheme in ("http", "https")
            and bool(parsed_url.netloc)
        )

    except ValueError:
        return False


def calculate_placement_readiness(student_id, student):
    """
    Calculate placement readiness from existing student records.

    Weights:
    CGPA: 20
    Skills: 25
    Assessments: 20
    Interviews: 25
    Resume: 10

    Missing components are excluded and remaining weights
    are normalized.
    """

    components = {}
    weights = {
        "cgpa": 20,
        "skills": 25,
        "assessments": 20,
        "interviews": 25,
        "resume": 10
    }

    # 1. CGPA score (assumes a 10-point CGPA scale)
    if student.cgpa is not None:
        cgpa = float(student.cgpa)
        components["cgpa"] = {
            "score": round(max(0, min(cgpa, 10)) / 10 * 100, 2),
            "weight": weights["cgpa"]
        }

    # 2. Technical skills score
    student_skill_records = StudentSkill.query.filter_by(
        student_id=student_id
    ).all()

    if student_skill_records:
        proficiency_scores = []

        for record in student_skill_records:
            level = max(1, min(int(record.proficiency_level or 1), 3))
            proficiency_scores.append((level / 3) * 100)

        components["skills"] = {
            "score": round(
                sum(proficiency_scores) / len(proficiency_scores), 2
            ),
            "weight": weights["skills"]
        }

    # 3. Technical assessment score
    assessments = ReadinessAssessment.query.filter_by(
        student_id=student_id
    ).all()

    if assessments:
        assessment_scores = [
            max(0, min(float(item.percentage or 0), 100))
            for item in assessments
        ]

        components["assessments"] = {
            "score": round(
                sum(assessment_scores) / len(assessment_scores), 2
            ),
            "weight": weights["assessments"]
        }

    # 4. Interview score - completed sessions only
    interviews = InterviewSession.query.filter_by(
        student_id=student_id,
        status="completed"
    ).all()

    if interviews:
        interview_scores = [
            max(0, min(float(item.average_score or 0), 100))
            for item in interviews
        ]

        components["interviews"] = {
            "score": round(
                sum(interview_scores) / len(interview_scores), 2
            ),
            "weight": weights["interviews"]
        }

    # 5. Resume preparation score
    resume = (
        Resume.query
        .filter_by(student_id=student_id)
        .order_by(Resume.uploaded_at.desc())
        .first()
    )

    if resume:
        resume_score = (
            100 if resume.extracted_text and resume.extracted_text.strip()
            else 50
        )

        components["resume"] = {
            "score": resume_score,
            "weight": weights["resume"]
        }

    # Calculate weighted average using available components only
    if not components:
        return {
            "score": None,
            "status": "insufficient_data",
            "components": {},
            "available_weight": 0
        }

    available_weight = sum(
        item["weight"] for item in components.values()
    )

    weighted_total = sum(
        item["score"] * item["weight"]
        for item in components.values()
    )

    readiness_score = round(weighted_total / available_weight, 1)

    if readiness_score >= 80:
        status = "Excellent"
    elif readiness_score >= 60:
        status = "Good"
    elif readiness_score >= 40:
        status = "Developing"
    else:
        status = "Needs Improvement"

    return {
        "score": readiness_score,
        "status": status,
        "components": components,
        "available_weight": available_weight
    }


@dashboard_bp.route("/", methods=["GET"])
@jwt_required()
def get_student_dashboard():

    try:
        student_id = int(get_jwt_identity())

        student = db.session.get(Student, student_id)

        if not student:
            return jsonify({
                "status": "error",
                "message": "Student not found."
            }), 404

        # Get student's skills
        student_skills = (
            db.session.query(Skill)
            .join(
                StudentSkill,
                StudentSkill.skill_id == Skill.id
            )
            .filter(StudentSkill.student_id == student_id)
            .all()
        )

        # Calculate placement readiness
        placement_readiness = calculate_placement_readiness(
            student_id,
            student
        )

        # Fetch live Adzuna job count
        try:
            adzuna_data = search_jobs(
                keyword="jobs",
                location="Bengaluru",
                country="in",
                page=1,
                results_per_page=1
            )

            total_live_jobs = int(adzuna_data.get("count", 0))

        except Exception:
            current_app.logger.exception(
                "Unable to fetch live Adzuna job count for Bengaluru"
            )
            total_live_jobs = None

        # Get stored jobs
        jobs = JobOpportunity.query.all()

        recommended_jobs = []
        explore_opportunities = []
        missing_skill_counter = Counter()

        total_match_percentage = 0
        matched_jobs_count = 0

        for job in jobs:

            result = calculate_skill_match(student_id, job.id)

            match_percentage = result["match_percentage"]

            total_match_percentage += match_percentage
            matched_jobs_count += 1

            missing_skill_counter.update(result["missing_skills"])

            company = db.session.get(Company, job.company_id)

            job_data = {
                "job_id": job.id,
                "job_title": job.job_title,
                "company": company.company_name if company else None,
                "location": job.location,
                "job_type": job.job_type,
                "match_percentage": match_percentage,
                "matched_skills": result["matched_skills"],
                "missing_skills": result["missing_skills"],
                "application_url": job.application_url
            }

            explore_opportunities.append(job_data)

            if is_valid_application_url(job.application_url):
                recommended_jobs.append(job_data)

        recommended_jobs.sort(
            key=lambda job: job["match_percentage"],
            reverse=True
        )

        explore_opportunities.sort(
            key=lambda job: job["match_percentage"],
            reverse=True
        )

        average_match = (
            round(total_match_percentage / matched_jobs_count, 2)
            if matched_jobs_count > 0
            else 0
        )

        top_missing_skills = [
            {"skill": skill, "job_count": count}
            for skill, count in missing_skill_counter.most_common(5)
        ]

        return jsonify({

            "status": "success",

            "student": {
                "id": student.id,
                "name": student.full_name,
                "branch": student.branch,
                "semester": student.semester,
                "cgpa": (
                    float(student.cgpa)
                    if student.cgpa is not None
                    else None
                )
            },

            "dashboard_statistics": {

                "total_student_skills": len(student_skills),

                "total_job_opportunities": total_live_jobs,
                "total_live_jobs": total_live_jobs,

                "average_job_match_percentage": average_match,

                "total_recommended_jobs": len(recommended_jobs),

                "placement_readiness_score": placement_readiness["score"],
                "placement_readiness_status": placement_readiness["status"],
                "placement_readiness_components": placement_readiness["components"],
                "placement_readiness_available_weight": placement_readiness["available_weight"]
            },

            "student_skills": [
                skill.skill_name for skill in student_skills
            ],

            "top_missing_skills": top_missing_skills,

            "recommended_jobs": recommended_jobs[:5],

            "explore_opportunities": explore_opportunities

        }), 200

    except (TypeError, ValueError):

        return jsonify({
            "status": "error",
            "message": "Invalid student identity in authentication token."
        }), 401

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Student dashboard loading failed"
        )

        return jsonify({
            "status": "error",
            "message": "Unable to load student dashboard."
        }), 500
