
from app.models.student_skill import StudentSkill
from app.models.opportunity_skill import OpportunitySkill
from app.models.skill import Skill


def calculate_skill_match(student_id, opportunity_id):
    """
    Compare a student's skills with the skills required
    for a particular job opportunity.
    """

    # Retrieve student skills
    student_skills = (
        Skill.query
        .join(
            StudentSkill,
            StudentSkill.skill_id == Skill.id
        )
        .filter(
            StudentSkill.student_id == student_id
        )
        .all()
    )

    # Retrieve required opportunity skills
    required_skills = (
        Skill.query
        .join(
            OpportunitySkill,
            OpportunitySkill.skill_id == Skill.id
        )
        .filter(
            OpportunitySkill.opportunity_id == opportunity_id
        )
        .all()
    )

    # Normalize skill names
    student_skill_names = {
        skill.skill_name.strip().lower()
        for skill in student_skills
        if skill.skill_name
    }

    required_skill_names = {
        skill.skill_name.strip().lower()
        for skill in required_skills
        if skill.skill_name
    }

    # Find matched skills
    matched_skills = (
        student_skill_names & required_skill_names
    )

    # Find missing skills
    missing_skills = (
        required_skill_names - student_skill_names
    )

    # Calculate percentage
    total_required = len(required_skill_names)

    if total_required == 0:

        match_percentage = 0

    else:

        match_percentage = round(
            (len(matched_skills) / total_required) * 100,
            2
        )

    return {

        "student_id": student_id,

        "opportunity_id": opportunity_id,

        "match_percentage": match_percentage,

        "total_student_skills": len(student_skill_names),

        "total_required_skills": total_required,

        "matched_skills": sorted(matched_skills),

        "missing_skills": sorted(missing_skills),

        "total_matched": len(matched_skills),

        "total_missing": len(missing_skills)

    }
