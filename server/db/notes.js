// All SQL for the `notes` table.

import { HttpError } from "../lib/http.js";

export async function listNotes(db, tarpId) {
    const { results } = await db
        .prepare("SELECT id, tarp_id, body, author, created_at FROM notes WHERE tarp_id = ? ORDER BY created_at DESC, id DESC")
        .bind(tarpId)
        .all();
    return results;
}

export async function addNote(db, tarpId, body, author) {
    const row = await db
        .prepare("INSERT INTO notes (tarp_id, body, author) VALUES (?, ?, ?) RETURNING id, tarp_id, body, author, created_at")
        .bind(tarpId, body, author)
        .first();
    return row;
}

export async function deleteNote(db, tarpId, noteId) {
    const result = await db
        .prepare("DELETE FROM notes WHERE id = ? AND tarp_id = ?")
        .bind(noteId, tarpId)
        .run();
    if (!result.meta?.changes) throw new HttpError(404, "That note doesn't exist anymore.");
}
