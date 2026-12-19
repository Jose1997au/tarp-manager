// Shared header and footer, so the nav lives in one place instead of being copied into every page.
//
//   <site-header></site-header>                 public nav (Home, About)
//   <site-header admin></site-header>           admin nav (Tarps, Scans, Sign out)
//   <site-header banner></site-header>          also shows the purple banner image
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

        const nav = el("nav", { class: "site-nav", "aria-label": t("Main") },
            links.map((l) => el("a", { href: l.href, id: l.id, "aria-current": isCurrent(l.href) ? "page" : null }, t(l.label)))
        );

        const brand = el("a", { class: "brand", href: admin ? "/admin/" : "/" }, [
            el("img", { src: "/images/assets/EarthVector.png", alt: "", width: 32, height: 32 }),
            el("span", { class: "brand__name" }, [
                "Smart Scan",
                el("span", { class: "brand__sub" }, t(admin ? "Admin" : "Tarp Manager")),
            ]),
        ]);

        const header = el("header", { class: "site-header" }, el("div", { class: "site-header__inner" }, [brand, nav]));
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
