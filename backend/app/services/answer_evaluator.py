
import re


def normalize_text(text):
    """Convert text to lowercase and remove punctuation."""
    text = text.lower()
    text = re.sub(r"[^a-z0-9+#.\s]", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def calculate_clarity_score(answer):
    """Evaluate answer depth using word count."""

    word_count = len(answer.split())

    if word_count < 5:
        return 10

    elif word_count < 15:
        return 30

    elif word_count < 30:
        return 50

    elif word_count < 60:
        return 75

    else:
        return 90


def calculate_concept_score(answer, keywords):
    """Calculate the percentage of expected concepts detected."""

    normalized_answer = normalize_text(answer)

    matched_keywords = []

    for keyword in keywords:
        normalized_keyword = normalize_text(keyword)

        if normalized_keyword and re.search(
            r"(?<!\w)" + re.escape(normalized_keyword) + r"(?!\w)",
            normalized_answer
        ):
            matched_keywords.append(keyword)

    if not keywords:
        score = 0
    else:
        score = round(
            (len(matched_keywords) / len(keywords)) * 100,
            2
        )

    return score, matched_keywords


def calculate_structure_score(answer):
    """Evaluate basic answer organization."""

    normalized_answer = normalize_text(answer)

    word_count = len(answer.split())

    if word_count < 10:
        return 10

    structure_indicators = [
        "first",
        "second",
        "finally",
        "because",
        "therefore",
        "for example",
        "such as",
        "in conclusion",
        "however",
        "also"
    ]

    detected = sum(
        1 for indicator in structure_indicators
        if indicator in normalized_answer
    )

    if detected >= 3:
        return 100

    elif detected == 2:
        return 80

    elif detected == 1:
        return 60

    else:
        return 30


def evaluate_answer(answer, question):
    """Evaluate an answer using rule-based scoring."""

    if not isinstance(answer, str) or not answer.strip():
        raise ValueError("Please enter an answer before submitting.")

    if not isinstance(question, dict):
        raise ValueError("Invalid interview question.")

    keywords = question.get("keywords", [])

    if not isinstance(keywords, list):
        raise ValueError("Invalid question keywords.")

    clarity_score = calculate_clarity_score(answer)

    concept_score, matched_keywords = calculate_concept_score(
        answer,
        keywords
    )

    structure_score = calculate_structure_score(answer)

    total_score = round(
        (
            clarity_score * 0.30
            + concept_score * 0.50
            + structure_score * 0.20
        ),
        2
    )

    missing_keywords = [
        keyword for keyword in keywords
        if keyword not in matched_keywords
    ]

    if total_score >= 85:
        feedback = "Excellent answer! You demonstrated strong concept understanding."

    elif total_score >= 70:
        feedback = "Good answer! Add more technical details to improve your response."

    elif total_score >= 50:
        feedback = "Fair answer. Try explaining more key concepts with examples."

    else:
        feedback = "Your answer needs improvement. Review the concepts and try again."

    if not missing_keywords:
        feedback += " All expected keywords were covered."
    else:
        feedback += " Concepts to improve: " + ", ".join(missing_keywords[:5]) + "."

    return {
        "clarity_score": clarity_score,
        "concept_score": concept_score,
        "structure_score": structure_score,
        "total_score": total_score,
        "detected_keywords": matched_keywords,
        "missing_keywords": missing_keywords,
        "feedback": feedback
    }
