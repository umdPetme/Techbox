/* ============================================================
   TECHBOX — main.js
   Reveal-on-scroll, service selector, FAQ, project filters,
   hero presence motion.
   ============================================================ */

(function () {
    "use strict";

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function initReveal() {
        const els = document.querySelectorAll("[data-reveal]");
        if (prefersReduced || !("IntersectionObserver" in window)) {
            els.forEach(el => el.classList.add("is-visible"));
            return;
        }
        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("is-visible");
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08, rootMargin: "0px 0px -4% 0px" });
        els.forEach(el => {
            const rect = el.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.92) {
                el.classList.add("is-visible");
            } else {
                io.observe(el);
            }
        });
    }

    function initSelector() {
        const cards = document.querySelectorAll(".selector-card");
        cards.forEach(card => {
            card.addEventListener("click", () => {
                const target = card.getAttribute("data-target");
                if (!target) return;
                const serviceKey = card.getAttribute("data-service");
                if (target === "quote") {
                    const url = serviceKey
                        ? `request-quote.html?service=${encodeURIComponent(serviceKey)}`
                        : "request-quote.html";
                    window.location.href = url;
                    return;
                }
                window.location.href = target;
            });
            card.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    card.click();
                }
            });
        });
    }

    function initFaq() {
        const items = document.querySelectorAll(".faq-item");
        items.forEach(item => {
            const q = item.querySelector(".faq-q");
            const a = item.querySelector(".faq-a");
            if (!q || !a) return;
            q.setAttribute("aria-expanded", "false");
            q.addEventListener("click", () => {
                const open = item.classList.toggle("open");
                q.setAttribute("aria-expanded", open ? "true" : "false");
                a.style.maxHeight = open ? (a.scrollHeight + 8) + "px" : "0px";
            });
        });
    }

    function initProjFilters() {
        const filters = document.querySelectorAll(".proj-filter");
        const cards = document.querySelectorAll(".proj-card");
        if (!filters.length) return;
        filters.forEach(btn => {
            btn.addEventListener("click", () => {
                filters.forEach(b => b.classList.remove("active"));
                btn.classList.add("active");
                const cat = btn.getAttribute("data-cat");
                cards.forEach(card => {
                    const cats = (card.getAttribute("data-cats") || "").split(",");
                    const show = cat === "all" || cats.includes(cat);
                    card.style.display = show ? "" : "none";
                });
            });
        });
    }

    function initHeroCarousel() {
        const slides = document.querySelectorAll(".hero-media img");
        if (slides.length < 2) return;
        if (prefersReduced) {
            slides.forEach((img, i) => img.classList.toggle("is-active", i === 0));
            return;
        }
        let index = 0;
        slides.forEach((img, i) => img.classList.toggle("is-active", i === 0));
        window.setInterval(() => {
            slides[index].classList.remove("is-active");
            index = (index + 1) % slides.length;
            slides[index].classList.add("is-active");
        }, 6000);
    }

    function initHeroParallax() {
        if (prefersReduced) return;
        const slides = document.querySelectorAll(".hero-media img");
        if (!slides.length) return;
        let raf = null;
        window.addEventListener("scroll", () => {
            if (raf) return;
            raf = requestAnimationFrame(() => {
                const y = Math.min(window.scrollY * 0.18, 120);
                slides.forEach(img => {
                    img.style.translate = `0 ${y}px`;
                });
                raf = null;
            });
        }, { passive: true });
    }

    function setYear() {
        document.querySelectorAll("[data-year]").forEach(el => {
            el.textContent = new Date().getFullYear();
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        initReveal();
        initSelector();
        initFaq();
        initProjFilters();
        initHeroCarousel();
        initHeroParallax();
        setYear();
        if (window.tbWireContextualLinks) window.tbWireContextualLinks();
    });
})();
