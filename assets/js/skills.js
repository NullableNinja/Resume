/* ============================================================
   SKILLS.JS — Dojo Rank Dashboard v8.4 (Final Edition)
   ------------------------------------------------------------
   Handles:
   1) Technical Arsenal tag filters
   2) Combat Stats Grid (smooth spin + draggable points)
   3) Patch shimmer hover effect
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {

  /* ============================================================
     [1] TECHNICAL ARSENAL — TAG FILTERS
     ============================================================ */

  const filters = document.querySelectorAll(".tag-filter");
  const tags    = document.querySelectorAll(".tag");

  if (filters.length && tags.length) {
    const applyFilter = (filter) => {
      tags.forEach((tag) => {
        const match = filter === "all" || tag.dataset.category === filter;
        if (match) {
          tag.style.display = "inline-flex";
          requestAnimationFrame(() => tag.classList.add("show"));
        } else {
          tag.classList.remove("show");
          const hide = () => {
            if (!tag.classList.contains("show")) tag.style.display = "none";
          };
          tag.addEventListener("transitionend", hide, { once: true });
          setTimeout(hide, 250);
        }
      });
    };

    filters.forEach((btn) => {
      btn.addEventListener("click", () => {
        const selected = btn.dataset.filter || "all";
        filters.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        applyFilter(selected);
      });
    });

    // Initial state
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
      requestAnimationFrame(() => {
        shine.style.transform = "translateX(140%)";
      });
      setTimeout(() => shine.remove(), 1100);
    });
  });


  /* ============================================================
     [3] COMBAT GRID — STARGATE CONSTELLATION ENGINE (v8.4)
     ------------------------------------------------------------
     • Smooth spin (no post-jump)
     • Draggable points with correct orientation
     • All animations & info bubbles preserved
     ============================================================ */

  const grid  = document.querySelector(".stats-grid");
  const rotor = grid ? grid.querySelector(".stats-rotor") : null;

  if (!grid || !rotor) {
    console.warn("⚠️ [SKILLS] Stats grid or rotor missing — skipping Stargate rendering.");
    return;
  }

  rotor.querySelectorAll(".stat").forEach((node) => node.remove());

  const canvas = document.createElement("canvas");
  canvas.className = "stats-links";
  canvas.width  = rotor.offsetWidth || 330;
  canvas.height = rotor.offsetHeight || 330;
  rotor.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const infoPanel = document.createElement("div");
  infoPanel.className = "stat-desc-bubble";
  infoPanel.style.display = "none";
  infoPanel.style.opacity = "0";
  grid.appendChild(infoPanel);

  let CENTER = { x: canvas.width / 2, y: canvas.height / 2 };

  const polarToXY = (angle, radius) => {
    const rad = (angle - 90) * (Math.PI / 180);
    return {
      x: CENTER.x + radius * Math.cos(rad),
      y: CENTER.y + radius * Math.sin(rad)
    };
  };

  /* ---------- CONSTELLATION MAP ---------- */
  const SKILL_MAP = {
    "security-engineering": {
      rotation: 0,
      title: "Security Engineering",
      desc: "Hardened, automated, documented — security that doesn’t slow the shop down.",
      color: "rgba(222,151,255,.9)",
      pathType: "loop",
      nodes: [
        { angle: 0, radius: 118 },
        { angle: 70, radius: 140 },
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
        { angle: 10, radius: 130 },
        { angle: 90, radius: 155 },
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
        { angle: 0, radius: 140 },
        { angle: 60, radius: 100 },
        { angle: 130, radius: 150 },
        { angle: 210, radius: 122 },
        { angle: 280, radius: 135 },
        { angle: 325, radius: 95 },
      ],
    },
    "api-integration": {
      rotation: 110,
      title: "API & Integration",
      desc: "Bridges data islands with secure, consistent API connectors and reusable modules.",
      color: "rgba(100,220,200,.9)",
      pathType: "path",
      nodes: [
        { angle: 0, radius: 145 },
        { angle: 90, radius: 115 },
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
        { angle: 0, radius: 120 },
        { angle: 80, radius: 160 },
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
        { angle: 30, radius: 130 },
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
        { angle: 0, radius: 100 },
        { angle: 60, radius: 145 },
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
        { angle: 0, radius: 150 },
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
        { angle: 0, radius: 125 },
        { angle: 90, radius: 155 },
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
        { angle: 15, radius: 145 },
        { angle: 120, radius: 135 },
        { angle: 205, radius: 115 },
        { angle: 285, radius: 150 },
        { angle: 330, radius: 110 },
      ],
    },
  };

  /* ---------- DRAW LINES ---------- */
  function drawLines(nodes, color, pathType) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pts = nodes.map((n) => ({ x: n.x, y: n.y }));
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < pts.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
      ctx.stroke();
    }
    if (pathType === "loop" && pts.length > 2) {
      ctx.beginPath();
      ctx.moveTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.lineTo(pts[0].x, pts[0].y);
      ctx.stroke();
    }
  }

  /* ---------- RENDER CONSTELLATION ---------- */
  function renderConstellation(entry) {
    rotor.querySelectorAll(".stat").forEach((n) => n.remove());
    const nodes = entry.nodes.map((n, i) => {
      const xy = polarToXY(n.angle, n.radius);
      const dot = document.createElement("div");
      dot.className = "stat";
      dot.style.left = `${xy.x - 7.5}px`;
      dot.style.top  = `${xy.y - 7.5}px`;
      dot.style.setProperty("--stat-color", entry.color);
      rotor.appendChild(dot);
      setTimeout(() => dot.classList.add("stat-in"), 300 + i * 60);
      return { ...n, x: xy.x, y: xy.y, el: dot };
    });
    drawLines(nodes, entry.color, entry.pathType);
    makeDraggable(nodes, entry);
  }

  /* ---------- DRAGGING ---------- */
  function makeDraggable(nodes, entry) {
    let dragging = null;

    const onMove = (e) => {
      if (!dragging) return;
      const rect = rotor.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const dx = x - CENTER.x;
      const dy = y - CENTER.y;

      const dist = Math.sqrt(dx * dx + dy * dy);
      const maxR = canvas.width / 2 - 8;
      const scale = dist > maxR ? maxR / dist : 1;
      const nx = CENTER.x + dx * scale;
      const ny = CENTER.y + dy * scale;

      dragging.el.style.left = `${nx - 7.5}px`;
      dragging.el.style.top  = `${ny - 7.5}px`;
      dragging.x = nx;
      dragging.y = ny;
      drawLines(nodes, entry.color, entry.pathType);
    };

    const onUp = () => {
      dragging = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };

    nodes.forEach((n) => {
      n.el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        dragging = n;
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });
  }

  /* ---------- CLICK HANDLERS (smooth spin) ---------- */
  const clickTargets = document.querySelectorAll(".patch[data-skill], .trait[data-skill]");
  let animating = false;

  clickTargets.forEach((el) => {
    el.addEventListener("click", () => {
      if (animating) return;
      const key = el.dataset.skill;
      const entry = SKILL_MAP[key];
      if (!entry) return;

      animating = true;
      clickTargets.forEach((c) => c.classList.remove("active"));
      el.classList.add("active");

      // Render first, then smooth spin
      renderConstellation(entry);
      rotor.style.transition = "transform 1.6s ease-out";
      rotor.style.transform = `rotate(${entry.rotation}deg)`;

      grid.classList.remove("ripple");
      void grid.offsetWidth;
      grid.classList.add("ripple");

      infoPanel.style.display = "flex";
      infoPanel.style.opacity = "0";
      infoPanel.innerHTML = `<h4>${entry.title}</h4><p>${entry.desc}</p>`;
      setTimeout(() => (infoPanel.style.opacity = "1"), 250);

      setTimeout(() => (animating = false), 1600);
    });
  });

  // Auto-init
  const firstSkill = document.querySelector(".patch[data-skill]");
  if (firstSkill) firstSkill.click();

  // Responsive canvas
  window.addEventListener("resize", () => {
    canvas.width  = rotor.offsetWidth || 330;
    canvas.height = rotor.offsetHeight || 330;
    CENTER = { x: canvas.width / 2, y: canvas.height / 2 };
    const active = document.querySelector(".patch.active[data-skill], .trait.active[data-skill]");
    if (active) {
      const key = active.dataset.skill;
      const entry = SKILL_MAP[key];
      if (entry) renderConstellation(entry);
    }
  });
});
