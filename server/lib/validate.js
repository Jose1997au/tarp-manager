// Input validation for tarps and notes.
// Every function returns clean values or throws an HttpError(400).

import { HttpError } from "./http.js";

export const TARP_ID_PATTERN = /^[A-Z0-9][A-Z0-9-]{0,31}$/;
export const MAX_NOTE_LENGTH = 2000;
const MAX_TEXT_LENGTH = 60;
const MAX_FEET = 1000;

/** Uppercase + trim an ID and check its format. */
export function cleanTarpId(raw) {
    const id = String(raw ?? "").trim().toUpperCase();
    if (!TARP_ID_PATTERN.test(id)) {
        throw new HttpError(400, "Tarp ID can only use letters, numbers and dashes (max 32 characters).");
    }
    return id;
}

function cleanText(value, field) {
    const text = String(value ?? "").trim();
    if (text.length > MAX_TEXT_LENGTH) {
        throw new HttpError(400, `${field} is too long (max ${MAX_TEXT_LENGTH} characters).`);
    }
    return text;
}

function cleanFeet(value, field) {
    if (value === null || value === undefined || value === "") return null;
    const n = Number(value);
    if (!Number.isFinite(n) || n <= 0 || n > MAX_FEET) {
        throw new HttpError(400, `${field} must be a number of feet between 0 and ${MAX_FEET}.`);
    }
    return Math.round(n * 100) / 100;
}

/**
 * Validate the editable fields of a tarp.
 * With { partial: true } only the fields present in `input` are returned (for PATCH).
 */
export function cleanTarpFields(input, { partial = false } = {}) {
    if (!input || typeof input !== "object") throw new HttpError(400, "Missing tarp data.");

    const out = {};
    const has = (key) => !partial || key in input;

    if (has("width_ft")) out.width_ft = cleanFeet(input.width_ft, "Width");
    if (has("length_ft")) out.length_ft = cleanFeet(input.length_ft, "Length");
    if (has("type")) out.type = cleanText(input.type, "Type");
    if (has("color")) out.color = cleanText(input.color, "Color");
    if (has("weight")) out.weight = cleanText(input.weight, "Weight");

    return out;
}

/** Display name for a profile. Empty means "no name" (the email is shown instead). */
export function cleanDisplayName(raw) {
    const name = String(raw ?? "").replace(/\s+/g, " ").trim();
    if (name.length > 60) throw new HttpError(400, "Name is too long (max 60 characters).");
    return name || null;
}

export function cleanNoteBody(raw) {
    const body = String(raw ?? "").trim();
    if (!body) throw new HttpError(400, "Note can't be empty.");
    if (body.length > MAX_NOTE_LENGTH) {
        throw new HttpError(400, `Note is too long (max ${MAX_NOTE_LENGTH} characters).`);
    }
    return body;
}
