
from flask import Blueprint, jsonify, request, current_app
from flask_jwt_extended import jwt_required, get_jwt_identity
from sqlalchemy import func

from app.extensions import db
from app.models.company import Company
from app.models.job_opportunity import JobOpportunity

from app.services.adzuna_service import search_jobs
from app.services.job_skill_extractor import save_opportunity_skills
from app.services.skill_matcher import calculate_skill_match
from app.services.learning_recommender import (
    generate_learning_recommendations
)


jobs_bp = Blueprint(
    "jobs",
    __name__,
    url_prefix="/api/jobs"
)


# =====================================================
# 1. SEVEN IT JOB CATEGORIES
# =====================================================

IT_JOB_CATEGORIES = {
    "Software Development": [
        "software developer",
        "software engineer",
        "python developer",
        "java developer",
        "full stack developer",
        "frontend developer",
        "backend developer",
        "web developer",
        "react developer",
        "node.js developer",
        "android developer",
        "ios developer",
        ".net developer",
        "php developer"
    ],

    "AI & Data Science": [
        "AI engineer",
        "artificial intelligence engineer",
        "machine learning engineer",
        "data scientist",
        "data analyst",
        "data engineer",
        "deep learning engineer",
        "NLP engineer",
        "computer vision engineer"
    ],

    "Cybersecurity": [
        "cybersecurity analyst",
        "SOC analyst",
        "security engineer",
        "penetration tester",
        "ethical hacker",
        "information security analyst",
        "network security engineer",
        "application security engineer"
    ],

    "Cloud & DevOps": [
        "cloud engineer",
        "AWS engineer",
        "Azure engineer",
        "DevOps engineer",
        "site reliability engineer",
        "cloud support engineer",
        "platform engineer",
        "infrastructure engineer"
    ],

    "Testing & QA": [
        "QA engineer",
        "software tester",
        "automation test engineer",
        "SDET",
        "Selenium tester",
        "quality assurance engineer",
        "manual testing engineer",
        "performance test engineer"
    ],

    "Database & Networking": [
        "SQL developer",
        "database administrator",
        "database engineer",
        "MySQL developer",
        "PostgreSQL developer",
        "network engineer",
        "system administrator",
        "network administrator"
    ],

    "Other IT Roles": [
        "UI UX designer",
        "UI designer",
        "UX designer",
        "IoT developer",
        "blockchain developer",
        "technical support engineer",
        "IT support engineer",
        "embedded software engineer",
        "firmware engineer",
        "RPA developer",
        "technical writer"
    ]
}


IT_ROLE_KEYWORDS = tuple(
    keyword.lower()
    for keywords in IT_JOB_CATEGORIES.values()
    for keyword in keywords
)


# Available location options
JOB_LOCATIONS = [
    "Bengaluru, Karnataka",
    "Mumbai, Maharashtra",
    "Pune, Maharashtra",
    "Hyderabad, Telangana",
    "Chennai, Tamil Nadu",
    "New Delhi, Delhi",
    "Noida, Uttar Pradesh",
    "Gurugram, Haryana",
    "Kolkata, West Bengal",
    "Ahmedabad, Gujarat",
    "Kochi, Kerala",
    "Jaipur, Rajasthan",
    "Coimbatore, Tamil Nadu",
    "Indore, Madhya Pradesh",
    "Chandigarh",
    "Thiruvananthapuram, Kerala"
]


# =====================================================
# 2. HELPER FUNCTIONS
# =====================================================

def is_it_job(title):
    """Check whether a job belongs to a supported IT role."""

    normalized_title = (title or "").strip().lower()

    if not normalized_title:
        return False

    return any(
        keyword in normalized_title
        for keyword in IT_ROLE_KEYWORDS
    )


def get_job_category(title):
    """Identify the IT category of a job."""

    normalized_title = (title or "").strip().lower()

    for category, keywords in IT_JOB_CATEGORIES.items():

        if any(
            keyword.lower() in normalized_title
            for keyword in keywords
        ):
            return category

    return "Other IT Roles"


def get_all_job_roles():
    """Return all configured IT job roles."""

    roles = []

    for keywords in IT_JOB_CATEGORIES.values():
        roles.extend(keywords)

    return list(dict.fromkeys(roles))


def normalize_location(location):
    """
    Convert all-location selections into None
    so Adzuna searches across India.
    """

    if not location:
        return None

    location = location.strip()

    if location.lower() in (
        "all",
        "all india",
        "all locations",
        "india"
    ):
        return None

    return location


def get_company(company_name):
    """Find an existing company or create a new one."""

    company = Company.query.filter(
        func.lower(Company.company_name)
        == company_name.lower()
    ).first()

    if not company:

        company = Company(
            company_name=company_name
        )

        db.session.add(company)
        db.session.flush()

    return company


def find_existing_job(company_id, title, location):
    """Find an existing Adzuna job to avoid duplicates."""

    return JobOpportunity.query.filter(
        JobOpportunity.company_id == company_id,

        func.lower(JobOpportunity.job_title)
        == title.lower(),

        func.lower(
            func.coalesce(
                JobOpportunity.location,
                ""
            )
        ) == location.lower(),

        JobOpportunity.source == "Adzuna"

    ).first()


def format_job(job, company_name, required_skills):
    """Format a job for the frontend."""

    return {
        "job_id": job.id,
        "id": job.id,
        "job_title": job.job_title,
        "title": job.job_title,
        "company": company_name,
        "location": job.location,
        "job_type": job.job_type,
        "application_url": job.application_url,
        "source": "Adzuna",
        "category": get_job_category(job.job_title),
        "required_skills": required_skills
    }


# =====================================================
# 3. LOAD JOB CATEGORIES AND LOCATIONS
# GET /api/jobs/filters
# =====================================================

@jobs_bp.route("/filters", methods=["GET"])
@jwt_required()
def get_live_job_filters():

    try:

        categories = list(IT_JOB_CATEGORIES.keys())
        roles = get_all_job_roles()

        return jsonify({

            "status": "success",

            "source": "Adzuna Live API",

            "categories": categories,

            "role_options": IT_JOB_CATEGORIES,

            "roles": roles,

            "locations": JOB_LOCATIONS,

            "total_categories": len(categories),

            "total_roles": len(roles),

            "total_locations": len(JOB_LOCATIONS)

        }), 200

    except Exception:

        current_app.logger.exception(
            "Unable to load IT job categories"
        )

        return jsonify({

            "status": "error",

            "message": "Unable to load job categories."

        }), 500


# =====================================================
# 4. FETCH LIVE JOBS FROM ADZUNA
# GET /api/jobs/fetch
# =====================================================

@jobs_bp.route("/fetch", methods=["GET"])
@jwt_required()
def fetch_and_save_jobs():

    keyword = (
        request.args.get("keyword", "")
        .strip()
    )

    category = (
        request.args.get("category", "")
        .strip()
    )

    # Read the selected location.
    # All India becomes None.
    selected_location = request.args.get(
        "location",
        "All"
    )

    location = normalize_location(selected_location)

    country = "in"

    try:

        page = int(
            request.args.get("page", 1)
        )

        results_per_page = int(
            request.args.get("results_per_page", 20)
        )

        # Validate category
        if category and category not in IT_JOB_CATEGORIES:

            return jsonify({

                "status": "error",

                "message": "Invalid IT job category."

            }), 400

        # Validate keyword
        if not keyword:

            return jsonify({

                "status": "error",

                "message": "Please select a job role."

            }), 400

        # Validate that the role belongs to the category
        if (
            category
            and keyword.lower()
            not in [
                role.lower()
                for role in IT_JOB_CATEGORIES[category]
            ]
        ):

            return jsonify({

                "status": "error",

                "message": (
                    "The selected job role does not "
                    "belong to this category."
                )

            }), 400

        if page < 1:

            return jsonify({

                "status": "error",

                "message": "Page must be greater than zero."

            }), 400

        if not 1 <= results_per_page <= 50:

            return jsonify({

                "status": "error",

                "message": (
                    "Results per page must be between 1 and 50."
                )

            }), 400

        # Fetch jobs from Adzuna.
        # For All India, location=None means no 'where' filter.
        data = search_jobs(

            keyword=keyword,

            location=location,

            country=country,

            page=page,

            results_per_page=results_per_page

        )

        returned_jobs = []

        seen_job_ids = set()

        new_jobs_saved = 0
        duplicate_count = 0
        skipped_count = 0
        total_required_skills_found = 0

        for job in data.get("results", []):

            title = (
                job.get("title") or ""
            ).strip()

            description = (
                job.get("description") or ""
            ).strip()

            company_name = (
                (job.get("company") or {}).get(
                    "display_name"
                ) or ""
            ).strip()

            job_location = (
                (job.get("location") or {}).get(
                    "display_name"
                ) or ""
            ).strip()

            application_url = job.get("redirect_url")

            # Only supported IT jobs
            if not is_it_job(title):

                skipped_count += 1
                continue

            # For city searches, Adzuna applies the
            # location filter through the API request.
            # Do not apply a Bengaluru-only restriction.

            if not company_name or not description:

                skipped_count += 1
                continue

            # Find or create company
            company = get_company(company_name)

            # Find existing job
            existing_job = find_existing_job(
                company.id,
                title,
                job_location
            )

            if existing_job:

                duplicate_count += 1

                # Update description if a longer one is returned
                if len(description) > len(
                    existing_job.job_description or ""
                ):

                    existing_job.job_description = description

                if application_url:
                    existing_job.application_url = application_url

                extracted_skills = save_opportunity_skills(
                    existing_job.id,
                    existing_job.job_description or description
                )

                total_required_skills_found += len(
                    extracted_skills
                )

                if existing_job.id not in seen_job_ids:

                    returned_jobs.append(
                        format_job(
                            existing_job,
                            company.company_name,
                            extracted_skills
                        )
                    )

                    seen_job_ids.add(existing_job.id)

                continue

            # Get job type
            job_type = (
                job.get("contract_time")
                or job.get("contract_type")
            )

            # Create new job
            new_job = JobOpportunity(

                company_id=company.id,

                job_title=title,

                job_description=description,

                location=job_location,

                job_type=job_type,

                application_url=application_url,

                source="Adzuna"

            )

            db.session.add(new_job)
            db.session.flush()

            # Extract skills
            extracted_skills = save_opportunity_skills(
                new_job.id,
                new_job.job_description
            )

            total_required_skills_found += len(
                extracted_skills
            )

            new_jobs_saved += 1

            returned_jobs.append(
                format_job(
                    new_job,
                    company.company_name,
                    extracted_skills
                )
            )

            seen_job_ids.add(new_job.id)

        # Save database records
        db.session.commit()

        return jsonify({

            "status": "success",

            "source": "Adzuna Live API",

            "category": category or "All IT Categories",

            "keyword": keyword,

            "location": location or "All India",

            "total_jobs_received": len(
                data.get("results", [])
            ),

            "new_jobs_saved": new_jobs_saved,

            "duplicates_skipped": duplicate_count,

            "invalid_jobs_skipped": skipped_count,

            "total_jobs_returned": len(returned_jobs),

            "total_required_skills_found":
                total_required_skills_found,

            "jobs": returned_jobs

        }), 200

    except ValueError:

        db.session.rollback()

        return jsonify({

            "status": "error",

            "message": (
                "Invalid page or results-per-page value."
            )

        }), 400

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Adzuna job fetching or saving failed"
        )

        return jsonify({

            "status": "error",

            "message": (
                "Unable to fetch jobs from Adzuna. "
                "Check the backend terminal."
            )

        }), 500


# =====================================================
# 5. EXTRACT SKILLS FROM EXISTING IT JOBS
# POST /api/jobs/extract-skills
# =====================================================

@jobs_bp.route("/extract-skills", methods=["POST"])
@jwt_required()
def extract_skills_for_existing_jobs():

    try:

        jobs = JobOpportunity.query.all()

        processed_jobs = 0
        total_skills_found = 0
        jobs_without_skills = 0

        for job in jobs:

            if not is_it_job(job.job_title):
                continue

            # No Bengaluru-only restriction.
            # Process IT jobs from every location.

            extracted_skills = save_opportunity_skills(
                job.id,
                job.job_description or ""
            )

            processed_jobs += 1

            total_skills_found += len(
                extracted_skills
            )

            if not extracted_skills:
                jobs_without_skills += 1

        db.session.commit()

        return jsonify({

            "status": "success",

            "jobs_processed": processed_jobs,

            "total_skills_found": total_skills_found,

            "jobs_without_skills": jobs_without_skills,

            "message": (
                "Skill extraction completed for IT jobs "
                "across all locations."
            )

        }), 200

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Existing job skill extraction failed"
        )

        return jsonify({

            "status": "error",

            "message": (
                "Unable to extract skills from existing jobs."
            )

        }), 500


# =====================================================
# 6. MATCH STUDENT SKILLS WITH JOB REQUIREMENTS
# GET /api/jobs/match/<opportunity_id>
# =====================================================

@jobs_bp.route("/match/<int:opportunity_id>", methods=["GET"])
@jwt_required()
def match_student_with_job(opportunity_id):

    try:

        student_id = int(
            get_jwt_identity()
        )

        opportunity = db.session.get(
            JobOpportunity,
            opportunity_id
        )

        if not opportunity:

            return jsonify({

                "status": "error",

                "message": "Job opportunity not found."

            }), 404

        # Accept supported IT jobs from any location.
        if not is_it_job(opportunity.job_title):

            return jsonify({

                "status": "error",

                "message": (
                    "Only supported IT jobs can be analyzed."
                )

            }), 400

        # Extract job skills before matching
        extracted_skills = save_opportunity_skills(
            opportunity.id,
            opportunity.job_description or ""
        )

        db.session.commit()

        if not extracted_skills:

            return jsonify({

                "status": "error",

                "message": (
                    "No recognizable technical skills were found "
                    "in this job description. Try another listing "
                    "with a more detailed description."
                ),

                "opportunity_id": opportunity.id,

                "required_skills": []

            }), 422

        # Calculate student skill match
        result = calculate_skill_match(
            student_id,
            opportunity_id
        )

        # Generate learning recommendations
        learning_recommendations = (
            generate_learning_recommendations(
                result["missing_skills"]
            )
        )

        return jsonify({

            "status": "success",

            "job_title": opportunity.job_title,

            "opportunity_id": opportunity.id,

            "location": opportunity.location,

            "result": result,

            "learning_recommendations":
                learning_recommendations

        }), 200

    except (TypeError, ValueError):

        db.session.rollback()

        return jsonify({

            "status": "error",

            "message": "Invalid student identity."

        }), 401

    except Exception:

        db.session.rollback()

        current_app.logger.exception(
            "Student-job skill matching failed"
        )

        return jsonify({

            "status": "error",

            "message": "Unable to calculate skill match."

        }), 500
