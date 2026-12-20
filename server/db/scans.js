// All SQL for the `scans` table (NFC scan history).

const KEEP_DAYS = 365; // older scans are cleaned up automatically

/**
 * Record one scan. `cf` is request.cf from Cloudflare (city/region/country).
 * IP addresses are deliberately not stored. `scannedBy` is an admin's email when the
 * scan came from a phone signed in to the admin area, otherwise null.
 */
export async function recordScan(db, tarpId, cf = {}, scannedBy = null) {
    await db.batch([
        db.prepare("INSERT INTO scans (tarp_id, city, region, country, scanned_by) VALUES (?, ?, ?, ?, ?)")
            .bind(tarpId, cf.city ?? null, cf.region ?? null, cf.country ?? null, scannedBy),
        db.prepare(`DELETE FROM scans WHERE scanned_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-${KEEP_DAYS} days')`),
    ]);
}

export async function listScans(db, { tarpId = null, limit = 100 } = {}) {
    const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
    const select = `
        SELECT s.*, u.id AS scanner_id, u.display_name AS scanner_name, u.avatar_version AS scanner_avatar_version
        FROM scans s LEFT JOIN users u ON u.email = s.scanned_by`;
    const sql = tarpId
        ? `${select} WHERE s.tarp_id = ? ORDER BY s.scanned_at DESC, s.id DESC LIMIT ?`
        : `${select} ORDER BY s.scanned_at DESC, s.id DESC LIMIT ?`;
    const stmt = tarpId ? db.prepare(sql).bind(tarpId, safeLimit) : db.prepare(sql).bind(safeLimit);
    const { results } = await stmt.all();
    return results;
}
