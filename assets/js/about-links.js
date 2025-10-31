/* ============================================================
   ABOUT-LINKS.JS — Handles project button behavior
   ------------------------------------------------------------
   • My Artisan Apothecary → opens a new tab
   • Dojo Deckbuilder → shows "Coming Soon" modal with OK button
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {

  /* ---------- Artisan Apothecary ---------- */
  const apothecary = document.querySelector(".pill.red");
  if (apothecary) {
    apothecary.addEventListener("click", (e) => {
      e.preventDefault();
      window.open("https://myartisanapothecary.com/", "_blank", "noopener,noreferrer");
    });
  }

  /* ---------- Dojo Deckbuilder ---------- */
  const dojo = document.querySelector(".pill.blue");
  if (dojo) {
    dojo.addEventListener("click", (e) => {
      e.preventDefault();
      showComingSoonModal();
    });
  }

  /* ============================================================
     MODAL BUILDER — lightweight Paper-Fu glass dialog
     ============================================================ */
  function showComingSoonModal() {
    // Prevent multiple open modals
    if (document.getElementById("dojoModal")) return;

    // Overlay
    const overlay = document.createElement("div");
    overlay.id = "dojoModal";
    Object.assign(overlay.style, {
      position: "fixed",
      inset: "0",
      background: "rgba(0,0,0,0.6)",
      backdropFilter: "blur(6px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: "9999",
      opacity: "0",
      transition: "opacity .3s ease"
    });

    // Dialog box
    const box = document.createElement("div");
    Object.assign(box.style, {
      background: "linear-gradient(160deg, rgba(30,30,50,.92), rgba(15,15,25,.9))",
      border: "1px solid rgba(255,255,255,.15)",
      borderRadius: "14px",
      padding: "2rem 2.5rem 1.75rem",
      boxShadow: "0 8px 30px rgba(0,0,0,.7), inset 0 0 20px rgba(255,255,255,.05)",
      color: "#fff",
      textAlign: "center",
      fontFamily: "Inter, sans-serif",
      maxWidth: "420px",
      width: "90%",
      transform: "scale(0.95)",
      transition: "transform .25s ease"
    });

    const title = document.createElement("h2");
    title.textContent = "Dojo Deckbuilder";
    title.style.cssText = `
      margin: 0 0 0.75rem;
      font-family: Orbitron, system-ui, sans-serif;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 1.3rem;
      color: #b387ff;
    `;

    const msg = document.createElement("p");
    msg.textContent = "Our martial-arts-themed card game is coming soon!";
    msg.style.cssText = `
      margin: 0 0 1.5rem;
      font-size: 1.05rem;
      line-height: 1.6;
      color: #eef1f9;
    `;

    const ok = document.createElement("button");
    ok.textContent = "OK";
    ok.style.cssText = `
      padding: 0.45rem 1.4rem;
      font-size: 0.9rem;
      font-weight: 700;
      border-radius: 8px;
      background: linear-gradient(180deg, #3d7eff, #204dcc);
      color: #fff;
      border: 1px solid rgba(255,255,255,.18);
      box-shadow: 4px 6px 0 rgba(0,0,0,.3), 0 3px 10px rgba(0,0,0,.5);
      cursor: pointer;
      transition: all .2s ease;
    `;
    ok.addEventListener("mouseenter", () => ok.style.filter = "brightness(1.1)");
    ok.addEventListener("mouseleave", () => ok.style.filter = "brightness(1)");
    ok.addEventListener("click", () => closeModal());

    box.append(title, msg, ok);
    overlay.appendChild(box);
    document.body.appendChild(overlay);

    // Animate in
    requestAnimationFrame(() => {
      overlay.style.opacity = "1";
      box.style.transform = "scale(1)";
    });

    // Close on Esc
    document.addEventListener("keydown", escHandler);
    function escHandler(ev) {
      if (ev.key === "Escape") closeModal();
    }

    // Cleanup
    function closeModal() {
      overlay.style.opacity = "0";
      box.style.transform = "scale(0.95)";
      setTimeout(() => {
        overlay.remove();
        document.removeEventListener("keydown", escHandler);
      }, 300);
    }
  }

});
