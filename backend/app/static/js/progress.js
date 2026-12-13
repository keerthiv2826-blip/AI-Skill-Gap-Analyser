
// =====================================================
// AI SKILL GAP ANALYSER - PROGRESS TRACKER
// =====================================================

const API_URL = "/api/progress/";
const token = sessionStorage.getItem("access_token");

// Redirect if the student is not logged in
if (!token) {
    window.location.replace("/");
}

// Student-specific activity storage
const tasks = [
    "profileTask",
    "resumeTask",
    "skillTask",
    "assessmentTask"
];

let storageKey = "studentProgress";
let currentSkills = [];

// =====================================================
// HELPER FUNCTIONS
// =====================================================

function getLevelName(level) {
    const levels = {
        1: "Beginner",
        2: "Intermediate",
        3: "Advanced"
    };

    return levels[level] || "Unknown";
}

function getLevelPercentage(level) {
    return Math.round((Number(level) / 3) * 100);
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

// =====================================================
// LEARNING ACTIVITY PROGRESS
// =====================================================

function loadActivityProgress() {

    const saved = localStorage.getItem(storageKey);

    let completed = [];

    try {
        completed = saved ? JSON.parse(saved) : [];
    } catch {
        completed = [];
    }

    tasks.forEach(task => {

        const checkbox = document.getElementById(task);

        if (checkbox) {
            checkbox.checked = completed.includes(task);

            checkbox.addEventListener(
                "change",
                updateActivityProgress
            );
        }
    });

    updateActivityProgress();
}

function updateActivityProgress() {

    const completed = tasks.filter(task => {
        const checkbox = document.getElementById(task);
        return checkbox && checkbox.checked;
    });

    const total = tasks.length;
    const completedCount = completed.length;

    const percentage = Math.round(
        (completedCount / total) * 100
    );

    localStorage.setItem(
        storageKey,
        JSON.stringify(completed)
    );

    document.getElementById("overallProgress").textContent =
        percentage + "%";

    document.getElementById("completedTasks").textContent =
        completedCount;

    document.getElementById("remainingTasks").textContent =
        total - completedCount;

    document.getElementById("overallBar").style.width =
        percentage + "%";

    document.getElementById("progressLabel").textContent =
        percentage + "% Completed";

    let level = "Beginner";

    if (percentage === 100) {
        level = "Job Ready";
    } else if (percentage >= 75) {
        level = "Advanced";
    } else if (percentage >= 50) {
        level = "Intermediate";
    } else if (percentage >= 25) {
        level = "Learning";
    }

    document.getElementById("readinessLevel").textContent =
        level;

    let description =
        "Start completing activities to track your progress.";

    if (percentage === 100) {
        description =
            "Excellent! You have completed all listed activities.";
    } else if (percentage >= 50) {
        description =
            "Great progress! Keep working towards your career goal.";
    } else if (percentage > 0) {
        description =
            "Good start! Continue completing your activities.";
    }

    document.getElementById("progressDescription").textContent =
        description;
}

// =====================================================
// CREATE SKILL DEVELOPMENT SECTION
// =====================================================

function createSkillSection() {

    const section = createElement(
        "section",
        "development-card skill-tracker-section"
    );

    section.id = "technicalSkillsSection";

    const heading = createElement(
        "h2",
        "",
        "Technical Skill Development"
    );

    const description = createElement(
        "p",
        "section-description",
        "Monitor your current proficiency in every skill."
    );

    const statistics = createElement(
        "div",
        "skill-statistics"
    );

    statistics.id = "skillStatistics";

    const skillList = createElement(
        "div",
        "skill-list"
    );

    skillList.id = "skillList";

    const historyHeading = createElement(
        "h2",
        "skill-history-heading",
        "Skill Improvement History"
    );

    const historyDescription = createElement(
        "p",
        "section-description",
        "Review your recorded proficiency-level changes."
    );

    const historyList = createElement(
        "div",
        "skill-history-list"
    );

    historyList.id = "skillHistory";

    section.append(
        heading,
        description,
        statistics,
        skillList,
        historyHeading,
        historyDescription,
        historyList
    );

    // Insert before Career Development
    const developmentCard = document.querySelector(
        ".development-card"
    );

    if (developmentCard) {
        developmentCard.before(section);
    } else {
        document.querySelector(".container").appendChild(section);
    }

    return section;
}

// =====================================================
// DISPLAY SKILL STATISTICS
// =====================================================

function displaySkillStatistics(summary) {

    const container = document.getElementById(
        "skillStatistics"
    );

    container.replaceChildren();

    const statistics = [
        {
            value: summary.total_skills ?? 0,
            label: "Total Skills"
        },
        {
            value: summary.total_updates ?? 0,
            label: "Level Updates"
        },
        {
            value: summary.improvement_records ?? 0,
            label: "Improvements"
        },
        {
            value: summary.average_proficiency ?? 0,
            label: "Average Level"
        }
    ];

    statistics.forEach(item => {

        const card = createElement(
            "div",
            "skill-stat-card"
        );

        const value = createElement(
            "h3",
            "",
            String(item.value)
        );

        const label = createElement(
            "p",
            "",
            item.label
        );

        card.append(value, label);
        container.appendChild(card);
    });
}

// =====================================================
// DISPLAY ALL STUDENT SKILLS
// =====================================================

function displaySkills(skills) {

    const container = document.getElementById("skillList");

    container.replaceChildren();

    if (!skills || skills.length === 0) {

        container.appendChild(
            createElement(
                "p",
                "empty-message",
                "No skills found. Add skills to your profile to track development."
            )
        );

        return;
    }

    skills.forEach(skill => {

        const level = Number(skill.proficiency_level);
        const percentage = getLevelPercentage(level);

        const card = createElement(
            "div",
            "individual-skill-card"
        );

        const top = createElement(
            "div",
            "individual-skill-top"
        );

        const details = createElement(
            "div",
            "individual-skill-details"
        );

        const name = createElement(
            "h3",
            "",
            skill.skill_name
        );

        const category = createElement(
            "p",
            "",
            skill.category || "General Skill"
        );

        details.append(name, category);

        const badge = createElement(
            "span",
            "proficiency-badge level-" + level,
            getLevelName(level)
        );

        top.append(details, badge);

        const progressTrack = createElement(
            "div",
            "skill-progress-track"
        );

        const progressFill = createElement(
            "div",
            "skill-progress-fill"
        );

        progressFill.style.width = percentage + "%";

        progressTrack.appendChild(progressFill);

        const footer = createElement(
            "div",
            "skill-progress-footer"
        );

        footer.append(
            createElement("span", "", "Proficiency"),
            createElement("strong", "", percentage + "%")
        );

        const updateButton = createElement(
            "button",
            "update-skill-btn",
            "Update Level"
        );

        updateButton.type = "button";

        updateButton.addEventListener("click", () => {
            updateSkillLevel(skill.skill_id, level);
        });

        card.append(
            top,
            progressTrack,
            footer,
            updateButton
        );

        container.appendChild(card);
    });
}

// =====================================================
// UPDATE SKILL PROFICIENCY
// =====================================================

async function updateSkillLevel(skillId, currentLevel) {

    const input = prompt(
        "Enter your new proficiency level:\n\n" +
        "1 = Beginner\n" +
        "2 = Intermediate\n" +
        "3 = Advanced",
        String(currentLevel)
    );

    if (input === null) return;

    const newLevel = Number(input);

    if (
        !Number.isInteger(newLevel) ||
        ![1, 2, 3].includes(newLevel)
    ) {
        alert("Please enter 1, 2, or 3.");
        return;
    }

    if (newLevel === currentLevel) {
        alert("Your skill is already at this level.");
        return;
    }

    try {

        const response = await fetch(
            `/api/student-skills/${skillId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },
                body: JSON.stringify({
                    proficiency_level: newLevel
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to update skill."
            );
        }

        alert("Skill proficiency updated successfully!");

        await loadProgressData();

    } catch (error) {

        console.error("Skill update error:", error);

        alert(error.message);
    }
}

// =====================================================
// DISPLAY SKILL IMPROVEMENT HISTORY
// =====================================================

function displaySkillHistory(history) {

    const container = document.getElementById("skillHistory");

    container.replaceChildren();

    if (!history || history.length === 0) {

        container.appendChild(
            createElement(
                "p",
                "empty-message",
                "No skill improvements recorded yet. Update a skill level to start your history."
            )
        );

        return;
    }

    history.forEach(record => {

        const item = createElement(
            "div",
            "skill-history-item"
        );

        const details = createElement(
            "div",
            "skill-history-details"
        );

        const name = createElement(
            "h3",
            "",
            record.skill_name
        );

        const category = createElement(
            "p",
            "",
            record.category || "General Skill"
        );

        details.append(name, category);

        const change = createElement(
            "div",
            "skill-level-change",
            `${record.previous_level_name || "New"} → ${record.new_level_name}`
        );

        const date = createElement(
            "small",
            "",
            new Date(record.updated_at).toLocaleString()
        );

        item.append(details, change, date);

        container.appendChild(item);
    });
}

// =====================================================
// FETCH PROGRESS DATA FROM FLASK API
// =====================================================

async function loadProgressData() {

    try {

        const response = await fetch(API_URL, {
            method: "GET",
            headers: {
                "Authorization": "Bearer " + token
            }
        });

        if (response.status === 401) {
            sessionStorage.removeItem("access_token");
            window.location.replace("/");
            return;
        }

        const data = await response.json();

        if (!response.ok || data.status !== "success") {
            throw new Error(
                data.message || "Unable to load progress."
            );
        }

        // Use student ID to separate activity progress
        storageKey = "studentProgress_" + data.student_id;

        displaySkillStatistics(data.summary);
        displaySkills(data.skills);
        displaySkillHistory(data.history);

    } catch (error) {

        console.error("Progress loading error:", error);

        const container = document.getElementById("skillList");

        if (container) {
            container.textContent =
                "Unable to load technical skills. Please refresh the page.";
        }
    }
}

// =====================================================
// RESET LEARNING ACTIVITY PROGRESS
// =====================================================

document.getElementById("resetProgress").addEventListener(
    "click",
    function () {

        const confirmReset = confirm(
            "Are you sure you want to reset your learning activity progress?"
        );

        if (!confirmReset) return;

        tasks.forEach(task => {

            const checkbox = document.getElementById(task);

            if (checkbox) {
                checkbox.checked = false;
            }
        });

        localStorage.removeItem(storageKey);

        updateActivityProgress();

        document.getElementById("statusMessage").textContent =
            "Your learning activity progress has been reset.";
    }
);

// =====================================================
// INITIALIZE PROGRESS TRACKER
// =====================================================

async function initializeProgressTracker() {

    createSkillSection();

    await loadProgressData();

    loadActivityProgress();
}

initializeProgressTracker();
