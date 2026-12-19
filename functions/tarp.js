// Backwards compatibility with the original app's tag format: /tarp?id=1020-A1&scan
// New tags use /t/1020-A1 instead (see functions/t/[id].js). Either way the scan is logged
// and the normal tarp page (public/tarp.html) is shown.

import { TARP_ID_PATTERN } from "../server/lib/validate.js";
import { logScan } from "../server/lib/scan.js";

export async function onRequest(context) {
    const url = new URL(context.request.url);
    const id = String(url.searchParams.get("id") || "").trim().toUpperCase();

    if (url.searchParams.has("scan") && TARP_ID_PATTERN.test(id)) {
        try {
            await logScan(context, id);
        } catch (err) {
            console.error("Could not log scan:", err);
        }
    }
    return context.next();
}
