/* ============================================================
   SKILLS.JS — Dojo Rank Dashboard v7.6
   ------------------------------------------------------------
   • Tag filter + patch shimmer (unchanged)
   • Stargate reconfiguration WHILE spinning
   • Nodes fade/move in-flight (not post-spin)
   • Smoother timing chain + easing
   • Dynamic constellation rendering w/ color & path type
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- TAG FILTER (unchanged) ---------- */
  const filters = document.querySelectorAll(".tag-filter");
  const tags = document.querySelectorAll(".tag");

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
      const selected = btn.dataset.filter;
      filters.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilter(selected);
    });
  });

  const defaultBtn = document.querySelector('.tag-filter[data-filter="all"]');
  if (defaultBtn) defaultBtn.classList.add("active");
  tags.forEach((t) => { t.style.display = "inline-flex"; t.classList.add("show"); });

  /* ---------- PATCH SHIMMER ---------- */
  const patches = document.querySelectorAll(".patch");
  patches.forEach((patch) => {
    patch.addEventListener("mouseenter", () => {
      const shine = document.createElement("span");
      shine.className = "patch-shine";
      patch.appendChild(shine);
      requestAnimationFrame(() => (shine.style.transform = "translateX(140%)"));
      setTimeout(() => shine.remove(), 1100);
    });
  });

  /* ---------- CONSTELLATION CORE ---------- */
  const grid = document.querySelector(".stats-grid");
  const rotor = grid ? grid.querySelector(".stats-rotor") : null;
  if (!grid || !rotor) return;

  const canvas = document.createElement("canvas");
  canvas.width = rotor.offsetWidth;
  canvas.height = rotor.offsetHeight;
  canvas.className = "stats-links";
  rotor.appendChild(canvas);
  const ctx = canvas.getContext("2d");

  const infoPanel = document.createElement("div");
  infoPanel.className = "stat-desc-bubble";
  infoPanel.style.display = "none";
  grid.appendChild(infoPanel);

  const CENTER = { x: 165, y: 165 };
  const polarToXY = (angle, radius) => {
    const rad = (angle - 90) * (Math.PI / 180);
    return {
      x: CENTER.x + radius * Math.cos(rad),
      y: CENTER.y + radius * Math.sin(rad),
    };
  };

/* ---------- SKILL CONSTELLATION DATA ---------- */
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
    desc: "Guides others by example — transforming technical challenges into teachable moments.",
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
  function drawLines(entry) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const pts = entry.nodes.map((n) => polarToXY(n.angle, n.radius));
    ctx.strokeStyle = entry.color;
    ctx.lineWidth = 1.4;

    for (let i = 0; i < pts.length - 1; i++) {
      ctx.beginPath();
      ctx.moveTo(pts[i].x, pts[i].y);
      ctx.lineTo(pts[i + 1].x, pts[i + 1].y);
      ctx.stroke();
    }

    if (entry.pathType === "loop" && pts.length > 2) {
      ctx.beginPath();
      ctx.moveTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.lineTo(pts[0].x, pts[0].y);
      ctx.stroke();
    }
  }

  /* ---------- RENDER CONSTELLATION ---------- */
  function renderConstellation(entry) {
    // remove previous
    const oldNodes = rotor.querySelectorAll(".stat");
    oldNodes.forEach((n) => n.classList.add("stat-out"));
    setTimeout(() => oldNodes.forEach((n) => n.remove()), 400);

    // build new nodes mid-spin
    entry.nodes.forEach((node, i) => {
      const dot = document.createElement("div");
      dot.className = "stat";
      const xy = polarToXY(node.angle, node.radius);
      dot.style.left = xy.x - 7.5 + "px";
      dot.style.top = xy.y - 7.5 + "px";
      dot.style.setProperty("--stat-color", entry.color);
      rotor.appendChild(dot);

      // stagger entry so they appear mid-flight
      setTimeout(() => dot.classList.add("stat-in"), 300 + i * 60);
    });

    drawLines(entry);
  }

  /* ---------- CLICK HANDLERS ---------- */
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

      // spin start
      rotor.classList.remove("spin-anim");
      void rotor.offsetWidth;
      rotor.classList.add("spin-anim");
      rotor.style.transform = `rotate(${entry.rotation}deg)`;

      // ripple
      grid.classList.remove("ripple");
      void grid.offsetWidth;
      grid.classList.add("ripple");

      // start reconfiguring DURING spin
      setTimeout(() => renderConstellation(entry), 300);

      // info panel
      infoPanel.style.display = "flex";
      infoPanel.style.opacity = "0";
      infoPanel.innerHTML = `<h4>${entry.title}</h4><p>${entry.desc}</p>`;

      setTimeout(() => {
        infoPanel.style.opacity = "1";
        animating = false;
      }, 1400);
    });
  });

  // init
  const firstSkill = document.querySelector(".patch[data-skill]");
  if (firstSkill) firstSkill.click();

  window.addEventListener("resize", () => {
    canvas.width = rotor.offsetWidth;
    canvas.height = rotor.offsetHeight;
  });
});
