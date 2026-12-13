document.addEventListener("DOMContentLoaded", function () {

    // Role-specific focus context & curated fallback questions (if API is offline/rate-limited)
    const roleContexts = {
        "Software Developer": {
            focus: "data structures, algorithms, OOP, and system design",
            fallback: [
                {
                    q: "Explain synchronous vs. asynchronous execution and when to use each in software design.",
                    hint: "Discuss blocking I/O, event loops, Promises/async-await, and throughput.",
                    difficulty: "medium",
                    keywords: ["blocking", "non-blocking", "async", "thread", "api"],
                    sample: "Synchronous execution blocks the thread until each step completes, while asynchronous execution delegates I/O or network calls without blocking, improving responsiveness and throughput."
                },
                {
                    q: "What are the four core Object-Oriented Programming principles?",
                    hint: "Encapsulation, Abstraction, Inheritance, and Polymorphism.",
                    difficulty: "easy",
                    keywords: ["encapsulation", "abstraction", "inheritance", "polymorphism"],
                    sample: "Encapsulation bundles data and hides internal state, Abstraction exposes clean interfaces, Inheritance reuses parent logic, and Polymorphism allows dynamic method overriding."
                }
            ]
        },
        "Web Developer": {
            focus: "HTML5, CSS3, JavaScript DOM, browser rendering, and web performance",
            fallback: [
                {
                    q: "Explain event bubbling and event delegation in JavaScript.",
                    hint: "Upward DOM event propagation and attaching a single listener on a parent element.",
                    difficulty: "medium",
                    keywords: ["bubbling", "delegation", "parent", "target", "listener"],
                    sample: "Event bubbling propagates events upward from the target element to ancestors; event delegation uses a single parent listener to handle dynamic child events efficiently."
                },
                {
                    q: "Compare localStorage, sessionStorage, and Cookies.",
                    hint: "Persistence lifetime, capacity limits, and automatic HTTP header transmission.",
                    difficulty: "easy",
                    keywords: ["persistent", "tab", "cookie", "server", "storage"],
                    sample: "localStorage persists until cleared (~5MB); sessionStorage lasts for one browser tab; Cookies (~4KB) support expiration and are sent with every HTTP request."
                }
            ]
        },
        "Java Developer": {
            focus: "JVM internals, Java Collections, multithreading, and Spring Boot REST APIs",
            fallback: [
                {
                    q: "Explain the difference between JDK, JRE, and JVM.",
                    hint: "Development compiler tools vs. runtime libraries vs. bytecode execution engine.",
                    difficulty: "easy",
                    keywords: ["bytecode", "jvm", "jre", "jdk", "compiler"],
                    sample: "JDK compiles Java code into bytecode; JRE provides runtime libraries and the JVM; JVM executes bytecode on any platform."
                },
                {
                    q: "Compare ArrayList vs. LinkedList and HashMap vs. ConcurrentHashMap.",
                    hint: "Underlying data structures, O(1) vs O(n) operations, and thread safety.",
                    difficulty: "medium",
                    keywords: ["array", "linked", "hash", "thread-safe", "o(1)"],
                    sample: "ArrayList uses a dynamic array for O(1) index access, while LinkedList uses doubly-linked nodes. ConcurrentHashMap provides thread-safe bucket locking unlike HashMap."
                }
            ]
        },
        "Python Developer": {
            focus: "Python data structures, decorators, generators, GIL, and Flask/FastAPI backends",
            fallback: [
                {
                    q: "Compare lists, tuples, sets, and dictionaries in Python.",
                    hint: "Mutability, ordering, uniqueness, and O(1) hash lookups.",
                    difficulty: "easy",
                    keywords: ["mutable", "immutable", "hash", "set", "dictionary"],
                    sample: "Lists are mutable sequences; tuples are immutable sequences; sets store unique items with O(1) lookup; dicts map keys to values via hash tables."
                },
                {
                    q: "What is the Python GIL and when do you use multiprocessing vs. asyncio?",
                    hint: "Single-thread bytecode execution vs. CPU-bound and I/O-bound concurrency.",
                    difficulty: "hard",
                    keywords: ["gil", "multiprocessing", "asyncio", "cpu", "io"],
                    sample: "The GIL restricts bytecode execution to one thread at a time. Use asyncio/threading for I/O-bound work and multiprocessing for CPU-bound tasks."
                }
            ]
        },
        "Data Analyst": {
            focus: "SQL joins, window functions, data cleaning, statistics, and KPI visualization",
            fallback: [
                {
                    q: "Explain INNER JOIN, LEFT JOIN, and the difference between WHERE and HAVING in SQL.",
                    hint: "Row-level filtering before GROUP BY vs. aggregated filtering after GROUP BY.",
                    difficulty: "medium",
                    keywords: ["inner", "left", "where", "having", "group by"],
                    sample: "INNER JOIN returns matching rows; LEFT JOIN preserves all left rows. WHERE filters rows before grouping, whereas HAVING filters groups after aggregation."
                },
                {
                    q: "How do you clean missing values and outliers in a skewed dataset?",
                    hint: "Median imputation, duplicate removal, and IQR/Z-score detection.",
                    difficulty: "medium",
                    keywords: ["median", "missing", "outliers", "iqr", "duplicates"],
                    sample: "Drop duplicates, impute skewed numerical features with the median instead of mean, and detect outliers using the Interquartile Range (IQR)."
                }
            ]
        },
        "AI / ML Engineer": {
            focus: "supervised/unsupervised learning, overfitting, evaluation metrics, and model deployment",
            fallback: [
                {
                    q: "Explain the Bias-Variance Tradeoff and how you prevent overfitting.",
                    hint: "Training vs. validation error, regularization, dropout, and cross-validation.",
                    difficulty: "medium",
                    keywords: ["bias", "variance", "overfitting", "regularization", "validation"],
                    sample: "High bias causes underfitting; high variance causes overfitting on training data. Regularization, dropout, and cross-validation help models generalize."
                },
                {
                    q: "Why is Accuracy misleading on imbalanced datasets, and which metrics should you use?",
                    hint: "Precision, Recall, F1-Score, and ROC-AUC.",
                    difficulty: "medium",
                    keywords: ["precision", "recall", "f1", "imbalanced", "false negative"],
                    sample: "On imbalanced data, predicting the majority class yields high accuracy while missing minority cases; Precision, Recall, and F1-Score measure true performance."
                }
            ]
        },
        "Full Stack Developer": {
            focus: "REST APIs, JWT authentication, relational schemas, CORS, and frontend state",
            fallback: [
                {
                    q: "Walk through JWT authentication between a frontend SPA and a backend API.",
                    hint: "Login verification, signed token, Authorization Bearer header, and middleware validation.",
                    difficulty: "medium",
                    keywords: ["jwt", "bearer", "header", "signature", "middleware"],
                    sample: "After verifying credentials, the backend issues a signed JWT. The client sends it via Authorization: Bearer headers for protected routes."
                },
                {
                    q: "What is SQL Injection and how do you prevent it in full-stack applications?",
                    hint: "Parameterized queries / prepared statements instead of string concatenation.",
                    difficulty: "easy",
                    keywords: ["parameterized", "prepared", "orm", "query", "sanitize"],
                    sample: "SQL Injection exploits concatenated user input in queries; prevent it using parameterized queries, prepared statements, or ORM bindings."
                }
            ]
        },
        "Software Tester": {
            focus: "STLC, Smoke/Sanity/Regression testing, bug reporting, and test automation",
            fallback: [
                {
                    q: "Explain the difference between Smoke, Sanity, and Regression Testing.",
                    hint: "Critical build stability vs. targeted fix verification vs. full side-effect checks.",
                    difficulty: "easy",
                    keywords: ["smoke", "sanity", "regression", "build", "existing"],
                    sample: "Smoke verifies basic build stability; Sanity checks specific bug fixes; Regression ensures updates do not break existing functionality."
                },
                {
                    q: "What is the difference between Bug Severity and Bug Priority?",
                    hint: "Technical impact on the system vs. business urgency to fix.",
                    difficulty: "easy",
                    keywords: ["impact", "urgency", "system", "business", "defect"],
                    sample: "Severity reflects how severely a bug affects software functionality, while Priority defines how urgently it should be scheduled for fixing."
                }
            ]
        }
    };

    // State
    let currentMode = "technical";
    let currentRole = "Software Developer";
    let currentIndex = 0;
    let questions = [];
    let scores = {};
    let selectedOption = "";
    let timerSeconds = 120;
    let timerInterval = null;
    let timerPaused = false;

    // Decode HTML entities returned by Open Trivia DB API (e.g., &quot; -> ")
    function decodeHTML(html) {
        const txt = document.createElement("textarea");
        txt.innerHTML = html;
        return txt.value;
    }

    // Load user's saved job role from profile if available
    function loadUserRole() {
        const userEmail = (sessionStorage.getItem("currentUserEmail") || "guest").trim().toLowerCase();
        const savedProfile = localStorage.getItem("studentProfile_" + userEmail);
        if (savedProfile) {
            try {
                const parsed = JSON.parse(savedProfile);
                if (parsed.job_role && roleContexts[parsed.job_role]) {
                    currentRole = parsed.job_role;
                    const roleSelect = document.getElementById("roleSelect");
                    if (roleSelect) roleSelect.value = currentRole;
                }
            } catch (e) {
                console.error(e);
            }
        }
    }

    // Fetch live questions from Free Public APIs based on Role & Track
    async function fetchQuestionsFromAPI() {
        const roleInfo = roleContexts[currentRole] || roleContexts["Software Developer"];
        const sourceBadge = document.getElementById("apiSourceBadge");
        const apiOptionsBox = document.getElementById("apiOptionsBox");

        document.getElementById("questionText").textContent =
            `Fetching live ${currentRole} questions from API...`;
        document.getElementById("questionHint").textContent =
            `Tailoring interview focus to ${roleInfo.focus}...`;
        if (apiOptionsBox) apiOptionsBox.classList.add("hidden");

        try {
            if (currentMode === "technical" || currentMode === "rapid") {
                // Free Open Trivia DB API - Category 18 = Science: Computers (No API key needed)
                const amount = currentMode === "rapid" ? 5 : 3;
                const res = await fetch(`https://opentdb.com/api.php?amount=${amount}&category=18&type=multiple`);
                const data = await res.json();

                if (data.response_code === 0 && Array.isArray(data.results)) {
                    const apiQuestions = data.results.map(item => {
                        const cleanQ = decodeHTML(item.question);
                        const correct = decodeHTML(item.correct_answer);
                        const incorrect = item.incorrect_answers.map(decodeHTML);
                        const allOptions = [...incorrect, correct].sort(() => Math.random() - 0.5);

                        const rawWords = (cleanQ + " " + correct)
                            .toLowerCase()
                            .replace(/[^a-z0-9+#.\s]/g, "")
                            .split(/\s+/)
                            .filter(w => w.length > 3 && !["what", "which", "following", "used", "does", "stand"].includes(w));

                        const uniqueKeywords = Array.from(new Set([
                            ...correct.toLowerCase().split(/\s+/).filter(w => w.length > 2),
                            ...rawWords
                        ])).slice(0, 5);

                        return {
                            q: `[${currentRole} Core CS] ${cleanQ}`,
                            hint: `Explain why "${correct}" is the right concept in the context of ${roleInfo.focus}.`,
                            difficulty: item.difficulty || "medium",
                            keywords: uniqueKeywords.length ? uniqueKeywords : [correct.toLowerCase()],
                            sample: `Correct Concept: ${correct}. In a ${currentRole} interview, explain how ${correct} works and compare it briefly against alternatives like ${incorrect.slice(0, 2).join(" and ")}.`,
                            options: allOptions,
                            correctAnswer: correct,
                            source: "OpenTDB Computer Science API"
                        };
                    });

                    const roleSpecific = roleInfo.fallback.map(q => ({
                        ...q,
                        source: `${currentRole} Role Bank`
                    }));

                    questions = currentMode === "rapid"
                        ? apiQuestions.slice(0, 5)
                        : [...roleSpecific, ...apiQuestions].slice(0, 5);

                    if (sourceBadge) sourceBadge.textContent = "🌐 Live OpenTDB API";
                    return;
                }
            } else {
                // HR & Behavioral Mode: Fetch live workplace advice from Advice Slip API + Role HR prompts
                const hrPrompts = [
                    {
                        q: `Tell me about yourself and why you want to work as a ${currentRole}.`,
                        hint: `Connect your experience in ${roleInfo.focus} to this role.`,
                        difficulty: "Core HR",
                        keywords: ["projects", "skills", "experience", "role", "learn", "team"],
                        sample: `I have hands-on experience building projects focused on ${roleInfo.focus}. I enjoy solving practical engineering problems and contributing to collaborative teams as a ${currentRole}.`,
                        source: "Role HR Studio"
                    },
                    {
                        q: `Describe a challenging bug or deadline you faced while working on ${roleInfo.focus}.`,
                        hint: "Use the STAR method: Situation, Task, Action, Result.",
                        difficulty: "Behavioral",
                        keywords: ["situation", "task", "action", "result", "deadline", "solved"],
                        sample: "Situation: A key feature failed before demo day. Task: Isolate and fix the root cause quickly. Action: Reproduced locally, checked logs, and patched validation. Result: Delivered on time with zero regressions.",
                        source: "Role HR Studio"
                    },
                    {
                        q: `How do you stay up to date with modern tools and best practices in ${roleInfo.focus}?`,
                        hint: "Mention building side projects, reading documentation, and code reviews.",
                        difficulty: "Behavioral",
                        keywords: ["documentation", "projects", "practice", "learn", "community", "build"],
                        sample: "I read official documentation, build small hands-on prototypes whenever a new tool emerges, and apply feedback from peer code reviews.",
                        source: "Role HR Studio"
                    },
                    {
                        q: "Tell me about a time you disagreed with a teammate on a technical approach. How did you resolve it?",
                        hint: "Focus on objective pros/cons, empathy, and team alignment.",
                        difficulty: "Behavioral",
                        keywords: ["compromise", "data", "listen", "team", "solution", "aligned"],
                        sample: "We listed the pros and cons of both options against our project timeline, ran a quick prototype test, and agreed on the approach that was easiest for the whole team to maintain.",
                        source: "Role HR Studio"
                    }
                ];

                try {
                    const adviceRes = await fetch("https://api.adviceslip.com/advice", { cache: "no-store" });
                    const adviceData = await adviceRes.json();
                    const slip = adviceData?.slip?.advice || "Focus on clear communication and ownership.";

                    hrPrompts.unshift({
                        q: `Situational Scenario: A mentor shares this principle — "${slip}" — How would you apply this mindset as a ${currentRole}?`,
                        hint: "Connect this principle to teamwork, ownership, and software quality.",
                        difficulty: "Live API Scenario",
                        keywords: ["team", "ownership", "quality", "communicate", "improve", "role"],
                        sample: `As a ${currentRole}, applying "${slip}" means communicating early with stakeholders, taking ownership of edge cases, and continuously improving code quality.`,
                        source: "Live AdviceSlip API"
                    });
                } catch (_) {
                    // Keep the 4 role HR prompts if AdviceSlip is unreachable
                }

                questions = hrPrompts.slice(0, 5);
                if (sourceBadge) sourceBadge.textContent = "🌐 Live HR + API";
                return;
            }
        } catch (error) {
            console.warn("API fetch fallback triggered:", error);
        }

        // Fallback if offline or API rate-limited
        questions = roleInfo.fallback.map(q => ({
            ...q,
            source: "Offline Role Backup"
        }));
        if (sourceBadge) sourceBadge.textContent = "⚡ Role Backup";
    }

    // Build session and render UI
    async function buildQuestionSet() {
        await fetchQuestionsFromAPI();
        currentIndex = 0;
        scores = {};
        renderRoadmap();
        loadQuestion(0);
    }

    // Render sidebar roadmap
    function renderRoadmap() {
        const roadmap = document.getElementById("roadmapList");
        roadmap.innerHTML = "";

        questions.forEach((item, idx) => {
            const div = document.createElement("div");
            const isDone = scores[idx] !== undefined;
            div.className = "roadmap-item" +
                (idx === currentIndex ? " active" : "") +
                (isDone ? " done" : "");

            div.innerHTML = `
                <span>Q${idx + 1}: ${item.q.slice(0, 26)}...</span>
                <strong>${isDone ? scores[idx] + "%" : "•"}</strong>
            `;
            div.addEventListener("click", () => loadQuestion(idx));
            roadmap.appendChild(div);
        });
    }

    // Load specific question
    function loadQuestion(index) {
        currentIndex = index;
        selectedOption = "";
        const item = questions[index];

        document.getElementById("questionNumber").textContent =
            `${currentRole} • Q${index + 1} of ${questions.length}`;
        document.getElementById("difficultyBadge").textContent = item.difficulty;

        const sourceBadge = document.getElementById("apiSourceBadge");
        if (sourceBadge) {
            sourceBadge.textContent = "🌐 " + (item.source || "Live API");
        }

        document.getElementById("questionText").textContent = item.q;
        document.getElementById("questionHint").textContent = "💡 Tip: " + item.hint;
        document.getElementById("userAnswer").value = "";
        document.getElementById("wordCount").textContent = "0 words";
        document.getElementById("feedbackPanel").classList.add("hidden");

        // Render API multiple-choice reference chips if available
        const optionsBox = document.getElementById("apiOptionsBox");
        const optionsGrid = document.getElementById("apiOptionsGrid");

        if (optionsBox && optionsGrid) {
            optionsGrid.innerHTML = "";

            if (item.options && item.options.length > 0) {
                optionsBox.classList.remove("hidden");
                item.options.forEach(opt => {
                    const btn = document.createElement("button");
                    btn.type = "button";
                    btn.className = "option-chip";
                    btn.textContent = opt;
                    btn.addEventListener("click", () => {
                        document.querySelectorAll(".option-chip").forEach(c => c.classList.remove("selected"));
                        btn.classList.add("selected");
                        selectedOption = opt;
                        const box = document.getElementById("userAnswer");
                        if (!box.value.trim()) {
                            box.value = `The correct concept is ${opt}, because `;
                            box.dispatchEvent(new Event("input"));
                            box.focus();
                        }
                    });
                    optionsGrid.appendChild(btn);
                });
            } else {
                optionsBox.classList.add("hidden");
            }
        }

        resetTimer(currentMode === "rapid" ? 45 : 120);
        renderRoadmap();
    }

    // Timer controls
    function resetTimer(seconds) {
        clearInterval(timerInterval);
        timerSeconds = seconds;
        timerPaused = false;
        document.getElementById("toggleTimerBtn").textContent = "Pause";
        document.getElementById("timerBox").classList.remove("warning");
        updateTimerDisplay();

        timerInterval = setInterval(() => {
            if (timerPaused) return;
            timerSeconds--;
            updateTimerDisplay();

            if (timerSeconds <= 15) {
                document.getElementById("timerBox").classList.add("warning");
            }
            if (timerSeconds <= 0) {
                clearInterval(timerInterval);
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        const mins = String(Math.floor(Math.max(0, timerSeconds) / 60)).padStart(2, "0");
        const secs = String(Math.max(0, timerSeconds) % 60).padStart(2, "0");
        document.getElementById("timerDisplay").textContent = `${mins}:${secs}`;
    }

    document.getElementById("toggleTimerBtn").addEventListener("click", function () {
        timerPaused = !timerPaused;
        this.textContent = timerPaused ? "Resume" : "Pause";
    });

    // Live word count
    document.getElementById("userAnswer").addEventListener("input", function () {
        const words = this.value.trim().split(/\s+/).filter(Boolean).length;
        document.getElementById("wordCount").textContent = `${words} word${words === 1 ? "" : "s"}`;
    });

    // Evaluate user response
    document.getElementById("submitAnswerBtn").addEventListener("click", function () {
        const answer = document.getElementById("userAnswer").value.trim();
        if (answer.length < 12) {
            alert("Please write or speak a complete explanation before evaluating.");
            return;
        }

        clearInterval(timerInterval);
        const item = questions[currentIndex];
        const lowerAnswer = answer.toLowerCase();
        const words = answer.split(/\s+/).filter(Boolean).length;

        const matched = [];
        const missing = [];
        item.keywords.forEach(kw => {
            if (lowerAnswer.includes(kw.toLowerCase())) {
                matched.push(kw);
            } else {
                missing.push(kw);
            }
        });

        // Bonus points if API multiple-choice concept matches
        let optionBonus = 0;
        if (item.correctAnswer) {
            if (
                selectedOption === item.correctAnswer ||
                lowerAnswer.includes(item.correctAnswer.toLowerCase())
            ) {
                optionBonus = 20;
            }
        }

        const keywordScore = Math.min(
            100,
            Math.round((matched.length / item.keywords.length) * 100) + optionBonus
        );
        const depthScore = Math.min(100, Math.round((words / 40) * 100));
        const structureScore = /[.!?]/.test(answer) && words >= 15 ? 85 : 55;
        const totalScore = Math.min(
            100,
            Math.round(keywordScore * 0.5 + depthScore * 0.3 + structureScore * 0.2)
        );

        scores[currentIndex] = totalScore;
        updateStats();
        renderRoadmap();

        document.getElementById("questionScore").textContent = totalScore + "%";
        document.getElementById("barDepth").style.width = depthScore + "%";
        document.getElementById("barKeywords").style.width = keywordScore + "%";
        document.getElementById("barStructure").style.width = structureScore + "%";

        document.getElementById("feedbackSummary").textContent =
            totalScore >= 75
                ? `Strong ${currentRole} response covering core concepts!`
                : totalScore >= 50
                ? "Good start! Try incorporating a few more role-specific technical terms."
                : "Needs more depth—review the sample answer and key concepts below.";

        const tagList = document.getElementById("detectedKeywords");
        tagList.innerHTML = "";
        matched.forEach(k => {
            const span = document.createElement("span");
            span.className = "tag";
            span.textContent = "✓ " + k;
            tagList.appendChild(span);
        });
        missing.forEach(k => {
            const span = document.createElement("span");
            span.className = "tag missing";
            span.textContent = "+ " + k;
            tagList.appendChild(span);
        });

        document.getElementById("sampleAnswerText").textContent = item.sample;
        document.getElementById("feedbackPanel").classList.remove("hidden");
    });

    // Update top session stats
    function updateStats() {
        const values = Object.values(scores);
        document.getElementById("answeredCount").textContent = `${values.length} / ${questions.length}`;
        const avg = values.length
            ? Math.round(values.reduce((a, b) => a + b, 0) / values.length)
            : 0;
        document.getElementById("avgScore").textContent = avg + "%";
    }

    // Navigation buttons
    document.getElementById("nextQuestionBtn").addEventListener("click", () => {
        const next = (currentIndex + 1) % questions.length;
        loadQuestion(next);
    });

    document.getElementById("skipBtn").addEventListener("click", () => {
        const next = (currentIndex + 1) % questions.length;
        loadQuestion(next);
    });

    document.getElementById("restartSessionBtn").addEventListener("click", () => {
        buildQuestionSet();
        updateStats();
    });

    // Mode pill switching
    document.querySelectorAll(".pill").forEach(btn => {
        btn.addEventListener("click", function () {
            document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
            this.classList.add("active");
            currentMode = this.dataset.mode;
            buildQuestionSet();
            updateStats();
        });
    });

    // Role selector switching -> immediately fetches live questions for that role
    document.getElementById("roleSelect").addEventListener("change", function () {
        currentRole = this.value;
        buildQuestionSet();
        updateStats();
    });

    // Voice-to-Text Speech Recognition
    const micBtn = document.getElementById("micBtn");
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (SpeechRecognition && micBtn) {
        const recognition = new SpeechRecognition();
        recognition.continuous = true;
        recognition.interimResults = false;
        let isRecording = false;

        micBtn.addEventListener("click", () => {
            if (!isRecording) {
                recognition.start();
                isRecording = true;
                micBtn.classList.add("recording");
                micBtn.textContent = "⏹ Stop Recording";
            } else {
                recognition.stop();
                isRecording = false;
                micBtn.classList.remove("recording");
                micBtn.textContent = "🎙️ Speak Answer";
            }
        });

        recognition.onresult = (event) => {
            const transcript = event.results[event.results.length - 1][0].transcript;
            const box = document.getElementById("userAnswer");
            box.value = (box.value + " " + transcript).trim();
            box.dispatchEvent(new Event("input"));
        };
    } else if (micBtn) {
        micBtn.style.display = "none";
    }

    // Initialize
    loadUserRole();
    buildQuestionSet();
});