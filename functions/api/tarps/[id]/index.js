// GET /api/tarps/:id  (public) — what the scanned tarp page shows.

import { json } from "../../../../server/lib/http.js";
import { cleanTarpId } from "../../../../server/lib/validate.js";
import { getTarpOr404 } from "../../../../server/db/tarps.js";
import { listNotes } from "../../../../server/db/notes.js";
import { publicTarp } from "../../../../server/lib/serialize.js";

export async function onRequestGet({ env, params }) {
    const id = cleanTarpId(params.id);
    const row = await getTarpOr404(env.DB, id);
    const notes = await listNotes(env.DB, id);
    return json({ tarp: publicTarp(row, notes) });
}
