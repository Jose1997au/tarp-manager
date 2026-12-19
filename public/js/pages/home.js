// Home page: look up a tarp by typing its ID.

import { $ } from "../lib/dom.js";
import { hydrateIcons } from "../lib/icons.js";

hydrateIcons();

$("lookup_form").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = $("lookup_id").value.trim().toUpperCase();
    if (id) window.location.href = `/tarp?id=${encodeURIComponent(id)}`;
});
