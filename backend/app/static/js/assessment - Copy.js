const API_URL = "https://opentdb.com/api.php";

let questions = [];
let currentQuestion = 0;
let userAnswers = [];
let selectedRole = "";
let selectedDifficulty = "";
let usingFallback = false;

// Fallback questions if the API is unavailable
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
        question: "Which data structure follows FIFO?",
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

// Decode HTML characters returned by the API
function decodeText(text) {
    const textarea = document.createElement("textarea");
    textarea.innerHTML = text;
    return textarea.value;
}

// Shuffle answer options
function shuffleArray(array) {
    const shuffled = [...array];

    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    return shuffled;
}

// Start assessment
async function startAssessment() {

    selectedRole = document.getElementById("jobRole").value;
    selectedDifficulty = document.getElementById("difficulty").value;

    const amount = Number(document.getElementById("questionCount").value);

    const startBtn = document.getElementById("startBtn");
    const message = document.getElementById("setupMessage");

    startBtn.disabled = true;
    startBtn.textContent = "Loading Questions...";
    message.textContent = "Fetching questions from the API. Please wait...";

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

        if (data.response_code !== 0 || !data.results.length) {
            throw new Error("No questions available for this difficulty.");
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

        message.textContent = "Questions loaded successfully!";

    } catch (error) {

        console.error("API Error:", error);

        questions = shuffleArray(fallbackQuestions)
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
            "API questions could not be loaded. Sample questions are being used.";
    }

    userAnswers = new Array(questions.length).fill(null);
    currentQuestion = 0;

    document.getElementById("roleTitle").textContent = selectedRole;

    document.getElementById("setupSection").classList.add("hidden");
    document.getElementById("resultSection").classList.add("hidden");
    document.getElementById("quizSection").classList.remove("hidden");

    renderQuestion();

    startBtn.disabled = false;
    startBtn.textContent = "Start Assessment";
}

// Display question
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

// Next question
function nextQuestion() {

    if (currentQuestion < questions.length - 1) {
        currentQuestion++;
        renderQuestion();
    }
}

// Previous question
function previousQuestion() {

    if (currentQuestion > 0) {
        currentQuestion--;
        renderQuestion();
    }
}

// Submit assessment
function submitAssessment() {

    const unanswered = userAnswers.filter(answer => answer === null).length;

    if (unanswered > 0) {
        const confirmSubmit = confirm(
            `You have ${unanswered} unanswered question(s). Submit anyway?`
        );

        if (!confirmSubmit) {
            return;
        }
    }

    let score = 0;

    questions.forEach((question, index) => {
        if (userAnswers[index] === question.correct_answer) {
            score++;
        }
    });

    const total = questions.length;
    const percentage = Math.round((score / total) * 100);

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

    saveAssessment(score, total, percentage);
}

// Show correct and wrong answers
function showReview() {

    const reviewContainer =
        document.getElementById("reviewContainer");

    reviewContainer.innerHTML = "<h3>Answer Review</h3>";

    questions.forEach((question, index) => {

        const userAnswer = userAnswers[index];
        const isCorrect = userAnswer === question.correct_answer;

        const reviewItem = document.createElement("div");
        reviewItem.className = "review-item";

        const heading = document.createElement("h4");
        heading.textContent = `${index + 1}. ${question.question}`;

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

// Save result in browser
function saveAssessment(score, total, percentage) {

    const history = JSON.parse(
        localStorage.getItem("assessmentHistory") || "[]"
    );

    const attempt = {
        role: selectedRole,
        difficulty: selectedDifficulty,
        score: score,
        total: total,
        percentage: percentage,
        date: new Date().toLocaleString(),
        source: usingFallback ? "Fallback questions" : "OpenTDB API"
    };

    history.push(attempt);

    localStorage.setItem(
        "assessmentHistory",
        JSON.stringify(history)
    );
}

// Restart assessment
function restartAssessment() {

    document.getElementById("resultSection").classList.add("hidden");
    document.getElementById("setupSection").classList.remove("hidden");

    document.getElementById("setupMessage").textContent = "";
}