
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity

from app.extensions import db
from app.models.skill_gap_analysis import SkillGapAnalysis
from app.models.job_opportunity import JobOpportunity
from app.services.learning_recommender import (
    generate_learning_recommendations
)

skill_gap_bp = Blueprint(
    "skill_gap",
    __name__,
    url_prefix="/api/skill-gap"
)


def create_weekly_roadmap(recommendations):
    """
    Divide missing skills into a personalized 4-week roadmap.
    Each skill is a separate task with learning topics and resources.
    """

    recommendations = recommendations or []
    weeks = [
        {
            "week": 1,
            "title": "Week 1 - Fundamentals",
            "tasks": []
        },
        {
            "week": 2,
            "title": "Week 2 - Core Concepts",
            "tasks": []
        },
        {
            "week": 3,
            "title": "Week 3 - Practical Learning",
            "tasks": []
        },
        {
            "week": 4,
            "title": "Week 4 - Practice and Revision",
            "tasks": []
        }
    ]

    if not recommendations:
        return weeks

    for index, item in enumerate(recommendations):
        week_index = index % 4

        task = {
            "task_id": f"skill-{index + 1}",
            "skill": item.get("missing_skill", "Skill"),
            "topics": item.get("topics_to_learn", []),
            "difficulty": item.get("difficulty_level"),
            "resource": item.get("learning_resource"),
            "resource_url": item.get("resource_url"),
            "completed": False
        }

        weeks[week_index]["tasks"].append(task)

    return weeks


def calculate_roadmap_progress(roadmap):
    total_tasks = 0
    completed_tasks = 0

    for week in roadmap:
        for task in week.get("tasks", []):
            total_tasks += 1

            if task.get("completed") is True:
                completed_tasks += 1

    percentage = (
        round((completed_tasks / total_tasks) * 100, 2)
        if total_tasks else 0
    )

    return {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "remaining_tasks": total_tasks - completed_tasks,
        "progress_percentage": percentage
    }


def format_analysis(analysis, opportunity=None):
    recommendations = analysis.recommendations or []
    roadmap = analysis.learning_roadmap or []

    return {
        "id": analysis.id,
        "student_id": analysis.student_id,
        "opportunity_id": analysis.opportunity_id,
        "job_title": (
            opportunity.job_title if opportunity else "Job not available"
        ),
        "location": (
            opportunity.location if opportunity else None
        ),
        "job_type": (
            opportunity.job_type if opportunity else None
        ),
        "match_percentage": analysis.match_percentage,
        "matched_skills": analysis.matched_skills,
        "missing_skills": analysis.missing_skills,
        "recommendations": recommendations,
        "learning_roadmap": roadmap,
        "roadmap_progress": calculate_roadmap_progress(roadmap),
        "created_at": analysis.created_at.isoformat()
    }


# =====================================================
# 1. SAVE SKILL GAP ANALYSIS
# POST /api/skill-gap/save
# =====================================================

@skill_gap_bp.route("/save", methods=["POST"])
@jwt_required()
def save_skill_gap_analysis():
    try:
        student_id = int(get_jwt_identity())
        data = request.get_json()

        if not data:
            return jsonify({
                "status": "error",
                "message": "Request data is required."
            }), 400

        opportunity_id = data.get("opportunity_id")
        match_percentage = data.get("match_percentage")
        matched_skills = data.get("matched_skills")
        missing_skills = data.get("missing_skills")
        recommendations = data.get("recommendations")

        if opportunity_id is None or match_percentage is None:
            return jsonify({
                "status": "error",
                "message": "Opportunity ID and match percentage are required."
            }), 400

        if not isinstance(matched_skills, list):
            return jsonify({
                "status": "error",
                "message": "Matched skills must be a list."
            }), 400

        if not isinstance(missing_skills, list):
            return jsonify({
                "status": "error",
                "message": "Missing skills must be a list."
            }), 400

        if not isinstance(recommendations, list):
            return jsonify({
                "status": "error",
                "message": "Recommendations must be a list."
            }), 400

        opportunity_id = int(opportunity_id)
        match_percentage = float(match_percentage)

        if opportunity_id <= 0 or not 0 <= match_percentage <= 100:
            return jsonify({
                "status": "error",
                "message": "Invalid opportunity ID or match percentage."
            }), 400

        opportunity = db.session.get(
            JobOpportunity,
            opportunity_id
        )

        if not opportunity:
            return jsonify({
                "status": "error",
                "message": "Selected job opportunity not found."
            }), 404

        roadmap = create_weekly_roadmap(recommendations)

        analysis = SkillGapAnalysis(
            student_id=student_id,
            opportunity_id=opportunity_id,
            match_percentage=match_percentage,
            matched_skills=matched_skills,
            missing_skills=missing_skills,
            recommendations=recommendations,
            learning_roadmap=roadmap
        )

        db.session.add(analysis)
        db.session.commit()

        return jsonify({
            "status": "success",
            "message": "Skill gap analysis and weekly roadmap saved!",
            "analysis": format_analysis(analysis, opportunity)
        }), 201

    except (TypeError, ValueError):
        db.session.rollback()
        return jsonify({
            "status": "error",
            "message": "Invalid analysis data."
        }), 400

    except Exception:
        db.session.rollback()

        import logging
        logging.exception("Failed to save skill gap analysis")

        return jsonify({
            "status": "error",
            "message": "Unable to save skill gap analysis."
        }), 500


# =====================================================
# 2. GET SAVED ANALYSIS HISTORY
# GET /api/skill-gap/history
# =====================================================

@skill_gap_bp.route("/history", methods=["GET"])
@jwt_required()
def get_skill_gap_history():
    try:
        student_id = int(get_jwt_identity())

        analyses = (
            SkillGapAnalysis.query
            .filter_by(student_id=student_id)
            .order_by(SkillGapAnalysis.created_at.desc())
            .all()
        )

        history = []

        for analysis in analyses:
            opportunity = db.session.get(
                JobOpportunity,
                analysis.opportunity_id
            )

            history.append(
                format_analysis(analysis, opportunity)
            )

        return jsonify({
            "status": "success",
            "total_analyses": len(history),
            "analyses": history
        }), 200

    except Exception:
        import logging
        logging.exception("Failed to retrieve skill gap history")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve analysis history."
        }), 500


# =====================================================
# 3. GET ONE SAVED ANALYSIS
# GET /api/skill-gap/history/<analysis_id>
# =====================================================

@skill_gap_bp.route(
    "/history/<int:analysis_id>",
    methods=["GET"]
)
@jwt_required()
def get_single_skill_gap_analysis(analysis_id):
    try:
        student_id = int(get_jwt_identity())

        analysis = SkillGapAnalysis.query.filter_by(
            id=analysis_id,
            student_id=student_id
        ).first()

        if not analysis:
            return jsonify({
                "status": "error",
                "message": "Analysis not found."
            }), 404

        opportunity = db.session.get(
            JobOpportunity,
            analysis.opportunity_id
        )

        return jsonify({
            "status": "success",
            "analysis": format_analysis(analysis, opportunity)
        }), 200

    except Exception:
        import logging
        logging.exception("Failed to retrieve skill gap analysis")

        return jsonify({
            "status": "error",
            "message": "Unable to retrieve analysis."
        }), 500


# =====================================================
# 4. UPDATE WEEKLY ROADMAP TASK
# PUT /api/skill-gap/<analysis_id>/roadmap/<task_id>
# =====================================================

@skill_gap_bp.route(
    "/<int:analysis_id>/roadmap/<task_id>",
    methods=["PUT"]
)
@jwt_required()
def update_roadmap_task(analysis_id, task_id):
    try:
        student_id = int(get_jwt_identity())
        data = request.get_json() or {}

        completed = data.get("completed")

        if not isinstance(completed, bool):
            return jsonify({
                "status": "error",
                "message": "Completed must be true or false."
            }), 400

        analysis = SkillGapAnalysis.query.filter_by(
            id=analysis_id,
            student_id=student_id
        ).first()

        if not analysis:
            return jsonify({
                "status": "error",
                "message": "Analysis not found."
            }), 404

        roadmap = analysis.learning_roadmap or []
        task_found = False

        for week in roadmap:
            for task in week.get("tasks", []):
                if task.get("task_id") == task_id:
                    task["completed"] = completed
                    task_found = True
                    break

            if task_found:
                break

        if not task_found:
            return jsonify({
                "status": "error",
                "message": "Roadmap task not found."
            }), 404

        # Mark JSON field as modified for SQLAlchemy.
        from sqlalchemy.orm.attributes import flag_modified
        flag_modified(analysis, "learning_roadmap")

        db.session.commit()

        progress = calculate_roadmap_progress(roadmap)

        return jsonify({
            "status": "success",
            "message": "Roadmap progress updated.",
            "roadmap_progress": progress,
            "learning_roadmap": roadmap
        }), 200

    except Exception:
        db.session.rollback()

        import logging
        logging.exception("Failed to update roadmap task")

        return jsonify({
            "status": "error",
            "message": "Unable to update roadmap progress."
        }), 500
