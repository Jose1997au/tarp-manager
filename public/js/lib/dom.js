// Tiny DOM helpers so page scripts stay short.

/** document.getElementById shortcut (same name as the original utilities.js). */
export const $ = (id) => document.getElementById(id);

/**
 * Create an element.
 *   el("p", { class: "muted" }, "Hello")
 *   el("button", { type: "button", onclick: fn }, [icon, "Save"])
 * Text is always inserted as text (never as HTML), so user input is safe.
 */
export function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs)) {
        if (value === null || value === undefined || value === false) continue;
        if (key.startsWith("on") && typeof value === "function") {
            node.addEventListener(key.slice(2), value);
        } else if (key === "class") {
            node.className = value;
        } else if (key === "dataset") {
            Object.assign(node.dataset, value);
        } else {
            node.setAttribute(key, value === true ? "" : value);
        }
    }
    for (const child of [].concat(children)) {
        if (child === null || child === undefined || child === false) continue;
        node.append(child instanceof Node ? child : String(child));
    }
    return node;
}

/** Replace all children of a node. */
export function setChildren(node, children) {
    node.replaceChildren(...[].concat(children).filter(Boolean));
}

/** Read a query string parameter from the current URL. */
export function queryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
}

/** Disable a button while an async action runs, and show a busy label. */
export async function withBusy(button, busyLabel, action) {
    const original = button.textContent;
    button.disabled = true;
    if (busyLabel) button.textContent = busyLabel;
    try {
        return await action();
    } finally {
        button.disabled = false;
        if (busyLabel) button.textContent = original;
    }
}
