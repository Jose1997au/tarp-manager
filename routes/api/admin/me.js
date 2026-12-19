// GET /api/admin/me — who is signed in. The admin pages call this first.

import { json } from "../../../server/lib/http.js";

export function onRequestGet({ data }) {
    return json({ email: data.admin.email });
}
