// PUT    /api/admin/tarps/:id/photo — upload/replace the photo (raw image bytes as the body).
// DELETE /api/admin/tarps/:id/photo — remove the photo.

import { HttpError, json } from "../../../../../server/lib/http.js";
import { cleanTarpId } from "../../../../../server/lib/validate.js";
import { getTarpOr404, setPhotoVersion } from "../../../../../server/db/tarps.js";
import { deletePhoto, putPhoto } from "../../../../../server/db/photos.js";
import { photoUrl } from "../../../../../server/lib/serialize.js";

function requireKv(env) {
    if (!env.PHOTOS) throw new HttpError(503, "Photo storage isn't connected (missing PHOTOS binding).");
}

export async function onRequestPut({ request, env, params, data }) {
    requireKv(env);
    const id = cleanTarpId(params.id);
    const tarp = await getTarpOr404(env.DB, id);

    const contentType = (request.headers.get("content-type") || "").split(";")[0].trim();
    const bytes = await request.arrayBuffer();
    await putPhoto(env.PHOTOS, id, bytes, contentType);

    const version = (tarp.photo_version ?? 0) + 1;
    await setPhotoVersion(env.DB, id, version, data.admin.email);
    return json({ photo_url: photoUrl({ id, photo_version: version }) });
}

export async function onRequestDelete({ env, params, data }) {
    requireKv(env);
    const id = cleanTarpId(params.id);
    await getTarpOr404(env.DB, id);
    await deletePhoto(env.PHOTOS, id);
    await setPhotoVersion(env.DB, id, null, data.admin.email);
    return json({ photo_url: null });
}
