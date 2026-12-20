// Your profile (/admin/profile): display name and profile picture.
// Both show next to your notes and your scans in the admin area.

import { $, withBusy } from "../../lib/dom.js";
import { adminApi } from "../../lib/api.js";
import { compressAvatar } from "../../lib/image.js";
import { confirmDialog } from "../../lib/dialog.js";
import { t } from "../../lib/i18n.js";
import { toastError, toastSuccess } from "../../lib/toast.js";
import { avatar } from "../../components/avatar.js";
import { setHeaderUser } from "../../components/site-chrome.js";
import { startAdminPage } from "./session.js";

let me = null;

function render() {
    $("email").textContent = me.email;
    $("display_name").value = me.display_name || "";
    $("avatar_slot").replaceChildren(avatar(me, { size: "7rem", label: t("Profile picture") }));
    $("avatar_btn_label").textContent = t(me.avatar_url ? "Change picture" : "Add picture");
    $("avatar_remove_btn").classList.toggle("hidden", !me.avatar_url);
    setHeaderUser(me);
}

async function main() {
    me = await startAdminPage();
    render();

    $("profile_form").addEventListener("submit", async (event) => {
        event.preventDefault();
        await withBusy($("save_profile_btn"), t("Saving…"), async () => {
            try {
                me = await adminApi.updateMe({ display_name: $("display_name").value });
                render();
                toastSuccess(t("Saved"));
            } catch (err) {
                toastError(err.message);
            }
        });
    });

    $("avatar_btn").addEventListener("click", () => $("avatar_input").click());

    $("avatar_input").addEventListener("change", async (event) => {
        const file = event.target.files[0];
        event.target.value = "";
        if (!file) return;
        await withBusy($("avatar_btn"), t("Uploading…"), async () => {
            try {
                me = await adminApi.uploadAvatar(await compressAvatar(file));
                toastSuccess(t("Picture saved"));
            } catch (err) {
                toastError(err.message);
            }
        });
        render();
    });

    $("avatar_remove_btn").addEventListener("click", async () => {
        const ok = await confirmDialog({ title: t("Remove picture?"), confirmLabel: t("Remove"), danger: true });
        if (!ok) return;
        try {
            me = await adminApi.deleteAvatar();
            render();
        } catch (err) {
            toastError(err.message);
        }
    });
}

main();
