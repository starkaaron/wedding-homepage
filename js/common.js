export const SESSION_EXPIRED_EVENT = "session-expired";

export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

// Sends a GET request, or a JSON POST request if a body is given.
export async function apiRequest(path, body) {
    const options = body && {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
    };

    let res;
    try {
        res = await fetch(path, options);
    } catch {
        throw new ApiError(0, "Netzwerkfehler. Bitte versuche es erneut.");
    }

    const data = await res.json().catch(() => null);
    if (res.status === 401) document.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    if (!res.ok || !data) {
        throw new ApiError(res.status, data?.error || "Das hat leider nicht geklappt. Bitte versuche es später erneut.");
    }
    return data;
}

export function setFormError(element, message = "") {
    element.textContent = message;
    element.style.display = message ? "block" : "none";
}

export function initDialogs() {
    document.querySelectorAll("[data-close-dialog]").forEach(button => {
        button.addEventListener("click", () => button.closest("dialog").close());
    });
}

// Open dialogs sit in the browser's top layer and would cover the login overlay.
export function closeDialogs() {
    document.querySelectorAll("dialog[open]").forEach(dialog => dialog.close());
}
