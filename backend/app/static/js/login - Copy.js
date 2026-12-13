// CALL THIS WHEN A USER CREATES A NEW ACCOUNT (SIGN UP)
function onNewAccountSignup(email, password, fullName) {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Delete any old profile/resume data for this email so it starts 100% fresh
    localStorage.removeItem("studentProfile_" + cleanEmail);
    localStorage.removeItem("resumeFileName_" + cleanEmail);
    localStorage.removeItem("studentProfile");
    localStorage.removeItem("resumeFileName");

    // 2. Save account credentials (if storing users in localStorage)
    const users = JSON.parse(localStorage.getItem("registeredUsers") || "{}");
    users[cleanEmail] = { email: cleanEmail, password: password, name: fullName };
    localStorage.setItem("registeredUsers", JSON.stringify(users));

    // 3. Set active session for this new user
    sessionStorage.setItem("loggedIn", "true");
    sessionStorage.setItem("currentUserEmail", cleanEmail);

    // 4. Redirect to dashboard or profile (will start at 0% with no resume)
    window.location.href = "dashboard.html";
}

// CALL THIS WHEN AN EXISTING USER LOGS IN
function onExistingAccountLogin(email) {
    const cleanEmail = email.trim().toLowerCase();

    // Set active session to this user's email -> profile.js will load their saved data
    sessionStorage.setItem("loggedIn", "true");
    sessionStorage.setItem("currentUserEmail", cleanEmail);

    window.location.href = "dashboard.html";
}