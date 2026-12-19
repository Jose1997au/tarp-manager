// A list of NFC scans. Used on the tarp editor and on /admin/scans.

import { el, setChildren } from "../lib/dom.js";
import { formatDateTime, formatPlace, timeAgo } from "../lib/format.js";
import { t } from "../lib/i18n.js";

export function renderScanList(listEl, scans, { showTarp = false } = {}) {
    if (!scans.length) {
        setChildren(listEl, el("li", { class: "empty" }, t("No scans yet.")));
        return;
    }
    setChildren(listEl, scans.map((scan) =>
        el("li", {}, [
            el("div", {}, [
                showTarp
                    ? el("a", { class: "mono", href: `/admin/tarp?id=${encodeURIComponent(scan.tarp_id)}` }, scan.tarp_id)
                    : null,
                el("div", { class: "muted small" }, formatPlace(scan)),
            ]),
            el("time", { class: "muted small", datetime: scan.scanned_at, title: formatDateTime(scan.scanned_at) }, timeAgo(scan.scanned_at)),
        ])
    ));
}
