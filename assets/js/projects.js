/* ============================================================
   PROJECTS-TABS.JS — Tabs + Accordion Controller (v2)
   ------------------------------------------------------------
   • Tabs: show one panel, update ARIA
   • Accordion: one open per panel (optional, but tidy)
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  const tabButtons = Array.from(document.querySelectorAll(".projects-tabs .tab-button"));
  const panels     = Array.from(document.querySelectorAll(".tab-panel"));

  function showTab(key) {
    tabButtons.forEach(btn => {
      const isActive = btn.dataset.tab === key;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });

    panels.forEach(panel => {
      const isActive = panel.id === `tab-${key}`;
      panel.toggleAttribute("hidden", !isActive);
      panel.classList.toggle("active", isActive);
    });
  }

  tabButtons.forEach(btn => {
    btn.addEventListener("click", () => showTab(btn.dataset.tab));
    btn.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      const i = tabButtons.indexOf(btn);
      const next = e.key === "ArrowRight" ? (i + 1) % tabButtons.length : (i - 1 + tabButtons.length) % tabButtons.length;
      tabButtons[next].focus();
      showTab(tabButtons[next].dataset.tab);
    });
  });

  // Accordion
  function setupAccordion(panel) {
    panel.querySelectorAll(".accordion-card").forEach(card => {
      const toggle = card.querySelector(".card-toggle");
      const details = card.querySelector(".card-details");
      if (!toggle || !details) return;

      toggle.addEventListener("click", () => {
        const openNow = card.classList.contains("open");
        // close siblings
        panel.querySelectorAll(".accordion-card.open").forEach(sib => {
          if (sib !== card) {
            sib.classList.remove("open");
            const d = sib.querySelector(".card-details");
            const t = sib.querySelector(".card-toggle");
            if (d) d.style.maxHeight = "0px";
            if (t) t.setAttribute("aria-expanded", "false");
          }
        });

        // toggle this
        card.classList.toggle("open", !openNow);
        toggle.setAttribute("aria-expanded", String(!openNow));
        if (!openNow) {
          details.style.maxHeight = details.scrollHeight + "px";
          card.scrollIntoView({ behavior: "smooth", block: "nearest" });
        } else {
          details.style.maxHeight = "0px";
        }
      });

      // collapse height on resize
      window.addEventListener("resize", () => {
        if (card.classList.contains("open")) {
          details.style.maxHeight = details.scrollHeight + "px";
        }
      });
    });
  }

  panels.forEach(setupAccordion);

  // Default tab
  showTab("web");
});
