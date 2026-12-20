// Small round profile pictures, used in the header, notes and scan history.
//   avatar(person)            person = { email, name, avatar_url } from the API (or null)
//   personName(person)        display name if set, otherwise the email

import { el } from "../lib/dom.js";

const COLORS = ["#6b3fa0", "#2e7d6b", "#b3541e", "#2f5d9c", "#8c2f5d", "#5d6b2e"];

// Same email -> same color every time.
function colorFor(text = "") {
    let hash = 0;
    for (const ch of text) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
    return COLORS[hash % COLORS.length];
}

const SILHOUETTE = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm0 2c-4 0-7 2-7 4.5V20h14v-1.5C19 16 16 14 12 14z";

/** A round picture: the person's photo, or a colored circle with a person icon. */
export function avatar(person, { size = "2rem", label = "" } = {}) {
    const style = `width:${size};height:${size}`;
    if (person?.avatar_url) {
        return el("img", { class: "avatar", src: person.avatar_url, alt: label, style, loading: "lazy" });
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", SILHOUETTE);
    path.setAttribute("fill", "#fff");
    svg.append(path);
    const bg = person?.email ? colorFor(person.email) : "#8a8a8a";
    return el("span", { class: "avatar avatar--default", style: `${style};background:${bg}`, role: label ? "img" : null, "aria-label": label || null }, svg);
}

export function personName(person) {
    return person?.name || person?.email || "";
}
