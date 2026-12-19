// Formatting helpers for dates, sizes and places.

/** "2026-12-19T08:26:17Z" -> "Dec 19, 2026, 12:26 AM" (in the phone's own time zone) */
export function formatDateTime(iso) {
    if (!iso) return "";
    return new Date(iso).toLocaleString(undefined, {
        month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit",
    });
}

/** "5 min ago", "3 days ago", falls back to the date after a month. */
export function timeAgo(iso) {
    if (!iso) return "";
    const seconds = Math.round((Date.now() - new Date(iso).getTime()) / 1000);
    if (seconds < 60) return "just now";
    const minutes = Math.round(seconds / 60);
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.round(minutes / 60);
    if (hours < 24) return `${hours} hr ago`;
    const days = Math.round(hours / 24);
    if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
    return new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
}

export function formatPlace(scan) {
    return [scan.city, scan.region, scan.country].filter(Boolean).join(", ") || "Unknown location";
}

/** Show "zgoat" instead of "zgoat@gmail.com" in notes. */
export function shortName(email) {
    if (!email) return "";
    return email.split("@")[0];
}

/** Value or a dash, for empty spec fields. */
export const orDash = (value) => (value === null || value === undefined || value === "" ? "—" : value);
