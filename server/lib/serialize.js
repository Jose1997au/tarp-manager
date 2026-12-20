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

// ---------- People (admin area only; emails are never sent to the public) ----------

export function avatarUrl(userId, version) {
    if (!userId || version == null) return null;
    return `/api/admin/users/${userId}/avatar?v=${version}`;
}

/** A signed-in admin's own profile. */
export function userProfile(row) {
    return {
        id: row.id,
        email: row.email,
        display_name: row.display_name || null,
        avatar_url: avatarUrl(row.id, row.avatar_version),
    };
}

/** Small "who" object shown next to notes and scans. */
function person(email, id, name, avatarVersion) {
    if (!email) return null;
    return { email, name: name || null, avatar_url: avatarUrl(id, avatarVersion) };
}

export function adminNote(n) {
    return {
        id: n.id,
        body: n.body,
        created_at: n.created_at,
        author: person(n.author, n.author_id, n.author_name, n.author_avatar_version),
    };
}

export function adminScan(s) {
    return {
        id: s.id,
        tarp_id: s.tarp_id,
        scanned_at: s.scanned_at,
        city: s.city,
        region: s.region,
        country: s.country,
        scanned_by: person(s.scanned_by, s.scanner_id, s.scanner_name, s.scanner_avatar_version),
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
        notes: notes.map(adminNote),
        recent_scans: scans.map(adminScan),
    };
}
