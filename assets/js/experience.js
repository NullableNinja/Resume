/* ============================================================
   EXPERIENCE.JS — Card Grid Loader + Filters (v2, slider)
   ------------------------------------------------------------
   • Fetches /assets/data/experience.html
   • Filters by type (pills)
   • Filters by year (slider, 0 = All)
   • Modal shows badge (from data-badge) on right
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("experienceBoard");
  const typeButtons = document.querySelectorAll(".exp-filter-btn");
  const yearSlider = document.getElementById("expYearRange");
  const yearLabel = document.getElementById("expYearValue");
  const YEAR_STOPS = ["all", "2027", "2026", "2025", "2024", "2023", "2022", "2021", "2020", "2014"];

  const modal = document.getElementById("expModal");
  const modalTitle = document.getElementById("expModalTitle");
  const modalSubtitle = document.getElementById("expModalSubtitle");
  const modalDetail = document.getElementById("expModalDetail");
  const modalMeta = document.getElementById("expModalMeta");
  const modalClose = document.getElementById("expModalClose");

  let activeType = "all";
  let activeYear = "all";

  /* ---------- Load data ---------- */
  fetch("/assets/data/experience.html")
    .then((res) => res.text())
    .then((html) => {
      container.innerHTML = html;
      wireUpCards();
    })
    .catch((err) => {
      console.error("Experience load failed:", err);
      container.innerHTML = '<p style="color:#f55;">Error loading experience data.</p>';
    });

  /* ---------- Filters by type ---------- */
  typeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      typeButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeType = btn.dataset.filter || "all";
      filterCards();
    });
  });

  /* ---------- Filter by year (slider) ---------- */
  if (yearSlider) {
    yearSlider.addEventListener("input", () => {
      const idx = parseInt(yearSlider.value, 10);
      activeYear = YEAR_STOPS[idx] || "all";

      if (yearLabel) {
        yearLabel.textContent = activeYear === "all" ? "All Years" : activeYear;
      }

      filterCards();
    });
  }

  /* ---------- Wire up cards and modal ---------- */
  function wireUpCards() {
    const cards = container.querySelectorAll(".edu-card");

    cards.forEach((card) => {
      card.addEventListener("click", () => {
        const title = card.dataset.title || card.querySelector(".edu-title")?.textContent || "Details";
        const subtitle = card.dataset.subtitle || "";
        const detail = card.dataset.detail || card.querySelector(".edu-blurb")?.innerHTML || "";
        const meta = card.dataset.meta || "";
        modalTitle.textContent = title;
        modalSubtitle.textContent = subtitle;
        modalDetail.innerHTML = detail;
        modalMeta.textContent = meta;

        const badgeImg = document.getElementById("expModalBadge");
        if (badgeImg) {
          if (card.dataset.badge) {
            badgeImg.src = card.dataset.badge;
            badgeImg.style.opacity = "1";
          } else {
            badgeImg.src = "/assets/images/certs/badge-placeholder.png";
            badgeImg.style.opacity = ".4";
          }
        }

        modal.classList.add("is-open");
      });
    });

    filterCards();
  }

  /* ---------- Filter function ---------- */
  function filterCards() {
    const cards = container.querySelectorAll(".edu-card");
    cards.forEach((card) => {
      const cardType = card.dataset.category || "all";
      const cardYear = card.dataset.year || "all";

      const typeMatch = activeType === "all" || cardType === activeType;
      const yearMatch = activeYear === "all" || cardYear === activeYear;

      if (typeMatch && yearMatch) {
        card.style.display = "";
      } else {
        card.style.display = "none";
      }
    });
  }

  /* ---------- Modal closing ---------- */
  if (modalClose) {
    modalClose.addEventListener("click", closeModal);
  }
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target.dataset.expClose !== undefined || e.target === modal) {
        closeModal();
      }
    });
  }

  function closeModal() {
    if (modal) {
      modal.classList.remove("is-open");
    }
  }
});
