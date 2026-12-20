// GET /api/tarps/:id/photo  (public) — the tarp's photo.

import { HttpError } from "../../../../server/lib/http.js";
import { cleanTarpId } from "../../../../server/lib/validate.js";
import { getPhoto, imageResponse } from "../../../../server/db/photos.js";

export async function onRequestGet({ request, env, params }) {
    if (!env.PHOTOS) throw new HttpError(503, "Photo storage isn't connected (missing PHOTOS binding).");
    const id = cleanTarpId(params.id);
    const photo = await getPhoto(env.PHOTOS, id);
    if (!photo) throw new HttpError(404, "This tarp has no photo.");

    const res = imageResponse(request, photo);
    res.headers.set("cache-control", res.headers.get("cache-control").replace("private", "public"));
    return res;
}
