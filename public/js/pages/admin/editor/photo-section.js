// The "Photo" card: take/choose a photo, shrink it, upload it, or remove it.

import { $, el, setChildren } from "../../../lib/dom.js";
import { adminApi } from "../../../lib/api.js";
import { compressPhoto } from "../../../lib/image.js";
import { confirmDialog } from "../../../lib/dialog.js";
import { icon } from "../../../lib/icons.js";
import { toastError, toastSuccess } from "../../../lib/toast.js";

export function setupPhotoSection(tarp) {
    let photoUrl = tarp.photo_url;
    let busy = false;

    function render() {
        setChildren($("photo_wrap"), photoUrl
            ? el("img", { class: "photo", src: photoUrl, alt: `Photo of tarp ${tarp.id}` })
            : el("div", { class: "photo-placeholder" }, [icon("camera"), el("span", {}, "No photo yet")])
        );
        $("photo_btn_label").textContent = photoUrl ? "Replace photo" : "Add photo";
        $("remove_photo_btn").classList.toggle("hidden", !photoUrl);
        $("photo_btn").disabled = busy;
        $("remove_photo_btn").disabled = busy;
    }

    $("photo_btn").addEventListener("click", () => $("photo_input").click());

    $("photo_input").addEventListener("change", async (event) => {
        const file = event.target.files[0];
        event.target.value = ""; // so picking the same file again still triggers "change"
        if (!file) return;

        busy = true;
        $("photo_btn_label").textContent = "Uploading…";
        render();
        try {
            const blob = await compressPhoto(file);
            photoUrl = await adminApi.uploadPhoto(tarp.id, blob);
            toastSuccess("Photo saved");
        } catch (err) {
            toastError(err.message);
        } finally {
            busy = false;
            render();
        }
    });

    $("remove_photo_btn").addEventListener("click", async () => {
        const ok = await confirmDialog({
            title: "Remove photo?",
            message: "The photo will be deleted for everyone.",
            confirmLabel: "Remove",
            danger: true,
        });
        if (!ok) return;
        busy = true;
        render();
        try {
            await adminApi.deletePhoto(tarp.id);
            photoUrl = null;
            toastSuccess("Photo removed");
        } catch (err) {
            toastError(err.message);
        } finally {
            busy = false;
            render();
        }
    });

    render();
}
