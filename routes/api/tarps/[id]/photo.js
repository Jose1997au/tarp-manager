// GET /api/tarps/:id/photo  (public) — the tarp's photo.

import { HttpError } from "../../../../server/lib/http.js";
import { cleanTarpId } from "../../../../server/lib/validate.js";
import { getPhoto } from "../../../../server/db/photos.js";

export async function onRequestGet({ request, env, params }) {
    if (!env.PHOTOS) throw new HttpError(503, "Photo storage isn't connected (missing PHOTOS binding).");
    const id = cleanTarpId(params.id);
    const photo = await getPhoto(env.PHOTOS, id);
    if (!photo) throw new HttpError(404, "This tarp has no photo.");

    // Versioned URLs (?v=3) never change, so browsers can cache them for a long time.
    const versioned = new URL(request.url).searchParams.has("v");
    return new Response(photo.body, {
        headers: {
            "content-type": photo.contentType,
            "cache-control": versioned ? "public, max-age=31536000, immutable" : "public, max-age=300",
        },
    });
}
