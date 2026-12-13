
document.addEventListener("DOMContentLoaded", function () {

    const password = document.getElementById("password");
    const confirmPassword = document.getElementById("confirmPassword");

    const registerBtn = document.getElementById("registerBtn");

    const suggestion = document.getElementById("passwordSuggestion");
    const confirmMessage = document.getElementById("confirmMessage");

    const lengthRule = document.getElementById("length");
    const letterRule = document.getElementById("letter");
    const numberRule = document.getElementById("number");
    const symbolRule = document.getElementById("symbol");

    function validatePassword() {

        let value = password.value;

        let validLength = value.length === 8;
        let validLetter = /[A-Za-z]/.test(value);
        let validNumber = /[0-9]/.test(value);
        let validSymbol = /[^A-Za-z0-9\s]/.test(value);

        // Update validation indicators
        function updateRule(element, valid, text) {
            element.classList.toggle("valid", valid);
            element.textContent = (valid ? "✅ " : "❌ ") + text;
        }

        updateRule(lengthRule, validLength, "Exactly 8 characters");
        updateRule(letterRule, validLetter, "At least one letter");
        updateRule(numberRule, validNumber, "At least one number");
        updateRule(symbolRule, validSymbol, "At least one special symbol");

        let errors = [];

        if (!validLength) {
            errors.push("Password must be exactly 8 characters.");
        }

        if (!validLetter) {
            errors.push("Suggestion: Add at least one letter.");
        }

        if (!validNumber) {
            errors.push("Suggestion: Add at least one number.");
        }

        if (!validSymbol) {
            errors.push("Suggestion: Add a special symbol like @, # or $.");
        }

        if (errors.length > 0) {
            suggestion.innerHTML = errors.join("<br>");
            suggestion.style.color = "red";
        } else {
            suggestion.innerHTML =
                "🎉 Excellent! Your password meets all requirements.";
            suggestion.style.color = "green";
        }

        return validLength && validLetter && validNumber && validSymbol;
    }

    function validateConfirmPassword() {

        if (confirmPassword.value === "") {
            confirmMessage.textContent = "";
            return false;
        }

        if (confirmPassword.value === password.value) {
            confirmMessage.textContent = "✅ Passwords match!";
            confirmMessage.style.color = "green";
            return true;
        } else {
            confirmMessage.textContent = "❌ Passwords do not match!";
            confirmMessage.style.color = "red";
            return false;
        }
    }

    function updateButton() {

        let passwordValid = validatePassword();
        let confirmValid = validateConfirmPassword();

        registerBtn.disabled = !(passwordValid && confirmValid);
    }

    password.addEventListener("input", updateButton);

    confirmPassword.addEventListener("input", updateButton);

    document.getElementById("registerForm").addEventListener("submit", function(event) {

        updateButton();

        if (registerBtn.disabled) {
            event.preventDefault();
            alert("Please enter a valid password and confirm it correctly.");
        }

    });

});
