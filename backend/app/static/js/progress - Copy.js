
const SESSION_KEY = "skillAnalyzerLoggedIn";

const email = sessionStorage.getItem(SESSION_KEY);

if (!email) {
    window.location.replace("login.html");
}

// Keep each student's progress separate
const storageKey = "studentProgress_" + email;

const tasks = [
    "profileTask",
    "resumeTask",
    "skillTask",
    "assessmentTask"
];

function loadProgress() {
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

            checkbox.addEventListener("change", updateProgress);
        }
    });

    updateProgress();
}

function updateProgress() {

    const completed = tasks.filter(task => {
        return document.getElementById(task).checked;
    });

    const total = tasks.length;
    const completedCount = completed.length;
    const percentage = Math.round((completedCount / total) * 100);

    // Save this student's progress
    localStorage.setItem(storageKey, JSON.stringify(completed));

    // Update summary cards
    document.getElementById("overallProgress").textContent =
        percentage + "%";

    document.getElementById("completedTasks").textContent =
        completedCount;

    document.getElementById("remainingTasks").textContent =
        total - completedCount;

    // Update progress bar
    document.getElementById("overallBar").style.width =
        percentage + "%";

    document.getElementById("progressLabel").textContent =
        percentage + "% Completed";

    // Learning level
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

    document.getElementById("readinessLevel").textContent = level;

    // Progress message
    let description = "Start completing activities to track your progress.";

    if (percentage === 100) {
        description = "Excellent! You have completed all listed activities.";
    } else if (percentage >= 50) {
        description = "Great progress! Keep working towards your career goal.";
    } else if (percentage > 0) {
        description = "Good start! Continue completing your activities.";
    }

    document.getElementById("progressDescription").textContent =
        description;
}

// Reset progress
document.getElementById("resetProgress").addEventListener("click", function () {

    const confirmReset = confirm(
        "Are you sure you want to reset your progress?"
    );

    if (!confirmReset) return;

    tasks.forEach(task => {
        document.getElementById(task).checked = false;
    });

    localStorage.removeItem(storageKey);

    updateProgress();

    document.getElementById("statusMessage").textContent =
        "Your progress has been reset successfully.";
});

// Load saved data
loadProgress();
