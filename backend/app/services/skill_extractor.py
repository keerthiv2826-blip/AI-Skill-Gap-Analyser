
import re

from app.extensions import db
from app.models.skill import Skill
from app.models.student_skill import StudentSkill


# Technical and professional skills recognized from resumes
SKILL_KEYWORDS = [
    # Programming languages
    "Python", "Java", "JavaScript", "TypeScript",
    "C++", "C", "C#", "PHP", "Ruby", "Go",
    "Kotlin", "Swift", "R", "Dart",

    # Web and backend development
    "HTML", "CSS", "React", "Angular", "Vue.js",
    "Node.js", "Express.js", "Flask", "Django",
    "Spring Boot", "Hibernate", "Bootstrap",
    "REST APIs", "REST API", "API Development",
    "Git", "GitHub", "Visual Studio Code",
    "VS Code", "MATLAB",

    # Databases
    "SQL", "MySQL", "PostgreSQL", "MongoDB",
    "Oracle", "SQLite", "Database Management",
    "Database Design", "Redis",

    # Computer science concepts
    "Object Oriented Programming",
    "OOP",
    "Data Structures",
    "Algorithms",
    "Problem Solving",
    "Software Engineering",
    "Operating Systems",
    "Computer Networks",
    "Database Management Systems",
    "Design and Analysis of Algorithms",

    # AI and data science
    "Artificial Intelligence",
    "Machine Learning",
    "Deep Learning",
    "Natural Language Processing",
    "Computer Vision",
    "Data Science",
    "Data Analysis",
    "Pandas",
    "NumPy",
    "Matplotlib",
    "TensorFlow",
    "PyTorch",
    "Scikit-learn",

    # Cloud and DevOps
    "Cloud Computing",
    "AWS",
    "Microsoft Azure",
    "Google Cloud",
    "Docker",
    "Kubernetes",
    "Jenkins",
    "DevOps",
    "Linux",
    "Shell Scripting",

    # Cybersecurity
    "Cybersecurity",
    "Cyber Security",
    "Information Security",
    "Network Security",
    "Ethical Hacking",
    "Penetration Testing",
    "Wireshark",
    "Nmap",

    # Testing
    "Software Testing",
    "Manual Testing",
    "Automation Testing",
    "Selenium",
    "Postman",
    "PyTest",
    "API Testing",

    # General professional skills
    "Communication",
    "Leadership",
    "Teamwork",
    "Critical Thinking",
    "Time Management",
]


def extract_skills(text):
    """
    Extract only skills whose names actually appear
    in the supplied resume text.
    """

    if not text or not isinstance(text, str):
        return []

    found_skills = []
    normalized_text = text.lower()

    sorted_keywords = sorted(
        set(SKILL_KEYWORDS),
        key=len,
        reverse=True
    )

    for skill in sorted_keywords:

        pattern = (
            r"(?<!\w)"
            + re.escape(skill)
            + r"(?!\w)"
        )

        if re.search(pattern, normalized_text, re.IGNORECASE):

            if skill not in found_skills:
                found_skills.append(skill)

    return found_skills


def save_student_skills(student_id, extracted_skills):
    """
    Replace all existing skills for this student
    with skills extracted from the latest resume.
    """

    if not student_id:
        raise ValueError("Student ID is required.")

    if not isinstance(extracted_skills, list):
        raise ValueError("Extracted skills must be a list.")

    saved_skills = []

    try:

        # Remove all previous student-skill associations.
        # This also removes manually added skills, as requested.
        StudentSkill.query.filter_by(
            student_id=student_id
        ).delete(synchronize_session=False)

        # Remove duplicate skill names from extracted results.
        unique_skills = []
        seen = set()

        for skill_name in extracted_skills:

            if not isinstance(skill_name, str):
                continue

            skill_name = skill_name.strip()

            if not skill_name:
                continue

            normalized_name = skill_name.lower()

            if normalized_name not in seen:
                seen.add(normalized_name)
                unique_skills.append(skill_name)

        # Save only the newly extracted skills.
        for skill_name in unique_skills:

            skill = Skill.query.filter(
                db.func.lower(Skill.skill_name)
                == skill_name.lower()
            ).first()

            if not skill:

                skill = Skill(
                    skill_name=skill_name,
                    category="Technical"
                )

                db.session.add(skill)
                db.session.flush()

            student_skill = StudentSkill(
                student_id=student_id,
                skill_id=skill.id,
                proficiency_level=1
            )

            db.session.add(student_skill)

            saved_skills.append(skill.skill_name)

        db.session.commit()

        return saved_skills

    except Exception:

        db.session.rollback()
        raise
