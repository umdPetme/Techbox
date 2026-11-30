/* ============================================================
   TECHBOX — whatsapp.js
   Contextual WhatsApp routing, tel & mail link wiring,
   and dynamic contact configuration.
   ============================================================ */

(function () {
    "use strict";

    const TECHBOX_CONFIG = {
        phone: "+971 50 591 5333",
        phoneRaw: "+971505915333",
        whatsapp: "+971505915333",
        email: "sales@techboxuae.com",
        area: "W-4, Al Khalidiya, Abu Dhabi, UAE",
        hours: "Monday – Friday, 8:30 AM – 5:30 PM"
    };

    const INTENT_MESSAGES = {
        general: "Hi Techbox, I would like to enquire about your technology and engineering solutions.",
        security: "Hi Techbox, I would like to enquire about Security & Surveillance solutions.",
        networking: "Hi Techbox, I would like to enquire about Networking & Structured Cabling solutions.",
        telecom: "Hi Techbox, I would like to enquire about Telecommunications & PBX solutions.",
        grms: "Hi Techbox, I would like to enquire about GRMS & Smart Building solutions.",
        energy: "Hi Techbox, I would like to enquire about Energy Management solutions.",
        automation: "Hi Techbox, I would like to enquire about Access Control & Automatic Barriers.",
        carpentry: "Hi Techbox, I would like to enquire about Carpentry & Technical Fit-Out works.",
        electrical: "Hi Techbox, I would like to enquire about Electrical Works & Low Voltage systems.",
        maintenance: "Hi Techbox, I would like to enquire about AMC & Maintenance Support.",
        survey: "Hi Techbox, I have submitted a Site Survey request and would like to follow up."
    };

    window.tbContactEmail = TECHBOX_CONFIG.email;

    window.tbWhatsAppUrlCustom = function (text) {
        const number = TECHBOX_CONFIG.whatsapp ? TECHBOX_CONFIG.whatsapp.replace(/\D/g, "") : "";
        return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
    };

    window.tbWhatsAppUrl = function (intent) {
        const text = INTENT_MESSAGES[intent] || INTENT_MESSAGES.general;
        const number = TECHBOX_CONFIG.whatsapp ? TECHBOX_CONFIG.whatsapp.replace(/\D/g, "") : "";
        return "https://wa.me/" + number + "?text=" + encodeURIComponent(text);
    };

    window.tbWireContextualLinks = function () {
        // Wire WhatsApp links
        document.querySelectorAll("a[data-wa]").forEach(function (link) {
            const intent = link.getAttribute("data-wa") || "general";
            const currentHref = link.getAttribute("href");
            if (!currentHref || currentHref === "#") {
                link.setAttribute("href", window.tbWhatsAppUrl(intent));
                link.setAttribute("target", "_blank");
                link.setAttribute("rel", "noopener noreferrer");
            }
        });

        // Wire Phone links
        document.querySelectorAll("a[data-tel]").forEach(function (link) {
            const currentHref = link.getAttribute("href");
            if (!currentHref || currentHref === "#") {
                link.setAttribute("href", "tel:" + TECHBOX_CONFIG.phoneRaw);
            }
        });

        // Wire Mail links
        document.querySelectorAll("a[data-mail]").forEach(function (link) {
            const currentHref = link.getAttribute("href");
            if (!currentHref || currentHref === "#") {
                const subject = link.getAttribute("data-mail-subject") || "Project enquiry";
                link.setAttribute("href", "mailto:" + TECHBOX_CONFIG.email + "?subject=" + encodeURIComponent(subject));
            }
        });

        // Config placeholders
        document.querySelectorAll("[data-cfg-whatsapp]").forEach(function (el) {
            if (el.textContent.trim() === "Available on request" && TECHBOX_CONFIG.phone) {
                el.textContent = TECHBOX_CONFIG.phone;
            }
        });
        document.querySelectorAll("[data-cfg-phone]").forEach(function (el) {
            if (el.textContent.trim() === "Available on request" && TECHBOX_CONFIG.phone) {
                el.textContent = TECHBOX_CONFIG.phone;
            }
        });
        document.querySelectorAll("[data-cfg-email]").forEach(function (el) {
            if (el.textContent.trim() === "Available on request" && TECHBOX_CONFIG.email) {
                el.textContent = TECHBOX_CONFIG.email;
            }
        });
        document.querySelectorAll("[data-cfg-area]").forEach(function (el) {
            if (TECHBOX_CONFIG.area) el.textContent = TECHBOX_CONFIG.area;
        });
        document.querySelectorAll("[data-cfg-hours]").forEach(function (el) {
            if (TECHBOX_CONFIG.hours) el.textContent = TECHBOX_CONFIG.hours;
        });
    };

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", window.tbWireContextualLinks);
    } else {
        window.tbWireContextualLinks();
    }
})();
