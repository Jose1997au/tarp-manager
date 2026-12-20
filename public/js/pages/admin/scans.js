// Admin scan history (/admin/scans, optionally ?tarp=1020-A1).

import { $, queryParam } from "../../lib/dom.js";
import { adminApi } from "../../lib/api.js";
import { toastError } from "../../lib/toast.js";
import { startAdminPage } from "./session.js";
import { renderScanList } from "../../components/scan-list.js";
import { t } from "../../lib/i18n.js";

async function main() {
    await startAdminPage();

    const tarp = (queryParam("tarp") || "").toUpperCase() || null;
    if (tarp) {
        $("scan_subtitle").textContent = t("Scans of tarp {id}", { id: tarp });
        $("scan_subtitle").classList.remove("hidden");
        $("clear_filter").classList.remove("hidden");
    }

    try {
        const scans = await adminApi.listScans({ tarp, limit: 200 });
        renderScanList($("scans"), scans, { showTarp: !tarp });
    } catch (err) {
        toastError(err.message);
    }
}

main();
