
document.addEventListener("DOMContentLoaded", function () {

    const API_BASE_URL = "";

    // Authentication
    const token = sessionStorage.getItem("access_token");

    if (!token) {
        window.location.replace("/");
        return;
    }

    // HTML elements
    const resumeFile = document.getElementById("resumeFile");
    const fileName = document.getElementById("fileName");
    const uploadBtn = document.getElementById("uploadBtn");
    const uploadMessage = document.getElementById("uploadMessage");

    const newSkill = document.getElementById("newSkill");
    const addSkillBtn = document.getElementById("addSkillBtn");
    const skillsList = document.getElementById("skillsList");
    const skillCount = document.getElementById("skillCount");
    const saveSkillsBtn = document.getElementById("saveSkillsBtn");
    const saveMessage = document.getElementById("saveMessage");

    let skills = [];

    // API headers
    function getHeaders() {
        return {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json"
        };
    }

    // Display messages
    function showMessage(element, message, color) {
        element.textContent = message;
        element.style.color = color;
    }

    // Load skills from MySQL
    async function loadStudentSkills() {

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/student-skills/`,
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );

            if (response.status === 401) {
                window.location.replace("/");
                return;
            }

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load skills.");
            }

            skills = data.skills || [];

            renderSkills();

        } catch (error) {
            console.error("Loading skills error:", error);

            showMessage(
                saveMessage,
                error.message || "Could not load your skills.",
                "#dc3545"
            );
        }
    }

    // Display skills
    function renderSkills() {

        skillsList.innerHTML = "";

        skillCount.textContent =
            skills.length + (skills.length === 1 ? " Skill" : " Skills");

        if (skills.length === 0) {

            skillsList.innerHTML =
                '<p class="empty-message">No skills added yet. Upload a resume or add skills manually.</p>';

            return;
        }

        skills.forEach(function (skill) {

            const item = document.createElement("div");
            item.className = "skill-item";

            const name = document.createElement("span");

            name.textContent =
                skill.skill_name +
                " (Level " + skill.proficiency_level + ")";

            const removeBtn = document.createElement("button");

            removeBtn.className = "remove-skill";
            removeBtn.type = "button";
            removeBtn.textContent = "×";
            removeBtn.title = "Remove " + skill.skill_name;

            removeBtn.addEventListener("click", function () {
                deleteStudentSkill(skill.id, removeBtn);
            });

            item.appendChild(name);
            item.appendChild(removeBtn);

            skillsList.appendChild(item);
        });
    }

    // Add a skill to MySQL
    async function addSkill() {

        const skillName = newSkill.value.trim();

        if (!skillName) {
            showMessage(
                saveMessage,
                "Please enter a skill.",
                "#dc3545"
            );
            return;
        }

        addSkillBtn.disabled = true;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/student-skills/`,
                {
                    method: "POST",
                    headers: getHeaders(),
                    body: JSON.stringify({
                        skill_name: skillName,
                        proficiency_level: 1
                    })
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                window.location.replace("/");
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to add skill.");
            }

            newSkill.value = "";

            await loadStudentSkills();

            showMessage(
                saveMessage,
                "Skill added successfully to your database!",
                "#16834a"
            );

        } catch (error) {

            showMessage(
                saveMessage,
                error.message,
                "#dc3545"
            );

        } finally {
            addSkillBtn.disabled = false;
        }
    }

    addSkillBtn.addEventListener("click", addSkill);

    newSkill.addEventListener("keydown", function (event) {

        if (event.key === "Enter") {
            event.preventDefault();
            addSkill();
        }

    });

    // Delete a skill from MySQL
    async function deleteStudentSkill(skillId, button) {

        if (!confirm("Are you sure you want to remove this skill?")) {
            return;
        }

        button.disabled = true;

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/student-skills/${skillId}`,
                {
                    method: "DELETE",
                    headers: getHeaders()
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                window.location.replace("/");
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Unable to delete skill.");
            }

            await loadStudentSkills();

            showMessage(
                saveMessage,
                "Skill removed successfully!",
                "#16834a"
            );

        } catch (error) {

            showMessage(
                saveMessage,
                error.message,
                "#dc3545"
            );

            button.disabled = false;
        }
    }

    // Show selected resume filename
    resumeFile.addEventListener("change", function () {

        const file = resumeFile.files[0];

        fileName.textContent = file
            ? file.name
            : "No file selected";

        uploadMessage.textContent = "";
    });

    // Upload resume to Flask backend
    uploadBtn.addEventListener("click", async function () {

        const file = resumeFile.files[0];

        if (!file) {
            showMessage(
                uploadMessage,
                "Please choose your resume first.",
                "#dc3545"
            );
            return;
        }

        const extension = file.name.split(".").pop().toLowerCase();

        if (!["pdf", "docx"].includes(extension)) {
            showMessage(
                uploadMessage,
                "Only PDF and DOCX files are supported.",
                "#dc3545"
            );
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage(
                uploadMessage,
                "File size must not exceed 5 MB.",
                "#dc3545"
            );
            return;
        }

        uploadBtn.disabled = true;
        uploadBtn.textContent = "Uploading...";

        try {

            const formData = new FormData();

            formData.append("resume", file);

            const response = await fetch(
                `${API_BASE_URL}/api/resume/upload`,
                {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${token}`
                    },
                    body: formData
                }
            );

            const data = await response.json();

            if (response.status === 401) {
                window.location.replace("/");
                return;
            }

            if (!response.ok) {
                throw new Error(data.message || "Resume upload failed.");
            }

            // Reload skills saved by the backend
            await loadStudentSkills();

            const extractedSkills = data.resume.extracted_skills || [];

            showMessage(
                uploadMessage,
                "Resume uploaded successfully! " +
                extractedSkills.length +
                " skills detected and saved to your account.",
                "#16834a"
            );

            console.log("Resume upload response:", data);

            resumeFile.value = "";
            fileName.textContent = "No file selected";

        } catch (error) {

            console.error("Resume upload error:", error);

            showMessage(
                uploadMessage,
                error.message || "Unable to upload resume.",
                "#dc3545"
            );

        } finally {

            uploadBtn.disabled = false;
            uploadBtn.textContent = "Upload & Extract Skills";

        }

    });

    // Refresh saved skills
    saveSkillsBtn.addEventListener("click", async function () {

        saveSkillsBtn.disabled = true;

        await loadStudentSkills();

        showMessage(
            saveMessage,
            "Your saved skills have been refreshed from the database.",
            "#16834a"
        );

        saveSkillsBtn.disabled = false;

    });

    // Initial page load
    loadStudentSkills();

});
