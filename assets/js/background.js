/* ============================================================
   PAPER-FU NEBULA ENGINE v5 — BACKGROUND.JS (FIXED)
   ------------------------------------------------------------
   - Dual-layer starfield (foreground + background)
   - Smooth mouse repulsion
   - Slow cosmic drift for nebula realism
   - Initialization order corrected (no STAR_COUNTS error)
   ============================================================ */

(() => {
  /* ============================================================
     [1] CANVAS SETUP
     ============================================================ */
  const canvas = document.getElementById("impressCanvas");
  const ctx = canvas.getContext("2d", { alpha: true });
  let mouse = { x: null, y: null };

  /* ============================================================
     [2] STAR CONFIGURATION (Declare EARLY)
     ============================================================ */
  const STAR_COUNTS = { front: 75, back: 50 };
  let frontStars = [];
  let backStars = [];

  /* ============================================================
     [3] CANVAS RESIZE HANDLER
     ============================================================ */
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    initStars();
  }

  window.addEventListener("resize", resizeCanvas);

  /* ============================================================
     [4] STAR FACTORY + INITIALIZATION
     ============================================================ */
  function createStars(count, speedRange, brightnessRange, radiusRange) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * speedRange + 0.01;
      arr.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: Math.random() * radiusRange + 0.5,
        dx: Math.cos(angle) * speed,
        dy: Math.sin(angle) * speed,
        drift: 0.001 + Math.random() * 0.002,
        brightness: Math.random() * brightnessRange + 0.3,
      });
    }
    return arr;
  }

  function initStars() {
    frontStars = createStars(STAR_COUNTS.front, 0.1, 0.7, 1.5);
    backStars = createStars(STAR_COUNTS.back, 0.05, 0.5, 1.0);
  }

  /* ============================================================
     [5] MOUSE INTERACTION (Repulsion Effect)
     ============================================================ */
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener("mouseleave", () => (mouse.x = mouse.y = null));

  /* ============================================================
     [6] STARFIELD RENDERING + MOTION
     ============================================================ */
  function updateAndDrawStars(stars, layerScale) {
    for (const p of stars) {
      // Natural drift
      p.x += p.dx;
      p.y += p.dy;

      // Gentle random wandering
      p.dx += (Math.random() - 0.5) * p.drift;
      p.dy += (Math.random() - 0.5) * p.drift;

      // Speed control
      const speedLimit = 0.25 * layerScale;
      const speed = Math.hypot(p.dx, p.dy);
      if (speed > speedLimit) {
        p.dx *= 0.9;
        p.dy *= 0.9;
      }

      // Wrap edges
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      // Mouse repulsion
      if (mouse.x && mouse.y) {
        const dx = p.x - mouse.x;
        const dy = p.y - mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const minDist = 120;
        if (dist < minDist) {
          const force = (minDist - dist) / minDist;
          const angle = Math.atan2(dy, dx);
          p.x += Math.cos(angle) * force * 2 * layerScale;
          p.y += Math.sin(angle) * force * 2 * layerScale;
        }
      }

      // Draw the star
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(255,255,255,${0.8 * p.brightness})`);
      g.addColorStop(1, `rgba(255,255,255,0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  /* ============================================================
     [7] NEBULA DRIFT — Adds motion to the whole field
     ============================================================ */
  let bgOffsetX = 0;
  let bgOffsetY = 0;

  function driftBackground() {
    bgOffsetX += 0.006;
    bgOffsetY += 0.004;
    const offsetX = Math.sin(bgOffsetX) * 20;
    const offsetY = Math.sin(bgOffsetY) * 20;
    ctx.save();
    ctx.translate(offsetX, offsetY);
  }


  /* ============================================================
     [8] ANIMATION LOOP
     ============================================================ */
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    driftBackground();

    // Draw back stars first, then front stars
    updateAndDrawStars(backStars, 0.6);
    updateAndDrawStars(frontStars, 1.0);
	ctx.restore();

    requestAnimationFrame(animate);
  }

  /* ============================================================
     [9] INITIALIZE
     ============================================================ */
  resizeCanvas(); // sets canvas size + calls initStars()
  animate();
})();
