
const SESSION_KEY = "skillAnalyzerLoggedIn";

const loggedInEmail = sessionStorage.getItem(SESSION_KEY);

// Protect dashboard
if (!loggedInEmail) {
    window.location.replace("login.html");
} else {
    const emailElement = document.getElementById("userEmail");
    const avatarElement = document.getElementById("userAvatar");

    if (emailElement) {
        emailElement.textContent = loggedInEmail;
    }

    if (avatarElement) {
        avatarElement.textContent = loggedInEmail.charAt(0).toUpperCase();
    }
}

// Logout
function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    window.location.replace("login.html");
}
