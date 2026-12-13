
from app.extensions import db
from app.models.skill import Skill
from app.models.opportunity_skill import OpportunitySkill
from app.services.skill_extractor import extract_skills


def save_opportunity_skills(opportunity_id, job_description):
    """
    Extract skills from a job description and save them
    in Skill and OpportunitySkill tables.
    """

    if not opportunity_id:
        raise ValueError("Opportunity ID is required.")

    if not job_description or not isinstance(job_description, str):
        return []

    extracted_skills = extract_skills(job_description) or []

    saved_skills = []

    for skill_name in extracted_skills:

        if not isinstance(skill_name, str):
            continue

        skill_name = skill_name.strip()

        if not skill_name:
            continue

        # Find existing skill without case sensitivity
        skill = Skill.query.filter(
            db.func.lower(Skill.skill_name) == skill_name.lower()
        ).first()

        # Create skill if it does not exist
        if not skill:

            skill = Skill(
                skill_name=skill_name,
                category="Technical"
            )

            db.session.add(skill)
            db.session.flush()

        # Check whether the opportunity already has this skill
        existing_link = OpportunitySkill.query.filter_by(
            opportunity_id=opportunity_id,
            skill_id=skill.id
        ).first()

        if not existing_link:

            opportunity_skill = OpportunitySkill(
                opportunity_id=opportunity_id,
                skill_id=skill.id
            )

            db.session.add(opportunity_skill)

        saved_skills.append(skill.skill_name)

    return list(dict.fromkeys(saved_skills))
