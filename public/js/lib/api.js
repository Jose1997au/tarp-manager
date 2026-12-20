// Every call the frontend makes to the server goes through this file.
// If an API route changes, this is the only frontend file to update.

import { t } from "./i18n.js";

export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

async function request(path, { method = "GET", body, headers = {}, raw = false } = {}) {
    const init = { method, headers: { ...headers }, credentials: "same-origin" };

    if (body !== undefined) {
        if (body instanceof Blob) {
            init.body = body;
            init.headers["content-type"] ||= body.type;
        } else {
            init.body = JSON.stringify(body);
            init.headers["content-type"] = "application/json";
        }
    }

    // "manual" so an expired Cloudflare Access login shows up as an error here,
    // instead of fetch silently following the redirect to the login page.
    init.redirect = "manual";

    let res;
    try {
        res = await fetch(path, init);
    } catch {
        throw new ApiError(0, t("No connection. Check your internet and try again."));
    }

    if (res.type === "opaqueredirect" || res.status === 0) {
        throw new ApiError(401, t("Please sign in."));
    }

    if (raw) return res;

    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, t(data.error || `Request failed (${res.status}).`));
    return data;
}

const enc = encodeURIComponent;

/** Calls anyone can make (the scanned tarp page). */
export const publicApi = {
    getTarp: (id) => request(`/api/tarps/${enc(id)}`).then((d) => d.tarp),
};

/** Calls that need an admin login. */
export const adminApi = {
    me: () => request("/api/admin/me"),
    updateMe: (data) => request("/api/admin/me", { method: "PATCH", body: data }),
    uploadAvatar: (blob) => request("/api/admin/me/avatar", { method: "PUT", body: blob }),
    deleteAvatar: () => request("/api/admin/me/avatar", { method: "DELETE" }),

    listTarps: () => request("/api/admin/tarps").then((d) => d.tarps),
    getTarp: (id) => request(`/api/admin/tarps/${enc(id)}`).then((d) => d.tarp),
    createTarp: (data) => request("/api/admin/tarps", { method: "POST", body: data }).then((d) => d.tarp),
    updateTarp: (id, data) => request(`/api/admin/tarps/${enc(id)}`, { method: "PATCH", body: data }).then((d) => d.tarp),
    deleteTarp: (id) => request(`/api/admin/tarps/${enc(id)}`, { method: "DELETE" }),
    nextId: (width, length) =>
        request(`/api/admin/next-id?width=${enc(width || "")}&length=${enc(length || "")}`).then((d) => d.id),

    addNote: (id, body) => request(`/api/admin/tarps/${enc(id)}/notes`, { method: "POST", body: { body } }).then((d) => d.note),
    deleteNote: (id, noteId) => request(`/api/admin/tarps/${enc(id)}/notes/${enc(noteId)}`, { method: "DELETE" }),

    uploadPhoto: (id, blob) => request(`/api/admin/tarps/${enc(id)}/photo`, { method: "PUT", body: blob }).then((d) => d.photo_url),
    deletePhoto: (id) => request(`/api/admin/tarps/${enc(id)}/photo`, { method: "DELETE" }),

    listScans: ({ tarp, limit = 100 } = {}) =>
        request(`/api/admin/scans?limit=${limit}${tarp ? `&tarp=${enc(tarp)}` : ""}`).then((d) => d.scans),
};

/** True if the current visitor is signed in as an admin (used to show "Edit" on public pages). */
export async function isSignedInAdmin() {
    try {
        await adminApi.me();
        return true;
    } catch {
        return false;
    }
}
