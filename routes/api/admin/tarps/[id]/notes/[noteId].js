// DELETE /api/admin/tarps/:id/notes/:noteId — remove one note.

import { HttpError, json } from "../../../../../../server/lib/http.js";
import { cleanTarpId } from "../../../../../../server/lib/validate.js";
import { deleteNote } from "../../../../../../server/db/notes.js";

export async function onRequestDelete({ env, params }) {
    const id = cleanTarpId(params.id);
    const noteId = Number(params.noteId);
    if (!Number.isInteger(noteId) || noteId <= 0) throw new HttpError(400, "Bad note ID.");
    await deleteNote(env.DB, id, noteId);
    return json({ deleted: noteId });
}
