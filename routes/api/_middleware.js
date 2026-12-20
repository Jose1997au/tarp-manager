// Runs before every /api/* route: checks the database is connected and turns errors into JSON.

import { HttpError, toErrorResponse } from "../../server/lib/http.js";
import { ensureSchema } from "../../server/db/schema.js";

export async function onRequest(context) {
    try {
        if (!context.env.DB) throw new HttpError(503, "The database isn't connected (missing DB binding).");
        await ensureSchema(context.env.DB);
        return await context.next();
    } catch (err) {
        return toErrorResponse(err);
    }
}
