
const API_BASE_URL = "http://127.0.0.1:5000";

// Form elements
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const login = document.getElementById("login");
const register = document.getElementById("register");

// Switch between login and registration
document.getElementById("showRegister").addEventListener("click", (e) => {
    e.preventDefault();

    loginForm.classList.add("hidden");
    registerForm.classList.remove("hidden");

    clearMessages();
});

document.getElementById("showLogin").addEventListener("click", (e) => {
    e.preventDefault();

    registerForm.classList.add("hidden");
    loginForm.classList.remove("hidden");

    clearMessages();
});

// Show and hide passwords
document.querySelectorAll(".show-btn").forEach(button => {
    button.addEventListener("click", () => {
        const input = document.getElementById(button.dataset.target);

        if (input.type === "password") {
            input.type = "text";
            button.textContent = "Hide";
        } else {
            input.type = "password";
            button.textContent = "Show";
        }
    });
});

// Display messages
function showMessage(id, message, type) {
    const element = document.getElementById(id);

    element.textContent = message;
    element.className = "message " + type;
}

function clearMessages() {
    document.querySelectorAll(".message").forEach(element => {
        element.textContent = "";
        element.className = "message";
    });
}

// Email validation
function validEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// Password validation
function validPassword(password) {
    return password.length >= 8;
}

// STUDENT REGISTRATION
register.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("registerFullName")
        .value.trim();

    const email = document.getElementById("registerEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("registerPassword").value;

    const confirmPassword = document.getElementById("confirmPassword").value;

    if (!fullName) {
        showMessage("registerMessage", "Please enter your full name.", "error");
        return;
    }

    if (!validEmail(email)) {
        showMessage("registerMessage", "Please enter a valid email address.", "error");
        return;
    }

    if (!validPassword(password)) {
        showMessage("registerMessage", "Password must contain at least 8 characters.", "error");
        return;
    }

    if (password !== confirmPassword) {
        showMessage("registerMessage", "Passwords do not match.", "error");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                full_name: fullName,
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(
                "registerMessage",
                data.message || "Registration failed.",
                "error"
            );
            return;
        }

        showMessage(
            "registerMessage",
            data.message || "Account created successfully! Please login.",
            "success"
        );

        register.reset();

        setTimeout(() => {
            registerForm.classList.add("hidden");
            loginForm.classList.remove("hidden");

            document.getElementById("loginEmail").value = email;

            clearMessages();
        }, 1500);

    } catch (error) {
        console.error("Registration error:", error);

        showMessage(
            "registerMessage",
            "Unable to connect to the server. Please try again.",
            "error"
        );
    }
});

// STUDENT LOGIN
login.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("loginEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("loginPassword").value;

    if (!validEmail(email)) {
        showMessage("loginMessage", "Please enter a valid email address.", "error");
        return;
    }

    if (!validPassword(password)) {
        showMessage("loginMessage", "Password must contain at least 8 characters.", "error");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok) {
            showMessage(
                "loginMessage",
                data.message || "Invalid email or password.",
                "error"
            );
            return;
        }

        // Save JWT token for protected API requests
        sessionStorage.setItem("access_token", data.access_token);

        // Save logged-in student details
        sessionStorage.setItem(
            "student",
            JSON.stringify(data.student)
        );
        sessionStorage.setItem("studentEmail", data.student.email);

        showMessage(
            "loginMessage",
            "Login successful! Redirecting...",
            "success"
        );

        setTimeout(() => {
            window.location.href = "/dashboard";
        }, 1000);

    } catch (error) {
        console.error("Login error:", error);

        showMessage(
            "loginMessage",
            "Unable to connect to the server. Please try again.",
            "error"
        );
    }
});
