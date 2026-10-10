document.addEventListener("DOMContentLoaded", function() {
    const loginOverlay = document.getElementById("login-overlay");
    const protectedContent = document.getElementById("protected-content");
    const loginForm = document.getElementById("login-form");
    const passwordInput = document.getElementById("password-input");
    const loginError = document.getElementById("login-error");

    if (sessionStorage.getItem("wedding_auth") === "true") {
        loginOverlay.style.display = "none";
        protectedContent.style.display = "block";
        initMainScripts();
    } else {
        loginOverlay.style.display = "flex";
    }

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

            if (res.ok) {
                sessionStorage.setItem("wedding_auth", "true");
                loginOverlay.style.display = "none";
                protectedContent.style.display = "block";
                initMainScripts();
            } else {
                loginError.style.display = "block";
                passwordInput.value = "";
            }
        } catch (err) {
            loginError.textContent = "Netzwerkfehler. Bitte versuche es erneut.";
            loginError.style.display = "block";
        }
    });
});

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
            document.getElementById("wedding-countdown").innerHTML = "<div style='font-family: var(--font-heading); font-size: 1.5rem; color: var(--primary-color);'>Heute ist unser großer Tag!</div>";
            return;
        }

        const d = Math.floor(distance / (1000 * 60 * 60 * 24));
        const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)).toString().padStart(2, '0');
        const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)).toString().padStart(2, '0');
        const s = Math.floor((distance % (1000 * 60)) / 1000).toString().padStart(2, '0');

        document.getElementById("days").innerHTML = d;
        document.getElementById("hours").innerHTML = h;
        document.getElementById("minutes").innerHTML = m;
        document.getElementById("seconds").innerHTML = s;

        document.getElementById("nav-days").innerHTML = d;
        document.getElementById("nav-hours").innerHTML = h;
        document.getElementById("nav-minutes").innerHTML = m;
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