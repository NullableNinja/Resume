/* ============================================================
   PROJECTS-TABS.JS — Paper-Fu Project Showcase Controller (v3)
   ------------------------------------------------------------
   • Handles tab switching between 6 categories
   • Controls accordion open/close with smooth animation
   • Updates ARIA states for accessibility
   • Fully bulletproof, no external dependencies
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  /* ----------------------------------------------------------
     [1] DOM REFERENCES
     ---------------------------------------------------------- */
  const tabButtons = document.querySelectorAll(".tab-button");
  const tabPanels  = document.querySelectorAll(".tab-panel");
  const accordions = document.querySelectorAll(".accordion-card");

  /* ----------------------------------------------------------
     [2] TAB SWITCHING LOGIC
     ---------------------------------------------------------- */
  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.dataset.tab;

      // Reset active states
      tabButtons.forEach(b => b.classList.remove("active"));
      tabPanels.forEach(panel => {
        panel.hidden = true;
        panel.classList.remove("active");
      });

      // Activate the chosen tab
      btn.classList.add("active");
      const targetPanel = document.querySelector(`#tab-${targetTab}`);
      if (targetPanel) {
        targetPanel.hidden = false;
        targetPanel.classList.add("active");
      }

      // Accessibility sync
      tabButtons.forEach(b => b.setAttribute("aria-selected", "false"));
      btn.setAttribute("aria-selected", "true");

      // Scroll into view nicely on mobile
      if (window.innerWidth < 900) {
        targetPanel.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ----------------------------------------------------------
     [3] ACCORDION FUNCTIONALITY
     ---------------------------------------------------------- */
  accordions.forEach((card) => {
    const header = card.querySelector(".card-summary");
    const toggle = card.querySelector(".card-toggle");
    const details = card.querySelector(".card-details");

    if (!header || !toggle || !details) return;

    // Click either the summary or toggle
    header.addEventListener("click", (e) => {
      // Prevent accidental triggers on nested buttons or links
      if (e.target.closest("a, button, .btn-ghost")) return;

      const isOpen = card.classList.contains("open");
      closeAllAccordions();

      if (!isOpen) {
        card.classList.add("open");
        toggle.setAttribute("aria-expanded", "true");
        details.style.maxHeight = details.scrollHeight + "px";
      }
    });

    // Toggle chevron only
    toggle.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = card.classList.contains("open");
      closeAllAccordions();

      if (!isOpen) {
        card.classList.add("open");
        toggle.setAttribute("aria-expanded", "true");
        details.style.maxHeight = details.scrollHeight + "px";
      }
    });
  });

  /* ----------------------------------------------------------
     [4] CLOSE ALL ACCORDIONS (Helper)
     ---------------------------------------------------------- */
  function closeAllAccordions() {
    document.querySelectorAll(".accordion-card.open").forEach((openCard) => {
      openCard.classList.remove("open");
      const details = openCard.querySelector(".card-details");
      const toggle  = openCard.querySelector(".card-toggle");
      if (details) details.style.maxHeight = "0";
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    });
  }

  /* ----------------------------------------------------------
     [5] DEFAULT ACTIVE TAB (Safety)
     ---------------------------------------------------------- */
  const defaultTab = document.querySelector(".tab-button.active");
  if (defaultTab) {
    const firstPanel = document.querySelector(`#tab-${defaultTab.dataset.tab}`);
    if (firstPanel) firstPanel.hidden = false;
  }
});
