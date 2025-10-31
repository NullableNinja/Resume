/* ============================================================
   PAPER-FU THEME CONTROLLER v6
   ------------------------------------------------------------
   PURPOSE:
   - Handles light/dark mode switching for the Nebula background
   - Syncs with localStorage for persistent theme state
   - Adds subtle animation transitions + star brightness control
   ============================================================ */

(() => {
  /* ============================================================
     [1] ELEMENT HOOKS
     ------------------------------------------------------------
     Get access to root element, toggle button, and canvas layer
     ============================================================ */
  const root = document.documentElement;
  const button = document.getElementById("themeButton");
  const canvas = document.getElementById("impressCanvas");

  /* ============================================================
     [2] PERSISTENT THEME HANDLING
     ------------------------------------------------------------
     Retrieve saved mode (if any) or default to dark mode.
     ============================================================ */
  const savedTheme = localStorage.getItem("pf-theme") || "dark";
  root.setAttribute("data-theme", savedTheme);
  updateVisualTransition(savedTheme);

  /* ============================================================
     [3] TOGGLE ACTION
     ------------------------------------------------------------
     Handles icon change, mode flip, animation pulse,
     and dynamic environment adaptation.
     ============================================================ */
  button.addEventListener("click", () => {
    const current = root.getAttribute("data-theme");
    const next = current === "dark" ? "light" : "dark";

    // Apply the new theme
    root.setAttribute("data-theme", next);
    localStorage.setItem("pf-theme", next);

    // Play click pulse
    button.classList.add("active");
    setTimeout(() => button.classList.remove("active"), 600);

    // Smoothly transition environment
    updateVisualTransition(next);
  });

  /* ============================================================
     [4] VISUAL ENVIRONMENT ADJUSTMENT
     ------------------------------------------------------------
     Gradually shifts nebula brightness, color warmth,
     and star opacity to match selected theme.
     ============================================================ */
  function updateVisualTransition(mode) {
    const stars = canvas ? canvas.getContext("2d") : null;
    const body = document.body;

    const nebula = document.getElementById("nebula-container");
    if (mode === "light") {
      nebula.style.transition = "filter 1.2s ease";
      nebula.style.filter = "brightness(1.15) saturate(1.15)";
      canvas.style.transition = "opacity 1s ease";
      canvas.style.opacity = "0.8";
    } else {
      nebula.style.transition = "filter 1.2s ease";
      nebula.style.filter = "brightness(1.0) saturate(1.0)";
      canvas.style.transition = "opacity 1s ease";
      canvas.style.opacity = "1.0";
    }

  }

/* ============================================================
   [5] INITIALIZATION ANIMATION (FIXED)
   ------------------------------------------------------------
   Fade-in handled at <html> level to prevent overflow repaint.
   ============================================================ */
window.addEventListener("load", () => {
  const html = document.documentElement;
  html.style.opacity = "0";
  html.style.transition = "opacity 1s ease";
  setTimeout(() => (html.style.opacity = "1"), 50);
});

})();
