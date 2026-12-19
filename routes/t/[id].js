// GET /t/:id — the short link written onto each NFC tag (e.g. https://yourdomain.com/t/1020-A1).
// Logs the scan, then sends the phone to the tarp's page.

import { TARP_ID_PATTERN } from "../../server/lib/validate.js";
import { logScan } from "../../server/lib/scan.js";

export async function onRequestGet(context) {
    const id = String(context.params.id || "").trim().toUpperCase();
    const target = new URL("/tarp", context.request.url);

    if (TARP_ID_PATTERN.test(id)) {
        target.searchParams.set("id", id);
        try {
            await logScan(context, id);
        } catch (err) {
            console.error("Could not log scan:", err); // never block the redirect
        }
    }

    return new Response(null, {
        status: 302,
        headers: { location: target.toString(), "cache-control": "no-store" },
    });
}
