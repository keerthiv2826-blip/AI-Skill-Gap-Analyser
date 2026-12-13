
from datetime import datetime, timezone

from app.extensions import db
from app.models.interview import InterviewSession, InterviewAnswer

from app.services.question_bank import get_questions
from app.services.answer_evaluator import evaluate_answer


# =====================================================
# 1. START INTERVIEW
# =====================================================

def start_interview(student_id, job_role, interview_mode, total_questions=5):
    """
    Create an interview session and save its questions.
    """

    if not isinstance(student_id, int) or student_id <= 0:
        raise ValueError("Invalid student ID.")

    if not isinstance(job_role, str) or not job_role.strip():
        raise ValueError("Job role is required.")

    if not isinstance(interview_mode, str) or not interview_mode.strip():
        raise ValueError("Interview mode is required.")

    if type(total_questions) is not int or not 1 <= total_questions <= 20:
        raise ValueError("Question count must be between 1 and 20.")

    job_role = job_role.strip()
    interview_mode = interview_mode.strip().lower()

    # Generate questions
    questions = get_questions(
        job_role,
        interview_mode,
        total_questions
    )

    if not questions:
        raise ValueError("No interview questions are available.")

    try:

        # Create interview session
        session = InterviewSession(
            student_id=student_id,
            job_role=job_role,
            interview_mode=interview_mode,
            total_questions=len(questions),
            answered_count=0,
            average_score=0,
            status="in_progress"
        )

        db.session.add(session)

        # Generate session ID
        db.session.flush()

        # Save all questions in MySQL
        for question in questions:

            interview_answer = InterviewAnswer(
                session_id=session.id,
                question_text=question["question"],
                difficulty=question["difficulty"],
                expected_answer=question["expected_answer"],
                detected_keywords=question["keywords"]
            )

            db.session.add(interview_answer)

        db.session.commit()

        return {
            "session_id": session.id,
            "job_role": session.job_role,
            "interview_mode": session.interview_mode,
            "total_questions": session.total_questions,
            "status": session.status
        }

    except Exception:
        db.session.rollback()
        raise


# =====================================================
# 2. GET INTERVIEW QUESTION
# =====================================================

def get_interview_question(session_id, student_id, question_number):
    """
    Retrieve one question belonging to the student's session.
    """

    session = InterviewSession.query.filter_by(
        id=session_id,
        student_id=student_id
    ).first()

    if not session:
        raise ValueError("Interview session not found.")

    if session.status != "in_progress":
        raise ValueError("This interview session is already completed.")

    if type(question_number) is not int or question_number < 1:
        raise ValueError("Invalid question number.")

    if question_number > session.total_questions:
        raise ValueError("Question number exceeds the session limit.")

    question = InterviewAnswer.query.filter_by(
        session_id=session_id
    ).order_by(
        InterviewAnswer.id.asc()
    ).offset(
        question_number - 1
    ).first()

    if not question:
        raise ValueError("No more questions available.")

    return {
        "question_id": question.id,
        "question_number": question_number,
        "total_questions": session.total_questions,
        "question": question.question_text,
        "difficulty": question.difficulty,
        "answered": question.answered_at is not None
    }


# =====================================================
# 3. SUBMIT AND EVALUATE ANSWER
# =====================================================

def submit_interview_answer(session_id, student_id, question_id, answer):
    """
    Evaluate and save a student's answer.
    """

    session = InterviewSession.query.filter_by(
        id=session_id,
        student_id=student_id
    ).first()

    if not session:
        raise ValueError("Interview session not found.")

    if session.status != "in_progress":
        raise ValueError("This interview session is already completed.")

    question = InterviewAnswer.query.filter_by(
        id=question_id,
        session_id=session_id
    ).first()

    if not question:
        raise ValueError("Question not found in this interview session.")

    if question.answered_at is not None:
        raise ValueError("This question has already been answered.")

    if not isinstance(answer, str) or not answer.strip():
        raise ValueError("Please enter your answer.")

    # Prepare question information for evaluation
    question_data = {
        "question": question.question_text,
        "keywords": question.detected_keywords or []
    }

    # Evaluate answer using the backend evaluator
    result = evaluate_answer(
        answer.strip(),
        question_data
    )

    try:

        # Save student's answer
        question.user_answer = answer.strip()

        question.clarity_score = result["clarity_score"]
        question.concept_score = result["concept_score"]
        question.structure_score = result["structure_score"]
        question.total_score = result["total_score"]

        question.feedback = result["feedback"]

        question.detected_keywords = result["detected_keywords"]

        question.answered_at = datetime.now(timezone.utc)

        # Update answered count
        session.answered_count += 1

        # Calculate average using all answered questions.
        # The current question is already included because
        # answered_at was assigned above.
        answered_questions = InterviewAnswer.query.filter(
            InterviewAnswer.session_id == session_id,
            InterviewAnswer.answered_at.isnot(None)
        ).all()

        scores = [
            item.total_score
            for item in answered_questions
            if item.total_score is not None
        ]

        session.average_score = (
            round(sum(scores) / len(scores), 2)
            if scores else 0
        )

        # Complete interview when all questions are answered
        if session.answered_count >= session.total_questions:

            session.status = "completed"

            session.completed_at = datetime.now(timezone.utc)

        db.session.commit()

        return {
            "question_id": question.id,

            "clarity_score": result["clarity_score"],

            "concept_score": result["concept_score"],

            "structure_score": result["structure_score"],

            "total_score": result["total_score"],

            "detected_keywords": result["detected_keywords"],

            "missing_keywords": result["missing_keywords"],

            "feedback": result["feedback"],

            "expected_answer": question.expected_answer,

            "answered_count": session.answered_count,

            "total_questions": session.total_questions,

            "average_score": session.average_score,

            "session_status": session.status
        }

    except Exception:
        db.session.rollback()
        raise


# =====================================================
# 4. GET INTERVIEW SUMMARY
# =====================================================

def get_interview_summary(session_id, student_id):
    """
    Get the summary of a student's interview.
    """

    session = InterviewSession.query.filter_by(
        id=session_id,
        student_id=student_id
    ).first()

    if not session:
        raise ValueError("Interview session not found.")

    answers = InterviewAnswer.query.filter_by(
        session_id=session_id
    ).order_by(
        InterviewAnswer.id.asc()
    ).all()

    results = []

    for item in answers:

        results.append({

            "question_id": item.id,

            "question": item.question_text,

            "difficulty": item.difficulty,

            "user_answer": item.user_answer,

            "score": item.total_score,

            "clarity_score": item.clarity_score,

            "concept_score": item.concept_score,

            "structure_score": item.structure_score,

            "feedback": item.feedback,

            "answered": item.answered_at is not None

        })

    return {

        "session_id": session.id,

        "job_role": session.job_role,

        "interview_mode": session.interview_mode,

        "total_questions": session.total_questions,

        "answered_count": session.answered_count,

        "average_score": session.average_score,

        "status": session.status,

        "started_at": session.started_at.isoformat() if session.started_at else None,

        "completed_at": session.completed_at.isoformat() if session.completed_at else None,

        "results": results

    }
