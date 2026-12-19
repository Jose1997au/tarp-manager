// Tarp photos, stored in Workers KV (binding: PHOTOS).
// The browser already shrinks photos before upload (see public/js/lib/image.js).
// The tarps table keeps `photo_version` so URLs change whenever the photo does.

import { HttpError } from "../lib/http.js";

export const MAX_PHOTO_BYTES = 1_500_000;
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/webp", "image/png"];

const keyFor = (tarpId) => `photo:${tarpId}`;

export async function putPhoto(kv, tarpId, bytes, contentType) {
    if (!ALLOWED_PHOTO_TYPES.includes(contentType)) {
        throw new HttpError(415, "Photo must be a JPEG, WebP or PNG image.");
    }
    if (!bytes.byteLength) throw new HttpError(400, "The photo was empty.");
    if (bytes.byteLength > MAX_PHOTO_BYTES) throw new HttpError(413, "Photo is too large (max 1.5 MB).");
    await kv.put(keyFor(tarpId), bytes, { metadata: { contentType } });
}

/** Returns { body, contentType } or null. */
export async function getPhoto(kv, tarpId) {
    const { value, metadata } = await kv.getWithMetadata(keyFor(tarpId), { type: "arrayBuffer" });
    if (!value) return null;
    return { body: value, contentType: metadata?.contentType || "image/jpeg" };
}

export async function deletePhoto(kv, tarpId) {
    await kv.delete(keyFor(tarpId));
}
