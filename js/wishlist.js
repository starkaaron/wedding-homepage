import { apiRequest, setFormError } from "./common.js";

const ACTIONS = {
    claim: {
        path: "/api/wishlist/claim",
        title: "Ich schenke das",
        text: title => `Schön, dass du uns „${title}“ schenken möchtest! Trag deinen Namen ein, dann ist der Wunsch für dich reserviert. Andere Gäste sehen deinen Namen nicht. Merk dir die Schreibweise: Du brauchst sie, falls du die Reservierung wieder aufheben möchtest.`,
        submit: "Reservieren",
        success: title => `Danke! „${title}“ ist für dich reserviert.`
    },
    unclaim: {
        path: "/api/wishlist/unclaim",
        title: "Reservierung aufheben",
        text: title => `Gib den Namen ein, mit dem „${title}“ reserviert wurde. Danach ist der Wunsch wieder für alle frei.`,
        submit: "Entsperren",
        success: title => `„${title}“ ist wieder frei.`
    }
};

const MESSAGE_DURATION_MS = 8000;

let selected = null;
let messageTimer;

export function initWishlist() {
    document.getElementById("wish-form").addEventListener("submit", submitWish);
    document.getElementById("wishlist-retry").addEventListener("click", () => loadWishlist());
}

export async function loadWishlist(message = "") {
    const grid = document.getElementById("wishlist-grid");
    const status = document.getElementById("wishlist-status");
    const retryButton = document.getElementById("wishlist-retry");

    clearTimeout(messageTimer);
    retryButton.hidden = true;
    if (!grid.hasChildNodes()) status.textContent = "Wunschliste wird geladen …";

    try {
        const { items } = await apiRequest("/api/wishlist");
        grid.replaceChildren(...items.map(createCard));
        status.textContent = message || (items.length ? "" : "Noch sind keine Wünsche eingetragen. Schaut bald wieder vorbei!");
        if (message) messageTimer = setTimeout(() => { status.textContent = ""; }, MESSAGE_DURATION_MS);
    } catch {
        grid.replaceChildren();
        const loadError = "Die Wunschliste konnte nicht geladen werden.";
        status.textContent = message ? `${message} ${loadError}` : loadError;
        retryButton.hidden = false;
    }
}

function createCard(item) {
    const card = document.getElementById("wish-card-template").content.cloneNode(true).firstElementChild;
    const action = item.is_gifted ? "unclaim" : "claim";

    card.dataset.id = item.id;
    card.classList.toggle("is-gifted", item.is_gifted);
    card.querySelector(".wish-badge").hidden = !item.is_gifted;
    card.querySelector("h4").textContent = item.title;

    if (item.description) {
        const description = card.querySelector("p");
        description.textContent = item.description;
        description.hidden = false;
    }

    if (isWebUrl(item.url)) {
        const link = card.querySelector(".wish-link");
        link.href = item.url;
        link.setAttribute("aria-label", `Zum Produkt: ${item.title}`);
        link.hidden = false;
    }

    const button = card.querySelector("button");
    button.textContent = item.is_gifted ? "Entsperren" : "Ich schenke das";
    button.setAttribute("aria-label", `${button.textContent}: ${item.title}`);
    button.addEventListener("click", () => openWishDialog(item, action));
    return card;
}

// Blocks javascript: and other schemes that must never end up in a link.
function isWebUrl(value) {
    try {
        return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
        return false;
    }
}

function openWishDialog(item, actionName) {
    const action = ACTIONS[actionName];
    selected = { item, action };

    document.getElementById("wish-dialog-title").textContent = action.title;
    document.getElementById("wish-dialog-text").textContent = action.text(item.title);
    document.getElementById("wish-submit").textContent = action.submit;
    document.getElementById("wish-form").reset();
    setFormError(document.getElementById("wish-error"));
    document.getElementById("wish-dialog").showModal();
}

async function submitWish(event) {
    event.preventDefault();
    const { item, action } = selected;
    const errorBox = document.getElementById("wish-error");
    const submitButton = document.getElementById("wish-submit");

    setFormError(errorBox);
    submitButton.disabled = true;
    try {
        await apiRequest(action.path, { id: item.id, name: document.getElementById("wish-name").value });
        await finishWish(item, action.success(item.title));
    } catch (error) {
        if (error.status === 409) {
            await finishWish(item, error.message);
        } else {
            setFormError(errorBox, error.message);
        }
    } finally {
        submitButton.disabled = false;
    }
}

async function finishWish(item, message) {
    document.getElementById("wish-dialog").close();
    await loadWishlist(message);
    // The button that opened the dialog was replaced, so focus moves to its successor.
    document.querySelector(`.wish-card[data-id="${item.id}"] button`)?.focus({ preventScroll: true });
}
