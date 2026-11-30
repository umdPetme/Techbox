/* ============================================================
   TECHBOX — navigation.js
   Transparent header over hero → solid white when scrolled,
   mobile menu, active links. Light theme only.
   ============================================================ */

(function () {
    "use strict";

    document.documentElement.removeAttribute("data-theme");
    try { localStorage.removeItem("tb_theme"); } catch (e) { /* ignore */ }

    const existingToggle = document.querySelector(".theme-toggle");
    if (existingToggle) existingToggle.remove();

    const header = document.querySelector(".site-header");
    const hamburger = document.querySelector(".hamburger");
    const mobileMenu = document.querySelector(".mobile-menu");
    const mobileClose = document.querySelector(".mobile-menu-close");
    const hero = document.querySelector(".hero, .page-hero--media");

    if (header && hero) {
        header.classList.add("on-hero");
    }

    function updateHeader() {
        if (!header) return;
        if (!hero) {
            header.classList.add("scrolled");
            return;
        }
        // Transparent only at the very top; solid white once the user scrolls under the hero
        const solid = window.scrollY > 20;
        header.classList.toggle("scrolled", solid);
    }

    let ticking = false;
    window.addEventListener("scroll", () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
            updateHeader();
            ticking = false;
        });
    }, { passive: true });
    window.addEventListener("resize", updateHeader, { passive: true });
    updateHeader();

    function openMenu() {
        if (!mobileMenu || !hamburger || !header) return;
        mobileMenu.classList.add("open");
        hamburger.classList.add("open");
        header.classList.add("menu-open", "scrolled");
        hamburger.setAttribute("aria-expanded", "true");
        document.body.style.overflow = "hidden";
    }
    function closeMenu() {
        if (!mobileMenu || !hamburger || !header) return;
        mobileMenu.classList.remove("open");
        hamburger.classList.remove("open");
        header.classList.remove("menu-open");
        hamburger.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
        updateHeader();
    }

    if (hamburger && mobileMenu) {
        hamburger.addEventListener("click", function () {
            if (mobileMenu.classList.contains("open")) closeMenu();
            else openMenu();
        });
        mobileMenu.querySelectorAll("a").forEach(a => a.addEventListener("click", closeMenu));
        if (mobileClose) mobileClose.addEventListener("click", closeMenu);
        document.addEventListener("keydown", e => {
            if (e.key === "Escape" && mobileMenu.classList.contains("open")) closeMenu();
        });
    }

    const path = window.location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav a, .mobile-menu a").forEach(a => {
        const href = a.getAttribute("href");
        if (!href) return;
        const target = href.split("/").pop();
        if (target === path || (path === "index.html" && target === "index.html")) {
            a.classList.add("active");
            a.setAttribute("aria-current", "page");
        }
        const solutionPages = [
            "security-surveillance.html","networking.html","telecommunications.html",
            "grms.html","energy-management.html","automatic-doors-barriers.html",
            "electrical-works.html","carpentry-technical-works.html","maintenance.html",
            "services.html"
        ];
        if (solutionPages.includes(path) && (target === "services.html" || target === "solutions.html")) {
            a.classList.add("active");
        }
    });

    function smoothScrollTo(targetY, duration) {
        const startY = window.scrollY;
        const diff = targetY - startY;
        if (Math.abs(diff) < 2) return;
        const start = performance.now();
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
        function step(now) {
            const t = Math.min(1, (now - start) / duration);
            window.scrollTo(0, startY + diff * ease(t));
            if (t < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
    }

    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener("click", e => {
            const id = a.getAttribute("href");
            if (!id || id.length <= 1) return;
            const target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            const offset = (header ? header.offsetHeight : 0) + 12;
            const top = target.getBoundingClientRect().top + window.scrollY - offset;
            const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            if (reduce) window.scrollTo(0, top);
            else smoothScrollTo(top, 780);
        });
    });
})();
