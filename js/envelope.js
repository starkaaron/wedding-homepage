// Must match the transitions in css/style.css.
const OPENING_MS = 2600;
const FADE_OUT_MS = 900;

// Shows the envelope and calls onReveal once the page should appear behind it.
export function playEnvelope(onReveal) {
    const overlay = document.getElementById("envelope");
    if (!overlay) return onReveal();

    const openButton = document.getElementById("envelope-open");
    let revealTimer;
    let isRevealed = false;

    function reveal() {
        if (isRevealed) return;
        isRevealed = true;
        clearTimeout(revealTimer);
        onReveal();
        overlay.classList.add("is-leaving");
        setTimeout(() => { overlay.hidden = true; }, FADE_OUT_MS);
    }

    overlay.hidden = false;

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        overlay.classList.add("is-plain");
        // Two frames let the browser paint the overlay before it fades out.
        requestAnimationFrame(() => requestAnimationFrame(reveal));
        return;
    }

    openButton.addEventListener("click", () => {
        overlay.classList.add("is-open");
        revealTimer = setTimeout(reveal, OPENING_MS);
    }, { once: true });
    document.getElementById("envelope-skip").addEventListener("click", reveal);
    openButton.focus({ preventScroll: true });
}
