// Brings an existing database up to date with migrations/0003_profiles.sql.
// Runs once per server instance (cheap), so nobody has to paste SQL into the console again.

let ready = null;

export function ensureSchema(db) {
    ready ??= upgrade(db).catch((err) => {
        ready = null; // try again on the next request
        throw err;
    });
    return ready;
}

async function upgrade(db) {
    await db.prepare(`
        CREATE TABLE IF NOT EXISTS users (
            id             INTEGER PRIMARY KEY AUTOINCREMENT,
            email          TEXT NOT NULL UNIQUE,
            display_name   TEXT,
            avatar_version INTEGER,
            created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
            updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
        )
    `).run();

    const { results } = await db.prepare("PRAGMA table_info(scans)").all();
    if (!results.some((col) => col.name === "scanned_by")) {
        await db.prepare("ALTER TABLE scans ADD COLUMN scanned_by TEXT").run();
    }
}
