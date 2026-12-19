// Turn database rows into what the API sends back.
// Public responses never include admin emails.

export function formatSize(widthFt, lengthFt) {
    if (!widthFt || !lengthFt) return "";
    return `${Number(widthFt)} x ${Number(lengthFt)} ft`;
}

export function photoUrl(row) {
    if (row.photo_version == null) return null;
    return `/api/tarps/${encodeURIComponent(row.id)}/photo?v=${row.photo_version}`;
}

function baseTarp(row) {
    return {
        id: row.id,
        width_ft: row.width_ft,
        length_ft: row.length_ft,
        size: formatSize(row.width_ft, row.length_ft),
        type: row.type,
        color: row.color,
        weight: row.weight,
        photo_url: photoUrl(row),
        updated_at: row.updated_at,
    };
}

/** What anyone who scans a tag can see. */
export function publicTarp(row, notes = []) {
    return {
        ...baseTarp(row),
        notes: notes.map((n) => ({ id: n.id, body: n.body, created_at: n.created_at })),
    };
}

/** What admins see in lists (no notes, plus counts). */
export function adminTarpSummary(row) {
    return {
        ...baseTarp(row),
        note_count: row.note_count ?? 0,
        last_scanned_at: row.last_scanned_at ?? null,
        created_at: row.created_at,
        created_by: row.created_by,
        updated_by: row.updated_by,
    };
}

/** What admins see on a tarp's edit page. */
export function adminTarpDetail(row, notes = [], scans = []) {
    return {
        ...adminTarpSummary(row),
        notes,
        recent_scans: scans,
    };
}
