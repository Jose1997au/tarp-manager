// Applies the Display settings (text size, contrast...) before the page draws, so it never
// flashes small text first. Loaded as a normal <script> in every page's <head>.
// The settings page and the rules behind it are in js/lib/prefs.js and css/accessibility.css.
(function () {
    try {
        var saved = JSON.parse(localStorage.getItem("tarp-display") || "{}");
        var root = document.documentElement;
        if (saved.textSize) root.dataset.textSize = saved.textSize;
        if (saved.bold) root.dataset.bold = "on";
        if (saved.contrast) root.dataset.contrast = "high";
        if (saved.reduceMotion) root.dataset.motion = "reduce";
        // Dark mode: "dark", "light", or follow the phone ("auto", the default).
        var darkQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
        var setMode = function () {
            var theme = saved.theme || "auto";
            var dark = theme === "dark" || (theme === "auto" && darkQuery && darkQuery.matches);
            root.dataset.mode = dark ? "dark" : "light";
        };
        setMode();
        if (darkQuery && darkQuery.addEventListener) darkQuery.addEventListener("change", setMode);
        var phone = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
        var spanish = saved.lang === "es" || (saved.lang !== "en" && phone.toLowerCase().indexOf("es") === 0);
        root.lang = spanish ? "es-MX" : "en";
    } catch (e) {
        /* settings are optional */
    }
})();
