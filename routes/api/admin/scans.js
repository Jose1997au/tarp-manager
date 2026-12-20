// GET /api/admin/scans?limit=100&tarp=1020-A1 — recent NFC scans.

import { json } from "../../../server/lib/http.js";
import { cleanTarpId } from "../../../server/lib/validate.js";
import { listScans } from "../../../server/db/scans.js";
import { adminScan } from "../../../server/lib/serialize.js";

export async function onRequestGet({ request, env }) {
    const params = new URL(request.url).searchParams;
    const tarpId = params.get("tarp") ? cleanTarpId(params.get("tarp")) : null;
    const scans = await listScans(env.DB, { tarpId, limit: params.get("limit") });
    return json({ scans: scans.map(adminScan) });
}
