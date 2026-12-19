// The tarp editor (/admin/tarp).
//   /admin/tarp?new             -> add a tarp
//   /admin/tarp?new&like=ID     -> add a tarp pre-filled with another tarp's details
//   /admin/tarp?id=ID           -> edit a tarp
// Each card on the page has its own file in ./editor/.

import { $, queryParam } from "../../lib/dom.js";
import { adminApi } from "../../lib/api.js";
import { confirmDialog } from "../../lib/dialog.js";
import { toastError } from "../../lib/toast.js";
import { startAdminPage } from "./session.js";
import { setupDetailsForm } from "./editor/details-form.js";
import { setupNfcSection } from "./editor/nfc-section.js";
import { setupPhotoSection } from "./editor/photo-section.js";
import { setupNotesSection } from "./editor/notes-section.js";
import { renderScanList } from "../../components/scan-list.js";

const editId = (queryParam("id") || "").toUpperCase();
const likeId = (queryParam("like") || "").toUpperCase();

async function setupCreate(allTarps) {
    document.title = "Smart Scan | New tarp";
    const template = likeId ? allTarps.find((t) => t.id === likeId) : null;
    if (template) $("mode_label").textContent = `Copying details from ${template.id}`;

    setupDetailsForm({
        mode: "create",
        tarp: template,
        allTarps,
        onCreated: (tarp) => {
            window.location.replace(`/admin/tarp?id=${encodeURIComponent(tarp.id)}&created=1`);
        },
    });
}

async function setupEdit(allTarps) {
    let tarp;
    try {
        tarp = await adminApi.getTarp(editId);
    } catch (err) {
        $("details_form").classList.add("hidden");
        $("title").textContent = "Not found";
        toastError(err.message);
        return;
    }

    document.title = `Smart Scan | ${tarp.id}`;
    $("mode_label").textContent = "Editing tarp";
    $("title").textContent = tarp.id;
    $("title").classList.add("mono");
    $("public_link").href = `/tarp?id=${encodeURIComponent(tarp.id)}`;
    $("public_link").classList.remove("hidden");
    $("existing_sections").classList.remove("hidden");
    $("duplicate_btn").href = `/admin/tarp?new&like=${encodeURIComponent(tarp.id)}`;
    $("all_scans_link").href = `/admin/scans?tarp=${encodeURIComponent(tarp.id)}`;

    if (queryParam("created")) {
        $("created_notice").classList.remove("hidden");
        // tidy the URL so a refresh doesn't show the notice again
        history.replaceState(null, "", `/admin/tarp?id=${encodeURIComponent(tarp.id)}`);
    }

    setupDetailsForm({ mode: "edit", tarp, allTarps });
    setupNfcSection(tarp.id);
    setupPhotoSection(tarp);
    setupNotesSection(tarp);
    renderScanList($("scans"), tarp.recent_scans);
    setupDelete(tarp);
}

function setupDelete(tarp) {
    $("delete_btn").addEventListener("click", async () => {
        const ok = await confirmDialog({
            title: `Delete tarp ${tarp.id}?`,
            message: "Its details, notes and photo will be gone for good. This can't be undone.",
            confirmLabel: "Delete tarp",
            danger: true,
        });
        if (!ok) return;
        try {
            await adminApi.deleteTarp(tarp.id);
            window.location.replace("/admin/");
        } catch (err) {
            toastError(err.message);
        }
    });
}

async function main() {
    await startAdminPage();

    let allTarps = [];
    try {
        allTarps = await adminApi.listTarps(); // used for suggestions (types, colors, sizes)
    } catch {
        /* suggestions are optional */
    }

    if (editId) await setupEdit(allTarps);
    else await setupCreate(allTarps);
}

main();
