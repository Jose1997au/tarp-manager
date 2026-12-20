// PUT    /api/admin/me/avatar — upload/replace your profile picture (raw image bytes as the body).
// DELETE /api/admin/me/avatar — go back to the default icon.

import { HttpError, json } from "../../../../server/lib/http.js";
import { ensureUser, setAvatarVersion } from "../../../../server/db/users.js";
import { deleteAvatar, putAvatar } from "../../../../server/db/photos.js";
import { userProfile } from "../../../../server/lib/serialize.js";

function requireKv(env) {
    if (!env.PHOTOS) throw new HttpError(503, "Photo storage isn't connected (missing PHOTOS binding).");
}

export async function onRequestPut({ request, env, data }) {
    requireKv(env);
    const user = await ensureUser(env.DB, data.admin.email);
    const contentType = (request.headers.get("content-type") || "").split(";")[0].trim();
    await putAvatar(env.PHOTOS, user.id, await request.arrayBuffer(), contentType);
    const updated = await setAvatarVersion(env.DB, user.email, (user.avatar_version ?? 0) + 1);
    return json(userProfile(updated));
}

export async function onRequestDelete({ env, data }) {
    requireKv(env);
    const user = await ensureUser(env.DB, data.admin.email);
    await deleteAvatar(env.PHOTOS, user.id);
    const updated = await setAvatarVersion(env.DB, user.email, null);
    return json(userProfile(updated));
}
