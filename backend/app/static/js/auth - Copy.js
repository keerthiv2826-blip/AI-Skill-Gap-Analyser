
// Storage keys
const USERS_KEY = "skillAnalyzerUsers";
const SESSION_KEY = "skillAnalyzerLoggedIn";

// Password validation
function validatePassword(password) {
    return {
        length: password.length === 8,
        letter: /[A-Za-z]/.test(password),
        number: /[0-9]/.test(password),
        symbol: /[^A-Za-z0-9\s]/.test(password),
        space: !/\s/.test(password)
    };
}

// Update password rules on registration page
const regPassword = document.getElementById("regPassword");

if (regPassword) {
    regPassword.addEventListener("input", function () {
        const rules = validatePassword(this.value);

        updateRule("lengthRule", rules.length);
        updateRule("letterRule", rules.letter);
        updateRule("numberRule", rules.number);
        updateRule("symbolRule", rules.symbol);
        updateRule("spaceRule", rules.space);

        checkPasswordMatch();
    });
}

function updateRule(id, valid) {
    const element = document.getElementById(id);

    if (!element) return;

    element.classList.toggle("valid", valid);
    element.textContent =
        (valid ? "✓ " : "✗ ") + {
            lengthRule: "Exactly 8 characters",
            letterRule: "At least one letter",
            numberRule: "At least one number",
            symbolRule: "At least one symbol",
            spaceRule: "No spaces"
        }[id];
}

// Confirm password validation
const confirmPassword = document.getElementById("confirmPassword");

if (confirmPassword) {
    confirmPassword.addEventListener("input", checkPasswordMatch);
}

function checkPasswordMatch() {
    const password = document.getElementById("regPassword");
    const confirm = document.getElementById("confirmPassword");
    const message = document.getElementById("matchMessage");

    if (!password || !confirm || !message) return;

    if (confirm.value === "") {
        message.textContent = "";
    } else if (password.value === confirm.value) {
        message.textContent = "Passwords match";
        message.style.color = "green";
    } else {
        message.textContent = "Passwords do not match";
        message.style.color = "red";
    }
}

// Get registered users
function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
}

// Save registered users
function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// SHA-256 password hash for this frontend demonstration
async function hashPassword(password) {
    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Registration
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("regEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("regPassword").value;
        const confirm = document.getElementById("confirmPassword").value;
        const message = document.getElementById("registerMessage");

        message.className = "message";

        const rules = validatePassword(password);

        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showMessage(message, "Please enter a valid email address.", false);
            return;
        }

        if (!Object.values(rules).every(Boolean)) {
            showMessage(
                message,
                "Password must be exactly 8 characters with letters, numbers and symbols, without spaces.",
                false
            );
            return;
        }

        if (password !== confirm) {
            showMessage(message, "Confirm password does not match.", false);
            return;
        }

        const users = getUsers();

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            showMessage(
                message,
                "This email is already registered. Please login.",
                false
            );
            return;
        }

        try {
            const passwordHash = await hashPassword(password);

            users.push({
                email: email,
                passwordHash: passwordHash
            });

            saveUsers(users);

            // Automatically login after registration
            sessionStorage.setItem(SESSION_KEY, email);

            showMessage(
                message,
                "Registration successful! Opening dashboard...",
                true
            );

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 700);

        } catch (error) {
            showMessage(
                message,
                "Could not create account. Please try again.",
                false
            );
        }
    });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        message.className = "message";

        if (!email || !password) {
            showMessage(message, "Please enter your email and password.", false);
            return;
        }

        const users = getUsers();
        const user = users.find(item => item.email === email);

        if (!user) {
            showMessage(
                message,
                "Account not found. Please register first.",
                false
            );
            return;
        }

        try {
            const passwordHash = await hashPassword(password);

            if (passwordHash !== user.passwordHash) {
                showMessage(message, "Incorrect email or password.", false);
                return;
            }

            sessionStorage.setItem(SESSION_KEY, email);

            showMessage(message, "Login successful! Redirecting...", true);

            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 500);

        } catch (error) {
            showMessage(message, "Login failed. Please try again.", false);
        }
    });
}

// Display messages
function showMessage(element, text, success) {
    element.textContent = text;
    element.className = success ? "message success" : "message error";
}
