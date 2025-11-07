/* ============================================================
   SKILLS.JS — Dojo Rank Dashboard v8.2 (Idiot-Proof Edition)
   ------------------------------------------------------------
   Handles THREE things:

   1) Technical Arsenal tag filters
      - Click filter buttons to show/hide tags by category.
      - Safe even if markup is missing or changed.

   2) Combat Stats Grid (Stargate)
      - Click Core Disciplines / Passive Traits.
      - Spins the ring, draws constellation nodes + lines.
      - Shows an info bubble with description.

   3) Draggable Stars (for fun)
      - A few ★ inside the grid you can drag around.
      - Fully clamped so they never escape the circle box.

   If something is missing in the HTML, this script will:
   • Log a warning in the console.
   • Skip JUST that feature instead of breaking everything.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {

  /* ============================================================
     [1] TECHNICAL ARSENAL — TAG FILTERS
     ============================================================ */

  const filters = document.querySelectorAll(".tag-filter");
  const tags    = document.querySelectorAll(".tag");

  if (filters.length && tags.length) {
    /**
     * Show/hide tags based on filter key.
     * @param {string} filter - "all", "languages", "frameworks", "security", "systems"
     */
    const applyFilter = (filter) => {
      tags.forEach((tag) => {
        const match = filter === "all" || tag.dataset.category === filter;

        if (match) {
          // Show tag
          tag.style.display = "inline-flex";
          requestAnimationFrame(() => tag.classList.add("show"));
        } else {
          // Hide tag with fade-out
          tag.classList.remove("show");

          const hide = () => {
            if (!tag.classList.contains("show")) {
              tag.style.display = "none";
            }
          };

          tag.addEventListener("transitionend", hide, { once: true });
          // Fallback, just in case transition doesn't fire
          setTimeout(hide, 250);
        }
      });
    };

    // Wire up filter buttons
    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.filter || "all";
        filters.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        applyFilter(selected);
      });
    });

    // Initial state: "All" selected, all tags shown
    filters[0].classList.add("active");
    tags.forEach((t) => {
      t.style.display = "inline-flex";
      t.classList.add("show");
    });

  } else {
    console.warn("⚠️ [SKILLS] Tag filters or tags not found — skipping Technical Arsenal filtering.");
  }


  /* ============================================================
     [2] PATCH SHIMMER EFFECT (DOJO PATCHES)
     ============================================================ */

  document.querySelectorAll(".patch").forEach((patch) => {
    patch.addEventListener("mouseenter", () => {
      const shine = document.createElement("span");
      shine.className = "patch-shine";
      patch.appendChild(shine);

      // Force reflow and slide the shine
      requestAnimationFrame(() => {
        shine.style.transform = "translateX(140%)";
      });

      // Clean up
      setTimeout(() => shine.remove(), 1100);
    });
  });


  /* ============================================================
     [3] COMBAT GRID — STARGATE CONSTELLATION ENGINE
     ============================================================ */

  const grid  = document.querySelector(".stats-grid");
  const rotor = grid ? grid.querySelector(".stats-rotor") : null;

  if (!grid || !rotor) {
    console.warn("⚠️ [SKILLS] Stats grid or rotor missing — skipping Stargate rendering.");
  } else {
    // Remove any static .stat nodes in HTML; we'll manage them dynamically
    rotor.querySelectorAll(".stat").forEach((node) => node.remove());

    // Create canvas anchored to the grid (not rotor)
    const canvas = document.createElement("canvas");
    canvas.className = "stats-links";
    canvas.width  = grid.offsetWidth || 330;
    canvas.height = grid.offsetHeight || 330;
    grid.appendChild(canvas);

    const ctx = canvas.getContext("2d");

    // Info bubble to the side / below
    const infoPanel = document.createElement("div");
    infoPanel.className = "stat-desc-bubble";
    infoPanel.style.display = "none";
    infoPanel.style.opacity = "0";
    grid.appendChild(infoPanel);

    // Center of the canvas (for polar -> x/y conversion)
    let CENTER = {
      x: canvas.width / 2,
      y: canvas.height / 2,
    };

    /**
     * Convert polar coordinates (angle, radius) to canvas X/Y.
     * 0° is at top (like a clock), angles go clockwise.
     */
    const polarToXY = (angle, radius) => {
      const rad = (angle - 90) * (Math.PI / 180);
      return {
        x: CENTER.x + radius * Math.cos(rad),
        y: CENTER.y + radius * Math.sin(rad),
      };
    };

    /* ---------- CONSTELLATION DATA MAP ---------- */
    const SKILL_MAP = {
      "security-engineering": {
        rotation: 0,
        title: "Security Engineering",
        desc: "Hardened, automated, documented — security that doesn’t slow the shop down.",
        color: "rgba(222,151,255,.9)",
        pathType: "loop",
        nodes: [
          { angle: 0,   radius: 118 },
          { angle: 70,  radius: 140 },
          { angle: 155, radius: 100 },
          { angle: 215, radius: 130 },
          { angle: 300, radius: 115 },
        ],
      },
      "soar-orch": {
        rotation: 35,
        title: "SOAR & Orchestration",
        desc: "Ties Tines, Rapid7, EDR, and paging together into one response rhythm.",
        color: "rgba(115,199,255,.9)",
        pathType: "path",
        nodes: [
          { angle: 10,  radius: 130 },
          { angle: 90,  radius: 155 },
          { angle: 190, radius: 120 },
          { angle: 250, radius: 138 },
        ],
      },
      "automation-dev": {
        rotation: 70,
        title: "Automation Development",
        desc: "C# / Python automation that survives change windows and random IT chaos.",
        color: "rgba(255,163,129,.92)",
        pathType: "loop",
        nodes: [
          { angle: 0,   radius: 140 },
          { angle: 60,  radius: 100 },
          { angle: 130, radius: 150 },
          { angle: 210, radius: 122 },
          { angle: 280, radius: 135 },
          { angle: 325, radius: 95  },
        ],
      },
      "api-integration": {
        rotation: 110,
        title: "API & Integration",
        desc: "Bridges data islands with secure, consistent API connectors and reusable modules.",
        color: "rgba(100,220,200,.9)",
        pathType: "path",
        nodes: [
          { angle: 0,   radius: 145 },
          { angle: 90,  radius: 115 },
          { angle: 180, radius: 155 },
          { angle: 270, radius: 125 },
        ],
      },
      "defensive-strategy": {
        rotation: 150,
        title: "Defensive Strategy",
        desc: "Anticipates attacks before they happen — layered defense that evolves as threats do.",
        color: "rgba(255,210,124,.9)",
        pathType: "loop",
        nodes: [
          { angle: 0,   radius: 120 },
          { angle: 80,  radius: 160 },
          { angle: 180, radius: 135 },
          { angle: 260, radius: 150 },
          { angle: 320, radius: 110 },
        ],
      },
      "focused-calm": {
        rotation: -45,
        title: "Focused Calm",
        desc: "Under pressure, composure becomes clarity — methodical problem-solving in chaos.",
        color: "rgba(196,170,255,.9)",
        pathType: "path",
        nodes: [
          { angle: 30,  radius: 130 },
          { angle: 130, radius: 150 },
          { angle: 230, radius: 120 },
          { angle: 320, radius: 140 },
        ],
      },
      "mentorship": {
        rotation: -20,
        title: "Mentorship",
        desc: "Guides others by example — turning technical challenges into teachable moments.",
        color: "rgba(255,176,133,.9)",
        pathType: "loop",
        nodes: [
          { angle: 0,   radius: 100 },
          { angle: 60,  radius: 145 },
          { angle: 120, radius: 130 },
          { angle: 240, radius: 155 },
          { angle: 300, radius: 115 },
        ],
      },
      "creative-problem": {
        rotation: -90,
        title: "Creative Problem-Solving",
        desc: "Builds weird-but-right fixes that respect security *and* business constraints.",
        color: "rgba(255,126,177,.9)",
        pathType: "path",
        nodes: [
          { angle: 0,   radius: 150 },
          { angle: 110, radius: 110 },
          { angle: 210, radius: 150 },
          { angle: 300, radius: 120 },
        ],
      },
      "adaptability": {
        rotation: -120,
        title: "Adaptability",
        desc: "Adjusts seamlessly to new tools, threats, and challenges without losing precision.",
        color: "rgba(120,235,255,.9)",
        pathType: "loop",
        nodes: [
          { angle: 0,   radius: 125 },
          { angle: 90,  radius: 155 },
          { angle: 180, radius: 120 },
          { angle: 270, radius: 145 },
        ],
      },
      "team-sync": {
        rotation: -165,
        title: "Team Synchronization",
        desc: "Gets Ops, Sec, and Leadership in the same automation story.",
        color: "rgba(255,176,118,.95)",
        pathType: "loop",
        nodes: [
          { angle: 15,  radius: 145 },
          { angle: 120, radius: 135 },
          { angle: 205, radius: 115 },
          { angle: 285, radius: 150 },
          { angle: 330, radius: 110 },
        ],
      },
    };

    /**
     * Draw the connecting lines between constellation nodes.
     */
    const drawLines = (entry) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pts = entry.nodes.map((n) => polarToXY(n.angle, n.radius));
      ctx.strokeStyle = entry.color;
      ctx.lineWidth   = 1.4;

      // Connect in sequence
      for (let i = 0; i < pts.length - 1; i++) {
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
        ctx.stroke();
      }

      // If pathType is loop, close the ring
      if (entry.pathType === "loop" && pts.length > 2) {
        ctx.beginPath();
        ctx.moveTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
        ctx.lineTo(pts[0].x, pts[0].y);
        ctx.stroke();
      }
    };

    /**
     * Render the constellation:
     *  - Fade old dots out, remove them.
     *  - Create new dots and fade them in.
     *  - Draw lines on the canvas.
     */
    const renderConstellation = (entry) => {
      const oldNodes = rotor.querySelectorAll(".stat");
      oldNodes.forEach((n) => n.classList.add("stat-out"));
      setTimeout(() => oldNodes.forEach((n) => n.remove()), 400);

      entry.nodes.forEach((node, i) => {
        const dot = document.createElement("div");
        dot.className = "stat";
        const xy = polarToXY(node.angle, node.radius);

        // Center the 15x15 dot on computed position
        dot.style.left = `${xy.x - 7.5}px`;
        dot.style.top  = `${xy.y - 7.5}px`;
        dot.style.setProperty("--stat-color", entry.color);
        rotor.appendChild(dot);

        // Staggered entry
        setTimeout(() => dot.classList.add("stat-in"), 300 + i * 60);
      });

      drawLines(entry);
    };

    /* ---------- CLICK HANDLERS ---------- */

    const clickTargets = document.querySelectorAll(".patch[data-skill], .trait[data-skill]");
    let animating = false;

    clickTargets.forEach((el) => {
      el.addEventListener("click", () => {
        if (animating) return;

        const key   = el.dataset.skill;
        const entry = SKILL_MAP[key];
        if (!entry) {
          console.warn(`⚠️ [SKILLS] No constellation data defined for key: ${key}`);
          return;
        }

        animating = true;

        // Active styling for clicked tile
        clickTargets.forEach((c) => c.classList.remove("active"));
        el.classList.add("active");

        // Reset and trigger spin animation
        rotor.classList.remove("spin-anim");
        // Force reflow to restart animation
        void rotor.offsetWidth;
        rotor.classList.add("spin-anim");
        rotor.style.transform = `rotate(${entry.rotation}deg)`;

        // Trigger ripple on the grid
        grid.classList.remove("ripple");
        void grid.offsetWidth;
        grid.classList.add("ripple");

        // Reconfigure constellation mid-spin
        setTimeout(() => renderConstellation(entry), 300);

        // Update info panel
        infoPanel.style.display = "flex";
        infoPanel.style.opacity = "0";
        infoPanel.innerHTML = `<h4>${entry.title}</h4><p>${entry.desc}</p>`;

        setTimeout(() => {
          infoPanel.style.opacity = "1";
          animating = false;
        }, 1600);
      });
    });

    // Auto-init with the first patch if it exists
    const firstSkill = document.querySelector(".patch[data-skill]");
    if (firstSkill) {
      firstSkill.click();
    } else {
      console.warn("⚠️ [SKILLS] No .patch[data-skill] found to initialize the combat grid.");
    }

    // Keep canvas responsive
    window.addEventListener("resize", () => {
      canvas.width  = grid.offsetWidth || 330;
      canvas.height = grid.offsetHeight || 330;
      CENTER = {
        x: canvas.width / 2,
        y: canvas.height / 2,
      };

      // Re-draw current constellation if one is active
      const active = document.querySelector(".patch.active[data-skill], .trait.active[data-skill]");
      if (active) {
        const key   = active.dataset.skill;
        const entry = SKILL_MAP[key];
        if (entry) drawLines(entry);
      }
    });
  }


  /* ============================================================
     [4] DRAGGABLE STARS IN COMBAT GRID
     ============================================================ */

  if (grid) {
    // Only create once per load
    const existingStars = grid.querySelectorAll(".draggable-star");
    if (!existingStars.length) {
      for (let i = 0; i < 5; i++) {
        const star = document.createElement("span");
        star.className = "draggable-star";
        star.textContent = "★";
        star.style.left = `${40 + i * 35}px`;
        star.style.top  = "120px";
        grid.appendChild(star);
      }
    }

    grid.querySelectorAll(".draggable-star").forEach((star) => {
      star.addEventListener("pointerdown", (e) => {
        const rect = grid.getBoundingClientRect();
        const startX = e.clientX;
        const startY = e.clientY;
        const origLeft = parseFloat(star.style.left) || 0;
        const origTop  = parseFloat(star.style.top) || 0;

        star.setPointerCapture(e.pointerId);
        star.classList.add("dragging");

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          const dy = ev.clientY - startY;

          let nextX = origLeft + dx;
          let nextY = origTop + dy;

          // Clamp within grid bounds
          const maxX = rect.width - star.offsetWidth;
          const maxY = rect.height - star.offsetHeight;

          nextX = Math.max(0, Math.min(nextX, maxX));
          nextY = Math.max(0, Math.min(nextY, maxY));

          star.style.left = `${nextX}px`;
          star.style.top  = `${nextY}px`;
        };

        const onUp = (ev) => {
          document.removeEventListener("pointermove", onMove);
          document.removeEventListener("pointerup", onUp);
          star.releasePointerCapture(ev.pointerId);
          star.classList.remove("dragging");
        };

        document.addEventListener("pointermove", onMove);
        document.addEventListener("pointerup", onUp);
      });
    });

    // Inject minimal CSS for draggable stars if not already present
    if (!document.querySelector("#skills-drag-style")) {
      const dragStyle = document.createElement("style");
      dragStyle.id = "skills-drag-style";
      dragStyle.textContent = `
        .draggable-star {
          position: absolute;
          cursor: grab;
          user-select: none;
          font-size: 1.4rem;
          color: gold;
          text-shadow: 0 0 5px rgba(255,215,0,0.6);
          transition: transform 0.1s;
          z-index: 4;
        }
        .draggable-star.dragging {
          cursor: grabbing;
          transform: scale(1.15);
        }
      `;
      document.head.appendChild(dragStyle);
    }
  } else {
    console.warn("⚠️ [SKILLS] .stats-grid not found — skipping draggable star setup.");
  }

});
