import { apiRequest, setFormError } from "./common.js";

// Same limit as in api/rsvp.js and db/schema.sql.
const MAX_GUESTS = 20;

const formatGuestCount = count => count === 1 ? "1 Person" : `${count} Personen`;

export function initRsvp() {
    const form = document.getElementById("rsvp-form");

    document.querySelectorAll("[data-open-rsvp]").forEach(button => {
        button.addEventListener("click", openRsvpDialog);
    });
    form.addEventListener("change", updateContribution);
    form.addEventListener("submit", submitRsvp);
    document.getElementById("rsvp-add-guest").addEventListener("click", () => addGuest().focus());
    addGuest();
}

function addGuest() {
    const row = document.getElementById("rsvp-guest-template").content.cloneNode(true).firstElementChild;
    row.querySelector("button").addEventListener("click", () => {
        row.remove();
        updateGuests();
        document.getElementById("rsvp-add-guest").focus();
    });
    document.getElementById("rsvp-guests").append(row);
    updateGuests();
    return row.querySelector("input");
}

function updateGuests() {
    const rows = [...document.getElementById("rsvp-guests").children];
    rows.forEach((row, index) => {
        const input = row.querySelector("input");
        const removeButton = row.querySelector("button");
        input.placeholder = index === 0 ? "Dein Name" : `Name von Person ${index + 1}`;
        input.setAttribute("aria-label", input.placeholder);
        input.autocomplete = index === 0 ? "name" : "off";
        input.autofocus = index === 0;
        removeButton.setAttribute("aria-label", `Person ${index + 1} entfernen`);
        removeButton.hidden = rows.length === 1;
    });
    document.getElementById("rsvp-guest-count").textContent = formatGuestCount(rows.length);
    document.getElementById("rsvp-add-guest").disabled = rows.length >= MAX_GUESTS;
}

function openRsvpDialog() {
    // Unsent input stays in the form, for example after the session has expired.
    showSuccess(false);
    setFormError(document.getElementById("rsvp-error"));
    document.getElementById("rsvp-dialog").showModal();
}

function showSuccess(isSuccess) {
    document.getElementById("rsvp-form").hidden = isSuccess;
    document.getElementById("rsvp-success").hidden = !isSuccess;
    document.getElementById("rsvp-title").textContent = isSuccess ? "Danke!" : "Jetzt anmelden";
}

function updateContribution() {
    const form = document.getElementById("rsvp-form");
    const contribution = document.getElementById("rsvp-contribution");
    const bringsSomething = form.elements.brings_something.value === "yes";
    contribution.hidden = !bringsSomething;
    contribution.disabled = !bringsSomething;
}

async function submitRsvp(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const errorBox = document.getElementById("rsvp-error");
    const submitButton = document.getElementById("rsvp-submit");
    const bringsSomething = form.elements.brings_something.value === "yes";
    const names = [...document.querySelectorAll("#rsvp-guests input")].map(input => input.value);

    setFormError(errorBox);
    submitButton.disabled = true;
    try {
        await apiRequest("/api/rsvp", {
            names,
            guest_count: names.length,
            brings_something: bringsSomething,
            time_slot: bringsSomething ? form.elements.time_slot.value : null,
            taste: bringsSomething ? form.elements.taste.value : null,
            message: form.elements.message.value,
            consent: form.elements.consent.checked
        });
        document.getElementById("rsvp-success-text").textContent =
            `Eure Anmeldung für ${formatGuestCount(names.length)} ist bei uns angekommen. Wir freuen uns auf euch!`;
        form.reset();
        document.getElementById("rsvp-guests").replaceChildren();
        addGuest();
        updateContribution();
        showSuccess(true);
        document.getElementById("rsvp-title").focus();
    } catch (error) {
        setFormError(errorBox, error.message);
    } finally {
        submitButton.disabled = false;
    }
}
