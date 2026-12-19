// The page people see after scanning a tarp's NFC tag: /tarp?id=1020-A1

import { $, el, queryParam, setChildren } from "../lib/dom.js";
import { publicApi, isSignedInAdmin } from "../lib/api.js";
import { formatDateTime, orDash } from "../lib/format.js";
import { hydrateIcons } from "../lib/icons.js";

const tarpId = (queryParam("id") || "").trim().toUpperCase();

function showError(message) {
    $("loading").classList.add("hidden");
    $("error").classList.remove("hidden");
    $("error_message").textContent = message;
}

function renderNotes(notes) {
    if (!notes.length) {
        setChildren($("notes"), el("li", { class: "empty" }, "No notes for this tarp."));
        return;
    }
    setChildren($("notes"), notes.map((note) =>
        el("li", { class: "note" }, el("div", { class: "note__body" }, [
            note.body,
            el("span", { class: "note__meta" }, formatDateTime(note.created_at)),
        ]))
    ));
}

function render(tarp) {
    document.title = `Smart Scan | ${tarp.id}`;
    $("tarp_id").textContent = tarp.id;
    $("size").textContent = orDash(tarp.size);
    $("type").textContent = orDash(tarp.type);
    $("color").textContent = orDash(tarp.color);
    $("weight").textContent = orDash(tarp.weight);

    if (tarp.photo_url) {
        $("tarp_photo").src = tarp.photo_url;
        $("tarp_photo").classList.remove("hidden");
    }

    renderNotes(tarp.notes);
    $("updated").textContent = `Last updated ${formatDateTime(tarp.updated_at)}`;

    $("loading").classList.add("hidden");
    $("content").classList.remove("hidden");
}

async function showEditButtonForAdmins() {
    if (await isSignedInAdmin()) {
        const link = $("edit_link");
        link.href = `/admin/tarp?id=${encodeURIComponent(tarpId)}`;
        link.classList.remove("hidden");
    }
}

async function main() {
    hydrateIcons();
    if (!tarpId) return showError("This link is missing a tarp ID.");

    try {
        render(await publicApi.getTarp(tarpId));
        showEditButtonForAdmins();
    } catch (err) {
        showError(err.status === 404 ? `There's no tarp with ID ${tarpId}.` : err.message);
    }
}

main();
