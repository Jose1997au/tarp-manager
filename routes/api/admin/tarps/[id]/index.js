// GET    /api/admin/tarps/:id — tarp with notes and recent scans.
// PATCH  /api/admin/tarps/:id — change size/type/color/weight. (The ID itself can't change:
//                                it's written into the NFC tag.)
// DELETE /api/admin/tarps/:id — remove the tarp, its notes and its photo.

import { json, readJson } from "../../../../../server/lib/http.js";
import { cleanTarpFields, cleanTarpId } from "../../../../../server/lib/validate.js";
import { deleteTarp, getTarpOr404, updateTarp } from "../../../../../server/db/tarps.js";
import { listNotes } from "../../../../../server/db/notes.js";
import { listScans } from "../../../../../server/db/scans.js";
import { deletePhoto } from "../../../../../server/db/photos.js";
import { adminTarpDetail, adminTarpSummary } from "../../../../../server/lib/serialize.js";

export async function onRequestGet({ env, params }) {
    const id = cleanTarpId(params.id);
    const row = await getTarpOr404(env.DB, id);
    const [notes, scans] = await Promise.all([
        listNotes(env.DB, id),
        listScans(env.DB, { tarpId: id, limit: 10 }),
    ]);
    return json({ tarp: adminTarpDetail(row, notes, scans) });
}

export async function onRequestPatch({ request, env, params, data }) {
    const id = cleanTarpId(params.id);
    const fields = cleanTarpFields(await readJson(request), { partial: true });
    const row = await updateTarp(env.DB, id, fields, data.admin.email);
    return json({ tarp: adminTarpSummary(row) });
}

export async function onRequestDelete({ env, params }) {
    const id = cleanTarpId(params.id);
    await deleteTarp(env.DB, id);
    if (env.PHOTOS) await deletePhoto(env.PHOTOS, id);
    return json({ deleted: id });
}
