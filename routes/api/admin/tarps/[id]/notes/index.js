// POST /api/admin/tarps/:id/notes — add a note. Body: { body: "text" }

import { json, readJson } from "../../../../../../server/lib/http.js";
import { cleanNoteBody, cleanTarpId } from "../../../../../../server/lib/validate.js";
import { getTarpOr404 } from "../../../../../../server/db/tarps.js";
import { addNote } from "../../../../../../server/db/notes.js";
import { adminNote } from "../../../../../../server/lib/serialize.js";

export async function onRequestPost({ request, env, params, data }) {
    const id = cleanTarpId(params.id);
    await getTarpOr404(env.DB, id);
    const { body } = await readJson(request);
    const note = await addNote(env.DB, id, cleanNoteBody(body), data.admin.email);
    return json({ note: adminNote(note) }, { status: 201 });
}
