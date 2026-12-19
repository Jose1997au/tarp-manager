// Admin home (/admin/): every tarp, with search and type filters.

import { $, el, setChildren } from "../../lib/dom.js";
import { adminApi } from "../../lib/api.js";
import { timeAgo } from "../../lib/format.js";
import { icon } from "../../lib/icons.js";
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
    const thumb = tarp.photo_url
        ? el("img", { class: "tarp-row__thumb", src: tarp.photo_url, alt: "", loading: "lazy" })
        : el("div", { class: "tarp-row__thumb", "aria-hidden": "true" }, tarp.id.split("-")[0].slice(0, 4));

    const details = [tSize(tarp.size), tv(tarp.type), tv(tarp.color), tv(tarp.weight)].filter(Boolean).join(" · ") || t("No details yet");

    const meta = [];
    if (tarp.note_count) meta.push(el("span", {}, [icon("note"), String(tarp.note_count)]));
    meta.push(icon("chevron"));

    return el("li", {}, el("a", { class: "tarp-row", href: `/admin/tarp?id=${encodeURIComponent(tarp.id)}` }, [
        thumb,
        el("div", { class: "tarp-row__main" }, [
            el("div", { class: "tarp-row__id mono" }, tarp.id),
            el("div", { class: "tarp-row__details" }, details),
            tarp.last_scanned_at
                ? el("div", { class: "tarp-row__details" }, t("Scanned {when}", { when: timeAgo(tarp.last_scanned_at) }))
                : null,
        ]),
        el("div", { class: "tarp-row__meta" }, meta),
    ]));
}

function renderList() {
    const visible = state.tarps.filter(matches);
    const total = state.tarps.length;

    $("tarp_count").textContent = visible.length === total
        ? (total === 1 ? t("1 registered") : t("{n} registered", { n: total }))
        : t("Showing {shown} of {total}", { shown: visible.length, total });

    if (!total) {
        setChildren($("tarp_list"), el("li", { class: "card empty" }, [
            el("p", {}, t("No tarps yet.")),
            el("p", { class: "small" }, t("Tap “Add tarp” to register the first one.")),
        ]));
        return;
    }
    if (!visible.length) {
        setChildren($("tarp_list"), el("li", { class: "card empty" }, t("No tarps match your search.")));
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
    const me = await startAdminPage();
    $("signed_in_as").textContent = me.email;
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
        setChildren($("tarp_list"), el("li", { class: "card empty" }, t("Couldn’t load tarps. Try reloading the page.")));
    }
}

main();
