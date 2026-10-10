loginForm.addEventListener("submit", async function(e) {
    e.preventDefault();
    loginError.style.display = "none";
    const password = passwordInput.value;

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password })
        });

        // Wir lesen die JSON-Antwort vom Server aus
        const data = await res.json();

        // Prüfen, ob der Server "success: true" zurückgegeben hat
        if (res.ok && data.success) {
            sessionStorage.setItem("wedding_auth", "true");
            loginOverlay.style.display = "none";
            protectedContent.style.display = "block";
            initMainScripts();
        } else {
            // Fehlermeldung vom Server anzeigen oder Standardtext
            loginError.textContent = data.error || "Falsches Passwort.";
            loginError.style.display = "block";
            passwordInput.value = "";
        }
    } catch (err) {
        loginError.textContent = "Netzwerkfehler. Bitte versuche es erneut.";
        loginError.style.display = "block";
    }
});