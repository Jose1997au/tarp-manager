-- Tarp Manager schema.
-- Add new changes as new numbered files (0003_..., 0004_...); never edit an applied migration.

CREATE TABLE tarps (
    id            TEXT PRIMARY KEY,               -- e.g. "1020-A1"; also printed in the NFC tag URL, so it never changes
    width_ft      REAL,                           -- 10
    length_ft     REAL,                           -- 20
    type          TEXT NOT NULL DEFAULT '',       -- "Top", "Back Wall", ...
    color         TEXT NOT NULL DEFAULT '',
    weight        TEXT NOT NULL DEFAULT '',       -- "Light" / "Medium" / "Heavy"
    photo_version INTEGER,                        -- NULL = no photo; bumps on every upload (cache busting)
    created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    updated_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    created_by    TEXT,
    updated_by    TEXT
);

CREATE TABLE notes (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    tarp_id    TEXT NOT NULL REFERENCES tarps(id) ON DELETE CASCADE,
    body       TEXT NOT NULL,
    author     TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);
CREATE INDEX idx_notes_tarp ON notes (tarp_id, created_at);

-- One row per NFC scan. No foreign key on purpose: the history stays even if a tarp is deleted.
-- Only city-level location is stored, never IP addresses.
CREATE TABLE scans (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    tarp_id    TEXT NOT NULL,
    scanned_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    city       TEXT,
    region     TEXT,
    country    TEXT
);
CREATE INDEX idx_scans_time ON scans (scanned_at);
CREATE INDEX idx_scans_tarp ON scans (tarp_id, scanned_at);
