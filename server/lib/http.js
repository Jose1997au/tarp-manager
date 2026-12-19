// Small helpers shared by every API route.

/** An error that should be shown to the client with a specific HTTP status. */
export class HttpError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

/** JSON response with sensible defaults. */
export function json(data, init = {}) {
    const headers = new Headers(init.headers);
    headers.set("content-type", "application/json; charset=utf-8");
    if (!headers.has("cache-control")) headers.set("cache-control", "no-store");
    return new Response(JSON.stringify(data), { ...init, headers });
}

/** Error response in the shape the frontend expects: { error: "message" }. */
export function errorResponse(status, message) {
    return json({ error: message }, { status });
}

/** Parse a JSON request body, or throw a 400. */
export async function readJson(request) {
    try {
        return await request.json();
    } catch {
        throw new HttpError(400, "Request body must be valid JSON.");
    }
}

/** Convert anything thrown inside a route into a JSON error response. */
export function toErrorResponse(err) {
    if (err instanceof HttpError) return errorResponse(err.status, err.message);
    console.error(err);
    return errorResponse(500, "Something went wrong on the server.");
}
