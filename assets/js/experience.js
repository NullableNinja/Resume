/* ============================================================
   EXPERIENCE.JS v3.4 — Stacked Timeline Controller (Fixed)
   ------------------------------------------------------------
   • Filters sandboxed
   • Next / Reset with keyboard support
   • Eye toggle persisted
   • Auto-counts layers (no data-max needed)
   • Smooth stack height sync (no growth creep)
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- DOM ---------- */
  const filterBtns = document.querySelectorAll(".exp-filter-btn");
  const items = document.querySelectorAll("#experience .timeline-item");
  const STORAGE_KEY = "paperfu_experience_visibility_v3";

  /* ---------- Visibility persistence ---------- */
  const vis = load();
  items.forEach(item => {
    const key = keyOf(item);
    if (vis[key] === false) hideItem(item, false);
  });

  /* ---------- Filters (sandboxed) ---------- */
  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      applyFilter(btn.dataset.filter);
    });
  });

  function applyFilter(filter) {
    items.forEach(item => {
      const cats = (item.dataset.category || "").split(" ");
      const match = (filter === "all") || cats.includes(filter);
      item.style.display = match && !item.classList.contains("hidden") ? "block" : "none";
    });
  }

  /* ---------- Actions: eye / next / reset ---------- */
  document.querySelector("#experience").addEventListener("click", (e) => {
    const eye   = e.target.closest(".exp-eye");
    const next  = e.target.closest(".exp-next");
    const reset = e.target.closest(".exp-reset");

    if (eye) {
      const item = eye.closest(".timeline-item");
      const nowHidden = item.classList.toggle("hidden");
      item.style.display = nowHidden ? "none" : "block";
      vis[keyOf(item)] = !nowHidden;
      save(vis);
      return;
    }

    if (next) {
      const item = next.closest(".timeline-item.has-stack");
      if (item) {
        advanceLayer(item);
        setTimeout(() => syncStackHeight(item), 400);
      }
      return;
    }

    if (reset) {
      const item = reset.closest(".timeline-item.has-stack");
      if (item) {
        setLayer(item, 1);
        setTimeout(() => syncStackHeight(item), 400);
      }
      return;
    }
  });

  /* ---------- Keyboard support ---------- */
  items.forEach(item => {
    item.tabIndex = 0;
    item.addEventListener("keydown", (ev) => {
      if (ev.code === "Enter" || ev.code === "Space") {
        if (item.classList.contains("has-stack")) {
          advanceLayer(item);
          setTimeout(() => syncStackHeight(item), 400);
          ev.preventDefault();
        }
      }
      if (ev.code === "KeyR") {
        setLayer(item, 1);
        setTimeout(() => syncStackHeight(item), 400);
      }
    });
  });

  /* ---------- Stack init ---------- */
  document.querySelectorAll(".timeline-item.has-stack").forEach(item => {
    // Derive max layer count once
    item.dataset.max = String(item.querySelectorAll(".stack-layer").length || 1);

    // Clear classes and apply initial layer
    item.querySelectorAll(".stack-layer").forEach(l => l.classList.remove("peek", "is-active"));
    const step = clamp(parseInt(item.dataset.step || "1", 10), 1, parseInt(item.dataset.max, 10));
    setLayer(item, step);
    requestAnimationFrame(() => syncStackHeight(item));
  });

  /* ---------- Layer helpers ---------- */
  function advanceLayer(item) {
    const max  = parseInt(item.dataset.max || "1", 10) || 1;
    let step   = parseInt(item.dataset.step || "1", 10) || 1;
    step = step >= max ? 1 : step + 1;
    setLayer(item, step, true);
  }

  function setLayer(item, step, animate=false) {
    const layers = item.querySelectorAll(".stack-layer");
    const max    = parseInt(item.dataset.max || layers.length || "1", 10);
    step = clamp(step, 1, max);
    item.dataset.step = String(step);

    layers.forEach(layer => {
      const n = parseInt(layer.dataset.layer, 10);
      layer.classList.remove("is-active","is-advancing","peek");
      layer.hidden = (n !== step);
      if (n === step) {
        layer.classList.add("is-active");
        if (animate) {
          layer.classList.add("is-advancing");
          setTimeout(()=>layer.classList.remove("is-advancing"), 350);
        }
      } else if (n > step) {
        layer.hidden = false;          // show future layers as peek
        layer.classList.add("peek");
      }
    });
  }

  /* ---------- Utilities ---------- */
  function keyOf(item) {
    const title = item.querySelector(".timeline-title")?.textContent?.trim() || "unknown";
    return `itm:${title}`;
  }
  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {}; } catch { return {}; }
  }
  function save(obj) { localStorage.setItem(STORAGE_KEY, JSON.stringify(obj)); }
  function hideItem(item, persist=true) {
    item.classList.add("hidden"); item.style.display = "none";
    if (persist) { vis[keyOf(item)] = false; save(vis); }
  }
  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }

  /* Default filter: All */
  const allBtn = document.querySelector('.exp-filter-btn[data-filter="all"]');
  if (allBtn) allBtn.click();

  /* ---------- Height sync ---------- */
  function syncStackHeight(stack) {
    const active = stack.querySelector(".stack-layer.is-active");
    if (!active) return;
    stack.style.height = "auto";
    stack.style.height = (active.scrollHeight + 20) + "px"; // small buffer
  }
  window.addEventListener("resize", () => {
    document.querySelectorAll(".timeline-item.has-stack").forEach(syncStackHeight);
  });
});
