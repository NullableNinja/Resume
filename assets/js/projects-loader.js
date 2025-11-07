/* ============================================================
   PROJECTS-LOADER.JS — Dynamic Projects Injection
   ------------------------------------------------------------
   • Loads /assets/data/projects.html into #projectsBoard
   • Keeps layout consistent with Experience section
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("projectsBoard");
  if (!container) return;

  fetch("assets/data/projects.html")
    .then(res => {
      if (!res.ok) throw new Error(`Failed to load projects.html (${res.status})`);
      return res.text();
    })
    .then(html => {
      container.innerHTML = html;
      console.log("Projects loaded successfully.");
    })
    .catch(err => {
      console.error("Projects load failed:", err);
      container.innerHTML = `<p style="color:#f55;">Error loading projects data.</p>`;
    });
});
