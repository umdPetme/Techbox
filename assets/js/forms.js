/* ============================================================
   TECHBOX — forms.js
   Quote form handling: validation, file list, success state,
   WhatsApp fallback, preselect from URL params / service selector.
   ============================================================ */

(function () {
    "use strict";

    const form = document.getElementById("quoteForm");
    if (!form) return;

    const successPanel = document.getElementById("formSuccess");
    const fileList = document.getElementById("fileList");
    const fileInput = document.getElementById("projectFiles");
    const fileDrop = document.getElementById("fileDrop");
    let attachedFiles = [];

    const SERVICE_ALIASES = {
        cabling: "networking",
        barriers: "doors",
        automation: "doors",
        smartbuilding: "grms",
        multiple: null
    };

    /* ---- Preselect services from URL (?service=key1,key2) ---- */
    function preselectFromUrl() {
        const params = new URLSearchParams(window.location.search);
        const services = params.get("service");
        if (services) {
            services.split(",").map(s => s.trim()).filter(Boolean).forEach(key => {
                const mapped = Object.prototype.hasOwnProperty.call(SERVICE_ALIASES, key)
                    ? SERVICE_ALIASES[key]
                    : key;
                if (!mapped) return;
                const cb = form.querySelector(`input[name="services"][value="${mapped}"]`);
                if (cb) cb.checked = true;
            });
        }
        const ptype = params.get("property");
        if (ptype) {
            const sel = form.querySelector("#propertyType");
            if (sel) sel.value = ptype;
        }
    }
    preselectFromUrl();

    /* ---- File helpers ---- */
    function isAllowedFile(f) {
        const allowed = ["application/pdf", "image/jpeg", "image/jpg", "image/png"];
        const ext = f.name.split(".").pop().toLowerCase();
        const typeOk = allowed.includes(f.type) || ["pdf", "jpg", "jpeg", "png"].includes(ext);
        const sizeOk = f.size <= 10 * 1024 * 1024;
        return typeOk && sizeOk;
    }

    function addFiles(fileListLike) {
        Array.from(fileListLike || []).forEach(f => {
            if (!isAllowedFile(f)) return;
            if (attachedFiles.some(a => a.name === f.name && a.size === f.size)) return;
            attachedFiles.push(f);
        });
        renderFileList();
    }

    function renderFileList() {
        if (!fileList) return;
        fileList.innerHTML = "";
        attachedFiles.forEach((f, i) => {
            const item = document.createElement("div");
            item.className = "file-item";
            item.innerHTML = `
                <span>${escapeHtml(f.name)} <span class="dim">(${formatSize(f.size)})</span></span>
                <button type="button" aria-label="Remove ${escapeHtml(f.name)}" data-i="${i}">✕</button>
            `;
            item.querySelector("button").addEventListener("click", () => {
                attachedFiles.splice(i, 1);
                renderFileList();
            });
            fileList.appendChild(item);
        });
    }

    function formatSize(bytes) {
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / 1024 / 1024).toFixed(1) + " MB";
    }
    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, c => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[c]));
    }

    if (fileInput) {
        fileInput.addEventListener("change", () => {
            addFiles(fileInput.files);
            fileInput.value = "";
        });
    }

    if (fileDrop) {
        ["dragenter", "dragover"].forEach(evt => {
            fileDrop.addEventListener(evt, e => {
                e.preventDefault();
                e.stopPropagation();
                fileDrop.classList.add("is-dragover");
            });
        });
        ["dragleave", "drop"].forEach(evt => {
            fileDrop.addEventListener(evt, e => {
                e.preventDefault();
                e.stopPropagation();
                fileDrop.classList.remove("is-dragover");
            });
        });
        fileDrop.addEventListener("drop", e => {
            if (e.dataTransfer && e.dataTransfer.files) addFiles(e.dataTransfer.files);
        });
    }

    /* ---- Validation ---- */
    function validate() {
        let ok = true;
        const required = form.querySelectorAll("[data-required]");
        required.forEach(input => {
            const field = input.closest(".field");
            if (!field) return;
            const errEl = field.querySelector(".field-error");
            const val = input.value.trim();
            let valid = !!val;
            if (valid && input.type === "email") {
                valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
            }
            if (valid && input.type === "tel") {
                valid = /^[+\d][\d\s\-()]{6,}$/.test(val);
            }
            field.classList.toggle("has-error", !valid);
            if (errEl) {
                if (!val) errEl.textContent = "This field is required.";
                else if (input.type === "email" && !valid) errEl.textContent = "Please enter a valid email address.";
                else if (input.type === "tel" && !valid) errEl.textContent = "Please enter a valid phone number.";
            }
            if (!valid) ok = false;
        });
        return ok;
    }

    form.querySelectorAll("[data-required]").forEach(input => {
        input.addEventListener("input", () => {
            const field = input.closest(".field");
            if (field) field.classList.remove("has-error");
        });
    });

    /* ---- Submit ---- */
    form.addEventListener("submit", e => {
        e.preventDefault();
        if (!validate()) {
            const firstErr = form.querySelector(".has-error");
            if (firstErr) firstErr.scrollIntoView({ behavior: "smooth", block: "center" });
            return;
        }

        const data = new FormData(form);
        const services = data.getAll("services");
        const SERVICE_LABELS = {
            cctv: "CCTV / Security",
            networking: "Networking & Cabling",
            telecom: "Telecommunications",
            grms: "GRMS / Smart Building",
            energy: "Energy Management",
            doors: "Automatic Doors & Barriers",
            electrical: "Electrical Works",
            carpentry: "Joinery & Carpentry",
            maintenance: "Maintenance & Support"
        };
        const serviceLabels = services.map(key => SERVICE_LABELS[key] || key);
        const summaryLines = [
            `Name: ${data.get("name") || "-"}`,
            `Company: ${data.get("company") || "-"}`,
            `Phone: ${data.get("phone") || "-"}`,
            `Email: ${data.get("email") || "-"}`,
            `Emirate: ${data.get("emirate") || "-"}`,
            `Area: ${data.get("area") || "-"}`,
            `Property Type: ${data.get("propertyType") || "-"}`,
            `Project Stage: ${data.get("projectStage") || "-"}`,
            `Services: ${serviceLabels.length ? serviceLabels.join(", ") : "-"}`,
            ``,
            `Description:`,
            data.get("description") || "-"
        ];
        if (attachedFiles.length) {
            summaryLines.push(
                ``,
                `Files to attach manually (not sent automatically by email):`,
                attachedFiles.map(f => "- " + f.name).join("\n")
            );
        }
        const summary = [`Hi Techbox, I would like to request a site survey.`, ``, ...summaryLines].join("\n");

        const mailSubject = `Site Survey Request — ${data.get("name") || "New Enquiry"}`;
        const mailHref = "mailto:" + (window.tbContactEmail || "sales@techboxuae.com") +
            "?subject=" + encodeURIComponent(mailSubject) +
            "&body=" + encodeURIComponent(summary);
        window.location.href = mailHref;

        form.hidden = true;
        if (successPanel) {
            successPanel.hidden = false;
            successPanel.classList.add("show");
            successPanel.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        const mailBtn = document.getElementById("successMailto");
        if (mailBtn) mailBtn.setAttribute("href", mailHref);

        const attachNote = document.getElementById("successAttachNote");
        if (attachNote) {
            if (attachedFiles.length) {
                attachNote.textContent = "Please attach the following file(s) to the email before sending: " +
                    attachedFiles.map(f => f.name).join(", ");
                attachNote.style.display = "block";
            } else {
                attachNote.style.display = "none";
            }
        }

        const waBtn = document.getElementById("successWa");
        if (waBtn) {
            const waHref = window.tbWhatsAppUrlCustom
                ? window.tbWhatsAppUrlCustom(summary)
                : (window.tbWhatsAppUrl ? window.tbWhatsAppUrl("survey") : "#");
            waBtn.setAttribute("href", waHref);
            waBtn.dataset.summary = summary;
        }

        setTimeout(() => form.reset(), 200);
        attachedFiles = [];
        renderFileList();
    });
})();
