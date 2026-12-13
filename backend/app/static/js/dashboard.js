
const API_BASE_URL = "http://127.0.0.1:5000";

const token = sessionStorage.getItem("access_token");

const JOB_REFRESH_INTERVAL = 6 * 60 * 60 * 1000;


// FETCH LIVE JOBS FROM ADZUNA
async function fetchLiveJobs() {

    const lastFetchTime = Number(
        localStorage.getItem("adzuna_last_fetch") || 0
    );

    const currentTime = Date.now();

    if (currentTime - lastFetchTime < JOB_REFRESH_INTERVAL) {
        console.log("Adzuna jobs are recently updated. Skipping fetch.");
        return;
    }

    try {

        console.log("Fetching live jobs from Adzuna...");

        const response = await fetch(
            `${API_BASE_URL}/api/jobs/fetch?keyword=Python&location=Bengaluru&country=in&page=1&results_per_page=10`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Adzuna job fetching failed."
            );
        }

        localStorage.setItem(
            "adzuna_last_fetch",
            Date.now().toString()
        );

        console.log("Adzuna jobs fetched successfully:", data);

    } catch (error) {

        console.error("Adzuna API error:", error);
        console.log("Loading previously saved jobs instead.");

    }
}


// LOAD DASHBOARD DATA
async function loadDashboard() {

    if (!token) {
        window.location.replace("/");
        return;
    }

    try {

        // Fetch live jobs first
        await fetchLiveJobs();

        // Fetch dashboard data
        const response = await fetch(
            `${API_BASE_URL}/api/dashboard/`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                }
            }
        );

        const data = await response.json();

        if (response.status === 401) {
            logout();
            return;
        }

        if (!response.ok) {
            throw new Error(
                data.message || "Unable to load dashboard."
            );
        }

        // STUDENT DETAILS
        const studentName = data.student?.name || "Student";

        const savedStudent = JSON.parse(
            sessionStorage.getItem("student") || "{}"
        );

        const studentEmail = savedStudent.email || "";

        document.getElementById("userName").textContent =
            studentName;

        document.getElementById("welcomeHeading").textContent =
            `Welcome Back, ${studentName}! 👋`;

        document.getElementById("userEmail").textContent =
            studentEmail;

        document.getElementById("userAvatar").textContent =
            studentName.charAt(0).toUpperCase();


        // DASHBOARD STATISTICS
        const statistics = data.dashboard_statistics || {};

        // Total Skills
        document.getElementById("totalSkills").textContent =
            statistics.total_student_skills ?? 0;


        // PLACEMENT READINESS
        const readinessScore =
            statistics.placement_readiness_score;

        const readinessStatus =
            statistics.placement_readiness_status;

        document.getElementById("placementReadiness").textContent =
            readinessScore !== null && readinessScore !== undefined
                ? `${Number(readinessScore).toFixed(1)}%`
                : "N/A";

        document.getElementById("readinessStatus").textContent =
            readinessStatus === "insufficient_data"
                ? "Complete your profile and activities"
                : `Status: ${readinessStatus || "Not available"}`;


        // AVERAGE JOB MATCH
        document.getElementById("averageMatch").textContent =
            `${Number(
                statistics.average_job_match_percentage ?? 0
            ).toFixed(1)}%`;


        // RECOMMENDED JOBS
        document.getElementById("recommendedJobs").textContent =
            statistics.total_recommended_jobs ?? 0;


        // DEBUG INFORMATION
        console.log("Dashboard loaded successfully:", data);

        console.log(
            "Placement readiness:",
            statistics.placement_readiness_score
        );

        console.log(
            "Readiness components:",
            statistics.placement_readiness_components
        );

    } catch (error) {

        console.error("Dashboard loading error:", error);

    }
}


// LOGOUT
function logout() {

    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("student");
    sessionStorage.removeItem("studentEmail");

    window.location.replace("/");
}


// LOGOUT BUTTON
const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.addEventListener("click", logout);
}


// LOAD DASHBOARD
loadDashboard();
