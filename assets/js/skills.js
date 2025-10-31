/* ============================================================
   SKILLS.JS — Hero-Pill Arsenal Filter v6 (Works for real)
   • Defaults to “All”
   • .show = visible, no .show = hidden
   • Transition-safe (with fallback)
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  const filters = document.querySelectorAll(".tag-filter");
  const tags = document.querySelectorAll(".tag");

  // Core
  const applyFilter = (filter) => {
    tags.forEach((tag) => {
      const match = filter === "all" || tag.dataset.category === filter;

      if (match) {
        // ensure in flow, then animate in
        tag.style.display = "inline-flex";
        requestAnimationFrame(() => tag.classList.add("show"));
      } else {
        // animate out; remove from flow after transition
        tag.classList.remove("show");

        const hide = () => {
          if (!tag.classList.contains("show")) tag.style.display = "none";
        };

        tag.addEventListener("transitionend", hide, { once: true });
        // fallback in case transitionend doesn’t fire
        setTimeout(hide, 250);
      }
    });
  };

  // Buttons
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;
      filters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilter(selected);
    });
  });

  // Default = All
  const defaultBtn = document.querySelector('.tag-filter[data-filter="all"]');
  if (defaultBtn) defaultBtn.classList.add("active");

  // Make everything visible on first paint
  tags.forEach((t) => {
    t.style.display = "inline-flex";
    t.classList.add("show");
  });
});
