import { apiRequest, setFormError } from "./common.js";

export function initRsvp() {
    const form = document.getElementById("rsvp-form");

    document.querySelectorAll("[data-open-rsvp]").forEach(button => {
        button.addEventListener("click", openRsvpDialog);
    });
    form.addEventListener("change", updateContribution);
    form.addEventListener("submit", submitRsvp);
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

    setFormError(errorBox);
    submitButton.disabled = true;
    try {
        await apiRequest("/api/rsvp", {
            name: form.elements.name.value,
            brings_something: bringsSomething,
            contribution: bringsSomething ? form.elements.contribution.value : null,
            message: form.elements.message.value,
            consent: form.elements.consent.checked
        });
        form.reset();
        updateContribution();
        showSuccess(true);
        document.getElementById("rsvp-title").focus();
    } catch (error) {
        setFormError(errorBox, error.message);
    } finally {
        submitButton.disabled = false;
    }
}
