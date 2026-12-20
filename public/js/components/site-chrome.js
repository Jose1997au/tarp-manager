// Shared header and footer, so the nav lives in one place instead of being copied into every page.
// Layout follows Amazon MTurk: one compact top bar (brand, tabs, your picture + name, red Sign out),
// then the page title on the left of the content with its main button(s) on the right.
//
//   <site-header heading="Tarps" admin></site-header>
//   Inside <main>, put data-page-action on a button to show it next to the page title.
//   <site-footer></site-footer>
//
// Admin pages call setHeaderUser(me) once they know who is signed in.

import { el } from "../lib/dom.js";
import { t, translatePage } from "../lib/i18n.js";
import { avatar, personName } from "./avatar.js";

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

        const brand = el("a", { class: "brand", href: admin ? "/admin/" : "/" }, [
            el("img", { src: "/images/assets/EarthVector.png", alt: "", width: 28, height: 28 }),
            el("span", { class: "brand__name" }, "Smart Scan"),
            admin ? el("span", { class: "brand__tag" }, t("Admin")) : null,
        ]);

        const nav = el("nav", { class: "site-nav", "aria-label": t("Main") },
            links.map((l) => el("a", { href: l.href, "aria-current": isCurrent(l.href) ? "page" : null }, t(l.label)))
        );

        const account = admin
            ? el("div", { class: "account" }, [
                // filled in by setHeaderUser() once we know who is signed in
                el("a", { class: "account__user hidden", id: "header_user", href: "/admin/profile" }),
                el("a", { class: "btn btn--signout btn--small", id: "sign_out", href: "/cdn-cgi/access/logout" }, t("Sign out")),
            ])
            : null;

        const header = el("header", { class: "site-header" },
            el("div", { class: "topbar" }, [brand, account, nav])
        );
        this.replaceWith(header);

        // Page title (MTurk style): left-aligned at the top of the content, actions on the right.
        const main = document.querySelector("main");
        if (main) {
            const actions = el("div", { class: "page-head__actions" });
            main.prepend(el("div", { class: "page-head" }, [
                el("h1", { id: "page_heading" }, t(heading)),
                actions,
            ]));
            for (const node of main.querySelectorAll("[data-page-action]")) actions.append(node);
            const crumb = main.querySelector("[data-breadcrumb]");
            if (crumb) main.firstElementChild.prepend(crumb);
        }
    }
}

/** Show the signed-in admin's picture and name in the top bar. */
export function setHeaderUser(me) {
    const link = document.getElementById("header_user");
    if (!link) return;
    const person = { email: me.email, name: me.display_name, avatar_url: me.avatar_url };
    link.replaceChildren(
        avatar(person, { size: "1.9rem" }),
        el("span", { class: "account__name" }, personName(person)),
    );
    link.title = t("Your profile");
    link.classList.remove("hidden");
}

class SiteFooter extends HTMLElement {
    connectedCallback() {
        this.replaceWith(el("footer", { class: "site-footer" }, t("© {year} Smart Scan. All rights reserved.", { year: new Date().getFullYear() })));
    }
}

customElements.define("site-header", SiteHeader);
customElements.define("site-footer", SiteFooter);
