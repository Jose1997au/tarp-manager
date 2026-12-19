// Pop-up message at the bottom of the screen.
//   toast("Saved")                     -> neutral
//   toast("Saved", { type: "success" })
//   toast("Couldn't save", { type: "error" })

import { messageSeconds } from "./prefs.js";

const DEFAULT_SECONDS = 4;
let node = null;
let hideTimer = null;

function ensureNode() {
    if (node) return node;
    node = document.createElement("div");
    node.className = "toast";
    node.setAttribute("role", "status");
    node.setAttribute("aria-live", "polite");
    node.title = "Tap to close";
    node.addEventListener("click", () => node.classList.remove("is-visible"));
    document.body.append(node);
    return node;
}

export function toast(message, { type = "info", seconds = DEFAULT_SECONDS } = {}) {
    const box = ensureNode();
    box.textContent = message;
    box.className = `toast toast--${type}`;
    // next frame so the slide-in animation plays
    requestAnimationFrame(() => box.classList.add("is-visible"));

    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => box.classList.remove("is-visible"), messageSeconds(seconds) * 1000);
}

export const toastError = (message) => toast(message, { type: "error", seconds: 6 });
export const toastSuccess = (message) => toast(message, { type: "success" });
