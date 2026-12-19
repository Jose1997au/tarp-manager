// Display settings page (/settings). Changes apply instantly and are saved on this phone.

import { $, el, queryParam, setChildren } from "../lib/dom.js";
import { TEXT_SIZES, THEMES, loadPrefs, resetPrefs, savePrefs } from "../lib/prefs.js";
import { toast } from "../lib/toast.js";
import { LANGUAGES, t } from "../lib/i18n.js";

const SWITCHES = ["bold", "contrast", "reduceMotion", "longMessages"];

function renderLanguages(current) {
    setChildren($("language"), LANGUAGES.map(({ value, label }) =>
        el("label", {}, [
            el("input", {
                type: "radio",
                name: "language",
                value,
                checked: value === current,
                // Reload so every piece of text (header included) switches language.
                onchange: () => { savePrefs({ lang: value }); window.location.reload(); },
            }),
            el("span", {}, value === "auto" ? t(label) : label),
        ])
    ));
}

function renderTextSizes(current) {
    setChildren($("text_size"), TEXT_SIZES.map(({ value, label }) =>
        el("label", {}, [
            el("input", {
                type: "radio",
                name: "text_size",
                value,
                checked: value === current,
                onchange: () => {
                    savePrefs({ textSize: value });
                    toast(t("Text size: {size}", { size: t(label) }));
                },
            }),
            el("span", {}, t(label)),
        ])
    ));
}

function renderThemes(current) {
    setChildren($("theme"), THEMES.map(({ value, label }) =>
        el("label", {}, [
            el("input", {
                type: "radio",
                name: "theme",
                value,
                checked: value === current,
                onchange: () => { savePrefs({ theme: value }); toast(t("Saved")); },
            }),
            el("span", {}, t(label)),
        ])
    ));
}

function render(prefs) {
    renderLanguages(prefs.lang);
    renderThemes(prefs.theme);
    renderTextSizes(prefs.textSize);
    for (const key of SWITCHES) $(key).checked = Boolean(prefs[key]);
}

function main() {
    // "Done" goes back to where you came from.
    $("done_btn").href = queryParam("from") === "admin" ? "/admin/" : "/";

    for (const key of SWITCHES) {
        $(key).addEventListener("change", (e) => {
            savePrefs({ [key]: e.target.checked });
            toast(t("Saved"));
        });
    }

    $("reset_btn").addEventListener("click", () => {
        const hadLanguage = loadPrefs().lang !== "auto";
        render(resetPrefs());
        if (hadLanguage) window.location.reload();
        else toast(t("Back to normal"));
    });

    render(loadPrefs());
}

main();
