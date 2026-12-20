# Smart Scan: Tarp Manager

Every tarp has a weatherproof NFC tag sewn in. Anyone who taps the tag with a phone sees that
tarp's size, type, color, weight, photo and notes in the browser, with no app needed.
Family admins sign in at `/admin` to add, edit and remove tarps and to write new NFC tags.

Runs entirely on Cloudflare's free tier: a Worker (website + API), D1 (database), KV (photos),
and Access (admin login with emailed one-time codes).

**First time deploying?** Follow [docs/SETUP.md](docs/SETUP.md).
**Changing the code?** Start with [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## How it's used

| Who | Does what |
| --- | --- |
| Anyone | Taps a tag → `https://yourdomain/t/1020-A1` → sees the tarp page |
| Admin  | Opens `/admin` → signs in with an email code → sees every tarp |
| Admin  | **Add tarp** → taps a size → type/color/weight → Save → **Write to NFC tag** → holds tag to phone |
| Admin  | Opens a tarp → edits details, adds/deletes notes, adds a photo, deletes the tarp |
| Admin  | **Add another tarp like this** → same details, next ID already filled in (fast for batches) |
| Admin  | **Scans** → who scanned what, when, and roughly where (city only); scans from a signed-in admin show their name |
| Admin  | Tap your picture (top right) → **Profile**: display name and profile picture, shown on your notes and scans |
| Anyone | **Display** → English/Español, light/dark mode, bigger text, bold text, high contrast, less movement, slower messages (saved per phone) |

The app shows **Mexican Spanish** automatically on phones set to Spanish (or pick it on the Display page).

Writing tags from the website works in **Chrome on Android**. iPhones can read tags fine; to
*write* one on an iPhone, copy the tag link from the tarp page into an app like NFC Tools.

## Run it locally

```bash
npm install
cp .dev.vars.example .dev.vars      # lets you use /admin on localhost without logging in
npm run db:migrate:local            # creates a local database with the 3 original tarps
npm run dev                         # http://localhost:8788
npm test                            # login + validation tests
```

## Folder map

```
public/                 Everything the browser downloads (static files)
  index.html            Home page (look up a tarp by ID)
  tarp.html             The page a scanned tag opens
  about.html, 404.html
  admin/                Admin pages: dashboard, tarp editor, scan history
  css/                  base (colors/fonts) · layout · components · public · admin
  js/lib/               Helpers: api.js (all server calls), nfc.js, image.js, toast.js …
  js/components/        Shared header/footer, scan list
  js/pages/             One script per page; the tarp editor is split per card in admin/editor/

src/worker.js           Entry point: matches the URL and calls a handler in routes/
routes/                 One file per URL. Kept thin.
  t/[id].js             Short tag link: logs the scan, redirects to /tarp?id=…
  tarp.js               Old tag format (/tarp?id=…&scan) still works
  api/tarps/…           Public API
  api/admin/…           Admin API (every route here requires sign-in)

server/                 Logic shared by the routes
  auth/access.js        Verifies the Cloudflare Access login + admin email list
  db/                   All SQL lives here (tarps, notes, scans) + photo storage
  lib/                  Validation, JSON helpers, response shapes, scan logging

migrations/             Database schema. Add new numbered files; never edit old ones.
tests/                  `npm test`
```
