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
        var phone = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
        var spanish = saved.lang === "es" || (saved.lang !== "en" && phone.toLowerCase().indexOf("es") === 0);
        root.lang = spanish ? "es-MX" : "en";
    } catch (e) {
        /* settings are optional */
    }
})();
