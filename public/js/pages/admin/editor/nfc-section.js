// The "NFC tag" card: shows the tag link, copies it, and writes it to a tag (Android Chrome).

import { $ } from "../../../lib/dom.js";
import { canWriteTags, tagUrl, writeTag } from "../../../lib/nfc.js";
import { toast, toastError, toastSuccess } from "../../../lib/toast.js";
import { t } from "../../../lib/i18n.js";

export function setupNfcSection(tarpId) {
    const url = tagUrl(tarpId);
    $("tag_url").textContent = url;

    $("copy_link_btn").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(url);
            toast(t("Link copied"));
        } catch {
            toastError(t("Couldn't copy. Press and hold the link to copy it."));
        }
    });

    if (!canWriteTags()) {
        $("write_tag_btn").disabled = true;
        $("nfc_unsupported").classList.remove("hidden");
        return;
    }

    let controller = null;
    const showWaiting = (waiting) => {
        $("nfc_idle").classList.toggle("hidden", waiting);
        $("nfc_waiting").classList.toggle("hidden", !waiting);
    };

    $("write_tag_btn").addEventListener("click", async () => {
        controller = new AbortController();
        showWaiting(true);
        try {
            await writeTag(tarpId, { signal: controller.signal });
            navigator.vibrate?.(150);
            toastSuccess(t("Tag written for {id}. Scan it to test!", { id: tarpId }));
        } catch (err) {
            if (err.name !== "AbortError") toastError(err.message);
        } finally {
            controller = null;
            showWaiting(false);
        }
    });

    $("cancel_write_btn").addEventListener("click", () => controller?.abort());
}
