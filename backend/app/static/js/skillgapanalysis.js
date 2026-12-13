
document.addEventListener("DOMContentLoaded", function () {

    // ============================================
    // CONFIGURATION
    // ============================================

    const API_BASE_URL = "";
    const token = sessionStorage.getItem("access_token");

    const DEFAULT_LOCATION = "all";
    const RESULTS_PER_PAGE = 20;

    // ============================================
    // HTML ELEMENTS
    // ============================================

    const jobCategory = document.getElementById("jobCategory");
    const jobKeyword = document.getElementById("jobKeyword");
    const jobLocation = document.getElementById("jobLocation");

    const searchJobsBtn = document.getElementById("searchJobsBtn");
    const jobSearchMessage = document.getElementById("jobSearchMessage");

    const jobResultsSection = document.getElementById("jobResultsSection");
    const jobCardsContainer = document.getElementById("jobCardsContainer");

    const jobRole = document.getElementById("jobRole");
    const analyzeBtn = document.getElementById("analyzeBtn");

    const resultSection = document.getElementById("resultSection");
    const emptySection = document.getElementById("emptySection");

    const matchPercentage = document.getElementById("matchPercentage");
    const matchMessage = document.getElementById("matchMessage");
    const scoreCircle = document.getElementById("scoreCircle");

    const matchingSkills = document.getElementById("matchingSkills");
    const missingSkills = document.getElementById("missingSkills");
    const recommendations = document.getElementById("recommendations");

    const saveAnalysisBtn = document.getElementById("saveAnalysisBtn");
    const reAnalyzeBtn = document.getElementById("reAnalyzeBtn");

    const saveMessage = document.getElementById("saveMessage");
    const selectionMessage = document.getElementById("selectionMessage");

    // Roadmap elements

    const roadmapWeeks = document.getElementById("roadmapWeeks");
    const roadmapProgressPercentage =
        document.getElementById("roadmapProgressPercentage");
    const roadmapProgressFill =
        document.getElementById("roadmapProgressFill");
    const roadmapProgressBar =
        document.getElementById("roadmapProgressBar");
    const roadmapTaskCount =
        document.getElementById("roadmapTaskCount");

    // ============================================
    // APPLICATION STATE
    // ============================================

   let currentJobs = [];
let selectedJob = null;

let currentPage = 1;
let hasMoreJobs = true;
let isLoadingMore = false;
let lastSearch = null;

    let currentAnalysis = null;
    let currentAnalysisId = null;
    let currentRoadmap = [];

    let roleOptions = {};

    // ============================================
    // AUTHENTICATION
    // ============================================

    if (!token) {
        window.location.replace("/");
        return;
    }

    // ============================================
    // GENERAL HELPERS
    // ============================================

    function showMessage(element, message, color = "#333") {
        if (!element) return;

        element.textContent = message;
        element.style.color = color;
    }

    function getHeaders() {
        return {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        };
    }

    async function getJSON(response) {

        if (response.status === 401) {
            window.location.replace("/");
            throw new Error("Your session has expired. Please log in again.");
        }

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error("The server returned an invalid response.");
        }

        if (!response.ok) {
            throw new Error(
                data.message ||
                data.error ||
                data.msg ||
                "Something went wrong. Please try again."
            );
        }

        return data;
    }

    function addOption(selectElement, value, text) {

        if (!selectElement) return;

        const option = document.createElement("option");

        option.value = value;
        option.textContent = text;

        selectElement.appendChild(option);
    }

    function resetDropdown(selectElement, message) {

        if (!selectElement) return;

        selectElement.innerHTML = "";
        addOption(selectElement, "", message);
    }

    function getCategoryName(category) {

        if (typeof category === "string") {
            return category;
        }

        if (category && typeof category === "object") {
            return category.name ||
                category.category ||
                category.value ||
                "";
        }

        return "";
    }

    function getSafeURL(value) {

        if (!value || typeof value !== "string") {
            return null;
        }

        try {

            const url = new URL(value);

            if (
                url.protocol === "https:" ||
                url.protocol === "http:"
            ) {
                return url.href;
            }

        } catch (error) {
            console.warn("Invalid URL:", value);
        }

        return null;
    }

    // ============================================
    // JOB DATA HELPERS
    // ============================================

    function getJobId(job) {
        return job.opportunity_id ??
            job.id ??
            job.job_id ??
            null;
    }

    function getJobTitle(job) {
        return job.job_title ||
            job.title ||
            "Job Title Not Available";
    }

    function getCompanyName(job) {

        if (typeof job.company === "string") {
            return job.company;
        }

        if (job.company && typeof job.company === "object") {
            return job.company.display_name ||
                job.company.name ||
                "Company not specified";
        }

        return job.company_name ||
            job.employer ||
            "Company not specified";
    }

   function getJobLocation(job) {

    if (typeof job.location === "string") {
        return job.location;
    }

    if (job.location && typeof job.location === "object") {
        return job.location.display_name ||
            job.location.name ||
            "Location not specified";
    }

    return "Location not specified";
}

    function getApplicationURL(job) {
        return getSafeURL(
            job.apply_url ||
            job.redirect_url ||
            job.job_url ||
            job.url ||
            job.application_url ||
            ""
        );
    }

    function getRequiredSkills(job) {

        if (Array.isArray(job.required_skills)) {
            return job.required_skills;
        }

        if (Array.isArray(job.skills)) {
            return job.skills;
        }

        return [];
    }

    // ============================================
    // LOAD LIVE FILTERS
    // ============================================

    async function loadLiveFilters() {

        showMessage(
            jobSearchMessage,
            "Loading IT categories and job roles...",
            "#2563eb"
        );

        if (searchJobsBtn) {
            searchJobsBtn.disabled = true;
        }

        resetDropdown(jobCategory, "-- Loading categories --");
        resetDropdown(jobKeyword, "-- Select a category first --");
        resetDropdown(jobLocation, "-- Loading locations --");
        resetDropdown(jobRole, "-- Search for jobs first --");

        if (jobKeyword) jobKeyword.disabled = true;
        if (jobRole) jobRole.disabled = true;
        if (analyzeBtn) analyzeBtn.disabled = true;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/jobs/filters`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );

            const data = await getJSON(response);

            const categories = Array.isArray(data.categories)
                ? data.categories
                : [];

            roleOptions = data.role_options || {};

            resetDropdown(jobCategory, "-- Select IT Category --");

            categories.forEach(function (category) {

                const categoryName = getCategoryName(category);

                if (!categoryName) return;

                addOption(
                    jobCategory,
                    categoryName,
                    categoryName
                );
            });
resetDropdown(jobLocation, "-- Select Location --");

// All India as the default option
addOption(jobLocation, "all", "All India");

// Load cities returned by the backend
const locations = Array.isArray(data.locations)
    ? data.locations
    : [];

locations.forEach(function (location) {

    const locationName = typeof location === "string"
        ? location
        : location.name || location.value || location.city || "";

    if (!locationName) return;

    const normalized = locationName.trim().toLowerCase();

    if (
        normalized === "all" ||
        normalized === "all india" ||
        normalized === "india"
    ) {
        return;
    }

    const alreadyAdded = Array.from(jobLocation.options).some(
        option => option.value.toLowerCase() === normalized
    );

    if (!alreadyAdded) {
        addOption(jobLocation, locationName, locationName);
    }
});

// Select All India by default
jobLocation.value = "all";

            if (categories.length === 0) {

                showMessage(
                    jobSearchMessage,
                    "No IT categories were returned by the backend.",
                    "#dc3545"
                );

                return;
            }

            if (searchJobsBtn) {
                searchJobsBtn.disabled = false;
            }

            showMessage(
                jobSearchMessage,
                `${categories.length} IT job categories loaded successfully.`,
                "#16834a"
            );

        } catch (error) {

            console.error("Filter loading error:", error);

            showMessage(
                jobSearchMessage,
                error.message,
                "#dc3545"
            );

        } finally {

            if (searchJobsBtn) {
                searchJobsBtn.disabled = false;
            }
        }
    }

    // ============================================
    // LOAD ROLES FOR SELECTED CATEGORY
    // ============================================

    function loadRolesForCategory() {

        if (!jobCategory || !jobKeyword) return;

        const selectedCategory = jobCategory.value;

        resetDropdown(jobKeyword, "-- Select Job Role --");
        jobKeyword.disabled = true;

        resetJobResults();

        if (!selectedCategory) return;

        let roles = [];

        if (Array.isArray(roleOptions[selectedCategory])) {

            roles = roleOptions[selectedCategory];

        } else {

            const matchingKey = Object.keys(roleOptions).find(
                key => key.toLowerCase() === selectedCategory.toLowerCase()
            );

            if (matchingKey) {
                roles = roleOptions[matchingKey];
            }
        }

        if (!Array.isArray(roles) || roles.length === 0) {

            showMessage(
                jobSearchMessage,
                "No job roles available for this category.",
                "#dc3545"
            );

            return;
        }

        roles.forEach(function (role) {

            const roleName = typeof role === "string"
                ? role
                : role.name || role.title || role.keyword || "";

            if (!roleName) return;

            addOption(jobKeyword, roleName, roleName);
        });

        jobKeyword.disabled = false;

        showMessage(
            jobSearchMessage,
            `${roles.length} job roles available in ${selectedCategory}.`,
            "#16834a"
        );
    }

    // ============================================
    // RESET JOB RESULTS
    // ============================================

    function resetJobResults() {

        currentJobs = [];
        selectedJob = null;

        if (jobCardsContainer) {
            jobCardsContainer.innerHTML = "";
        }

        if (jobResultsSection) {
            jobResultsSection.hidden = true;
        }

        resetDropdown(
            jobRole,
            "-- Search for jobs first --"
        );

        if (jobRole) jobRole.disabled = true;
        if (analyzeBtn) analyzeBtn.disabled = true;

        showMessage(selectionMessage, "", "");
    }

    // ============================================
    // DISPLAY LIVE JOB CARDS
    // ============================================
function displayJobCards(jobs, append = false) {

    if (!jobCardsContainer) return;

    if (!append) {
        jobCardsContainer.innerHTML = "";
    }

        if (!Array.isArray(jobs) || jobs.length === 0) {

            const message = document.createElement("p");
            message.className = "no-jobs-message";
            message.textContent = "No matching jobs found.";

            jobCardsContainer.appendChild(message);
            return;
        }

        jobs.forEach(function (job) {

            const jobId = getJobId(job);

            if (!jobId) return;

            const title = getJobTitle(job);
            const company = getCompanyName(job);
            const location = getJobLocation(job);
            const skills = getRequiredSkills(job);
            const applicationURL = getApplicationURL(job);

            // Main card

            const card = document.createElement("article");
            card.className = "job-card";
            card.dataset.jobId = String(jobId);

            // Category badge

            const badge = document.createElement("span");
            badge.className = "job-category-badge";
            badge.textContent = job.category || "IT Opportunity";

            card.appendChild(badge);

            // Job title

            const heading = document.createElement("h3");
            heading.textContent = title;
            card.appendChild(heading);

            // Company

            const companyText = document.createElement("p");
            companyText.className = "job-company";
            companyText.textContent = `🏢 ${company}`;
            card.appendChild(companyText);

            // Location

            const locationText = document.createElement("p");
            locationText.className = "job-location";
            locationText.textContent = `📍 ${location}`;
            card.appendChild(locationText);

            // Job type if available

            if (job.job_type || job.contract_type) {

                const typeText = document.createElement("p");
                typeText.className = "job-type";
                typeText.textContent =
                    `💼 ${job.job_type || job.contract_type}`;

                card.appendChild(typeText);
            }

            // Salary if available

            if (job.salary_min || job.salary_max) {

                const salaryText = document.createElement("p");
                salaryText.className = "job-salary";

                const min = job.salary_min
                    ? Number(job.salary_min).toLocaleString("en-IN")
                    : "";

                const max = job.salary_max
                    ? Number(job.salary_max).toLocaleString("en-IN")
                    : "";

                salaryText.textContent =
                    `💰 Salary: ${min}${min && max ? " - " : ""}${max}`;

                card.appendChild(salaryText);
            }

            // Required skills

            if (skills.length > 0) {

                const skillsWrapper = document.createElement("div");
                skillsWrapper.className = "job-required-skills";

                const skillsHeading = document.createElement("strong");
                skillsHeading.textContent = "Required Skills";

                skillsWrapper.appendChild(skillsHeading);

                const skillsList = document.createElement("div");
                skillsList.className = "job-skill-tags";

                skills.forEach(function (skill) {

                    const tag = document.createElement("span");

                    tag.className = "job-skill-tag";

                    tag.textContent = typeof skill === "string"
                        ? skill
                        : skill.skill_name || skill.name || "";

                    skillsList.appendChild(tag);
                });

                skillsWrapper.appendChild(skillsList);
                card.appendChild(skillsWrapper);

            } else {

                const skillsText = document.createElement("p");
                skillsText.className = "job-no-skills";
                skillsText.textContent =
                    "Required skills will be identified from the job description.";

                card.appendChild(skillsText);
            }

            // Description preview

            if (job.job_description || job.description) {

                const description = document.createElement("p");
                description.className = "job-description";

                const descriptionText =
                    job.job_description || job.description;

                description.textContent =
                    descriptionText.length > 180
                        ? descriptionText.substring(0, 180) + "..."
                        : descriptionText;

                card.appendChild(description);
            }

            // Card actions

            const actions = document.createElement("div");
            actions.className = "job-card-actions";

            if (applicationURL) {

                const applicationLink = document.createElement("a");

                applicationLink.href = applicationURL;
                applicationLink.textContent = "View / Apply";
                applicationLink.target = "_blank";
                applicationLink.rel = "noopener noreferrer";
                applicationLink.className = "job-apply-link";

                actions.appendChild(applicationLink);
            }

            const selectButton = document.createElement("button");

            selectButton.type = "button";
            selectButton.className = "job-select-btn";
            selectButton.textContent = "Select This Job";

            selectButton.addEventListener("click", function () {
                selectJob(job, selectButton);
            });

            actions.appendChild(selectButton);
            card.appendChild(actions);

            jobCardsContainer.appendChild(card);
        });
    }
    function createLoadMoreButton() {

    let button = document.getElementById("loadMoreJobsBtn");

    if (!button) {
        button = document.createElement("button");
        button.id = "loadMoreJobsBtn";
        button.textContent = "Load More Jobs";
        button.type = "button";

        jobCardsContainer.after(button);

        button.addEventListener("click", loadMoreJobs);
    }

    button.hidden = !hasMoreJobs;
    button.disabled = isLoadingMore;

    button.textContent = isLoadingMore
        ? "Loading..."
        : "Load More Jobs";
}
async function loadMoreJobs() {

    if (!hasMoreJobs || isLoadingMore || !lastSearch) {
        return;
    }

    isLoadingMore = true;
    createLoadMoreButton();

    try {

        const nextPage = currentPage + 1;

        const params = new URLSearchParams({
            category: lastSearch.category,
            keyword: lastSearch.keyword,
            location: lastSearch.location,
            country: "in",
            page: String(nextPage),
            results_per_page: String(RESULTS_PER_PAGE)
        });

        const response = await fetch(
            `${API_BASE_URL}/api/jobs/fetch?${params.toString()}`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        const data = await getJSON(response);

        const newJobs = Array.isArray(data.jobs)
            ? data.jobs
            : [];

        const existingIds = new Set(
            currentJobs.map(job => String(getJobId(job)))
        );

        const uniqueJobs = newJobs.filter(job =>
            !existingIds.has(String(getJobId(job)))
        );

        currentJobs.push(...uniqueJobs);

        currentPage = nextPage;

        hasMoreJobs =
            Number(data.total_jobs_received || 0) >= RESULTS_PER_PAGE;

        uniqueJobs.forEach(function (job) {

            const jobId = getJobId(job);

            if (!jobId) return;

            addOption(
                jobRole,
                String(jobId),
                `${getJobTitle(job)} - ${getCompanyName(job)} (${getJobLocation(job)})`
            );
        });

        displayJobCards(uniqueJobs, true);

        if (jobRole) {
            jobRole.disabled = currentJobs.length === 0;
        }

    } catch (error) {

        console.error("Load more jobs error:", error);

        showMessage(
            jobSearchMessage,
            error.message,
            "#dc3545"
        );

    } finally {

        isLoadingMore = false;
        createLoadMoreButton();
    }
}

    // ============================================
    // SELECT JOB
    // ============================================

    function selectJob(job, button) {

        const jobId = getJobId(job);

        if (!jobId) {

            showMessage(
                selectionMessage,
                "This job does not have a valid opportunity ID.",
                "#dc3545"
            );

            return;
        }

        selectedJob = job;

        if (jobRole) {
            jobRole.value = String(jobId);
        }

        if (analyzeBtn) {
            analyzeBtn.disabled = false;
        }

        // Remove previous selection

        document.querySelectorAll(".job-card").forEach(function (card) {

            card.classList.remove("selected-job-card");

            const oldButton = card.querySelector(".job-select-btn");

            if (oldButton) {
                oldButton.textContent = "Select This Job";
            }
        });

        // Highlight the selected card

        if (button) {

            const card = button.closest(".job-card");

            if (card) {
                card.classList.add("selected-job-card");
            }

            button.textContent = "Selected ✓";
        }

        showMessage(
            selectionMessage,
            `Selected: ${getJobTitle(job)} at ${getCompanyName(job)}.`,
            "#16834a"
        );
    }

    // ============================================
    // SEARCH LIVE JOBS
    // ============================================


async function searchLiveJobs(event) {

    if (event) {
        event.preventDefault();
    }

    const category = jobCategory?.value.trim() || "";
    const keyword = jobKeyword?.value.trim() || "";

    // Read the selected location. Never reset this dropdown here.
    const location = jobLocation?.value?.trim() || "all";

    const isAllIndia = [
        "all",
        "all india",
        "india"
    ].includes(location.toLowerCase());

    if (!category || !keyword) {
        showMessage(
            jobSearchMessage,
            "Please select an IT category and job role first.",
            "#dc3545"
        );
        return;
    }

    if (searchJobsBtn) {
        searchJobsBtn.disabled = true;
        searchJobsBtn.textContent = "Searching...";
    }

    resetJobResults();

    currentAnalysis = null;
    currentAnalysisId = null;
    currentRoadmap = [];

    if (resultSection) resultSection.hidden = true;
    if (emptySection) emptySection.hidden = false;
    if (saveMessage) saveMessage.textContent = "";

    showMessage(
        jobSearchMessage,
        `Fetching ${keyword} jobs ${
            isAllIndia ? "across India" : "in " + location
        } from Adzuna...`,
        "#2563eb"
    );
    currentPage = 1;
hasMoreJobs = true;

lastSearch = {
    category: category,
    keyword: keyword,
    location: isAllIndia ? "all" : location
};

    try {

        const params = new URLSearchParams({
            category: category,
            keyword: keyword,
            location: isAllIndia ? "all" : location,
            country: "in",
            page: "1",
            results_per_page: String(RESULTS_PER_PAGE)
        });

        const response = await fetch(
            `${API_BASE_URL}/api/jobs/fetch?${params.toString()}`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        const data = await getJSON(response);

        const jobs = Array.isArray(data.jobs)
            ? data.jobs
            : [];

        currentJobs = jobs;
        currentPage = 1;

hasMoreJobs =
    Number(data.total_jobs_received || 0) >= RESULTS_PER_PAGE;

        resetDropdown(
            jobRole,
            "-- Select a Live Job Opportunity --"
        );

        jobs.forEach(function (job) {

            const jobId = getJobId(job);

            if (!jobId) return;

            const title = getJobTitle(job);
            const company = getCompanyName(job);
            const actualJobLocation = getJobLocation(job);

            addOption(
                jobRole,
                String(jobId),
                `${title} - ${company} (${actualJobLocation})`
            );
        });

        if (jobRole) {
            jobRole.disabled = jobs.length === 0;
        }

        displayJobCards(jobs);
        createLoadMoreButton();

        if (jobResultsSection) {
            jobResultsSection.hidden = false;
        }

        if (jobs.length === 0) {

            showMessage(
                jobSearchMessage,
                `No matching jobs found ${
                    isAllIndia ? "across India" : "in " + location
                }. Try another role or location.`,
                "#dc3545"
            );

        } else {

            showMessage(
                jobSearchMessage,
                `${jobs.length} live job listings fetched successfully ${
                    isAllIndia ? "across India" : "in " + location
                }.`,
                "#16834a"
            );

            showMessage(
                selectionMessage,
                "Select a job card or choose an opportunity from the dropdown.",
                "#2563eb"
            );
        }

        console.log("Adzuna job response:", data);

    } catch (error) {

        console.error("Live job search error:", error);

        showMessage(
            jobSearchMessage,
            error.message,
            "#dc3545"
        );

    } finally {

        if (searchJobsBtn) {
            searchJobsBtn.disabled = false;
            searchJobsBtn.textContent = "Search Live Jobs";
        }
    }
}


    // ============================================
    // DROPDOWN JOB SELECTION
    // ============================================

    function handleDropdownSelection() {

        const selectedId = jobRole.value;

        selectedJob = currentJobs.find(function (job) {
            return String(getJobId(job)) === String(selectedId);
        }) || null;

        analyzeBtn.disabled = !selectedJob;

        document.querySelectorAll(".job-card").forEach(function (card) {

            card.classList.remove("selected-job-card");

            const button = card.querySelector(".job-select-btn");

            if (button) {
                button.textContent = "Select This Job";
            }
        });

        if (selectedJob) {

            const selectedCard = document.querySelector(
                `.job-card[data-job-id="${CSS.escape(String(selectedId))}"]`
            );

            if (selectedCard) {

                selectedCard.classList.add("selected-job-card");

                const button = selectedCard.querySelector(".job-select-btn");

                if (button) {
                    button.textContent = "Selected ✓";
                }
            }

            showMessage(
                selectionMessage,
                `Selected: ${getJobTitle(selectedJob)}.`,
                "#16834a"
            );
        }
    }

    // ============================================
    // DISPLAY MATCHING AND MISSING SKILLS
    // ============================================

    function displaySkills(container, skillArray, className = "") {

        if (!container) return;

        container.innerHTML = "";

        if (!Array.isArray(skillArray) || skillArray.length === 0) {

            const message = document.createElement("p");
            message.className = "empty-message";
            message.textContent = "No skills found.";

            container.appendChild(message);
            return;
        }

        skillArray.forEach(function (skill) {

            const tag = document.createElement("span");

            tag.className = "skill-tag " + className;

            tag.textContent = typeof skill === "string"
                ? skill
                : skill.skill_name || skill.name || "";

            container.appendChild(tag);
        });
    }

    // ============================================
    // DISPLAY LEARNING RECOMMENDATIONS
    // ============================================

    function displayRecommendations(items) {

        if (!recommendations) return;

        recommendations.innerHTML = "";

        if (!Array.isArray(items) || items.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "No learning recommendations available.";

            recommendations.appendChild(message);
            return;
        }

        items.forEach(function (item) {

            const div = document.createElement("div");
            div.className = "recommendation-item";

            const heading = document.createElement("h3");

            heading.textContent =
                item.missing_skill ||
                item.skill ||
                "Recommended Skill";

            div.appendChild(heading);

            const level = document.createElement("p");

            level.textContent =
                "Difficulty Level: " +
                (item.difficulty_level || item.difficulty || "Not specified");

            div.appendChild(level);

            const topicsHeading = document.createElement("strong");
            topicsHeading.textContent = "Topics to Learn:";

            div.appendChild(topicsHeading);

            const topicsList = document.createElement("ul");

            const topics = item.topics_to_learn || item.topics || [];

            if (Array.isArray(topics) && topics.length > 0) {

                topics.forEach(function (topic) {

                    const li = document.createElement("li");
                    li.textContent = topic;

                    topicsList.appendChild(li);
                });

            } else {

                const li = document.createElement("li");
                li.textContent = "No topics available.";

                topicsList.appendChild(li);
            }

            div.appendChild(topicsList);

            const resource = document.createElement("p");

            resource.textContent =
                "Learning Resource: " +
                (item.learning_resource || item.resource || "Not available");

            div.appendChild(resource);

            const resourceURL = getSafeURL(
                item.resource_url || item.url || ""
            );

            if (resourceURL) {

                const link = document.createElement("a");

                link.href = resourceURL;
                link.textContent = "Visit Learning Resource";
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                div.appendChild(link);
            }

            recommendations.appendChild(div);
        });
    }

    // ============================================
    // ROADMAP PROGRESS
    // ============================================

    function updateRoadmapProgress() {

        const tasks = currentRoadmap.flatMap(function (week) {
            return Array.isArray(week.tasks) ? week.tasks : [];
        });

        const totalTasks = tasks.length;

        const completedTasks = tasks.filter(function (task) {
            return task.completed === true;
        }).length;

        const percentage = totalTasks > 0
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

        if (roadmapProgressPercentage) {
            roadmapProgressPercentage.textContent = percentage + "%";
        }

        if (roadmapProgressFill) {
            roadmapProgressFill.style.width = percentage + "%";
        }

        if (roadmapProgressBar) {
            roadmapProgressBar.setAttribute("aria-valuenow", percentage);
        }

        if (roadmapTaskCount) {
            roadmapTaskCount.textContent =
                `${completedTasks} of ${totalTasks} tasks completed`;
        }
    }

    // ============================================
    // DISPLAY WEEKLY ROADMAP
    // ============================================

    function displayRoadmap(roadmap) {

        if (!roadmapWeeks) return;

        roadmapWeeks.innerHTML = "";

        currentRoadmap = Array.isArray(roadmap)
            ? roadmap
            : roadmap && Array.isArray(roadmap.weeks)
                ? roadmap.weeks
                : [];

        if (currentRoadmap.length === 0) {

            const message = document.createElement("p");

            message.textContent =
                "No weekly learning roadmap is available for this analysis. Save your analysis to generate your roadmap.";

            roadmapWeeks.appendChild(message);

            updateRoadmapProgress();
            return;
        }

        currentRoadmap.forEach(function (week, weekIndex) {

            const weekCard = document.createElement("div");
            weekCard.className = "roadmap-week-card";

            const heading = document.createElement("h3");

            heading.textContent =
                week.title || `Week ${week.week || weekIndex + 1}`;

            weekCard.appendChild(heading);

            const tasks = Array.isArray(week.tasks)
                ? week.tasks
                : [];

            if (tasks.length === 0) {

                const empty = document.createElement("p");
                empty.textContent = "No tasks added for this week.";

                weekCard.appendChild(empty);
            }

            tasks.forEach(function (task) {

                const taskCard = document.createElement("div");
                taskCard.className = "roadmap-task";

                const label = document.createElement("label");
                label.className = "roadmap-task-label";

                const checkbox = document.createElement("input");

                checkbox.type = "checkbox";
                checkbox.checked = task.completed === true;

                checkbox.disabled =
                    !task.task_id || !currentAnalysisId;

                const taskText = document.createElement("span");

                taskText.textContent = task.skill || "Learning task";

                label.appendChild(checkbox);
                label.appendChild(taskText);

                taskCard.appendChild(label);

                if (Array.isArray(task.topics) && task.topics.length > 0) {

                    const topics = document.createElement("p");

                    topics.textContent =
                        "Topics: " + task.topics.join(", ");

                    taskCard.appendChild(topics);
                }

                if (task.difficulty) {

                    const difficulty = document.createElement("p");

                    difficulty.textContent =
                        "Difficulty: " + task.difficulty;

                    taskCard.appendChild(difficulty);
                }

                if (task.resource) {

                    const resource = document.createElement("p");

                    resource.textContent =
                        "Learning Resource: " + task.resource;

                    taskCard.appendChild(resource);
                }

                const resourceURL = getSafeURL(task.resource_url || "");

                if (resourceURL) {

                    const link = document.createElement("a");

                    link.href = resourceURL;
                    link.textContent = "Open Learning Resource";
                    link.target = "_blank";
                    link.rel = "noopener noreferrer";

                    taskCard.appendChild(link);
                }

                checkbox.addEventListener("change", async function () {
                    await updateRoadmapTask(task, checkbox);
                });

                weekCard.appendChild(taskCard);
            });

            roadmapWeeks.appendChild(weekCard);
        });

        updateRoadmapProgress();
    }

    // ============================================
    // UPDATE ROADMAP TASK IN DATABASE
    // ============================================

    async function updateRoadmapTask(task, checkbox) {

        if (!currentAnalysisId || !task.task_id) {

            checkbox.checked = !checkbox.checked;

            showMessage(
                saveMessage,
                "Save your analysis before updating learning progress.",
                "#dc3545"
            );

            return;
        }

        const newStatus = checkbox.checked;

        checkbox.disabled = true;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/skill-gap/${currentAnalysisId}/roadmap/${encodeURIComponent(task.task_id)}`,
                {
                    method: "PUT",
                    headers: getHeaders(),
                    body: JSON.stringify({
                        completed: newStatus
                    })
                }
            );

            const data = await getJSON(response);

            task.completed = newStatus;

            updateRoadmapProgress();

            showMessage(
                saveMessage,
                data.message || "Learning progress updated successfully!",
                "#16834a"
            );

        } catch (error) {

            console.error("Roadmap update error:", error);

            checkbox.checked = !newStatus;

            showMessage(
                saveMessage,
                error.message,
                "#dc3545"
            );

        } finally {

            checkbox.disabled = false;
        }
    }

    // ============================================
    // LOAD SAVED ANALYSIS
    // ============================================

    async function loadSavedRoadmap(analysisId) {

        const response = await fetch(
            `${API_BASE_URL}/api/skill-gap/history/${analysisId}`,
            {
                method: "GET",
                headers: getHeaders()
            }
        );

        const data = await getJSON(response);

        return data.analysis || data;
    }

    // ============================================
    // ANALYZE SELECTED JOB
    // ============================================

    async function analyzeSkills() {

        const opportunityId = jobRole?.value;

        if (!opportunityId) {

            showMessage(
                selectionMessage,
                "Please select a job opportunity first.",
                "#dc3545"
            );

            return;
        }

        analyzeBtn.disabled = true;
        analyzeBtn.textContent = "Analyzing...";

        showMessage(
            selectionMessage,
            "Calculating your skill match...",
            "#2563eb"
        );

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/jobs/match/${encodeURIComponent(opportunityId)}`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );

            const data = await getJSON(response);

            const result = data.result || {};

            const matched = Array.isArray(result.matched_skills)
                ? result.matched_skills
                : [];

            const missing = Array.isArray(result.missing_skills)
                ? result.missing_skills
                : [];

            const recommendationsData =
                Array.isArray(data.learning_recommendations)
                    ? data.learning_recommendations
                    : [];

            const percentage = Math.max(
                0,
                Math.min(100, Number(result.match_percentage) || 0)
            );

            currentAnalysis = {

                opportunityId: Number(opportunityId),

                jobTitle: data.job_title ||
                    getJobTitle(selectedJob || {}),

                percentage: percentage,

                matchedSkills: matched,

                missingSkills: missing,

                recommendations: recommendationsData,

                saved: false
            };

            currentAnalysisId = null;
            currentRoadmap = [];

            saveAnalysisBtn.disabled = false;
            saveAnalysisBtn.textContent = "Save Analysis";

            // Score

            matchPercentage.textContent = percentage + "%";

            scoreCircle.style.background =
                `conic-gradient(#2563eb ${percentage}%, #dbeafe ${percentage}%)`;

            scoreCircle.style.border = "none";

            // Score message

            if (percentage >= 75) {

                matchMessage.textContent =
                    "Great work! You have a strong skill match for this role.";

            } else if (percentage >= 40) {

                matchMessage.textContent =
                    "Good start! Learn the missing skills to improve your readiness.";

            } else {

                matchMessage.textContent =
                    "You have some skills to build. Start with the recommended skills below.";
            }

            displaySkills(matchingSkills, matched);

            displaySkills(missingSkills, missing, "missing-tag");

            displayRecommendations(recommendationsData);

            displayRoadmap([]);

            emptySection.hidden = true;
            resultSection.hidden = false;

            saveMessage.textContent = "";

            showMessage(selectionMessage, "", "");

            console.log("Skill gap analysis:", data);

            resultSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

        } catch (error) {

            console.error("Skill analysis error:", error);

            showMessage(
                selectionMessage,
                error.message,
                "#dc3545"
            );

        } finally {

            analyzeBtn.disabled = false;
            analyzeBtn.textContent = "Analyze My Skills";
        }
    }

    // ============================================
    // SAVE ANALYSIS
    // ============================================

    async function saveAnalysis() {

        if (!currentAnalysis) {

            showMessage(
                saveMessage,
                "Please analyze a job first.",
                "#dc3545"
            );

            return;
        }

        if (currentAnalysis.saved) {

            showMessage(
                saveMessage,
                "This analysis has already been saved.",
                "#16834a"
            );

            return;
        }

        saveAnalysisBtn.disabled = true;
        saveAnalysisBtn.textContent = "Saving...";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/skill-gap/save`,
                {
                    method: "POST",
                    headers: getHeaders(),

                    body: JSON.stringify({

                        opportunity_id: currentAnalysis.opportunityId,

                        match_percentage: currentAnalysis.percentage,

                        matched_skills: currentAnalysis.matchedSkills,

                        missing_skills: currentAnalysis.missingSkills,

                        recommendations: currentAnalysis.recommendations
                    })
                }
            );

            const data = await getJSON(response);

            const savedAnalysis = data.analysis || data;

            currentAnalysisId =
                savedAnalysis.id ||
                data.analysis_id ||
                null;

            currentAnalysis.saved = true;

            let roadmap =
                savedAnalysis.learning_roadmap ||
                data.learning_roadmap ||
                null;

            // Load roadmap from history if not in save response

            if (!roadmap && currentAnalysisId) {

                try {

                    const saved = await loadSavedRoadmap(currentAnalysisId);

                    roadmap = saved.learning_roadmap || [];

                } catch (error) {

                    console.error("Roadmap loading error:", error);
                }
            }

            displayRoadmap(roadmap || []);

            // Enable checkboxes after saving

            showMessage(
                saveMessage,
                data.message || "Analysis saved successfully!",
                "#16834a"
            );

            saveAnalysisBtn.textContent = "Analysis Saved";

            console.log("Saved analysis:", data);

        } catch (error) {

            console.error("Save analysis error:", error);

            showMessage(
                saveMessage,
                error.message,
                "#dc3545"
            );

            saveAnalysisBtn.disabled = false;
            saveAnalysisBtn.textContent = "Save Analysis";
        }
    }

    // ============================================
    // RESET ANALYSIS PAGE
    // ============================================

    function resetAnalysisPage() {

        if (resultSection) resultSection.hidden = true;
        if (emptySection) emptySection.hidden = false;

        currentAnalysis = null;
        currentAnalysisId = null;
        currentRoadmap = [];

        if (saveMessage) {
            saveMessage.textContent = "";
        }

        if (scoreCircle) {
            scoreCircle.style.background = "";
            scoreCircle.style.border = "";
        }

        if (saveAnalysisBtn) {
            saveAnalysisBtn.disabled = false;
            saveAnalysisBtn.textContent = "Save Analysis";
        }

        displayRoadmap([]);

        showMessage(
            selectionMessage,
            "Select another job opportunity to analyze.",
            "#2563eb"
        );

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    // ============================================
    // EVENT LISTENERS
    // ============================================

    if (jobCategory) {
        jobCategory.addEventListener("change", loadRolesForCategory);
    }

    if (searchJobsBtn) {
        searchJobsBtn.addEventListener("click", searchLiveJobs);
    }

    if (jobRole) {
        jobRole.addEventListener("change", handleDropdownSelection);
    }

    if (analyzeBtn) {
        analyzeBtn.addEventListener("click", analyzeSkills);
    }

    if (saveAnalysisBtn) {
        saveAnalysisBtn.addEventListener("click", saveAnalysis);
    }

    if (reAnalyzeBtn) {
        reAnalyzeBtn.addEventListener("click", resetAnalysisPage);
    }

    // ============================================
    // INITIAL PAGE LOAD
    // ============================================

    resetJobResults();

    displayRoadmap([]);

    loadLiveFilters();

});
