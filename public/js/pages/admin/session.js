// Shared start-up for every admin page:
// checks who is signed in, shows a friendly message if not, then reveals the page.

import { $, el } from "../../lib/dom.js";
import { adminApi } from "../../lib/api.js";
import { hydrateIcons } from "../../lib/icons.js";
import { currentLang, t } from "../../lib/i18n.js";
import { savePrefs } from "../../lib/prefs.js";

const HINT_KEY = "tarp-display-hint-dismissed";

/**
 * Resolves with { email } once signed in. If not, shows the gate message and never resolves,
 * so page scripts can simply do: const me = await startAdminPage();
 */
export async function startAdminPage() {
    hydrateIcons();
    try {
        const me = await adminApi.me();
        $("gate").classList.add("hidden");
        $("page").classList.remove("hidden");
        showDisplayHint();
        return me;
    } catch (err) {
        showGate(err);
        return new Promise(() => {}); // stop the page script here
    }
}

function showGate(err) {
    const message = $("gate_message");
    const action = $("gate_action");

    if (err.status === 401) {
        message.textContent = t("You need to sign in to manage tarps.");
        action.textContent = t("Sign in");
        action.href = window.location.href; // reloading sends you through the Cloudflare login
        action.classList.remove("hidden");
    } else if (err.status === 403) {
        message.textContent = t("This account isn't on the admin list. Sign out and use an admin email.");
        action.textContent = t("Sign out");
        action.href = "/cdn-cgi/access/logout";
        action.classList.remove("hidden");
    } else {
        message.textContent = err.message || t("Couldn't reach the server.");
        action.textContent = t("Try again");
        action.href = window.location.href;
        action.classList.remove("hidden");
    }
}

/** One-time tip at the top of the admin pages: "Text too small?" -> Display settings. */
function showDisplayHint() {
    try {
        if (localStorage.getItem(HINT_KEY) || localStorage.getItem("tarp-display")) return;
    } catch {
        return;
    }
    const dismiss = () => {
        try { localStorage.setItem(HINT_KEY, "1"); } catch { /* ignore */ }
        hint.remove();
    };
    const hint = el("div", { class: "notice display-hint" }, [
        el("p", {}, t("Text too small or hard to read?")),
        el("a", { class: "btn btn--primary btn--small", href: "/settings?from=admin", onclick: dismiss }, t("Make it bigger")),
        currentLang() === "en"
            ? el("button", {
                type: "button",
                class: "btn btn--small",
                lang: "es",
                onclick: () => { savePrefs({ lang: "es" }); dismiss(); window.location.reload(); },
            }, "Español")
            : null,
        el("button", { type: "button", class: "btn btn--ghost btn--small", onclick: dismiss }, t("No thanks")),
    ]);
    $("page").prepend(hint);
}
