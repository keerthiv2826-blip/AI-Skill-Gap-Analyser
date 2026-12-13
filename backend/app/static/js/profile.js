
document.addEventListener("DOMContentLoaded", function () {

    // All profile fields
    const fields = [
        "name",
        "email",
        "phone",
        "location",
        "linkedin",
        "github",
        "qualification",
        "college",
        "branch",
        "graduation_year",
        "cgpa",
        "skills",
        "job_role",
        "preferred_company",
        "career_interest",
        "job_location"
    ];

    const resumeInput = document.getElementById("resumeFile");
    const uploadBtn = document.getElementById("uploadBtn");
    const uploadMessage = document.getElementById("uploadMessage");
    const profileForm = document.getElementById("profileForm");
    const resetBtn = document.getElementById("resetBtn");

    let originalData = {};

    // Display upload messages
    function showMessage(message, type) {
        uploadMessage.textContent = message;
        uploadMessage.className = "message " + type;
    }

    // Display save messages
    function showSaveMessage(message, type) {
        const element = document.getElementById("saveMessage");
        element.textContent = message;
        element.className = "message " + type;
    }

    // Get field value
    function getValue(id) {
        const element = document.getElementById(id);
        return element ? element.value.trim() : "";
    }

    // Update profile heading
    function updateHeader() {
        const name = getValue("name") || "Your Profile";
        const email = getValue("email") || "Add your email address";

        document.getElementById("displayName").textContent = name;
        document.getElementById("displayEmail").textContent = email;

        document.getElementById("avatar").textContent =
            name === "Your Profile"
                ? "U"
                : name.charAt(0).toUpperCase();
    }

    // Read PDF
    async function extractPDF(file) {

        if (!window.pdfjsLib) {
            throw new Error(
                "PDF library not loaded. Check your internet connection."
            );
        }

        pdfjsLib.GlobalWorkerOptions.workerSrc =
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

        const buffer = await file.arrayBuffer();

        const pdf = await pdfjsLib.getDocument({
            data: new Uint8Array(buffer)
        }).promise;

        let text = "";

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
            const page = await pdf.getPage(pageNumber);
            const content = await page.getTextContent();

            text += content.items.map(item => item.str).join(" ") + "\n";
        }

        return text;
    }

    // Read DOCX
    async function extractDOCX(file) {

        if (!window.mammoth) {
            throw new Error(
                "DOCX library not loaded. Check your internet connection."
            );
        }

        const buffer = await file.arrayBuffer();

        const result = await mammoth.extractRawText({
            arrayBuffer: buffer
        });

        return result.value;
    }

    // Escape text for regular expressions
    function escapeRegex(value) {
        return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    }

    // Extract information from resume
    function extractDetails(text) {

        const data = {};
        const cleanText = text.replace(/\r/g, "\n");

        // Email
        const email = cleanText.match(
            /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/
        );

        data.email = email ? email[0] : "";

        // Indian phone number
        const phone = cleanText.match(
            /(?:\+91[\s-]?)?[6-9]\d{9}\b/
        );

        data.phone = phone ? phone[0].trim() : "";

        // Name from first few lines
        const lines = cleanText.split("\n")
            .map(line => line.trim())
            .filter(Boolean);

        data.name = "";

        for (const line of lines.slice(0, 8)) {

            if (
                line.length <= 45 &&
                /^[A-Za-z][A-Za-z .'-]+$/.test(line) &&
                !/resume|curriculum vitae|profile|contact|education/i.test(line)
            ) {
                data.name = line;
                break;
            }
        }

        // Qualification
        const qualificationPatterns = [
            /\bB\.?\s*E\.?\b/i,
            /\bB\.?\s*Tech\b/i,
            /\bM\.?\s*Tech\b/i,
            /\bMCA\b/i,
            /\bBCA\b/i,
            /\bDiploma\b/i,
            /\bB\.?\s*Sc\b/i,
            /\bM\.?\s*Sc\b/i
        ];

        data.qualification = "";

        for (const pattern of qualificationPatterns) {
            const match = cleanText.match(pattern);

            if (match) {
                data.qualification = match[0];
                break;
            }
        }

        // Technical skills
        const skillList = [
            "HTML",
            "CSS",
            "JavaScript",
            "Bootstrap",
            "Java",
            "Python",
            "C++",
            "C",
            "MySQL",
            "Flask",
            "React",
            "PHP",
            "SQL",
            "Machine Learning",
            "Artificial Intelligence",
            "Data Science",
            "Git",
            "GitHub",
            "Node.js",
            "MongoDB",
            "Django",
            "Communication"
        ];

        data.skills = skillList.filter(skill => {

            const escaped = escapeRegex(skill);

            const pattern = new RegExp(
                "(^|[^a-zA-Z0-9+#.])" +
                escaped +
                "($|[^a-zA-Z0-9+#.])",
                "i"
            );

            return pattern.test(cleanText);

        }).join(", ");

        // College name
        const college = cleanText.match(
            /(?:College Name|College|University|Institute)\s*[:\-]\s*([^\n]+)/i
        );

        data.college = college ? college[1].trim() : "";

        // Branch
        const branchPatterns = [
            "Computer Science and Engineering",
            "Computer Science",
            "Information Science",
            "Electronics and Communication",
            "Mechanical Engineering",
            "Civil Engineering"
        ];

        data.branch = branchPatterns.find(branch =>
            cleanText.toLowerCase().includes(branch.toLowerCase())
        ) || "";

        // Graduation year
        const graduation = cleanText.match(
            /(?:Graduation Year|Passing Year|Expected Graduation)\s*[:\-]?\s*(20\d{2})/i
        );

        data.graduation_year = graduation ? graduation[1] : "";

        // CGPA
        const cgpa = cleanText.match(
            /(?:CGPA|GPA)\s*[:\-]?\s*(\d{1,2}(?:\.\d{1,2})?)/i
        );

        data.cgpa = cgpa ? cgpa[1] : "";

        // Location
        const location = cleanText.match(
            /(?:Location|Address|City)\s*[:\-]\s*([^\n]+)/i
        );

        data.location = location ? location[1].trim() : "";

        // LinkedIn
        const linkedin = cleanText.match(
            /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[^\s]+/i
        );

        data.linkedin = linkedin
            ? linkedin[0].replace(/[.,)]+$/, "")
            : "";

        // GitHub
        const github = cleanText.match(
            /(?:https?:\/\/)?(?:www\.)?github\.com\/[^\s]+/i
        );

        data.github = github
            ? github[0].replace(/[.,)]+$/, "")
            : "";

        return data;
    }

    // Fill profile fields
    function fillProfile(data) {

        let count = 0;

        fields.forEach(field => {

            const element = document.getElementById(field);

            if (element && data[field]) {
                element.value = data[field];
                count++;
            }
        });

        updateHeader();
        calculateProgress();

        return count;
    }

    // Select resume
    resumeInput.addEventListener("change", function () {

        const file = this.files[0];

        document.getElementById("fileName").textContent =
            file ? file.name : "No file selected";

        showMessage("", "");
    });

    // Resume upload and extraction
    uploadBtn.addEventListener("click", async function () {

        const file = resumeInput.files[0];

        if (!file) {
            showMessage("Please choose your resume first.", "error");
            return;
        }

        const extension = file.name.split(".").pop().toLowerCase();

        // Validate format
        if (!["pdf", "docx"].includes(extension)) {
            showMessage(
                "Invalid file! Please upload PDF or DOCX only.",
                "error"
            );
            return;
        }

        // Validate size
        if (file.size === 0) {
            showMessage("The selected file is empty.", "error");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            showMessage("File size must be less than 5 MB.", "error");
            return;
        }

        uploadBtn.disabled = true;
        uploadBtn.textContent = "Processing Resume...";

        try {

            let resumeText = "";

            if (extension === "pdf") {
                resumeText = await extractPDF(file);
            } else {
                resumeText = await extractDOCX(file);
            }

            if (!resumeText.trim()) {
                throw new Error(
                    "No readable text found. Please use a text-based resume."
                );
            }

            const extractedData = extractDetails(resumeText);

            const count = fillProfile(extractedData);

            if (count === 0) {
                throw new Error(
                    "Resume read, but no recognizable details were extracted. Please enter your information manually."
                );
            }

            localStorage.setItem("resumeFileName", file.name);

            showMessage(
                "✓ Resume processed successfully! " +
                count +
                " profile fields filled. Please verify and edit your details.",
                "success"
            );

        } catch (error) {

            console.error("Resume extraction error:", error);
            showMessage(error.message, "error");

        } finally {

            uploadBtn.disabled = false;
            uploadBtn.textContent = "Upload & Extract Details";
        }
    });

    // Calculate profile completion
    function calculateProgress() {

        const requiredFields = [
            "name",
            "email",
            "phone",
            "location",
            "qualification",
            "college",
            "branch",
            "graduation_year",
            "cgpa",
            "skills"
        ];

        let completed = 0;

        requiredFields.forEach(field => {
            if (getValue(field)) {
                completed++;
            }
        });

        const percentage = Math.round(
            (completed / requiredFields.length) * 100
        );

        document.getElementById("completionText").textContent =
            percentage + "%";

        document.getElementById("progressFill").style.width =
            percentage + "%";
    }

    // Update heading and progress when editing
    fields.forEach(field => {

        const element = document.getElementById(field);

        if (!element) return;

        element.addEventListener("input", function () {
            calculateProgress();
            updateHeader();
        });

        element.addEventListener("change", calculateProgress);
    });

    // Get all current profile data
    function collectProfileData() {

        const profileData = {};

        fields.forEach(field => {
            profileData[field] = getValue(field);
        });

        return profileData;
    }

    // Save profile
    profileForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const profileData = collectProfileData();

        try {

            localStorage.setItem(
                "studentProfile",
                JSON.stringify(profileData)
            );

            originalData = { ...profileData };

            updateHeader();
            calculateProgress();

            showSaveMessage(
                "✓ Your profile has been saved successfully in this browser!",
                "success"
            );

        } catch (error) {

            console.error("Profile save error:", error);

            showSaveMessage(
                "Unable to save profile in this browser.",
                "error"
            );
        }
    });

    // Reset unsaved changes
    resetBtn.addEventListener("click", function () {

        fields.forEach(field => {

            const element = document.getElementById(field);

            if (element) {
                element.value = originalData[field] || "";
            }
        });

        updateHeader();
        calculateProgress();

        showSaveMessage(
            "Your unsaved changes have been reset.",
            "success"
        );
    });

    // Load previously saved profile
    function loadProfile() {

        const savedData = localStorage.getItem("studentProfile");

        if (savedData) {

            try {

                originalData = JSON.parse(savedData);

                fields.forEach(field => {

                    const element = document.getElementById(field);

                    if (element) {
                        element.value = originalData[field] || "";
                    }
                });

            } catch (error) {

                console.error(
                    "Saved profile could not be loaded.",
                    error
                );

                originalData = {};
            }
        }

        updateHeader();
        calculateProgress();
    }

    // Initialize page
    loadProfile();

});
