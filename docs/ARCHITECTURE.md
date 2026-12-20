# How the code fits together

No build step, no framework. The browser loads plain HTML, CSS and ES modules from `public/`.
Cloudflare serves those files directly. Only `/api/*`, `/t/*` and `/tarp` go through the Worker
(`src/worker.js`), which looks the path up in its `ROUTES` list and calls the matching file in `routes/`.

## A request, end to end

**Someone scans a tag** → `GET /t/1020-A1`
1. `routes/t/[id].js` calls `server/lib/scan.js` → saves a row in `scans` (and pings
   Discord if `DISCORD_WEBHOOK_URL` is set).
2. Redirects to `/tarp?id=1020-A1` → `public/tarp.html` + `public/js/pages/tarp.js`.
3. That script calls `publicApi.getTarp()` in `public/js/lib/api.js` → `GET /api/tarps/1020-A1`
   → `routes/api/tarps/[id]/index.js` → `server/db/tarps.js` + `server/db/notes.js`.

**An admin saves a change** → `PATCH /api/admin/tarps/1020-A1`
1. Cloudflare Access checks the login before the request reaches us.
2. `routes/api/_middleware.js` makes sure the DB is connected and turns errors into
   `{ "error": "message" }`.
3. `routes/api/admin/_middleware.js` → `server/auth/access.js` verifies the login token
   and the email list. Sets `context.data.admin.email`.
4. The route validates input (`server/lib/validate.js`), runs SQL (`server/db/*`), and shapes
   the response (`server/lib/serialize.js`).

## Where to make common changes

| I want to… | Edit |
| --- | --- |
| Add a new field to tarps (e.g. "status") | new `migrations/0003_….sql` → `server/lib/validate.js` → `server/db/tarps.js` (INSERT) → `server/lib/serialize.js` → `public/admin/tarp.html` + `js/pages/admin/editor/details-form.js` → `public/tarp.html` + `js/pages/tarp.js` |
| Change colors / fonts (light and dark) | `public/css/base.css`: `:root` is light mode, `html[data-mode="dark"]` is dark mode |
| Fix or add a Spanish translation | `public/js/lib/i18n.js` (English text is the key; HTML uses `data-i18n`, JS uses `t("…")`) |
| Change the Display settings (text sizes, contrast colors…) | `public/js/lib/prefs.js`, `public/css/accessibility.css`, `public/settings.html` |
| Change the nav links | `public/js/components/site-chrome.js` |
| Change the dropdown suggestions (types, colors, sizes) | top of `js/pages/admin/editor/details-form.js` |
| Change how IDs are generated | `suggestNextId` in `server/db/tarps.js` |
| Change what the public can see | `publicTarp` in `server/lib/serialize.js` (note authors are admin-only on purpose) |
| Change the top bar / tabs | `public/js/components/site-chrome.js` + `public/css/layout.css` |
| Change how profile pictures look | `public/js/components/avatar.js` |
| Add an API call | route file in `routes/api/…` + one line in `ROUTES` in `src/worker.js` + one line in `public/js/lib/api.js` |
| Make notes private (admins only) | `publicTarp` in `server/lib/serialize.js` (stop sending `notes`) |

## Data

- **users**: one row per admin (created the first time they open `/admin`): display name and
  profile-picture version. Pictures live in KV as `avatar:<user id>`.
- **Schema upgrades**: `server/db/schema.js` brings an older database up to date automatically on
  the first request (the live database was created by pasting SQL into the D1 console, so
  `wrangler d1 migrations` doesn't know about it). New columns/tables go there *and* in a new
  `migrations/` file.

- **tarps**: one row per tarp. `id` is permanent because it's written into the tag.
- **notes**: many per tarp. Deleted with the tarp.
- **scans**: one row per scan, city-level location only, auto-deleted after a year. `scanned_by` is
  the admin's email when the scan came from a phone signed in to `/admin` (otherwise empty).
  Not deleted with the tarp.
- **Photos**: Workers KV, key `photo:<ID>`. The browser shrinks them to ~150-350 KB before
  upload (`public/js/lib/image.js`). `tarps.photo_version` changes on every upload so the
  photo URL changes too and phones never show a stale cached photo.

## Auth

Cloudflare Access does the login (emailed one-time codes). The code doesn't store passwords.
`server/auth/access.js` double-checks every admin API request anyway:
- the token's RS256 signature against Access's public keys (cached for an hour),
- the expiry, issuer and audience (`ACCESS_AUD`),
- the email is in `ADMIN_EMAILS`.

On localhost, `DEV_ADMIN_EMAIL` in `.dev.vars` skips Access. It's ignored on any other host.
Tests for all of this are in `tests/access.test.js`.
