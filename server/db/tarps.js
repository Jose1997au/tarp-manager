// All SQL for the `tarps` table lives here.
// Routes call these functions; they never write SQL themselves.

import { HttpError } from "../lib/http.js";

const LIST_SQL = `
    SELECT t.*,
           (SELECT COUNT(*) FROM notes n WHERE n.tarp_id = t.id)          AS note_count,
           (SELECT MAX(s.scanned_at) FROM scans s WHERE s.tarp_id = t.id) AS last_scanned_at
    FROM tarps t
`;

export async function listTarps(db) {
    const { results } = await db.prepare(`${LIST_SQL} ORDER BY t.id`).all();
    return results;
}

export async function getTarp(db, id) {
    return db.prepare(`${LIST_SQL} WHERE t.id = ?`).bind(id).first();
}

/** Same as getTarp but throws a 404 when it doesn't exist. */
export async function getTarpOr404(db, id) {
    const tarp = await getTarp(db, id);
    if (!tarp) throw new HttpError(404, `No tarp with ID ${id}.`);
    return tarp;
}

export async function tarpExists(db, id) {
    const row = await db.prepare("SELECT 1 AS ok FROM tarps WHERE id = ?").bind(id).first();
    return Boolean(row);
}

export async function createTarp(db, id, fields, email) {
    if (await tarpExists(db, id)) throw new HttpError(409, `Tarp ${id} already exists.`);
    await db
        .prepare(`
            INSERT INTO tarps (id, width_ft, length_ft, type, color, weight, created_by, updated_by)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `)
        .bind(
            id,
            fields.width_ft ?? null,
            fields.length_ft ?? null,
            fields.type ?? "",
            fields.color ?? "",
            fields.weight ?? "",
            email,
            email
        )
        .run();
    return getTarp(db, id);
}

/** Update only the fields given. Field names come from validate.js, never from the client. */
export async function updateTarp(db, id, fields, email) {
    await getTarpOr404(db, id);
    const columns = Object.keys(fields);
    if (columns.length) {
        const sets = columns.map((c) => `${c} = ?`).join(", ");
        await db
            .prepare(`
                UPDATE tarps
                SET ${sets}, updated_by = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
                WHERE id = ?
            `)
            .bind(...columns.map((c) => fields[c]), email, id)
            .run();
    }
    return getTarp(db, id);
}

/** Deletes the tarp and its notes. Scan history is kept. */
export async function deleteTarp(db, id) {
    await getTarpOr404(db, id);
    await db.batch([
        db.prepare("DELETE FROM notes WHERE tarp_id = ?").bind(id),
        db.prepare("DELETE FROM tarps WHERE id = ?").bind(id),
    ]);
}

/** Store which photo version is current (null = no photo). */
export async function setPhotoVersion(db, id, version, email) {
    await db
        .prepare(`
            UPDATE tarps
            SET photo_version = ?, updated_by = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
            WHERE id = ?
        `)
        .bind(version, email, id)
        .run();
}

/**
 * Suggest the next free ID in the original naming style:
 *   10 x 20 ft  ->  "1020-A1", "1020-A2", ...
 * Without a size it falls back to "T-1", "T-2", ...
 */
export async function suggestNextId(db, widthFt, lengthFt) {
    const prefix = idPrefixForSize(widthFt, lengthFt);
    const { results } = await db
        .prepare("SELECT id FROM tarps WHERE id LIKE ? ESCAPE '\\'")
        .bind(`${prefix.replace(/[%_\\]/g, "\\$&")}%`)
        .all();

    let highest = 0;
    for (const { id } of results) {
        const n = Number(id.slice(prefix.length));
        if (Number.isInteger(n) && n > highest) highest = n;
    }
    return `${prefix}${highest + 1}`;
}

export function idPrefixForSize(widthFt, lengthFt) {
    const part = (n) => String(Number(n)).replace(/[^0-9]/g, "");
    if (widthFt && lengthFt) return `${part(widthFt)}${part(lengthFt)}-A`;
    return "T-";
}
