// Must match the transitions in css/style.css.
const OPENING_MS = 2600;
const FADE_OUT_MS = 900;

const SEEN_KEY = "wedding_envelope_seen";

// Shows the envelope once per tab and calls onReveal once the page should appear behind it.
export function playEnvelope(onReveal) {
    const overlay = document.getElementById("envelope");
    if (!overlay || sessionStorage.getItem(SEEN_KEY)) return onReveal();
    sessionStorage.setItem(SEEN_KEY, "true");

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

    openButton.addEventListener("click", () => {
        overlay.classList.add("is-open");
        revealTimer = setTimeout(reveal, OPENING_MS);
    }, { once: true });
    document.getElementById("envelope-skip").addEventListener("click", reveal);
    // Focus the overlay, not the seal: otherwise the focus ring shows up without using the Tab key.
    overlay.focus({ preventScroll: true });
}
