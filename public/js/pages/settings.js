// Display settings page (/settings). Changes apply instantly and are saved on this phone.

import { $, el, queryParam, setChildren } from "../lib/dom.js";
import { TEXT_SIZES, loadPrefs, resetPrefs, savePrefs } from "../lib/prefs.js";
import { toast } from "../lib/toast.js";

const SWITCHES = ["bold", "contrast", "reduceMotion", "longMessages"];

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
                    toast(`Text size: ${label}`);
                },
            }),
            el("span", {}, label),
        ])
    ));
}

function render(prefs) {
    renderTextSizes(prefs.textSize);
    for (const key of SWITCHES) $(key).checked = Boolean(prefs[key]);
}

function main() {
    // "Done" goes back to where you came from.
    $("done_btn").href = queryParam("from") === "admin" ? "/admin/" : "/";

    for (const key of SWITCHES) {
        $(key).addEventListener("change", (e) => {
            savePrefs({ [key]: e.target.checked });
            toast("Saved");
        });
    }

    $("reset_btn").addEventListener("click", () => {
        render(resetPrefs());
        toast("Back to normal");
    });

    render(loadPrefs());
}

main();
