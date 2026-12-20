-- Profiles (display name + picture) and "who scanned it".
-- The app also applies this automatically on first use (server/db/schema.js),
-- because the live database was set up by pasting SQL into the D1 console.

CREATE TABLE IF NOT EXISTS users (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    email          TEXT NOT NULL UNIQUE,      -- lower-case, from the Cloudflare Access login
    display_name   TEXT,                      -- NULL = show the email instead
    avatar_version INTEGER,                   -- NULL = default icon; bumps on every upload
    created_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at     TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

ALTER TABLE scans ADD COLUMN scanned_by TEXT;   -- admin email if the scan came from a signed-in phone
