// A nicer replacement for window.confirm() that works well on phones.
//   if (await confirmDialog({ title: "Delete tarp?", message: "...", confirmLabel: "Delete", danger: true })) { ... }

import { el } from "./dom.js";
import { t } from "./i18n.js";

export function confirmDialog({ title, message, confirmLabel = t("OK"), cancelLabel = t("Cancel"), danger = false }) {
    return new Promise((resolve) => {
        const confirmBtn = el("button", { type: "button", class: `btn ${danger ? "btn--danger" : "btn--primary"}` }, confirmLabel);
        const cancelBtn = el("button", { type: "button", class: "btn" }, cancelLabel);
        const dialog = el("dialog", { class: "dialog" }, [
            el("h2", {}, title),
            message ? el("p", {}, message) : null,
            el("div", { class: "btn-row" }, [cancelBtn, confirmBtn]),
        ]);

        const finish = (result) => {
            dialog.close();
            dialog.remove();
            resolve(result);
        };
        confirmBtn.addEventListener("click", () => finish(true));
        cancelBtn.addEventListener("click", () => finish(false));
        dialog.addEventListener("cancel", (e) => { e.preventDefault(); finish(false); });

        document.body.append(dialog);
        dialog.showModal();
        cancelBtn.focus();
    });
}
