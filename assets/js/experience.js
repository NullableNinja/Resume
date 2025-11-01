/* ============================================================
   EXPERIENCE.JS — Dynamic Hybrid Loader
   ------------------------------------------------------------
   • Loads /assets/data/experience.html into the section
   • Handles dual filters (Type + Year)
   • Applies modal popups
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("experience-container");
  const typeButtons = document.querySelectorAll(".exp-filter-btn");
  const yearButtons = document.querySelectorAll(".exp-year-btn");

  let activeType = "all";
  let activeYear = "all";

  // ---------- Load external HTML ----------
  fetch("assets/data/experience.html")
    .then(res => res.text())
    .then(html => {
      container.innerHTML = html;
      attachEvents();
    })
    .catch(err => {
      container.innerHTML = `<p style="color:red;">Error loading experience data.</p>`;
      console.error("Experience load failed:", err);
    });

  // ---------- Attach Filters + Modals ----------
  function attachEvents() {
    const cards = container.querySelectorAll(".edu-card, .timeline-item");

    function applyFilters() {
      cards.forEach(card => {
        const cat = card.dataset.category || "all";
        const year = card.dataset.year || "all";
        const passType = (activeType === "all" || cat.includes(activeType));
        const passYear = (activeYear === "all" || year === activeYear);
        card.style.display = (passType && passYear) ? "" : "none";
      });
    }

    typeButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        typeButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeType = btn.dataset.filter;
        applyFilters();
      });
    });

    yearButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        yearButtons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        activeYear = btn.dataset.year;
        applyFilters();
      });
    });

    // ---------- Modal Popups ----------
    cards.forEach(card => {
      card.addEventListener("click", e => {
        if (e.target.closest("button")) return; // ignore control clicks
        const title = card.querySelector("h3, .timeline-title")?.textContent ?? "Details";
        const desc = card.querySelector(".edu-blurb, .stack-layer.is-active")?.innerHTML ?? "";
        openModal(title, desc);
      });
    });

    function openModal(title, content) {
      const overlay = document.createElement("div");
      overlay.className = "edu-modal-overlay";
    
      // Find badge source if available
      const activeCard = Array.from(container.querySelectorAll(".edu-card")).find(c =>
        c.querySelector("h3")?.textContent === title
      );
      const badgeSrc = activeCard?.dataset.badge;
    
      overlay.innerHTML = `
        <div class="edu-modal">
          <button class="edu-modal-close">&times;</button>
          ${badgeSrc ? `<img class="edu-badge" src="${badgeSrc}" alt="${title} badge">` : ""}
          <h3>${title}</h3>
          <div class="edu-modal-body">${content}</div>
        </div>`;
      
      document.body.appendChild(overlay);
      overlay.querySelector(".edu-modal-close").addEventListener("click", () => overlay.remove());
      overlay.addEventListener("click", e => { if (e.target === overlay) overlay.remove(); });
    }


    applyFilters();
  }
});
