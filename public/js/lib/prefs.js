// Display settings for people who need bigger text or more contrast.
// Saved on the phone itself (each phone keeps its own), not in the database.
//
// To add a setting: add it to DEFAULTS, apply it in apply() and js/prefs-boot.js,
// style it in css/accessibility.css, and add a control to settings.html.

const KEY = "tarp-display";

export const DEFAULTS = {
    textSize: "normal",   // "normal" | "large" | "xl"
    bold: false,
    contrast: false,      // high contrast
    reduceMotion: false,
    longMessages: false,  // pop-up messages stay on screen longer
    lang: "auto",         // "auto" (follow the phone) | "en" | "es"
    theme: "auto",        // "auto" (follow the phone) | "light" | "dark"
};

export const THEMES = [
    { value: "auto", label: "Automatic" },
    { value: "light", label: "Light mode" },
    { value: "dark", label: "Dark mode" },
];

export const TEXT_SIZES = [
    { value: "normal", label: "Normal" },
    { value: "large", label: "Large" },
    { value: "xl", label: "Extra large" },
];

export function loadPrefs() {
    try {
        return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") };
    } catch {
        return { ...DEFAULTS };
    }
}

export function savePrefs(patch) {
    const next = { ...loadPrefs(), ...patch };
    try {
        localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
        /* private browsing: settings just won't be remembered */
    }
    apply(next);
    return next;
}

export function resetPrefs() {
    try {
        localStorage.removeItem(KEY);
    } catch {
        /* ignore */
    }
    apply(DEFAULTS);
    return { ...DEFAULTS };
}

/** Set the data-* attributes on <html> that css/accessibility.css reacts to. */
export function apply(prefs) {
    const root = document.documentElement;
    const set = (name, value) => (value ? (root.dataset[name] = value) : delete root.dataset[name]);
    set("textSize", prefs.textSize !== "normal" ? prefs.textSize : null);
    set("bold", prefs.bold ? "on" : null);
    set("contrast", prefs.contrast ? "high" : null);
    set("motion", prefs.reduceMotion ? "reduce" : null);
    const phoneDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
    root.dataset.mode = prefs.theme === "dark" || (prefs.theme === "auto" && phoneDark) ? "dark" : "light";
}

/** How long pop-up messages stay on screen. */
export function messageSeconds(base) {
    return loadPrefs().longMessages ? Math.max(base * 3, 12) : base;
}
