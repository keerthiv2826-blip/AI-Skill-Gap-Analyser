
document.addEventListener("DOMContentLoaded", function () {

    const API_BASE_URL = "";

    const token = sessionStorage.getItem("access_token");

    const totalAnalyses = document.getElementById("totalAnalyses");
    const averageMatch = document.getElementById("averageMatch");
    const bestMatch = document.getElementById("bestMatch");

    const analysisList = document.getElementById("analysisList");
    const historyMessage = document.getElementById("historyMessage");

    // Check authentication
    if (!token) {
        window.location.replace("/");
        return;
    }

    // Display skills
    function createSkillList(skills) {

        const list = document.createElement("div");

        if (!skills || skills.length === 0) {
            list.textContent = "None";
            return list;
        }

        skills.forEach(function (skill) {

            const tag = document.createElement("span");

            tag.textContent = skill;
            tag.style.cssText =
                "display:inline-block;background:#e8f5ee;color:#16834a;" +
                "padding:6px 12px;border-radius:20px;margin:4px;";

            list.appendChild(tag);

        });

        return list;
    }

    // Display learning recommendations
    function createRecommendations(items) {

        const container = document.createElement("div");

        if (!items || items.length === 0) {
            container.textContent = "No learning recommendations saved.";
            return container;
        }

        items.forEach(function (item) {

            const card = document.createElement("div");
            card.style.marginTop = "12px";

            const heading = document.createElement("strong");
            heading.textContent = item.missing_skill || "Recommended Skill";

            card.appendChild(heading);

            if (item.difficulty_level) {
                const level = document.createElement("p");
                level.textContent = "Difficulty: " + item.difficulty_level;
                card.appendChild(level);
            }

            if (item.topics_to_learn) {

                const topics = document.createElement("ul");

                item.topics_to_learn.forEach(function (topic) {
                    const li = document.createElement("li");
                    li.textContent = topic;
                    topics.appendChild(li);
                });

                card.appendChild(topics);
            }

            if (item.learning_resource) {

                const resource = document.createElement("p");
                resource.textContent =
                    "Learning Resource: " + item.learning_resource;

                card.appendChild(resource);
            }

            if (item.resource_url) {

                const link = document.createElement("a");

                link.href = item.resource_url;
                link.textContent = "Visit Learning Resource";
                link.target = "_blank";
                link.rel = "noopener noreferrer";

                card.appendChild(link);
            }

            container.appendChild(card);

        });

        return container;
    }

    // Display analysis details
    function showAnalysisDetails(analysis, detailsContainer) {

        detailsContainer.innerHTML = "";

        const matchedHeading = document.createElement("h4");
        matchedHeading.textContent = "Matching Skills";
        detailsContainer.appendChild(matchedHeading);

        detailsContainer.appendChild(
            createSkillList(analysis.matched_skills)
        );

        const missingHeading = document.createElement("h4");
        missingHeading.textContent = "Missing Skills";
        missingHeading.style.marginTop = "15px";

        detailsContainer.appendChild(missingHeading);

        detailsContainer.appendChild(
            createSkillList(analysis.missing_skills)
        );

        const recommendationHeading = document.createElement("h4");
        recommendationHeading.textContent = "Learning Recommendations";
        recommendationHeading.style.marginTop = "15px";

        detailsContainer.appendChild(recommendationHeading);

        detailsContainer.appendChild(
            createRecommendations(analysis.recommendations)
        );
    }

    // Create analysis card
    function createAnalysisCard(analysis) {

        const card = document.createElement("div");
        card.className = "analysis-card";

        const title = document.createElement("h3");
        title.textContent = analysis.job_title || "Job Opportunity";

        card.appendChild(title);

        const match = document.createElement("p");
        match.className = "match";
        match.textContent =
            Number(analysis.match_percentage).toFixed(1) + "% Match";

        card.appendChild(match);

        const date = document.createElement("p");

        date.textContent = analysis.created_at
            ? "Analyzed on: " +
              new Date(analysis.created_at).toLocaleString()
            : "Analysis date unavailable";

        card.appendChild(date);

        if (analysis.location) {
            const location = document.createElement("p");
            location.textContent = "Location: " + analysis.location;
            card.appendChild(location);
        }

        if (analysis.job_type) {
            const jobType = document.createElement("p");
            jobType.textContent = "Job Type: " + analysis.job_type;
            card.appendChild(jobType);
        }

        const detailsContainer = document.createElement("div");

        detailsContainer.style.marginTop = "18px";
        detailsContainer.hidden = true;

        const viewButton = document.createElement("button");

        viewButton.className = "view-button";
        viewButton.textContent = "View Details";

        viewButton.addEventListener("click", function () {

            detailsContainer.hidden = !detailsContainer.hidden;

            viewButton.textContent = detailsContainer.hidden
                ? "View Details"
                : "Hide Details";

        });

        showAnalysisDetails(analysis, detailsContainer);

        card.appendChild(viewButton);
        card.appendChild(detailsContainer);

        return card;
    }

    // Load saved analysis history
    async function loadAnalysisHistory() {

        analysisList.innerHTML =
            "<p>Loading your analysis history...</p>";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/skill-gap/history`,
                {
                    method: "GET",
                    headers: {
                        "Authorization": `Bearer ${token}`,
                        "Content-Type": "application/json"
                    }
                }
            );

            if (response.status === 401) {
                window.location.replace("/");
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Unable to load analysis history."
                );
            }

            const analyses = data.analyses || [];

            // Update statistics
            totalAnalyses.textContent = analyses.length;

            if (analyses.length > 0) {

                const percentages = analyses.map(function (item) {
                    return Number(item.match_percentage) || 0;
                });

                const average =
                    percentages.reduce((sum, value) => sum + value, 0) /
                    percentages.length;

                const best = Math.max(...percentages);

                averageMatch.textContent = average.toFixed(1) + "%";
                bestMatch.textContent = best.toFixed(1) + "%";

            } else {

                averageMatch.textContent = "0%";
                bestMatch.textContent = "0%";

            }

            // Display analysis cards
            analysisList.innerHTML = "";

            if (analyses.length === 0) {

                const message = document.createElement("p");
                message.className = "empty-message";
                message.textContent =
                    "No saved analyses found. Analyze a job and save your results.";

                analysisList.appendChild(message);

                return;
            }

            analyses.forEach(function (analysis) {

                const card = createAnalysisCard(analysis);

                analysisList.appendChild(card);

            });

            historyMessage.textContent =
                analyses.length + " saved analyses found.";

            historyMessage.style.color = "#16834a";

            console.log("Analysis history loaded:", data);

        } catch (error) {

            console.error("Analysis history error:", error);

            analysisList.innerHTML = "";

            historyMessage.textContent =
                error.message || "Unable to load analysis history.";

            historyMessage.style.color = "#dc3545";

        }
    }

    // Initial loading
    loadAnalysisHistory();

});
