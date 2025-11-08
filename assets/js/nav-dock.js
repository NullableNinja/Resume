/* ============================================================
   PAPER-FU NAV DOCK v4.4 — Hero Flip + Elastic Dock Edition
   ------------------------------------------------------------
   • Adds Home/About nav → Hero flip control
   • Keeps Contact terminal trigger fix
   • Smooth scroll, magnify, and elastic dock behavior
   • JS only toggles body.scrolled / body.stuck (CSS owns motion)
   ============================================================ */
document.addEventListener("DOMContentLoaded", () => {
  const nav = document.getElementById("pf-navbar");
  if (!nav) return;

  const glow = nav.querySelector(".dock-glow");
  const links = Array.from(nav.querySelectorAll(".nav-links a"));
  const body = document.body;
  const contactLauncher = document.getElementById("contact-launcher");
  const flipContainer = document.querySelector(".flip-container");

  /* ------------------------------------------------------------
     Smooth Scroll + Special Links
     ------------------------------------------------------------ */
  links.forEach(link => {
    link.addEventListener("click", e => {
      const id = link.getAttribute("href");
      if (!id) return;
      e.preventDefault();

      // --- CONTACT HANDLER ---
      if (id === "#contact") {
        if (contactLauncher) contactLauncher.click();
        setActive(link);
        return;
      }

      // --- HERO FLIP HANDLER ---
      if (id === "#home" || id === "#about") {
        if (!flipContainer) return;

        if (id === "#home") {
          flipContainer.classList.remove("flipped"); // Show front
        } else if (id === "#about") {
          flipContainer.classList.add("flipped"); // Show back
        }
        setActive(link);
        return;
      }

      // --- NORMAL SCROLL BEHAVIOR ---
      document.querySelector(id)?.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
      setActive(link);
    });
  });

  /* ------------------------------------------------------------
     Active Highlight Logic (scroll-based for non-hero sections)
     ------------------------------------------------------------ */
  const sections = links
    .map(l => document.querySelector(l.getAttribute("href")))
    .filter(Boolean)
    .filter(s => !["contact", "home", "about"].includes(s.id));

  function updateActive() {
    const y = window.scrollY + window.innerHeight / 3;
    for (const s of sections) {
      if (s.offsetTop <= y && s.offsetTop + s.offsetHeight > y) {
        const a = nav.querySelector(`.nav-links a[href="#${s.id}"]`);
        if (a) setActive(a);
        return;
      }
    }
  }
  window.addEventListener("scroll", updateActive, { passive: true });

  /* ------------------------------------------------------------
     Helper: Set active class manually
     ------------------------------------------------------------ */
  function setActive(activeLink) {
    links.forEach(l => l.classList.remove("active"));
    if (activeLink) activeLink.classList.add("active");
  }

  /* ------------------------------------------------------------
     Ambient Glow Follower
     ------------------------------------------------------------ */
  nav.addEventListener("mousemove", e => {
    const r = nav.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    glow.style.transform = `translate(${x}px, ${y}px)`;
    glow.style.opacity = 0.4;
  });
  nav.addEventListener("mouseleave", () => (glow.style.opacity = 0.18));

  /* ------------------------------------------------------------
     rAF Magnify Animation
     ------------------------------------------------------------ */
  const radius = 120;
  const maxScale = 1.28;
  let mouseX = null;
  let rafId = null;

  function animate() {
    const rects = links.map(l => l.getBoundingClientRect());
    rects.forEach((rect, i) => {
      const cx = rect.left + rect.width / 2;
      const dist = mouseX === null ? Infinity : Math.abs(mouseX - cx);
      const t = Math.max(0, 1 - dist / radius);
      const scale = 1 + (maxScale - 1) * t;
      links[i].style.transform = `scale(${scale})`;
      links[i].style.zIndex = t > 0.01 ? 2 : 1;
    });
    rafId = requestAnimationFrame(animate);
  }

  nav.addEventListener("mousemove", e => {
    mouseX = e.clientX;
    if (!rafId) rafId = requestAnimationFrame(animate);
  });
  nav.addEventListener("mouseleave", () => {
    mouseX = null;
    cancelAnimationFrame(rafId);
    rafId = null;
    links.forEach(l => {
      l.style.transform = "scale(1)";
      l.style.zIndex = 1;
    });
  });

  /* ------------------------------------------------------------
     Scroll-To-Stick + Compress Behavior + Bounce Trigger
     ------------------------------------------------------------ */
  let wasStuck = false;

  const handleScrollCompression = () => {
    const scrollY = body.scrollTop || document.documentElement.scrollTop;

    if (scrollY <= 10) {
      body.classList.remove("scrolled", "stuck");
      nav.style.position = "absolute";
      nav.style.top = "24px";
      wasStuck = false;
      nav.classList.remove("pf-bounce");
      return;
    }

    nav.style.position = "fixed";

    if (scrollY > 100) {
      body.classList.add("stuck", "scrolled");
    } else if (scrollY > 20) {
      body.classList.add("scrolled");
      body.classList.remove("stuck");
    } else {
      body.classList.remove("scrolled", "stuck");
    }

    const isStuck = body.classList.contains("stuck");

    // Just crossed into "stuck" → play bounce once
    if (isStuck && !wasStuck) {
      nav.classList.remove("pf-bounce"); // reset
      void nav.offsetWidth;              // force reflow
      nav.classList.add("pf-bounce");
    }

    wasStuck = isStuck;
  };

  body.addEventListener("scroll", handleScrollCompression, { passive: true });
  handleScrollCompression();
});
