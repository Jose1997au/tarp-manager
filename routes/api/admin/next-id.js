// GET /api/admin/next-id?width=10&length=20  ->  { id: "1020-A3" }

import { json } from "../../../server/lib/http.js";
import { suggestNextId } from "../../../server/db/tarps.js";

export async function onRequestGet({ request, env }) {
    const params = new URL(request.url).searchParams;
    const width = Number(params.get("width")) || null;
    const length = Number(params.get("length")) || null;
    return json({ id: await suggestNextId(env.DB, width, length) });
}
