// Entry point for the Cloudflare Worker.
//
// Static files in public/ are served by Cloudflare directly. Only the paths listed in
// `run_worker_first` (wrangler.toml) come through here. This file matches the URL to a
// handler in routes/, runs the middleware for that folder, and calls it.
//
// To add a route: create the handler file in routes/, then add one line to ROUTES below.

import * as apiMiddleware from "../routes/api/_middleware.js";
import * as adminMiddleware from "../routes/api/admin/_middleware.js";

import * as shortTagLink from "../routes/t/[id].js";
import * as legacyTarpPage from "../routes/tarp.js";
import * as publicTarp from "../routes/api/tarps/[id]/index.js";
import * as publicTarpPhoto from "../routes/api/tarps/[id]/photo.js";
import * as adminMe from "../routes/api/admin/me.js";
import * as adminMyAvatar from "../routes/api/admin/me/avatar.js";
import * as adminUserAvatar from "../routes/api/admin/users/[id]/avatar.js";
import * as adminNextId from "../routes/api/admin/next-id.js";
import * as adminScans from "../routes/api/admin/scans.js";
import * as adminTarps from "../routes/api/admin/tarps/index.js";
import * as adminTarp from "../routes/api/admin/tarps/[id]/index.js";
import * as adminTarpPhoto from "../routes/api/admin/tarps/[id]/photo.js";
import * as adminNotes from "../routes/api/admin/tarps/[id]/notes/index.js";
import * as adminNote from "../routes/api/admin/tarps/[id]/notes/[noteId].js";

// [path pattern, handler module]. ":name" parts become context.params.name.
const ROUTES = [
    ["/t/:id", shortTagLink],
    ["/tarp", legacyTarpPage],
    ["/api/tarps/:id", publicTarp],
    ["/api/tarps/:id/photo", publicTarpPhoto],
    ["/api/admin/me", adminMe],
    ["/api/admin/me/avatar", adminMyAvatar],
    ["/api/admin/users/:id/avatar", adminUserAvatar],
    ["/api/admin/next-id", adminNextId],
    ["/api/admin/scans", adminScans],
    ["/api/admin/tarps", adminTarps],
    ["/api/admin/tarps/:id", adminTarp],
    ["/api/admin/tarps/:id/photo", adminTarpPhoto],
    ["/api/admin/tarps/:id/notes", adminNotes],
    ["/api/admin/tarps/:id/notes/:noteId", adminNote],
];

// Middleware runs for every route under its prefix, outermost first.
const MIDDLEWARE = [
    ["/api/", apiMiddleware],
    ["/api/admin/", adminMiddleware],
];

export default {
    async fetch(request, env, ctx) {
        const url = new URL(request.url);
        const match = findRoute(url.pathname);
        const serveStatic = () => env.ASSETS.fetch(request);

        if (!match) {
            if (url.pathname.startsWith("/api/")) {
                return jsonNotFound();
            }
            return serveStatic();
        }

        const handler = pickHandler(match.module, request.method);
        const context = {
            request,
            env,
            params: match.params,
            data: {},
            waitUntil: (promise) => ctx.waitUntil(promise),
            next: serveStatic,
        };

        // Chain: middleware (outermost first) -> route handler.
        const chain = MIDDLEWARE
            .filter(([prefix]) => url.pathname.startsWith(prefix))
            .map(([, mod]) => mod.onRequest);

        let index = 0;
        const runNext = async () => {
            if (index < chain.length) {
                const middleware = chain[index++];
                return middleware({ ...context, next: runNext });
            }
            return handler ? handler(context) : methodNotAllowed();
        };
        return runNext();
    },
};

function findRoute(pathname) {
    const parts = pathname.replace(/\/+$/, "").split("/");
    for (const [pattern, module] of ROUTES) {
        const patternParts = pattern.split("/");
        if (patternParts.length !== parts.length) continue;

        const params = {};
        const ok = patternParts.every((p, i) => {
            if (p.startsWith(":")) {
                try {
                    params[p.slice(1)] = decodeURIComponent(parts[i]);
                } catch {
                    return false;
                }
                return parts[i] !== "";
            }
            return p === parts[i];
        });
        if (ok) return { module, params };
    }
    return null;
}

/** Handler modules export onRequestGet / onRequestPost / … or a catch-all onRequest. */
function pickHandler(module, method) {
    const name = `onRequest${method.charAt(0)}${method.slice(1).toLowerCase()}`;
    return module[name] || module.onRequest || null;
}

function jsonNotFound() {
    return new Response(JSON.stringify({ error: "Not found." }), {
        status: 404,
        headers: { "content-type": "application/json; charset=utf-8" },
    });
}

function methodNotAllowed() {
    return new Response(JSON.stringify({ error: "Method not allowed." }), {
        status: 405,
        headers: { "content-type": "application/json; charset=utf-8" },
    });
}
