// Writing tarp links onto NFC tags.
//
// Writing from a web page (Web NFC) works in Chrome on Android only.
// iPhones can still READ the tags (opening the link), they just can't write them from a
// website; use an app like "NFC Tools" there and paste the link from tagUrl().

import { t } from "./i18n.js";

/** The link stored on a tarp's tag, e.g. https://yourdomain.com/t/1020-A1 */
export function tagUrl(tarpId) {
    return `${window.location.origin}/t/${encodeURIComponent(tarpId)}`;
}

export function canWriteTags() {
    return "NDEFReader" in window;
}

/**
 * Wait for a tag to be held to the phone and write the tarp's link to it.
 * Resolves when written. Pass an AbortSignal to cancel waiting.
 */
export async function writeTag(tarpId, { signal } = {}) {
    if (!canWriteTags()) {
        throw new Error(t("This phone/browser can't write NFC tags. Use Chrome on an Android phone, or copy the link into an NFC app."));
    }
    const writer = new window.NDEFReader();
    try {
        await writer.write(
            { records: [{ recordType: "url", data: tagUrl(tarpId) }] },
            { signal, overwrite: true }
        );
    } catch (err) {
        if (err.name === "AbortError") throw err;
        if (err.name === "NotAllowedError") throw new Error(t("NFC permission was denied. Allow NFC for this site and try again."));
        if (err.name === "NotSupportedError") throw new Error(t("Turn on NFC in your phone's settings and try again."));
        throw new Error(t("Couldn't write the tag: {reason}", { reason: err.message }));
    }
}
