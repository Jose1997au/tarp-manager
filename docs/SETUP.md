# Setting it up on Cloudflare

About 20 minutes, once. Everything here is on Cloudflare's free plans.
You need: the Cloudflare account your domain is on, and Node.js installed.

## 1. Log in to Cloudflare from the terminal

```bash
npm install
npx wrangler login
```

## 2. Create the database and photo storage

```bash
npx wrangler d1 create tarp-manager
npx wrangler kv namespace create PHOTOS
```

Each command prints an ID. Paste them into `wrangler.toml`:
- `database_id = "..."` under `[[d1_databases]]`
- `id = "..."` under `[[kv_namespaces]]`

These IDs aren't secrets; it's fine for them to be in the public repo.

Then create the tables (this also adds the 3 tarps from the old `data.json`):

```bash
npm run db:migrate:remote
```

## 3. Point the Pages project at the new folder layout

Cloudflare dashboard → **Workers & Pages** → your tarp-manager project → **Settings → Build**:
- Build command: *(leave empty)*
- Build output directory: `public`

Because the repo now has a `wrangler.toml`, Cloudflare reads the database/KV bindings from it.
The dashboard's binding settings will show as managed by the file. That's expected.

## 4. Turn on the admin login (Cloudflare Access)

Cloudflare dashboard → **Zero Trust** (pick the Free plan if it asks; no card needed for
under 50 users).

1. **Settings → Authentication → Login methods → Add new → One-time PIN.**
2. **Access → Applications → Add an application → Self-hosted.**
   - Application name: `Tarp admin`
   - Session duration: `1 month` (so your dad isn't asked for a code every day)
   - Add **two** destinations (public hostnames), both on your domain:
     - path `admin`
     - path `api/admin`
   - Policy: **Allow**, Include → **Emails** → your email, your dad's, your brother's.
3. Open the application's overview page and copy the **Application Audience (AUD) Tag**.
4. Your **team domain** is under **Settings → Team name and domain**
   (looks like `something.cloudflareaccess.com`).

Put both into `wrangler.toml`:

```toml
ACCESS_TEAM_DOMAIN = "something.cloudflareaccess.com"
ACCESS_AUD = "the-long-aud-tag"
```

## 5. Set the secrets

Same three emails as the Access policy, comma-separated:

```bash
npx wrangler pages secret put ADMIN_EMAILS
# optional, keeps the Discord ping from the old version:
npx wrangler pages secret put DISCORD_WEBHOOK_URL
```

(Both can also be set in the dashboard under **Settings → Variables and Secrets**.)

## 6. Deploy

Push to the branch your Pages project deploys from, or run `npm run deploy`.

## 7. Try it

1. Go to `https://yourdomain/admin` → enter your email → enter the 6-digit code.
2. Add a test tarp, tap **Write to NFC tag** on an Android phone, hold a tag to the back.
3. Scan the tag with any phone. The tarp page should open.

## Good to know

- **The `*.pages.dev` address isn't behind the login screen**, only your custom domain is.
  That's still safe: the API checks the login token itself, so `/admin` on pages.dev
  just says "Please sign in" and can't change anything. Use your own domain for admin.
- **Tags:** NTAG213 or NTAG215 work. The link (`https://yourdomain/t/1020-A1`) easily
  fits. Most tag apps can also *lock* a tag permanently read-only. Only do that once
  you're sure the domain won't change, because a locked tag can't be rewritten.
- **Old-style tags** (`/tarp?id=…&scan`) keep working, so nothing written already breaks.
- **Free-plan limits** are far beyond what a tarp business needs (D1: 5M reads / 100k
  writes per day; KV: 1 GB of photos; Access: 50 users).
- **Adding a new admin later:** add their email in the Access policy *and* to `ADMIN_EMAILS`.
- **Backups:** `npx wrangler d1 export tarp-manager --remote --output backup.sql`.
  D1 also keeps 7 days of point-in-time history on the free plan.
