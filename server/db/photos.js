// Images stored in Workers KV (binding: PHOTOS): tarp photos and profile pictures.
// The browser already shrinks images before upload (see public/js/lib/image.js).
// The database keeps a version number for each image so its URL changes when it does.

import { HttpError } from "../lib/http.js";

export const MAX_PHOTO_BYTES = 1_500_000;
export const ALLOWED_PHOTO_TYPES = ["image/jpeg", "image/webp", "image/png"];

const tarpKey = (tarpId) => `photo:${tarpId}`;
const avatarKey = (userId) => `avatar:${userId}`;

async function putImage(kv, key, bytes, contentType) {
    if (!ALLOWED_PHOTO_TYPES.includes(contentType)) {
        throw new HttpError(415, "Photo must be a JPEG, WebP or PNG image.");
    }
    if (!bytes.byteLength) throw new HttpError(400, "The photo was empty.");
    if (bytes.byteLength > MAX_PHOTO_BYTES) throw new HttpError(413, "Photo is too large (max 1.5 MB).");
    await kv.put(key, bytes, { metadata: { contentType } });
}

/** Returns { body, contentType } or null. */
async function getImage(kv, key) {
    const { value, metadata } = await kv.getWithMetadata(key, { type: "arrayBuffer" });
    if (!value) return null;
    return { body: value, contentType: metadata?.contentType || "image/jpeg" };
}

export const putPhoto = (kv, tarpId, bytes, type) => putImage(kv, tarpKey(tarpId), bytes, type);
export const getPhoto = (kv, tarpId) => getImage(kv, tarpKey(tarpId));
export const deletePhoto = (kv, tarpId) => kv.delete(tarpKey(tarpId));

export const putAvatar = (kv, userId, bytes, type) => putImage(kv, avatarKey(userId), bytes, type);
export const getAvatar = (kv, userId) => getImage(kv, avatarKey(userId));
export const deleteAvatar = (kv, userId) => kv.delete(avatarKey(userId));

/** Response for an image, cached long when the URL has a version (?v=3). */
export function imageResponse(request, image) {
    const versioned = new URL(request.url).searchParams.has("v");
    return new Response(image.body, {
        headers: {
            "content-type": image.contentType,
            "cache-control": versioned ? "private, max-age=31536000, immutable" : "private, max-age=300",
        },
    });
}
