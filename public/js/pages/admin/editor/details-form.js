// The "Details" card on the tarp editor: size, type, color, weight, ID.
// Used both for creating a new tarp and editing an existing one.

import { $, el, setChildren, withBusy } from "../../../lib/dom.js";
import { adminApi } from "../../../lib/api.js";
import { toastError, toastSuccess } from "../../../lib/toast.js";
import { fromDisplay, t, tv } from "../../../lib/i18n.js";

const DEFAULT_TYPES = ["Top", "Back Wall", "Side Wall", "Window Wall", "Valance"];
const DEFAULT_COLORS = ["White", "Clear", "Black", "Blue", "Red"];
const DEFAULT_SIZES = [[10, 10], [10, 20], [20, 20], [20, 30], [20, 40]];

const fields = {
    width: () => $("width_ft"),
    length: () => $("length_ft"),
    type: () => $("type"),
    color: () => $("color"),
    id: () => $("tarp_id"),
};

/** Current form values in the shape the API expects. */
function readForm() {
    const weight = document.querySelector('input[name="weight"]:checked');
    return {
        width_ft: fields.width().value === "" ? null : Number(fields.width().value),
        length_ft: fields.length().value === "" ? null : Number(fields.length().value),
        type: fromDisplay(fields.type().value),
        color: fromDisplay(fields.color().value),
        weight: weight ? weight.value : "",
    };
}

function fillForm(tarp) {
    fields.width().value = tarp.width_ft ?? "";
    fields.length().value = tarp.length_ft ?? "";
    fields.type().value = tv(tarp.type) ?? "";
    fields.color().value = tv(tarp.color) ?? "";
    for (const radio of document.querySelectorAll('input[name="weight"]')) {
        radio.checked = radio.value === tarp.weight;
    }
}

function fillSuggestions(allTarps) {
    const unique = (values) => [...new Set(values.filter(Boolean))].sort();
    const types = unique([...DEFAULT_TYPES, ...allTarps.map((t) => t.type)]);
    const colors = unique([...DEFAULT_COLORS, ...allTarps.map((t) => t.color)]);
    setChildren($("type_options"), [...new Set(types.map(tv))].map((v) => el("option", { value: v })));
    setChildren($("color_options"), [...new Set(colors.map(tv))].map((v) => el("option", { value: v })));
}

/** Buttons like "10 × 20" for sizes already in use (or common defaults). */
function fillQuickSizes(allTarps, onPick) {
    const seen = new Map();
    for (const t of allTarps) {
        if (t.width_ft && t.length_ft) seen.set(`${t.width_ft}x${t.length_ft}`, [t.width_ft, t.length_ft]);
    }
    const sizes = seen.size ? [...seen.values()] : DEFAULT_SIZES;
    sizes.sort((a, b) => a[0] * a[1] - b[0] * b[1]);

    setChildren($("quick_sizes"), sizes.map(([w, l]) =>
        el("button", { type: "button", class: "chip", onclick: () => onPick(w, l) }, `${w} × ${l}`)
    ));
}

/**
 * mode: "create" | "edit"
 * tarp: the tarp being edited (edit mode) or a tarp to copy details from (create mode, optional)
 * onCreated(tarp): called after a new tarp is saved
 */
export function setupDetailsForm({ mode, tarp, allTarps, onCreated, onUpdated }) {
    const form = $("details_form");
    const saveBtn = $("save_btn");
    const idInput = fields.id();
    let idEditedByHand = false;
    let savedSnapshot = null;

    fillSuggestions(allTarps);
    if (tarp) fillForm(tarp);

    // ----- Tarp ID -----
    let suggestTimer = null;
    async function suggestId() {
        if (mode !== "create" || idEditedByHand) return;
        const { width_ft, length_ft } = readForm();
        clearTimeout(suggestTimer);
        suggestTimer = setTimeout(async () => {
            try {
                idInput.value = await adminApi.nextId(width_ft, length_ft);
            } catch {
                /* the server will pick one on save anyway */
            }
        }, 250);
    }

    if (mode === "create") {
        idInput.addEventListener("input", () => { idEditedByHand = idInput.value.trim() !== ""; });
        fields.width().addEventListener("input", suggestId);
        fields.length().addEventListener("input", suggestId);
        suggestId();
    } else {
        idInput.value = tarp.id;
        idInput.readOnly = true;
        $("id_hint").textContent = t("The ID is written on the NFC tag, so it can't be changed. Delete and re-add the tarp if it's wrong.");
        $("first_note_field").classList.add("hidden");
        saveBtn.textContent = t("Save changes");
    }

    fillQuickSizes(allTarps, (w, l) => {
        fields.width().value = w;
        fields.length().value = l;
        form.dispatchEvent(new Event("input"));
        suggestId();
    });

    // ----- Unsaved-changes tracking (edit mode) -----
    const snapshot = () => JSON.stringify(readForm());
    const updateDirty = () => {
        if (mode === "edit") saveBtn.disabled = snapshot() === savedSnapshot;
    };
    savedSnapshot = snapshot();
    updateDirty();
    form.addEventListener("input", updateDirty);
    form.addEventListener("change", updateDirty);

    window.addEventListener("beforeunload", (e) => {
        if (mode === "edit" && snapshot() !== savedSnapshot) e.preventDefault();
    });

    // ----- Save -----
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const data = readForm();

        if ((data.width_ft === null) !== (data.length_ft === null)) {
            toastError(t("Enter both width and length, or leave both empty."));
            return;
        }

        await withBusy(saveBtn, t("Saving…"), async () => {
            try {
                if (mode === "create") {
                    const created = await adminApi.createTarp({
                        ...data,
                        id: idInput.value.trim() || undefined,
                        note: $("first_note").value.trim() || undefined,
                    });
                    onCreated(created);
                } else {
                    const updated = await adminApi.updateTarp(tarp.id, data);
                    savedSnapshot = snapshot();
                    toastSuccess(t("Saved"));
                    onUpdated?.(updated);
                }
            } catch (err) {
                toastError(err.message);
            }
        });
        updateDirty();
    });
}
