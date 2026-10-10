// --- HAUPT-INITIALISIERUNG NACH LADEN DER KOMPONENTEN ---
document.addEventListener("DOMContentLoaded", async () => {
    const includes = document.querySelectorAll('[data-include]');
    for (const el of includes) {
        const file = el.getAttribute('data-include');
        try {
            const res = await fetch(file);
            if (res.ok) {
                const html = await res.text();
                el.outerHTML = html;
            }
        } catch (e) {
            console.error('Fehler beim Laden der Komponente:', file, e);
        }
    }

    // Sobald alle HTML-Komponenten im DOM sind, starten wir die Logik:
    initApp();
});

function initApp() {
    const loginOverlay = document.getElementById("login-overlay");
    const protectedContent = document.getElementById("protected-content");
    const loginForm = document.getElementById("login-form");
    const passwordInput = document.getElementById("password-input");
    const loginError = document.getElementById("login-error");

    // Prüfen, ob bereits eingeloggt (SessionStorage)
    if (sessionStorage.getItem("wedding_auth") === "true") {
        if (loginOverlay) loginOverlay.style.display = "none";
        if (protectedContent) protectedContent.style.display = "block";
        initMainScripts();
    } else {
        if (loginOverlay) loginOverlay.style.display = "flex";
    }

    if (loginForm) {
        loginForm.addEventListener("submit", async function(e) {
            e.preventDefault();
            if (loginError) loginError.style.display = "none";
            const password = passwordInput.value;

            try {
                const res = await fetch('/api/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ password })
                });

                const data = await res.json();

                if (res.ok && data.success) {
                    sessionStorage.setItem("wedding_auth", "true");
                    if (loginOverlay) loginOverlay.style.display = "none";
                    if (protectedContent) protectedContent.style.display = "block";
                    initMainScripts();
                } else {
                    if (loginError) {
                        loginError.textContent = data.error || "Falsches Passwort.";
                        loginError.style.display = "block";
                    }
                    passwordInput.value = "";
                }
            } catch (err) {
                if (loginError) {
                    loginError.textContent = "Netzwerkfehler. Bitte versuche es erneut.";
                    loginError.style.display = "block";
                }
            }
        });
    }
}

// --- HAUPTSKRIPTE (Countdown, Observer etc.) ---
function initMainScripts() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scroll-anim').forEach(el => observer.observe(el));

    const countDownDate = new Date("Aug 28, 2027 13:30:00").getTime();

    const timer = setInterval(function() {
        const now = new Date().getTime();
        const distance = countDownDate - now;

        if (distance < 0) {
            clearInterval(timer);
            const countdownEl = document.getElementById("wedding-countdown");
            if (countdownEl) {
                countdownEl.innerHTML = "<div style='font-family: var(--font-heading); font-size: 1.5rem; color: var(--primary-color);'>Heute ist unser großer Tag!</div>";
            }
            return;
        }

        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
        const s = Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0');

        const daysEl = document.getElementById("days");
        const hoursEl = document.getElementById("hours");
        const minutesEl = document.getElementById("minutes");
        const secondsEl = document.getElementById("seconds");

        if (daysEl) daysEl.innerHTML = d;
        if (hoursEl) hoursEl.innerHTML = h;
        if (minutesEl) minutesEl.innerHTML = m;
        if (secondsEl) secondsEl.innerHTML = s;

        const navDays = document.getElementById("nav-days");
        const navHours = document.getElementById("nav-hours");
        const navMinutes = document.getElementById("nav-minutes");

        if (navDays) navDays.innerHTML = d;
        if (navHours) navHours.innerHTML = h;
        if (navMinutes) navMinutes.innerHTML = m;
    }, 1000);

    window.addEventListener('scroll', () => {
        const heroSection = document.getElementById('hero-section');
        const navCountdown = document.getElementById('nav-countdown');

        if (heroSection && window.scrollY > (heroSection.offsetHeight - 150)) {
            navCountdown.classList.add('visible');
        } else if (navCountdown) {
            navCountdown.classList.remove('visible');
        }
    });
}