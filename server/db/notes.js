// All SQL for the `notes` table.

import { HttpError } from "../lib/http.js";

// Each note comes with its author's profile (display name / picture), if they have one.
const NOTE_SELECT = `
    SELECT n.id, n.tarp_id, n.body, n.author, n.created_at,
           u.id AS author_id, u.display_name AS author_name, u.avatar_version AS author_avatar_version
    FROM notes n
    LEFT JOIN users u ON u.email = n.author
`;

export async function listNotes(db, tarpId) {
    const { results } = await db
        .prepare(`${NOTE_SELECT} WHERE n.tarp_id = ? ORDER BY n.created_at DESC, n.id DESC`)
        .bind(tarpId)
        .all();
    return results;
}

export async function addNote(db, tarpId, body, author) {
    const { id } = await db
        .prepare("INSERT INTO notes (tarp_id, body, author) VALUES (?, ?, ?) RETURNING id")
        .bind(tarpId, body, author)
        .first();
    return db.prepare(`${NOTE_SELECT} WHERE n.id = ?`).bind(id).first();
}

export async function deleteNote(db, tarpId, noteId) {
    const result = await db
        .prepare("DELETE FROM notes WHERE id = ? AND tarp_id = ?")
        .bind(noteId, tarpId)
        .run();
    if (!result.meta?.changes) throw new HttpError(404, "That note doesn't exist anymore.");
}
