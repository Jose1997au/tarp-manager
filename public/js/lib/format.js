// Formatting helpers for dates, sizes and places.

import { locale, t } from "./i18n.js";

/** "2026-12-19T08:26:17Z" -> "Dec 19, 2026, 12:26 AM" (in the phone's own time zone) */
export function formatDateTime(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleString(locale(), {
        month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
    });
}

/** "5 min ago", "3 days ago", falls back to the date after a month. */
export function timeAgo(iso) {
    if (!iso) return "";
    const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    if (seconds < 60) return t("just now");
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return t("{n} min ago", { n: minutes });
    const hours = Math.round(minutes / 60);
    if (hours < 24) return t("{n} hr ago", { n: hours });
    const days = Math.round(hours / 24);
    if (days < 30) return days === 1 ? t("1 day ago") : t("{n} days ago", { n: days });
    return new Date(iso).toLocaleDateString(locale(), { month: "short", day: "numeric", year: "numeric" });
}

export function formatPlace(scan) {
    return [scan.city, scan.region, scan.country].filter(Boolean).join(", ") || t("Unknown location");
}

/** Show "zgoat" instead of "zgoat@gmail.com" in notes. */
export function shortName(email) {
    if (!email) return "";
    return email.split("@")[0];
}

/** Value or a dash, for empty spec fields. */
export const orDash = (value) => (value === null || value === undefined || value === "" ? "—" : value);
