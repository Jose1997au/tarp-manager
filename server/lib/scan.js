// What happens when someone scans a tarp's NFC tag:
//   save it to the scan history, and (optionally) ping Discord like the original app did.

import { tarpExists } from "../db/tarps.js";
import { recordScan } from "../db/scans.js";
import { ensureSchema } from "../db/schema.js";
import { optionalAdmin } from "../auth/access.js";

export async function logScan(context, tarpId) {
    const { request, env } = context;
    if (!env.DB) return;
    await ensureSchema(env.DB);
    if (!(await tarpExists(env.DB, tarpId))) return;

    const cf = request.cf || {};
    const admin = await optionalAdmin(request, env); // null for regular visitors
    const tasks = [recordScan(env.DB, tarpId, cf, admin?.email ?? null)];
    if (env.DISCORD_WEBHOOK_URL) tasks.push(notifyDiscord(env.DISCORD_WEBHOOK_URL, request, tarpId));

    // Don't make the person scanning wait for logging.
    context.waitUntil(Promise.allSettled(tasks).then((results) => {
        for (const r of results) if (r.status === "rejected") console.error("Scan logging failed:", r.reason);
    }));
}

async function notifyDiscord(webhookUrl, request, tarpId) {
    const cf = request.cf || {};
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const ua = request.headers.get("User-Agent") || "unknown";

    await fetch(webhookUrl, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
            embeds: [{
                title: "NFC Scan",
                color: 0x7b4bb7,
                fields: [
                    { name: "Tarp ID", value: tarpId, inline: true },
                    { name: "Location", value: `${cf.city || "?"}, ${cf.region || "?"}, ${cf.country || "?"}`, inline: true },
                    { name: "IP", value: ip, inline: true },
                    { name: "User Agent", value: ua, inline: false },
                ],
                footer: { text: "Tarp Manager • NFC Scan" },
                timestamp: new Date().toISOString(),
            }],
        }),
    });
}
