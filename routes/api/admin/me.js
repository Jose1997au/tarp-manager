// GET   /api/admin/me — who is signed in, with their profile. The admin pages call this first.
// PATCH /api/admin/me — change your display name. Body: { display_name: "Jose Aquino" } ("" = none)

import { json, readJson } from "../../../server/lib/http.js";
import { cleanDisplayName } from "../../../server/lib/validate.js";
import { ensureUser, setDisplayName } from "../../../server/db/users.js";
import { userProfile } from "../../../server/lib/serialize.js";

export async function onRequestGet({ env, data }) {
    const user = await ensureUser(env.DB, data.admin.email);
    return json(userProfile(user));
}

export async function onRequestPatch({ request, env, data }) {
    const body = await readJson(request);
    await ensureUser(env.DB, data.admin.email);
    const user = await setDisplayName(env.DB, data.admin.email, cleanDisplayName(body.display_name));
    return json(userProfile(user));
}
