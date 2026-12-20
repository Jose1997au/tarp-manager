// A list of NFC scans. Used on the tarp editor and on /admin/scans.
// Scans from a phone signed in to the admin area show that person's picture and name;
// everyone else shows as "Visitor" with the city the scan came from.

import { el, setChildren } from "../lib/dom.js";
import { formatDateTime, formatPlace, timeAgo } from "../lib/format.js";
import { t } from "../lib/i18n.js";
import { avatar, personName } from "./avatar.js";

export function renderScanList(listEl, scans, { showTarp = false } = {}) {
    if (!scans.length) {
        setChildren(listEl, el("li", { class: "empty" }, t("No scans yet.")));
        return;
    }
    setChildren(listEl, scans.map((scan) => {
        // Admins: their name + a yellow ADMIN pill. Everyone else: a gray VISITOR pill.
        const who = scan.scanned_by
            ? [personName(scan.scanned_by), " ", el("span", { class: "pill" }, t("Admin"))]
            : el("span", { class: "pill pill--gray" }, t("Visitor"));
        const where = [
            showTarp ? el("a", { class: "mono", href: `/admin/tarp?id=${encodeURIComponent(scan.tarp_id)}` }, scan.tarp_id) : null,
            showTarp ? " · " : null,
            formatPlace(scan),
        ];
        return el("li", {}, [
            el("div", { class: "byline" }, [
                avatar(scan.scanned_by, { size: "2rem" }),
                el("div", { class: "byline__text" }, [
                    el("span", { class: "byline__name", title: scan.scanned_by?.email || null }, who),
                    el("span", { class: "byline__meta" }, where),
                ]),
            ]),
            el("time", { class: "muted small", datetime: scan.scanned_at, title: formatDateTime(scan.scanned_at) }, timeAgo(scan.scanned_at)),
        ]);
    }));
}
