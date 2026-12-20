// All SQL for the `users` table (admin profiles: display name + picture).
// A row is created the first time an admin opens the admin area.

export async function ensureUser(db, email) {
    await db.prepare("INSERT OR IGNORE INTO users (email) VALUES (?)").bind(email).run();
    return getUserByEmail(db, email);
}

export function getUserByEmail(db, email) {
    return db.prepare("SELECT * FROM users WHERE email = ?").bind(email).first();
}

export function getUserById(db, id) {
    return db.prepare("SELECT * FROM users WHERE id = ?").bind(id).first();
}

export async function setDisplayName(db, email, displayName) {
    await db
        .prepare("UPDATE users SET display_name = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE email = ?")
        .bind(displayName, email)
        .run();
    return getUserByEmail(db, email);
}

export async function setAvatarVersion(db, email, version) {
    await db
        .prepare("UPDATE users SET avatar_version = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE email = ?")
        .bind(version, email)
        .run();
    return getUserByEmail(db, email);
}
