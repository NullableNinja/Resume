/* ============================================================
   PROJECTS.JS — Unified Loader + Filter + Fade Engine v6.0
   ------------------------------------------------------------
   • Loads /assets/data/projects.html
   • Matches Experience-style filters
   • Adds soft fade reveal for consistency
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("projectsBoard");
  if (!container) return;

  fetch("assets/data/projects.html")
    .then(res => res.ok ? res.text() : Promise.reject(res.status))
    .then(html => {
      container.innerHTML = html;
      console.log("✅ Projects loaded.");
      initProjectFilters();
      fadeInProjects();
    })
    .catch(err => {
      console.error("Projects load failed:", err);
      container.innerHTML = `<p style="color:#f55;">Error loading projects data.</p>`;
    });

  /* ---------- Filter Logic ---------- */
  function initProjectFilters() {
    const buttons = document.querySelectorAll(".projects-filter-btn");
    const cards   = document.querySelectorAll(".project-card");
    if (!buttons.length || !cards.length) return;

    buttons.forEach(btn => {
      btn.addEventListener("click", () => {
        const filter = btn.dataset.filter;
        buttons.forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        cards.forEach(card => {
          const match = filter === "all" || card.dataset.category.includes(filter);
          if (match) {
            card.style.display = "block";
            requestAnimationFrame(() => card.classList.add("show"));
          } else {
            card.classList.remove("show");
            setTimeout(() => (card.style.display = "none"), 250);
          }
        });
      });
    });
  }

  /* ---------- Fade In on Load ---------- */
  function fadeInProjects() {
    const cards = document.querySelectorAll(".project-card");
    let delay = 100;
    cards.forEach(card => {
      setTimeout(() => card.classList.add("show"), delay);
      delay += 100;
    });
  }
});
