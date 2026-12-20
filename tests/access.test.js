// Tests for server/auth/access.js using a throwaway RSA key (no Cloudflare needed).
// Run with: npm test

import { test, before } from "node:test";
import assert from "node:assert/strict";
import { requireAdmin } from "../server/auth/access.js";

const TEAM = "family.cloudflareaccess.com";
const AUD = "test-aud";
const env = { ACCESS_TEAM_DOMAIN: TEAM, ACCESS_AUD: AUD, ADMIN_EMAILS: "dad@example.com, Zgoat@example.com" };
let keyPair;

before(async () => {
    keyPair = await crypto.subtle.generateKey(
        { name: "RSASSA-PKCS1-v1_5", modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: "SHA-256" },
        true, ["sign", "verify"]
    );
    const jwk = { ...(await crypto.subtle.exportKey("jwk", keyPair.publicKey)), kid: "k1" };
    // Pretend to be Cloudflare's certs endpoint.
    globalThis.fetch = async (url) => {
        assert.equal(url, `https://${TEAM}/cdn-cgi/access/certs`);
        return new Response(JSON.stringify({ keys: [jwk] }));
    };
});

const b64url = (data) => Buffer.from(data).toString("base64url");

async function makeToken(claims, { kid = "k1" } = {}) {
    const header = b64url(JSON.stringify({ alg: "RS256", kid }));
    const payload = b64url(JSON.stringify({
        iss: `https://${TEAM}`, aud: [AUD], exp: Math.floor(Date.now() / 1000) + 600, ...claims,
    }));
    const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", keyPair.privateKey, new TextEncoder().encode(`${header}.${payload}`));
    return `${header}.${payload}.${b64url(new Uint8Array(sig))}`;
}

const req = (token, host = "tarps.example.com") =>
    new Request(`https://${host}/api/admin/me`, { headers: token ? { "cf-access-jwt-assertion": token } : {} });

test("valid admin token is accepted (email is case-insensitive)", async () => {
    const me = await requireAdmin(req(await makeToken({ email: "zgoat@EXAMPLE.com" })), env);
    assert.equal(me.email, "zgoat@example.com");
});

test("token also works from the CF_Authorization cookie", async () => {
    const token = await makeToken({ email: "dad@example.com" });
    const r = new Request("https://tarps.example.com/api/admin/me", { headers: { cookie: `a=1; CF_Authorization=${token}` } });
    assert.equal((await requireAdmin(r, env)).email, "dad@example.com");
});

test("signed-in but not on ADMIN_EMAILS -> 403", async () => {
    await assert.rejects(requireAdmin(req(await makeToken({ email: "stranger@example.com" })), env), { status: 403 });
});

test("missing, expired, wrong-audience and tampered tokens -> 401", async () => {
    await assert.rejects(requireAdmin(req(null), env), { status: 401 });
    await assert.rejects(requireAdmin(req(await makeToken({ email: "dad@example.com", exp: 1 })), env), { status: 401 });
    await assert.rejects(requireAdmin(req(await makeToken({ email: "dad@example.com", aud: ["other"] })), env), { status: 401 });
    const good = await makeToken({ email: "stranger@example.com" });
    const [h, , s] = good.split(".");
    const forged = `${h}.${b64url(JSON.stringify({ iss: `https://${TEAM}`, aud: [AUD], exp: 9e9, email: "dad@example.com" }))}.${s}`;
    await assert.rejects(requireAdmin(req(forged), env), { status: 401 });
});

test("DEV_ADMIN_EMAIL only works on localhost", async () => {
    const devEnv = { ...env, DEV_ADMIN_EMAIL: "dev@example.com" };
    assert.equal((await requireAdmin(req(null, "localhost:8788"), devEnv)).email, "dev@example.com");
    await assert.rejects(requireAdmin(req(null, "tarps.example.com"), devEnv), { status: 401 });
});

test("ADMIN_EMAILS accepts quotes, spaces, semicolons and new lines", async () => {
    const messy = { ...env, ADMIN_EMAILS: ' "Dad@Example.com" ;\n zgoat@example.com ' };
    assert.equal((await requireAdmin(req(await makeToken({ email: "dad@example.com" })), messy)).email, "dad@example.com");
});

test("the 403 message names the signed-in email; empty list -> 503", async () => {
    await assert.rejects(requireAdmin(req(await makeToken({ email: "stranger@example.com" })), env),
        { status: 403, message: "stranger@example.com isn't on the admin list." });
    await assert.rejects(requireAdmin(req(await makeToken({ email: "dad@example.com" })), { ...env, ADMIN_EMAILS: "" }), { status: 503 });
});

test("optionalAdmin: admin on a signed-in phone, null for visitors (used to label scans)", async () => {
    const { optionalAdmin } = await import("../server/auth/access.js");
    assert.equal((await optionalAdmin(req(await makeToken({ email: "dad@example.com" })), env)).email, "dad@example.com");
    assert.equal(await optionalAdmin(req(null), env), null);
    assert.equal(await optionalAdmin(req(await makeToken({ email: "stranger@example.com" })), env), null);
});
