// ========================================
// AUTHENTICATION
// ========================================

const loginForm = document.getElementById("loginForm");
const loginButton = document.getElementById("loginButton");
const message = document.getElementById("message");

// Check existing session
async function checkSession() {

    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        console.error(error);
        return;
    }

    // Stay on the login page while we build the dashboard.
    console.log("Session check completed.");
}

// Login
loginForm.addEventListener("submit", async function(event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    loginButton.disabled = true;
    loginButton.textContent = "Signing in...";

    message.textContent = "";

    try {

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            message.textContent = error.message;
            message.style.color = "#dc2626";
            return;
        }

        message.textContent = "Login successful! Redirecting...";
        message.style.color = "#16a34a";

        window.location.href = "dashboard.html";

    } catch (error) {

        message.textContent = "Error: " + error.message;
        message.style.color = "#dc2626";

    } finally {

        loginButton.disabled = false;
        loginButton.textContent = "Sign In";

    }

});

// Run session check
checkSession();