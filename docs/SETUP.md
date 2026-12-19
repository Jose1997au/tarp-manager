# Setting it up on Cloudflare

Everything here is on Cloudflare's free plans, and every step can be done from a phone.

The site runs as a **Cloudflare Worker** connected to this GitHub repo: every push to the
production branch (`main`) builds and deploys automatically with `npx wrangler deploy`.

## 1. Database and photo storage ✅ (done)

- D1 database `tarp-manager` and KV namespace `PHOTOS` are created; their IDs are in `wrangler.toml`.
- Tables are created. If you ever need to rebuild them, paste the SQL from `migrations/` into the
  D1 **Console** (remove the `--` comment lines first if pasting on a phone).

## 2. Connect the Worker to the repo ✅ (done)

Workers & Pages → **tarp-manager** (a Worker, connected to GitHub, deploy command `npx wrangler deploy`).
All other settings come from `wrangler.toml`, so there's nothing else to fill in.

## 3. Turn on the admin login (Cloudflare Access)

Cloudflare dashboard → **Zero Trust** (pick the Free plan if asked).

1. **Settings → Authentication → Login methods → Add new → One-time PIN.**
2. **Access → Applications → Add an application → Self-hosted.**
   - Name: `Tarp admin` · Session duration: `1 month`
   - Add **two** destinations on your domain: path `admin` and path `api/admin`
   - Policy: **Allow** → Include → **Emails** → your email, your dad's, your brother's.
3. Copy the app's **Application Audience (AUD) Tag**, and your **team domain**
   (Settings → Team name and domain, like `something.cloudflareaccess.com`).
4. Add both in the Worker's settings (step 5 below), not in the code.

## 4. Put the Worker on your domain

Workers & Pages → tarp-manager → **Settings → Domains & Routes → Add → Custom domain** → your
domain (or a subdomain like `tarps.yourdomain.com`). Access in step 3 must use this same hostname.

## 5. Secrets

Workers & Pages → tarp-manager → **Settings → Variables and Secrets → Add**:
- `ACCESS_TEAM_DOMAIN` (Text): like `something.cloudflareaccess.com`. **Required.**
- `ACCESS_AUD` (Text): the AUD tag from step 3. **Required.**
- `ADMIN_EMAILS` (Secret): the same three emails, comma-separated. **Required.**
- `DISCORD_WEBHOOK_URL` (Secret): optional, pings Discord on every scan like the old version.

`wrangler.toml` has `keep_vars = true`, so deploys never wipe these.

## 6. Try it

1. `https://yourdomain/admin` → enter your email → enter the 6-digit code.
2. Add a test tarp → **Write to NFC tag** (Chrome on Android) → hold a tag to the phone.
3. Scan it with any phone. The tarp page should open.

## Good to know

- **The `*.workers.dev` address isn't behind the login screen**, only your domain is. Still safe:
  the API checks the login token itself, so admin there just says "Please sign in".
- **Tags:** NTAG213 or NTAG215. Don't *lock* tags until you're sure the domain won't change.
- **Old-style tags** (`/tarp?id=…&scan`) keep working.
- **Adding an admin later:** add them to the Access policy *and* to `ADMIN_EMAILS`.
- **Backups (computer):** `npx wrangler d1 export tarp-manager --remote --output backup.sql`.
  D1 also keeps 7 days of point-in-time history.
- **From a computer instead:** `npm install`, `npx wrangler login`, then `npm run deploy`,
  `npm run db:migrate:remote`, `npx wrangler secret put ADMIN_EMAILS`.
