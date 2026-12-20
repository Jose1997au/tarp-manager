// GET /api/admin/users/:id/avatar — an admin's profile picture (admins only).

import { HttpError } from "../../../../../server/lib/http.js";
import { getAvatar, imageResponse } from "../../../../../server/db/photos.js";

export async function onRequestGet({ request, env, params }) {
    if (!env.PHOTOS) throw new HttpError(503, "Photo storage isn't connected (missing PHOTOS binding).");
    const id = Number(params.id);
    if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, "Bad user ID.");
    const avatar = await getAvatar(env.PHOTOS, id);
    if (!avatar) throw new HttpError(404, "No profile picture.");
    return imageResponse(request, avatar);
}
