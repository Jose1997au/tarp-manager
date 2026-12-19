// GET  /api/admin/tarps  — every tarp, for the dashboard.
// POST /api/admin/tarps  — create a tarp. Body: { id?, width_ft, length_ft, type, color, weight, note? }
//                          Leave `id` empty to get the next ID automatically.

import { json, readJson } from "../../../../server/lib/http.js";
import { cleanTarpFields, cleanTarpId, cleanNoteBody } from "../../../../server/lib/validate.js";
import { createTarp, listTarps, suggestNextId } from "../../../../server/db/tarps.js";
import { addNote } from "../../../../server/db/notes.js";
import { adminTarpSummary } from "../../../../server/lib/serialize.js";

export async function onRequestGet({ env }) {
    const rows = await listTarps(env.DB);
    return json({ tarps: rows.map(adminTarpSummary) });
}

export async function onRequestPost({ request, env, data }) {
    const body = await readJson(request);
    const fields = cleanTarpFields(body);
    const note = body.note ? cleanNoteBody(body.note) : null;

    const id = body.id
        ? cleanTarpId(body.id)
        : await suggestNextId(env.DB, fields.width_ft, fields.length_ft);

    const row = await createTarp(env.DB, id, fields, data.admin.email);
    if (note) await addNote(env.DB, id, note, data.admin.email);

    return json({ tarp: adminTarpSummary(row) }, { status: 201 });
}
