// Admin home (/admin/): every tarp, with search and type filters.

import { $, el, setChildren } from "../../lib/dom.js";
import { adminApi } from "../../lib/api.js";
import { timeAgo } from "../../lib/format.js";
import { toastError } from "../../lib/toast.js";
import { startAdminPage } from "./session.js";
import { t, tSize, tv } from "../../lib/i18n.js";

const state = {
    tarps: [],
    query: "",
    type: null, // null = all types
};

function matches(tarp) {
    if (state.type && tarp.type !== state.type) return false;
    if (!state.query) return true;
    const haystack = [tarp.id, tarp.size, tarp.type, tarp.color, tarp.weight, tv(tarp.type), tv(tarp.color), tv(tarp.weight)].join(" ").toLowerCase();
    // every word typed must appear somewhere, so "20 white top" works
    return state.query.toLowerCase().split(/\s+/).every((word) => haystack.includes(word));
}

function tarpRow(tarp) {
    const href = `/admin/tarp?id=${encodeURIComponent(tarp.id)}`;
    const dash = (v) => v || "—";
    const details = [tSize(tarp.size), tv(tarp.type), tv(tarp.color), tv(tarp.weight)].filter(Boolean).join(" · ") || t("No details yet");
    const lastScan = tarp.last_scanned_at ? timeAgo(tarp.last_scanned_at) : "—";

    // Whole row is tappable; the link inside keeps it keyboard/screen-reader friendly.
    return el("tr", { onclick: (e) => { if (!e.target.closest("a")) window.location.href = href; } }, [
        el("td", {}, [
            el("a", { class: "mono", href }, tarp.id),
            el("div", { class: "tarp-row__details" }, details),
        ]),
        el("td", { class: "wide" }, dash(tSize(tarp.size))),
        el("td", { class: "wide" }, dash(tv(tarp.type))),
        el("td", { class: "wide" }, dash(tv(tarp.color))),
        el("td", { class: "wide" }, dash(tv(tarp.weight))),
        el("td", { class: "wide" }, tarp.note_count ? el("span", { class: "pill pill--gray pill--number" }, String(tarp.note_count)) : "—"),
        el("td", { class: "wide" }, lastScan),
    ]);
}

const emptyRow = (text) => el("tr", {}, el("td", { class: "empty", colspan: "7" }, text));

function renderList() {
    const visible = state.tarps.filter(matches);
    const total = state.tarps.length;

    $("tarp_count").textContent = visible.length === total
        ? String(total)
        : `${visible.length} / ${total}`;

    if (!total) {
        setChildren($("tarp_list"), emptyRow(t("No tarps yet.")));
        return;
    }
    if (!visible.length) {
        setChildren($("tarp_list"), emptyRow(t("No tarps match your search.")));
        return;
    }
    setChildren($("tarp_list"), visible.map(tarpRow));
}

function renderTypeFilters() {
    const types = [...new Set(state.tarps.map((t) => t.type).filter(Boolean))].sort();
    if (types.length < 2) {
        $("type_filters").classList.add("hidden");
        return;
    }
    const chip = (label, value) => el("button", {
        type: "button",
        class: "chip",
        "aria-pressed": String(state.type === value),
        onclick: () => {
            state.type = value;
            renderTypeFilters();
            renderList();
        },
    }, label === "All" ? t("All") : tv(label));

    setChildren($("type_filters"), [chip("All", null), ...types.map((t) => chip(t, t))]);
}

async function main() {
    await startAdminPage();
    $("action_bar").classList.remove("hidden");

    $("search").addEventListener("input", (e) => {
        state.query = e.target.value.trim();
        renderList();
    });

    try {
        state.tarps = await adminApi.listTarps();
        renderTypeFilters();
        renderList();
    } catch (err) {
        toastError(err.message);
        setChildren($("tarp_list"), emptyRow(t("Couldn’t load tarps. Try reloading the page.")));
    }
}

main();
