
const API_URL = "https://opentdb.com/api.php";
const API_BASE_URL = "http://127.0.0.1:5000";

let questions = [];
let currentQuestion = 0;
let userAnswers = [];
let selectedRole = "";
let selectedDifficulty = "";
let usingFallback = false;
let isSubmitting = false;


// ==========================================
// FALLBACK QUESTIONS
// ==========================================

const fallbackQuestions = [
    {
        question: "What does HTML stand for?",
        correct_answer: "HyperText Markup Language",
        incorrect_answers: [
            "HighText Machine Language",
            "HyperTool Multi Language",
            "HomeText Markup Language"
        ],
        difficulty: "easy"
    },
    {
        question: "Which language is commonly used for web page styling?",
        correct_answer: "CSS",
        incorrect_answers: ["Python", "Java", "SQL"],
        difficulty: "easy"
    },
    {
        question: "Which of these is a programming language?",
        correct_answer: "Python",
        incorrect_answers: ["HTML", "CSS", "HTTP"],
        difficulty: "easy"
    },
    {
        question: "What data structure follows FIFO?",
        correct_answer: "Queue",
        incorrect_answers: ["Stack", "Tree", "Graph"],
        difficulty: "medium"
    },
    {
        question: "What does SQL stand for?",
        correct_answer: "Structured Query Language",
        incorrect_answers: [
            "Simple Question Language",
            "System Query Logic",
            "Structured Quick Language"
        ],
        difficulty: "medium"
    }
];


// ==========================================
// DECODE HTML CHARACTERS
// ==========================================

function decodeText(text) {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = text;
    return textarea.value;
}


// ==========================================
// SHUFFLE ARRAY
// ==========================================

function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));

        [shuffled[i], shuffled[j]] =
            [shuffled[j], shuffled[i]];
    }

    return shuffled;
}


// ==========================================
// START ASSESSMENT
// ==========================================

async function startAssessment() {

    selectedRole = document.getElementById("jobRole").value;
    selectedDifficulty = document.getElementById("difficulty").value;

    const amount = Number(
        document.getElementById("questionCount").value
    );

    const startBtn = document.getElementById("startBtn");
    const message = document.getElementById("setupMessage");

    startBtn.disabled = true;
    startBtn.textContent = "Loading Questions...";

    message.textContent =
        "Fetching questions from Open Trivia Database. Please wait...";

    try {

        const url = new URL(API_URL);

        url.searchParams.set("amount", amount);
        url.searchParams.set("category", "18");
        url.searchParams.set("difficulty", selectedDifficulty);
        url.searchParams.set("type", "multiple");

        const response = await fetch(url.toString());

        if (!response.ok) {
            throw new Error("API request failed.");
        }

        const data = await response.json();

        if (
            data.response_code !== 0 ||
            !data.results ||
            !data.results.length
        ) {
            throw new Error(
                "No questions available for this difficulty."
            );
        }

        questions = data.results.map(item => {

            const correct = decodeText(item.correct_answer);

            const options = shuffleArray([
                correct,
                ...item.incorrect_answers.map(decodeText)
            ]);

            return {
                question: decodeText(item.question),
                correct_answer: correct,
                options: options,
                difficulty: item.difficulty
            };
        });

        usingFallback = false;

        message.textContent =
            "Questions loaded successfully!";

    } catch (error) {

        console.error("OpenTDB API Error:", error);

        const fallbackPool = fallbackQuestions.filter(
            item => item.difficulty === selectedDifficulty
        );

        const availableQuestions = fallbackPool.length
            ? fallbackPool
            : fallbackQuestions;

        questions = shuffleArray(availableQuestions)
            .slice(0, amount)
            .map(item => ({
                ...item,
                options: shuffleArray([
                    item.correct_answer,
                    ...item.incorrect_answers
                ])
            }));

        usingFallback = true;

        message.textContent =
            `API unavailable. Using ${questions.length} sample questions.`;
    }

    userAnswers = new Array(questions.length).fill(null);
    currentQuestion = 0;
    isSubmitting = false;

    document.getElementById("roleTitle").textContent =
        selectedRole;

    document.getElementById("setupSection").classList.add("hidden");
    document.getElementById("resultSection").classList.add("hidden");
    document.getElementById("quizSection").classList.remove("hidden");

    document.getElementById("submitBtn").disabled = false;

    renderQuestion();

    startBtn.disabled = false;
    startBtn.textContent = "Start Assessment";
}


// ==========================================
// DISPLAY QUESTION
// ==========================================

function renderQuestion() {

    const question = questions[currentQuestion];

    document.getElementById("questionCounter").textContent =
        `Question ${currentQuestion + 1}/${questions.length}`;

    document.getElementById("questionText").textContent =
        question.question;

    document.getElementById("difficultyLabel").textContent =
        question.difficulty.toUpperCase();

    document.getElementById("progressBar").style.width =
        `${((currentQuestion + 1) / questions.length) * 100}%`;

    const optionsContainer =
        document.getElementById("optionsContainer");

    optionsContainer.innerHTML = "";

    question.options.forEach(option => {

        const optionElement = document.createElement("div");

        optionElement.className = "option";
        optionElement.textContent = option;

        if (userAnswers[currentQuestion] === option) {
            optionElement.classList.add("selected");
        }

        optionElement.addEventListener("click", () => {

            userAnswers[currentQuestion] = option;

            document.querySelectorAll(".option").forEach(item => {
                item.classList.remove("selected");
            });

            optionElement.classList.add("selected");
        });

        optionsContainer.appendChild(optionElement);
    });

    document.getElementById("previousBtn").disabled =
        currentQuestion === 0;

    if (currentQuestion === questions.length - 1) {

        document.getElementById("nextBtn").classList.add("hidden");
        document.getElementById("submitBtn").classList.remove("hidden");

    } else {

        document.getElementById("nextBtn").classList.remove("hidden");
        document.getElementById("submitBtn").classList.add("hidden");
    }
}


// ==========================================
// NEXT QUESTION
// ==========================================

function nextQuestion() {

    if (currentQuestion < questions.length - 1) {

        currentQuestion++;

        renderQuestion();
    }
}


// ==========================================
// PREVIOUS QUESTION
// ==========================================

function previousQuestion() {

    if (currentQuestion > 0) {

        currentQuestion--;

        renderQuestion();
    }
}


// ==========================================
// SUBMIT ASSESSMENT
// ==========================================

async function submitAssessment() {

    if (isSubmitting) {
        return;
    }

    if (!questions.length) {
        alert("Please start an assessment first.");
        return;
    }

    const unanswered = userAnswers.filter(
        answer => answer === null
    ).length;

    if (unanswered > 0) {

        const confirmSubmit = confirm(
            `You have ${unanswered} unanswered question(s). Submit anyway?`
        );

        if (!confirmSubmit) {
            return;
        }
    }

    isSubmitting = true;

    const submitBtn = document.getElementById("submitBtn");

    submitBtn.disabled = true;
    submitBtn.textContent = "Saving Result...";

    let score = 0;

    questions.forEach((question, index) => {

        if (userAnswers[index] === question.correct_answer) {
            score++;
        }
    });

    const total = questions.length;

    const percentage = Math.round(
        (score / total) * 100
    );

    // Display result
    document.getElementById("quizSection").classList.add("hidden");
    document.getElementById("resultSection").classList.remove("hidden");

    document.getElementById("resultRole").textContent =
        `${selectedRole} Assessment`;

    document.getElementById("scoreText").textContent =
        `${score}/${total}`;

    document.getElementById("percentageText").textContent =
        `${percentage}%`;

    document.getElementById("correctCount").textContent = score;
    document.getElementById("wrongCount").textContent = total - score;
    document.getElementById("totalCount").textContent = total;

    showReview();

    // Save result in Flask and MySQL
    try {

        await saveAssessment(score, total, percentage);

    } catch (error) {

        console.error("Assessment saving error:", error);

        alert(
            "Assessment completed, but database saving failed: " +
            error.message
        );

    } finally {

        submitBtn.disabled = false;
        submitBtn.textContent = "Submit Assessment";
        isSubmitting = false;
    }
}


// ==========================================
// SHOW ANSWER REVIEW
// ==========================================

function showReview() {

    const reviewContainer =
        document.getElementById("reviewContainer");

    reviewContainer.innerHTML = "<h3>Answer Review</h3>";

    questions.forEach((question, index) => {

        const userAnswer = userAnswers[index];

        const isCorrect =
            userAnswer === question.correct_answer;

        const reviewItem = document.createElement("div");

        reviewItem.className = "review-item";

        const heading = document.createElement("h4");

        heading.textContent =
            `${index + 1}. ${question.question}`;

        const yourAnswer = document.createElement("p");

        yourAnswer.textContent =
            `Your answer: ${userAnswer || "Not answered"}`;

        yourAnswer.className =
            isCorrect ? "correct-answer" : "wrong-answer";

        const correctAnswer = document.createElement("p");

        correctAnswer.textContent =
            `Correct answer: ${question.correct_answer}`;

        correctAnswer.className = "correct-answer";

        reviewItem.appendChild(heading);
        reviewItem.appendChild(yourAnswer);
        reviewItem.appendChild(correctAnswer);

        reviewContainer.appendChild(reviewItem);
    });
}


// ==========================================
// SAVE ASSESSMENT IN FLASK + MYSQL
// ==========================================

async function saveAssessment(score, total, percentage) {

    const token = sessionStorage.getItem("access_token");

    if (!token) {
        throw new Error(
            "Login session not found. Please log in again."
        );
    }

    const attempt = {

        skill: selectedRole,

        total_questions: total,

        correct_answers: score,

        wrong_answers: total - score
    };

    const response = await fetch(
        `${API_BASE_URL}/api/assessments/submit`,
        {
            method: "POST",

            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },

            body: JSON.stringify(attempt)
        }
    );

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("Invalid response received from Flask.");
    }

    if (response.status === 401) {
        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("student");

        window.location.replace("/");

        throw new Error(
            "Your login session expired. Please log in again."
        );
    }

    if (!response.ok || data.status !== "success") {

        throw new Error(
            data.message || "Unable to save assessment result."
        );
    }

    console.log(
        "Assessment saved successfully in MySQL:",
        data
    );

    // Save a local copy for existing frontend compatibility
    const history = JSON.parse(
        localStorage.getItem("assessmentHistory") || "[]"
    );

    const attemptHistory = {

        role: selectedRole,

        difficulty: selectedDifficulty,

        score: score,

        total: total,

        percentage: percentage,

        date: new Date().toLocaleString(),

        source: usingFallback
            ? "Fallback questions"
            : "OpenTDB API",

        database_id: data.assessment.id
    };

    history.push(attemptHistory);

    localStorage.setItem(
        "assessmentHistory",
        JSON.stringify(history)
    );

    alert("Assessment result saved successfully!");

    return data;
}


// ==========================================
// RESTART ASSESSMENT
// ==========================================

function restartAssessment() {

    document.getElementById("resultSection").classList.add("hidden");

    document.getElementById("setupSection").classList.remove("hidden");

    document.getElementById("setupMessage").textContent = "";

    document.getElementById("reviewContainer").innerHTML = "";

    document.getElementById("progressBar").style.width = "0%";

    questions = [];
    userAnswers = [];
    currentQuestion = 0;
    isSubmitting = false;
}
