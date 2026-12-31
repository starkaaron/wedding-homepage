import { SESSION_EXPIRED_EVENT, closeDialogs, initDialogs } from "./common.js";
import { playEnvelope } from "./envelope.js";
import { initRsvp } from "./rsvp.js";
import { initWishlist, loadWishlist } from "./wishlist.js";

// --- HAUPT-INITIALISIERUNG NACH LADEN DER KOMPONENTEN ---
document.addEventListener("DOMContentLoaded", async () => {
    // 1. Komponenten dynamisch nachladen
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

    // 2. Anwendungslogik & Timer erst nach dem Komponenten-Import starten
    initDialogs();
    initWishlist();
    initRsvp();
    initApp();
    startCountdown();
});

function initApp() {
    const loginOverlay = document.getElementById("login-overlay");
    const protectedContent = document.getElementById("protected-content");
    const loginForm = document.getElementById("login-form");
    const passwordInput = document.getElementById("password-input");
    const loginError = document.getElementById("login-error");
    let hasSessionExpired = false;

    function showContent() {
        if (loginOverlay) loginOverlay.style.display = "none";
        if (protectedContent) protectedContent.style.display = "block";
        initScrollObserver();
        loadWishlist();
    }

    document.addEventListener(SESSION_EXPIRED_EVENT, () => {
        hasSessionExpired = true;
        sessionStorage.removeItem("wedding_auth");
        closeDialogs();
        if (protectedContent) protectedContent.style.display = "none";
        if (loginOverlay) loginOverlay.style.display = "flex";
        if (loginError) {
            loginError.textContent = "Bitte melde dich noch einmal an.";
            loginError.style.display = "block";
        }
        if (passwordInput) {
            passwordInput.value = "";
            passwordInput.focus();
        }
    });

    // Only decides what is shown first. Access to the data is checked by the API via cookie.
    if (sessionStorage.getItem("wedding_auth") === "true") {
        showContent();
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
                    if (hasSessionExpired) {
                        showContent();
                    } else {
                        if (loginOverlay) loginOverlay.style.display = "none";
                        playEnvelope(showContent);
                    }
                } else {
                    if (loginError) {
                        loginError.textContent = data.error || "Falsches Passwort.";
                        loginError.style.display = "block";
                    }
                    if (passwordInput) passwordInput.value = "";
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

// --- COUNTDOWN TIMER (HERO, NAV & LOGIN) ---
function startCountdown() {
    const countDownDate = new Date("Aug 28, 2027 13:30:00").getTime();

    function updateTimer() {
        const now = new Date().getTime();
        const distance = countDownDate - now;

        if (distance < 0) {
            return;
        }

        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
        const s = Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0');

        // Hero Countdown (Landingpage)
        const daysEl = document.getElementById("days");
        const hoursEl = document.getElementById("hours");
        const minutesEl = document.getElementById("minutes");
        const secondsEl = document.getElementById("seconds");

        if (daysEl) daysEl.innerHTML = d;
        if (hoursEl) hoursEl.innerHTML = h;
        if (minutesEl) minutesEl.innerHTML = m;
        if (secondsEl) secondsEl.innerHTML = s;

        // Sticky Navbar Countdown
        const navDays = document.getElementById("nav-days");
        const navHours = document.getElementById("nav-hours");
        const navMinutes = document.getElementById("nav-minutes");

        if (navDays) navDays.innerHTML = d;
        if (navHours) navHours.innerHTML = h;
        if (navMinutes) navMinutes.innerHTML = m;

        // Login Countdown
        const loginDays = document.getElementById("login-days");
        const loginHours = document.getElementById("login-hours");
        const loginMinutes = document.getElementById("login-minutes");
        const loginSeconds = document.getElementById("login-seconds");

        if (loginDays) loginDays.innerHTML = d;
        if (loginHours) loginHours.innerHTML = h;
        if (loginMinutes) loginMinutes.innerHTML = m;
        if (loginSeconds) loginSeconds.innerHTML = s;
    }

    updateTimer();
    setInterval(updateTimer, 1000);
}

// --- SCROLL OBSERVER FOR ANIMATIONS ---
let scrollObserverStarted = false;

function initScrollObserver() {
    // Runs again after a new login, but must only be set up once.
    if (scrollObserverStarted) return;
    scrollObserverStarted = true;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.scroll-anim').forEach(el => observer.observe(el));

    window.addEventListener('scroll', () => {
        const heroSection = document.getElementById('hero-section');
        const navCountdown = document.getElementById('nav-countdown');

        if (heroSection && navCountdown) {
            if (window.scrollY > (heroSection.offsetHeight - 150)) {
                navCountdown.classList.add('visible');
            } else {
                navCountdown.classList.remove('visible');
            }
        }
    });
}