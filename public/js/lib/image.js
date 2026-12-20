// Shrink phone photos before uploading (a 4 MB camera photo becomes ~150 KB).

import { t } from "./i18n.js";

const MAX_SIDE = 1280;           // pixels on the longest side
const TARGET_BYTES = 350_000;    // keep well under the server's 1.5 MB limit

export async function compressPhoto(file) {
    if (!file.type.startsWith("image/")) throw new Error(t("That file isn't an image."));

    const bitmap = await loadBitmap(file);
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, width, height);
    bitmap.close?.();

    // Lower the quality step by step until it's small enough.
    for (const quality of [0.82, 0.72, 0.6, 0.5]) {
        const blob = await toBlob(canvas, quality);
        if (blob.size <= TARGET_BYTES || quality === 0.5) return blob;
    }
}

/** Square profile picture: crops the middle of the photo to 320 × 320. */
export async function compressAvatar(file) {
    if (!file.type.startsWith("image/")) throw new Error(t("That file isn't an image."));
    const bitmap = await loadBitmap(file);
    const side = Math.min(bitmap.width, bitmap.height);
    const SIZE = 320;
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    canvas.getContext("2d").drawImage(
        bitmap,
        (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, // middle square of the photo
        0, 0, SIZE, SIZE
    );
    bitmap.close?.();
    return toBlob(canvas, 0.85);
}

async function loadBitmap(file) {
    if ("createImageBitmap" in window) {
        // imageOrientation keeps phone photos the right way up
        return createImageBitmap(file, { imageOrientation: "from-image" });
    }
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(t("Couldn't read that image.")));
        img.src = URL.createObjectURL(file);
    });
}

function toBlob(canvas, quality) {
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error(t("Couldn't process the image.")))), "image/jpeg", quality);
    });
}
