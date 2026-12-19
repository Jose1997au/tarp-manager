// All SQL for the `scans` table (NFC scan history).

const KEEP_DAYS = 365; // older scans are cleaned up automatically

/**
 * Record one scan. `cf` is request.cf from Cloudflare (city/region/country).
 * IP addresses are deliberately not stored.
 */
export async function recordScan(db, tarpId, cf = {}) {
    await db.batch([
        db.prepare("INSERT INTO scans (tarp_id, city, region, country) VALUES (?, ?, ?, ?)")
            .bind(tarpId, cf.city ?? null, cf.region ?? null, cf.country ?? null),
        db.prepare(`DELETE FROM scans WHERE scanned_at < strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-${KEEP_DAYS} days')`),
    ]);
}

export async function listScans(db, { tarpId = null, limit = 100 } = {}) {
    const safeLimit = Math.min(Math.max(Number(limit) || 100, 1), 500);
    const sql = tarpId
        ? "SELECT * FROM scans WHERE tarp_id = ? ORDER BY scanned_at DESC, id DESC LIMIT ?"
        : "SELECT * FROM scans ORDER BY scanned_at DESC, id DESC LIMIT ?";
    const stmt = tarpId ? db.prepare(sql).bind(tarpId, safeLimit) : db.prepare(sql).bind(safeLimit);
    const { results } = await stmt.all();
    return results;
}
