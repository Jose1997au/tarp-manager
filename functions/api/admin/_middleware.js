// Every /api/admin/* route requires a signed-in admin.
// The admin's email is available to routes as context.data.admin.email.

import { requireAdmin } from "../../../server/auth/access.js";

export async function onRequest(context) {
    context.data.admin = await requireAdmin(context.request, context.env);
    return context.next();
}
