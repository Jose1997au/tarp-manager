// A few inline SVG icons (no icon CDN needed).
//   icon("plus")  -> <svg class="icon">…</svg>

const PATHS = {
    plus: "M12 5v14M5 12h14",
    search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-4.3-4.3",
    edit: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
    trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
    camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    nfc: "M6 8.5a8 8 0 0 1 0 7M9.5 6a12 12 0 0 1 0 12M13 3.5a16 16 0 0 1 0 17M3 11.5a2 2 0 0 1 0 1",
    copy: "M9 9h11v11H9zM5 15H4V4h11v1",
    back: "M15 18l-6-6 6-6",
    chevron: "M9 6l6 6-6 6",
    logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
    check: "M5 12l5 5 9-10",
    scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16",
    note: "M5 4h10l4 4v12H5zM9 12h6M9 16h6",
};

export function icon(name, extraClass = "") {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", `icon ${extraClass}`.trim());
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", PATHS[name] || "");
    svg.append(path);
    return svg;
}

/** Fill every <span data-icon="name"></span> in the page with its icon. */
export function hydrateIcons(root = document) {
    for (const slot of root.querySelectorAll("[data-icon]")) {
        slot.replaceWith(icon(slot.dataset.icon));
    }
}
