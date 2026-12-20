// Admin authentication using Cloudflare Access.
//
// How it works:
//   1. Cloudflare Access sits in front of /admin/* and /api/admin/* and makes people log in
//      (email one-time code). Only emails in the Access policy can get through.
//   2. Access then adds a signed token (JWT) to every request it lets through.
//   3. This file checks that token's signature ourselves (so the API is safe even if the
//      Access app is misconfigured) and then checks the email against ADMIN_EMAILS.
//
// Local development: set DEV_ADMIN_EMAIL in .dev.vars. It only works on localhost.

import { HttpError } from "../lib/http.js";

const CERTS_CACHE_MS = 60 * 60 * 1000; // re-download Access signing keys at most hourly
let certsCache = { domain: null, keys: null, fetchedAt: 0 };

/**
 * Returns { email } for a signed-in admin, or throws HttpError(401/403).
 */
export async function requireAdmin(request, env) {
    const devEmail = devAdminEmail(request, env);
    if (devEmail) return { email: devEmail };

    if (!env.ACCESS_TEAM_DOMAIN || !env.ACCESS_AUD) {
        throw new HttpError(503, "Admin login isn't configured yet (ACCESS_TEAM_DOMAIN / ACCESS_AUD).");
    }

    const token = request.headers.get("cf-access-jwt-assertion") || readCookie(request, "CF_Authorization");
    if (!token) throw new HttpError(401, "Please sign in.");

    let payload;
    try {
        payload = await verifyAccessJwt(token, env.ACCESS_TEAM_DOMAIN, env.ACCESS_AUD);
    } catch (err) {
        console.warn("Access token rejected:", err.message);
        throw new HttpError(401, "Your sign-in expired. Please sign in again.");
    }

    const email = String(payload.email || "").toLowerCase();
    const allowed = adminEmails(env);
    if (!allowed.length) {
        throw new HttpError(503, "ADMIN_EMAILS isn't set yet. Add it in the Worker's Settings → Variables and Secrets.");
    }
    if (!allowed.includes(email)) {
        throw new HttpError(403, `${email || "This account"} isn't on the admin list.`);
    }
    return { email };
}

/** Same check as requireAdmin, but returns null instead of failing (used when logging scans). */
export async function optionalAdmin(request, env) {
    try {
        return await requireAdmin(request, env);
    } catch {
        return null;
    }
}

/** Lower-cased list from the ADMIN_EMAILS variable. */
export function adminEmails(env) {
    // Forgiving on purpose: commas, semicolons, spaces or new lines, with or without quotes.
    return String(env.ADMIN_EMAILS || "")
        .split(/[\s,;]+/)
        .map((e) => e.replace(/["'<>]/g, "").trim().toLowerCase())
        .filter((e) => e.includes("@"));
}

function devAdminEmail(request, env) {
    if (!env.DEV_ADMIN_EMAIL) return null;
    const host = new URL(request.url).hostname;
    const isLocal = host === "localhost" || host === "127.0.0.1" || host === "[::1]";
    return isLocal ? String(env.DEV_ADMIN_EMAIL).toLowerCase() : null;
}

function readCookie(request, name) {
    const header = request.headers.get("cookie") || "";
    for (const part of header.split(";")) {
        const [key, ...rest] = part.trim().split("=");
        if (key === name) return rest.join("=");
    }
    return null;
}

// ---------- JWT verification (RS256, using Access's public keys) ----------

async function verifyAccessJwt(token, teamDomain, audience) {
    const parts = token.split(".");
    if (parts.length !== 3) throw new Error("malformed token");
    const [headerB64, payloadB64, signatureB64] = parts;

    const header = JSON.parse(decodeBase64UrlText(headerB64));
    const payload = JSON.parse(decodeBase64UrlText(payloadB64));
    if (header.alg !== "RS256") throw new Error("unexpected algorithm");

    const domain = normalizeDomain(teamDomain);
    const keys = await getSigningKeys(domain);
    const jwk = keys.find((k) => k.kid === header.kid);
    if (!jwk) throw new Error("unknown signing key");

    const key = await crypto.subtle.importKey(
        "jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]
    );
    const valid = await crypto.subtle.verify(
        "RSASSA-PKCS1-v1_5",
        key,
        decodeBase64Url(signatureB64),
        new TextEncoder().encode(`${headerB64}.${payloadB64}`)
    );
    if (!valid) throw new Error("bad signature");

    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp !== "number" || payload.exp < now) throw new Error("expired");
    if (typeof payload.nbf === "number" && payload.nbf > now + 60) throw new Error("not yet valid");
    if (payload.iss !== `https://${domain}`) throw new Error("wrong issuer");
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (!aud.includes(audience)) throw new Error("wrong audience");

    return payload;
}

async function getSigningKeys(domain) {
    const fresh = Date.now() - certsCache.fetchedAt < CERTS_CACHE_MS;
    if (certsCache.domain === domain && certsCache.keys && fresh) return certsCache.keys;

    const res = await fetch(`https://${domain}/cdn-cgi/access/certs`);
    if (!res.ok) throw new Error(`could not load Access certs (${res.status})`);
    const { keys } = await res.json();
    certsCache = { domain, keys, fetchedAt: Date.now() };
    return keys;
}

function normalizeDomain(domain) {
    return String(domain).replace(/^https?:\/\//, "").replace(/\/+$/, "");
}

function decodeBase64Url(input) {
    const base64 = input.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(input.length / 4) * 4, "=");
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    return bytes;
}

function decodeBase64UrlText(input) {
    return new TextDecoder().decode(decodeBase64Url(input));
}
