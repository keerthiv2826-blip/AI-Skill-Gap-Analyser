
document.addEventListener("DOMContentLoaded", () => {

    // =====================================================
    // 1. CONFIGURATION AND STATE
    // =====================================================

    const API_BASE = "/api/interview";
    const TOKEN_KEY = "access_token";
    const TOTAL_QUESTIONS = 5;

    let currentMode = "technical";
    let currentRole = "Software Developer";

    let sessionId = null;
    let currentQuestion = null;
    let totalQuestions = TOTAL_QUESTIONS;

    let evaluations = {};
    let timerInterval = null;
    let timerSeconds = 120;
    let timerPaused = true;
    let isSubmitting = false;
    let isStarting = false;
    let isCompleted = false;


    // =====================================================
    // 2. HTML ELEMENTS
    // =====================================================

    const $ = id => document.getElementById(id);

    const roleSelect = $("roleSelect");
    const startInterviewBtn = $("startInterviewBtn");
    const modePills = document.querySelectorAll(".pill");

    const questionNumber = $("questionNumber");
    const difficultyBadge = $("difficultyBadge");
    const apiSourceBadge = $("apiSourceBadge");

    const questionText = $("questionText");
    const questionHint = $("questionHint");

    const userAnswer = $("userAnswer");
    const wordCount = $("wordCount");

    const feedbackPanel = $("feedbackPanel");

    const submitAnswerBtn = $("submitAnswerBtn");
    const nextQuestionBtn = $("nextQuestionBtn");

    const skipBtn = $("skipBtn");
    const refreshApiBtn = $("refreshApiBtn");
    const restartSessionBtn = $("restartSessionBtn");

    const answeredCount = $("answeredCount");
    const avgScore = $("avgScore");

    const roadmapList = $("roadmapList");

    const optionsBox = $("apiOptionsBox");
    const optionsGrid = $("apiOptionsGrid");

    const timerBox = $("timerBox");
    const timerDisplay = $("timerDisplay");
    const toggleTimerBtn = $("toggleTimerBtn");

    const requiredElements = [
        roleSelect,
        startInterviewBtn,
        questionNumber,
        difficultyBadge,
        apiSourceBadge,
        questionText,
        questionHint,
        userAnswer,
        wordCount,
        feedbackPanel,
        submitAnswerBtn,
        nextQuestionBtn,
        skipBtn,
        refreshApiBtn,
        restartSessionBtn,
        answeredCount,
        avgScore,
        roadmapList,
        timerBox,
        timerDisplay,
        toggleTimerBtn
    ];

    if (requiredElements.some(element => !element)) {
        console.error(
            "Interview Studio: Required HTML elements are missing."
        );
        return;
    }


    // =====================================================
    // 3. AUTHENTICATION AND API REQUESTS
    // =====================================================

    function getToken() {
        return sessionStorage.getItem(TOKEN_KEY);
    }

    async function apiRequest(url, options = {}) {

        const token = getToken();

        if (!token) {
            throw new Error(
                "Login session not found. Please log in again."
            );
        }

        const response = await fetch(url, {
            ...options,
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
                ...(options.headers || {})
            }
        });

        const data = await response.json().catch(() => ({}));

        if (response.status === 401) {
            sessionStorage.removeItem(TOKEN_KEY);

            alert("Your login session has expired. Please log in again.");

            window.location.href = "/";
            throw new Error("Authentication expired.");
        }

        if (!response.ok) {
            throw new Error(
                data.message || `Request failed (${response.status}).`
            );
        }

        return data;
    }


    // =====================================================
    // 4. MESSAGE AND LOADING HANDLING
    // =====================================================

    function showMessage(message, isError = false) {

        questionHint.textContent = message;

        questionHint.style.color = isError
            ? "#d94b4b"
            : "#4263eb";
    }

    function setLoading(isLoading) {

        startInterviewBtn.disabled = isLoading;
        refreshApiBtn.disabled = isLoading;
        restartSessionBtn.disabled = isLoading;

        roleSelect.disabled = isLoading;

        modePills.forEach(button => {
            button.disabled = isLoading;
        });
    }


    // =====================================================
    // 5. START INTERVIEW
    // =====================================================

    async function startInterview() {

        if (isStarting || isSubmitting) {
            return;
        }

        isStarting = true;

        clearInterval(timerInterval);

        timerPaused = true;
        timerSeconds = currentMode === "rapid" ? 45 : 120;

        updateTimerDisplay();
        toggleTimerBtn.textContent = "Resume";
        timerBox.classList.remove("warning");

        sessionId = null;
        currentQuestion = null;

        evaluations = {};

        isCompleted = false;

        currentRole = roleSelect.value;
        totalQuestions = TOTAL_QUESTIONS;

        userAnswer.value = "";
        userAnswer.disabled = true;

        feedbackPanel.classList.add("hidden");

        submitAnswerBtn.disabled = true;
        submitAnswerBtn.textContent = "Evaluate Answer ✨";

        nextQuestionBtn.disabled = true;
        nextQuestionBtn.textContent = "Next Question →";

        skipBtn.disabled = true;

        questionText.textContent = "Starting your interview...";
        questionNumber.textContent = "Loading...";
        difficultyBadge.textContent = currentMode.toUpperCase();
        apiSourceBadge.textContent = "Connecting to Flask...";

        showMessage(
            "Please wait while your interview session is created."
        );

        renderOptions([]);
        updateWordCount();
        updateStats();
        renderRoadmap();

        setLoading(true);

        try {

            const data = await apiRequest(
                `${API_BASE}/start`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        job_role: currentRole,
                        interview_mode: currentMode,
                        total_questions: TOTAL_QUESTIONS
                    })
                }
            );

            if (!data.session || !data.session.session_id) {
                throw new Error(
                    "The backend did not return a valid interview session."
                );
            }

            if (!data.first_question) {
                throw new Error(
                    "The backend did not return the first question."
                );
            }

            sessionId = data.session.session_id;
            totalQuestions = Number(data.session.total_questions) ||
                TOTAL_QUESTIONS;

            apiSourceBadge.textContent = "🗄️ Flask + MySQL";

            await displayQuestion(data.first_question);

        } catch (error) {

            console.error("Interview start error:", error);

            questionText.textContent = "Unable to start interview.";

            showMessage(error.message, true);

            clearInterval(timerInterval);
            timerPaused = true;

            userAnswer.disabled = true;
            submitAnswerBtn.disabled = true;
            skipBtn.disabled = true;
            nextQuestionBtn.disabled = true;

        } finally {

            isStarting = false;
            setLoading(false);

        }
    }


    // =====================================================
    // 6. FETCH QUESTION
    // =====================================================

    async function fetchQuestion(number) {

        if (!sessionId) {
            throw new Error("No active interview session.");
        }

        const data = await apiRequest(
            `${API_BASE}/session/${sessionId}/question/${number}`,
            {
                method: "GET"
            }
        );

        if (!data.question) {
            throw new Error("Question was not returned by the server.");
        }

        return data.question;
    }


    // =====================================================
    // 7. DISPLAY QUESTION
    // =====================================================

    async function displayQuestion(question) {

        currentQuestion = question;

        const number = Number(question.question_number);

        questionNumber.textContent =
            `Question ${number}/${totalQuestions}`;

        difficultyBadge.textContent =
            (question.difficulty || "Technical").toUpperCase();

        apiSourceBadge.textContent = "🗄️ Flask + MySQL";

        questionText.textContent = question.question;

        showMessage(
            "💡 Explain your answer clearly using technical concepts and examples."
        );

        userAnswer.value = "";
        userAnswer.disabled = false;

        updateWordCount();

        feedbackPanel.classList.add("hidden");

        submitAnswerBtn.disabled = false;
        submitAnswerBtn.textContent = "Evaluate Answer ✨";

        nextQuestionBtn.disabled = false;
        nextQuestionBtn.textContent = "Next Question →";

        skipBtn.disabled = false;

        renderOptions(question.options || []);

        renderRoadmap();
        updateStats();

        // Start timer only after the question is displayed.
        resetTimer(currentMode === "rapid" ? 45 : 120);

        if (evaluations[number]) {
            displayEvaluation(evaluations[number]);
        }
    }


    // =====================================================
    // 8. QUICK REFERENCE OPTIONS
    // =====================================================

    function renderOptions(options) {

        if (!optionsBox || !optionsGrid) {
            return;
        }

        optionsGrid.innerHTML = "";

        if (!Array.isArray(options) || options.length === 0) {
            optionsBox.classList.add("hidden");
            return;
        }

        optionsBox.classList.remove("hidden");

        options.forEach(option => {

            const button = document.createElement("button");

            button.type = "button";
            button.className = "option-chip";
            button.textContent = option;

            button.addEventListener("click", () => {

                optionsGrid.querySelectorAll(".option-chip")
                    .forEach(item => {
                        item.classList.remove("selected");
                    });

                button.classList.add("selected");

                userAnswer.value = `The concept is ${option}. `;

                updateWordCount();
                userAnswer.focus();
            });

            optionsGrid.appendChild(button);
        });
    }


    // =====================================================
    // 9. LOAD QUESTION BY NUMBER
    // =====================================================

    async function loadQuestion(number) {

        if (!sessionId || isSubmitting || isCompleted || isStarting) {
            return;
        }

        if (number < 1 || number > totalQuestions) {
            return;
        }

        try {

            const question = await fetchQuestion(number);

            await displayQuestion(question);

        } catch (error) {

            console.error("Question loading error:", error);

            showMessage(error.message, true);
        }
    }


    // =====================================================
    // 10. SUBMIT ANSWER
    // =====================================================

    async function submitAnswer() {

        if (isSubmitting || isCompleted || isStarting) {
            return;
        }

        if (!currentQuestion || !sessionId) {
            alert("Please start an interview first.");
            return;
        }

        const answer = userAnswer.value.trim();

        if (answer.length < 12) {
            alert(
                "Please write a complete explanation before evaluating."
            );
            return;
        }

        const number = Number(currentQuestion.question_number);

        if (evaluations[number]) {
            alert("You have already submitted this answer.");
            return;
        }

        isSubmitting = true;

        submitAnswerBtn.disabled = true;
        submitAnswerBtn.textContent = "Evaluating...";

        clearInterval(timerInterval);
        timerPaused = true;

        try {

            const data = await apiRequest(
                `${API_BASE}/session/${sessionId}/answer`,
                {
                    method: "POST",
                    body: JSON.stringify({
                        question_id: currentQuestion.question_id,
                        answer: answer
                    })
                }
            );

            if (!data.evaluation) {
                throw new Error(
                    "The server did not return evaluation results."
                );
            }

            evaluations[number] = data.evaluation;

            displayEvaluation(data.evaluation);

            updateStats();
            renderRoadmap();

        } catch (error) {

            console.error("Answer submission error:", error);

            alert(error.message);

            submitAnswerBtn.disabled = false;
            submitAnswerBtn.textContent = "Evaluate Answer ✨";

            if (timerSeconds > 0 && !isCompleted) {
                timerPaused = false;
                startTimerInterval();
            }

        } finally {

            isSubmitting = false;

        }
    }


    // =====================================================
    // 11. DISPLAY EVALUATION
    // =====================================================

    function displayEvaluation(result) {

        feedbackPanel.classList.remove("hidden");

        const totalScore = Number(result.total_score || 0);
        const clarity = Number(result.clarity_score || 0);
        const concept = Number(result.concept_score || 0);
        const structure = Number(result.structure_score || 0);

        $("questionScore").textContent =
            `${Math.round(totalScore)}%`;

        $("barDepth").style.width =
            `${Math.max(0, Math.min(100, clarity))}%`;

        $("barKeywords").style.width =
            `${Math.max(0, Math.min(100, concept))}%`;

        $("barStructure").style.width =
            `${Math.max(0, Math.min(100, structure))}%`;

        $("feedbackSummary").textContent =
            result.feedback || "Your answer has been evaluated.";

        const tagList = $("detectedKeywords");

        tagList.innerHTML = "";

        (result.detected_keywords || []).forEach(keyword => {

            const span = document.createElement("span");

            span.className = "tag";
            span.textContent = "✓ " + keyword;

            tagList.appendChild(span);
        });

        (result.missing_keywords || []).forEach(keyword => {

            const span = document.createElement("span");

            span.className = "tag missing";
            span.textContent = "+ " + keyword;

            tagList.appendChild(span);
        });

        $("sampleAnswerText").textContent =
            result.expected_answer ||
            "No reference answer available.";

        submitAnswerBtn.disabled = true;
        submitAnswerBtn.textContent = "Answer Evaluated ✓";

        const number = Number(currentQuestion.question_number);

        nextQuestionBtn.textContent =
            number === totalQuestions
                ? "View Final Summary →"
                : "Next Question →";
    }


    // =====================================================
    // 12. UPDATE STATISTICS
    // =====================================================

    function updateStats() {

        const values = Object.values(evaluations);

        const count = values.length;

        const average = count
            ? values.reduce(
                (sum, item) =>
                    sum + Number(item.total_score || 0),
                0
            ) / count
            : 0;

        answeredCount.textContent =
            `${count} / ${totalQuestions}`;

        avgScore.textContent =
            `${Math.round(average)}%`;
    }


    // =====================================================
    // 13. SESSION ROADMAP
    // =====================================================

    function renderRoadmap() {

        roadmapList.innerHTML = "";

        for (let i = 1; i <= totalQuestions; i++) {

            const item = document.createElement("div");

            item.className = "roadmap-item";

            const isDone = evaluations[i] !== undefined;

            if (
                currentQuestion &&
                i === Number(currentQuestion.question_number)
            ) {
                item.classList.add("active");
            }

            if (isDone) {
                item.classList.add("done");
            }

            const title = document.createElement("span");
            title.textContent = `Question ${i}`;

            const score = document.createElement("strong");

            score.textContent = isDone
                ? `${Math.round(evaluations[i].total_score)}%`
                : "•";

            item.appendChild(title);
            item.appendChild(score);

            item.addEventListener("click", () => {

                if (
                    isSubmitting ||
                    isCompleted ||
                    isStarting ||
                    !sessionId
                ) {
                    return;
                }

                loadQuestion(i);
            });

            roadmapList.appendChild(item);
        }
    }


    // =====================================================
    // 14. NEXT QUESTION
    // =====================================================

    async function nextQuestion() {

        if (!currentQuestion || isSubmitting || isCompleted) {
            return;
        }

        const number = Number(currentQuestion.question_number);

        if (!evaluations[number]) {
            alert(
                "Please evaluate your current answer before continuing."
            );
            return;
        }

        if (number >= totalQuestions) {
            await showFinalSummary();
            return;
        }

        await loadQuestion(number + 1);
    }


    // =====================================================
    // 15. SKIP QUESTION
    // =====================================================

    async function skipQuestion() {

        if (!currentQuestion || isSubmitting || isCompleted) {
            return;
        }

        const number = Number(currentQuestion.question_number);

        if (evaluations[number]) {
            alert("This question has already been evaluated.");
            return;
        }

        if (number >= totalQuestions) {
            alert(
                "This is the last question. Please answer it to complete your interview."
            );
            return;
        }

        const confirmed = confirm(
            "Skip this question? You can return to it using the session roadmap."
        );

        if (!confirmed) {
            return;
        }

        await loadQuestion(number + 1);
    }


    // =====================================================
    // 16. FINAL INTERVIEW SUMMARY
    // =====================================================

    async function showFinalSummary() {

        if (!sessionId) {
            return;
        }

        try {

            const data = await apiRequest(
                `${API_BASE}/session/${sessionId}/summary`,
                {
                    method: "GET"
                }
            );

            const summary = data.summary;

            clearInterval(timerInterval);
            timerPaused = true;

            isCompleted = true;

            const finalScore =
                Number(summary.average_score || 0);

            questionText.textContent = "🎉 Interview Completed!";

            questionHint.textContent =
                "Your interview results have been saved successfully.";

            questionNumber.textContent = "Completed";
            difficultyBadge.textContent = "FINAL RESULT";

            apiSourceBadge.textContent =
                "🗄️ Results retrieved from MySQL";

            feedbackPanel.classList.remove("hidden");

            $("feedbackSummary").textContent =
                `Interview completed! Your final average score is ${finalScore}%.`;

            $("questionScore").textContent =
                `${Math.round(finalScore)}%`;

            $("barDepth").style.width =
                `${Math.max(0, Math.min(100, finalScore))}%`;

            $("barKeywords").style.width =
                `${Math.max(0, Math.min(100, finalScore))}%`;

            $("barStructure").style.width =
                `${Math.max(0, Math.min(100, finalScore))}%`;

            $("sampleAnswerText").textContent =
                `Role: ${summary.job_role}. ` +
                `Mode: ${summary.interview_mode}. ` +
                `Answered: ${summary.answered_count}/${summary.total_questions}. ` +
                `Status: ${summary.status}.`;

            const tagList = $("detectedKeywords");

            tagList.innerHTML = "";

            (summary.results || []).forEach((item, index) => {

                const span = document.createElement("span");

                span.className = "tag";

                span.textContent =
                    `Q${index + 1}: ${Math.round(Number(item.score || 0))}%`;

                tagList.appendChild(span);
            });

            userAnswer.disabled = true;

            submitAnswerBtn.disabled = true;
            submitAnswerBtn.textContent = "Completed ✓";

            nextQuestionBtn.disabled = true;
            nextQuestionBtn.textContent = "Interview Completed ✓";

            skipBtn.disabled = true;

            updateStats();
            renderRoadmap();

        } catch (error) {

            console.error("Summary error:", error);

            alert(error.message);
        }
    }


    // =====================================================
    // 17. TIMER
    // =====================================================

    function startTimerInterval() {

        clearInterval(timerInterval);

        timerInterval = setInterval(() => {

            if (timerPaused || isCompleted) {
                return;
            }

            timerSeconds--;

            updateTimerDisplay();

            if (timerSeconds <= 15) {
                timerBox.classList.add("warning");
            }

            if (timerSeconds <= 0) {

                clearInterval(timerInterval);

                timerPaused = true;

                toggleTimerBtn.textContent = "Resume";

                showMessage(
                    "Time is up. You can still submit your answer."
                );
            }

        }, 1000);
    }


    function resetTimer(seconds) {

        clearInterval(timerInterval);

        timerSeconds = seconds;
        timerPaused = false;

        toggleTimerBtn.textContent = "Pause";

        timerBox.classList.remove("warning");

        updateTimerDisplay();

        startTimerInterval();
    }


    function updateTimerDisplay() {

        const minutes = String(
            Math.floor(Math.max(0, timerSeconds) / 60)
        ).padStart(2, "0");

        const seconds = String(
            Math.max(0, timerSeconds) % 60
        ).padStart(2, "0");

        timerDisplay.textContent = `${minutes}:${seconds}`;
    }


    toggleTimerBtn.addEventListener("click", function () {

        if (isCompleted || !currentQuestion) {
            return;
        }

        timerPaused = !timerPaused;

        this.textContent = timerPaused
            ? "Resume"
            : "Pause";

        if (!timerPaused && timerSeconds > 0) {
            startTimerInterval();
        } else {
            clearInterval(timerInterval);
        }
    });


    // =====================================================
    // 18. WORD COUNT
    // =====================================================

    function updateWordCount() {

        const words = userAnswer.value
            .trim()
            .split(/\s+/)
            .filter(Boolean);

        wordCount.textContent =
            `${words.length} word${words.length === 1 ? "" : "s"}`;
    }

    userAnswer.addEventListener("input", updateWordCount);


    // =====================================================
    // 19. VOICE TO TEXT
    // =====================================================

    const micBtn = $("micBtn");

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if (SpeechRecognition && micBtn) {

        const recognition = new SpeechRecognition();

        recognition.continuous = true;
        recognition.interimResults = false;

        let isRecording = false;

        micBtn.addEventListener("click", () => {

            if (isCompleted || userAnswer.disabled) {
                return;
            }

            if (!isRecording) {

                try {

                    recognition.start();

                    isRecording = true;

                    micBtn.classList.add("recording");
                    micBtn.textContent = "⏹ Stop Recording";

                } catch (error) {

                    console.error("Microphone error:", error);

                    alert("Unable to start voice recognition.");
                }

            } else {

                recognition.stop();
            }
        });

        recognition.onresult = event => {

            const transcript =
                event.results[event.results.length - 1][0].transcript;

            userAnswer.value =
                (userAnswer.value + " " + transcript).trim();

            updateWordCount();
        };

        recognition.onend = () => {

            isRecording = false;

            micBtn.classList.remove("recording");
            micBtn.textContent = "🎙️ Speak Answer";
        };

        recognition.onerror = event => {

            console.error("Speech recognition error:", event.error);

            isRecording = false;

            micBtn.classList.remove("recording");
            micBtn.textContent = "🎙️ Speak Answer";
        };

    } else if (micBtn) {

        micBtn.style.display = "none";
    }


    // =====================================================
    // 20. BUTTON EVENTS
    // =====================================================

    startInterviewBtn.addEventListener(
        "click",
        startInterview
    );

    submitAnswerBtn.addEventListener(
        "click",
        submitAnswer
    );

    nextQuestionBtn.addEventListener(
        "click",
        nextQuestion
    );

    skipBtn.addEventListener(
        "click",
        skipQuestion
    );

    refreshApiBtn.addEventListener(
        "click",
        startInterview
    );

    restartSessionBtn.addEventListener(
        "click",
        startInterview
    );


    // =====================================================
    // 21. INTERVIEW MODE SWITCHING
    // =====================================================

    modePills.forEach(button => {

        button.addEventListener("click", () => {

            if (isSubmitting || isStarting) {
                return;
            }

            modePills.forEach(item => {
                item.classList.remove("active");
            });

            button.classList.add("active");

            currentMode = button.dataset.mode;

            // Change the initial timer display without starting it.
            timerSeconds = currentMode === "rapid" ? 45 : 120;

            clearInterval(timerInterval);
            timerPaused = true;

            updateTimerDisplay();
            toggleTimerBtn.textContent = "Resume";

            showMessage(
                `Selected ${button.textContent.trim()} interview. Click Start Interview when you are ready.`
            );
        });
    });


    // =====================================================
    // 22. JOB ROLE SWITCHING
    // =====================================================

    roleSelect.addEventListener("change", () => {

        if (isSubmitting || isStarting) {
            return;
        }

        currentRole = roleSelect.value;

        showMessage(
            `Selected ${currentRole}. Click Start Interview when you are ready.`
        );
    });


    // =====================================================
    // 23. INITIALIZE PAGE
    // DO NOT START INTERVIEW AUTOMATICALLY
    // =====================================================

    clearInterval(timerInterval);

    timerSeconds = 120;
    timerPaused = true;

    updateTimerDisplay();

    toggleTimerBtn.textContent = "Resume";

    questionText.textContent = "Your interview is ready.";

    questionNumber.textContent = "Not Started";

    difficultyBadge.textContent = "TECHNICAL";

    apiSourceBadge.textContent = "🧠 Local Question Bank";

    showMessage(
        "Select your job role and interview track, then click Start Interview."
    );

    userAnswer.value = "";
    userAnswer.disabled = true;

    submitAnswerBtn.disabled = true;
    nextQuestionBtn.disabled = true;
    skipBtn.disabled = true;

    updateWordCount();
    updateStats();
    renderRoadmap();

});
