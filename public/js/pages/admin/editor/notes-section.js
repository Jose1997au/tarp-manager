// The "Notes" card: add and delete notes on a tarp.

import { $, el, setChildren, withBusy } from "../../../lib/dom.js";
import { adminApi } from "../../../lib/api.js";
import { confirmDialog } from "../../../lib/dialog.js";
import { formatDateTime, shortName } from "../../../lib/format.js";
import { icon } from "../../../lib/icons.js";
import { toastError } from "../../../lib/toast.js";
import { t } from "../../../lib/i18n.js";

export function setupNotesSection(tarp) {
    let notes = [...tarp.notes];

    function noteItem(note) {
        const deleteBtn = el("button", {
            type: "button",
            class: "btn btn--ghost btn--small",
            "aria-label": t("Delete note"),
            onclick: () => removeNote(note),
        }, [icon("trash"), t("Delete")]);

        const meta = [formatDateTime(note.created_at), shortName(note.author)].filter(Boolean).join(" · ");
        return el("li", { class: "note" }, [
            el("div", { class: "note__body" }, [note.body, el("span", { class: "note__meta" }, meta)]),
            deleteBtn,
        ]);
    }

    function render() {
        setChildren($("notes"), notes.length
            ? notes.map(noteItem)
            : el("li", { class: "empty" }, t("No notes yet.")));
    }

    async function removeNote(note) {
        const ok = await confirmDialog({
            title: t("Delete this note?"),
            message: note.body.length > 120 ? `${note.body.slice(0, 120)}…` : note.body,
            confirmLabel: t("Delete"),
            danger: true,
        });
        if (!ok) return;
        try {
            await adminApi.deleteNote(tarp.id, note.id);
            notes = notes.filter((n) => n.id !== note.id);
            render();
        } catch (err) {
            toastError(err.message);
        }
    }

    $("note_form").addEventListener("submit", async (event) => {
        event.preventDefault();
        const textarea = $("note_body");
        const body = textarea.value.trim();
        if (!body) return;

        await withBusy($("add_note_btn"), t("Adding…"), async () => {
            try {
                const note = await adminApi.addNote(tarp.id, body);
                notes = [note, ...notes];
                textarea.value = "";
                render();
            } catch (err) {
                toastError(err.message);
            }
        });
    });

    render();
}
