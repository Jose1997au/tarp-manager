// Shared header and footer, so the nav lives in one place instead of being copied into every page.
// Layout follows the original site: page name, "Smart Scan" under it, a line, then the links.
//
//   <site-header heading="Tarp Details" banner></site-header>   public nav (Home, About, Display)
//   <site-header heading="Tarps" admin></site-header>           admin nav (Tarps, Scans, Display, Sign out)
//   banner        -> shows the purple banner image under the header
//   <site-footer></site-footer>

import { el } from "../lib/dom.js";
import { t, translatePage } from "../lib/i18n.js";

// Translate the static text on every page before anything else runs (see lib/i18n.js).
translatePage();

const PUBLIC_LINKS = [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/settings", label: "Display" },
];

const ADMIN_LINKS = [
    { href: "/admin/", label: "Tarps" },
    { href: "/admin/scans", label: "Scans" },
    { href: "/settings?from=admin", label: "Display" },
    { href: "/cdn-cgi/access/logout", label: "Sign out", id: "sign_out" },
];

function isCurrent(href) {
    href = href.split("?")[0];
    const path = window.location.pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
    return path === href || (href !== "/" && href !== "/admin/" && path.startsWith(href));
}

class SiteHeader extends HTMLElement {
    connectedCallback() {
        const fromAdmin = new URLSearchParams(window.location.search).get("from") === "admin";
        const admin = this.hasAttribute("admin") || fromAdmin;
        const links = admin ? ADMIN_LINKS : PUBLIC_LINKS;
        const heading = this.getAttribute("heading") || "Smart Scan";

        const header = el("header", { class: "site-header" }, [
            el("h1", { class: "site-header__title", id: "page_heading", dataset: { i18nKey: heading } }, t(heading)),
            el("span", { class: "site-header__sub" }, admin ? `Smart Scan · ${t("Admin")}` : "Smart Scan"),
            el("hr", { class: "site-header__rule" }),
            el("nav", { class: "site-nav", "aria-label": t("Main") },
                links.map((l) => el("a", { href: l.href, id: l.id, "aria-current": isCurrent(l.href) ? "page" : null }, t(l.label)))
            ),
        ]);

        this.replaceWith(header, ...(this.hasAttribute("banner") ? [el("div", { class: "banner", role: "presentation" })] : []));
    }
}

class SiteFooter extends HTMLElement {
    connectedCallback() {
        this.replaceWith(el("footer", { class: "site-footer" }, t("© {year} Smart Scan. All rights reserved.", { year: new Date().getFullYear() })));
    }
}

customElements.define("site-header", SiteHeader);
customElements.define("site-footer", SiteFooter);
