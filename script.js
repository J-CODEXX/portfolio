/* =====================================================================
   PORTFOLIO INTERACTIONS (Vanilla JS — Zero Dependencies)
   1. One-time scroll-triggered section reveals (IntersectionObserver)
   2. Hero interactive particle field (Canvas 2D)
   3. Scroll-linked 3D wireframe cube (CSS 3D transforms)
   4. Vertical sticky project card deck (desktop only, >= 860px)

   Accessibility guarantees:
   - Respects prefers-reduced-motion: reduce (all motion disabled).
   - Keeps all content visible & navigable if JS is disabled.
   - No custom cursor, no scroll hijacking on mobile or touch devices.
   ===================================================================== */
(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  // Bail out cleanly so all sections stay immediately visible & static.
  if (prefersReducedMotion) {
    return;
  }

  /* -------------------------------------------------------------------
     1. ONE-TIME SECTION REVEALS
     ------------------------------------------------------------------- */
  if ("IntersectionObserver" in window) {
    const revealTargets = document.querySelectorAll("[data-reveal]");
    if (revealTargets.length) {
      document.documentElement.classList.add("js-reveal-enabled");

      const observer = new IntersectionObserver(
        (entries, currentObserver) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) {
              return;
            }
            entry.target.classList.add("is-visible");
            currentObserver.unobserve(entry.target);
          });
        },
        {
          threshold: 0.08,
          rootMargin: "0px 0px -32px 0px"
        }
      );

      revealTargets.forEach((section) => observer.observe(section));
    }
  }

  /* -------------------------------------------------------------------
     2. HERO INTERACTIVE PARTICLE FIELD (Canvas 2D)
     Subtle cloud-node dot network in Charcoal & Vivid Orange that
     scatters gently around the cursor and springs back to its grid.
     ------------------------------------------------------------------- */
  function initHeroParticles() {
    const canvas = document.getElementById("hero-particles");
    const hero = document.getElementById("home");
    if (!canvas || !hero) {
      return;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    const pointer = { x: -9999, y: -9999, active: false };
    let particles = [];
    let width = 0;
    let height = 0;
    let rafId = null;
    let isHeroVisible = true;

    function buildParticles() {
      const rect = hero.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 640 ? 64 : 58;
      particles = [];

      for (let y = spacing * 0.5; y < height; y += spacing) {
        for (let x = spacing * 0.5; x < width; x += spacing) {
          const jitterX = (Math.random() - 0.5) * 18;
          const jitterY = (Math.random() - 0.5) * 18;
          const isAccent = Math.random() < 0.14;
          particles.push({
            homeX: x + jitterX,
            homeY: y + jitterY,
            x: x + jitterX,
            y: y + jitterY,
            vx: 0,
            vy: 0,
            radius: isAccent ? 2.6 : 1.7,
            accent: isAccent
          });
        }
      }
    }

    function drawFrame() {
      if (!isHeroVisible) {
        rafId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      const repelRadius = 115;
      const linkDist = 78;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < repelRadius && dist > 0.01) {
            const force = (1 - dist / repelRadius) * 2.2;
            p.vx += (dx / dist) * force;
            p.vy += (dy / dist) * force;
          }
        }

        // Spring back toward home position with smooth damping
        p.vx += (p.homeX - p.x) * 0.055;
        p.vy += (p.homeY - p.y) * 0.055;
        p.vx *= 0.84;
        p.vy *= 0.84;
        p.x += p.vx;
        p.y += p.vy;
      }

      // Subtle connector lines between nearby displaced or close nodes
      ctx.lineWidth = 0.8;
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          if (Math.abs(dx) > linkDist || Math.abs(dy) > linkDist) {
            continue;
          }
          const dist = Math.hypot(dx, dy);
          if (dist < linkDist) {
            const alpha = (1 - dist / linkDist) * 0.14;
            ctx.strokeStyle =
              a.accent || b.accent
                ? `rgba(255, 107, 0, ${alpha * 1.8})`
                : `rgba(28, 28, 28, ${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw dots
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        ctx.fillStyle = p.accent
          ? "rgba(255, 107, 0, 0.72)"
          : "rgba(28, 28, 28, 0.28)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(drawFrame);
    }

    function startLoop() {
      if (!rafId && isHeroVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    });

    hero.addEventListener("pointerleave", () => {
      pointer.active = false;
    });

    if ("IntersectionObserver" in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        isHeroVisible = entries[0].isIntersecting;
        startLoop();
      });
      heroObserver.observe(hero);
    }

    window.addEventListener("resize", () => {
      buildParticles();
      startLoop();
    });

    buildParticles();
    startLoop();
  }

  /* -------------------------------------------------------------------
     3. SCROLL-LINKED 3D WIREFRAME CUBE
     Rotates and gently separates its faces as the page scrolls.
     ------------------------------------------------------------------- */
  function initScrollCube() {
    const cube = document.getElementById("scroll-cube");
    if (!cube) {
      return;
    }

    let ticking = false;

    function updateCube() {
      ticking = false;
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      const rotateX = -24 + progress * 300;
      const rotateY = 32 + progress * 420;
      // Gently expand the wireframe faces near mid-page, then reassemble
      const explode = Math.sin(progress * Math.PI) * 14;

      cube.style.transform = `rotateX(${rotateX.toFixed(1)}deg) rotateY(${rotateY.toFixed(1)}deg)`;
      cube.style.setProperty("--explode", `${explode.toFixed(1)}px`);
    }

    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          window.requestAnimationFrame(updateCube);
        }
      },
      { passive: true }
    );

    updateCube();
  }

  /* -------------------------------------------------------------------
     4. VERTICAL STICKY PROJECT CARD DECK (Zero Horizontal Scroll)
     - On desktop (>= 860px), each project card sticks below the
       previous card with a staggered top offset like stacked folders.
     - As the next card scrolls up over it, the buried card subtly
       scales down and softens in opacity for tactile 3D depth.
     - Auto-generates clickable chapter chips to jump vertically.
     - Falls back to a normal vertical list on mobile / reduced-motion.
     ------------------------------------------------------------------- */
  function initProjectStack() {
    const stack = document.getElementById("projects-grid");
    const rail = document.getElementById("gallery-rail");

    if (!stack) {
      return;
    }

    const mediaQuery = window.matchMedia("(min-width: 860px)");
    const cards = Array.from(stack.querySelectorAll(".project-card"));
    const chips = [];
    let isActive = false;
    let rafId = null;

    function formatIndex(num) {
      return String(num).padStart(2, "0");
    }

    // Store natural (un-stuck) vertical positions for smooth jump links
    let cardOffsets = [];

    function cacheOffsets() {
      const wasActive = isActive;
      document.documentElement.classList.remove("js-stack-enabled");
      cards.forEach((card) => {
        card.style.transform = "";
        card.style.opacity = "";
      });
      cardOffsets = cards.map(
        (card) => card.getBoundingClientRect().top + window.scrollY
      );
      if (wasActive) {
        document.documentElement.classList.add("js-stack-enabled");
      }
    }

    function scrollToCard(index) {
      const targetTop = cardOffsets[index];
      if (typeof targetTop !== "number") {
        return;
      }
      window.scrollTo({
        top: Math.max(0, targetTop - (132 + index * 14)),
        behavior: "smooth"
      });
    }

    function buildRail() {
      if (!rail) {
        return;
      }
      rail.innerHTML = "";
      chips.length = 0;

      cards.forEach((card, index) => {
        card.style.setProperty("--stack-index", String(index));
        const heading = card.querySelector(".project-title");
        const shortName = heading
          ? heading.textContent.trim().split(" ").slice(0, 2).join(" ")
          : `Project ${index + 1}`;
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "gallery-chip";
        btn.innerHTML = `<span>${formatIndex(index + 1)}</span> ${shortName}`;
        btn.addEventListener("click", () => scrollToCard(index));
        rail.appendChild(btn);
        chips.push(btn);
      });
    }

    function updateStack() {
      rafId = null;
      if (!isActive) {
        return;
      }

      let activeIdx = 0;

      cards.forEach((card, i) => {
        const stickyTop = 128 + i * 14;
        const rect = card.getBoundingClientRect();

        if (rect.top <= stickyTop + 40) {
          activeIdx = i;
        }

        // Measure how much the NEXT card has slid up over THIS card
        let coverProgress = 0;
        const nextCard = cards[i + 1];
        if (nextCard) {
          const nextRect = nextCard.getBoundingClientRect();
          const overlapStart = stickyTop + rect.height;
          const overlapEnd = 128 + (i + 1) * 14;
          if (nextRect.top < overlapStart) {
            coverProgress = Math.min(
              1,
              Math.max(0, (overlapStart - nextRect.top) / Math.max(1, overlapStart - overlapEnd))
            );
          }
        }

        const scale = 1 - coverProgress * 0.055;
        const opacity = 1 - coverProgress * 0.22;
        card.style.transform = `scale(${scale.toFixed(3)})`;
        card.style.opacity = opacity.toFixed(2);
      });

      cards.forEach((card, i) => card.classList.toggle("is-focused", i === activeIdx));
      chips.forEach((chip, i) => chip.classList.toggle("is-active", i === activeIdx));
    }

    function requestUpdate() {
      if (isActive && !rafId) {
        rafId = window.requestAnimationFrame(updateStack);
      }
    }

    function handleViewport() {
      if (!mediaQuery.matches || cards.length <= 1) {
        isActive = false;
        document.documentElement.classList.remove("js-stack-enabled");
        cards.forEach((card) => {
          card.style.transform = "";
          card.style.opacity = "";
          card.classList.remove("is-focused");
        });
        return;
      }

      isActive = true;
      cacheOffsets();
      document.documentElement.classList.add("js-stack-enabled");
      updateStack();
    }

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", handleViewport);
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener("change", handleViewport);
    }

    buildRail();
    handleViewport();
    window.addEventListener("load", handleViewport);
  }

  /* -------------------------------------------------------------------
     5. MAGNETIC PARALLAX & RANDOM GEOMETRIC SHUTTER MORPHING
     ------------------------------------------------------------------- */
  const portrait = document.getElementById("hero-portrait");
  if (portrait) {
    const shutter = portrait.querySelector(".shutter-frame");
    // 12 distinct 8-point polygons with deeper cuts so the Vivid Orange backdrop pops
    const shapes = [
      "polygon(18% 0%, 82% 0%, 100% 18%, 100% 82%, 82% 100%, 18% 100%, 0% 82%, 0% 18%)",     // Deep chamfered octagon
      "polygon(0% 14%, 50% 0%, 100% 14%, 88% 50%, 100% 86%, 50% 100%, 0% 86%, 12% 50%)",    // Editorial pinched shield
      "polygon(26% 0%, 100% 0%, 100% 50%, 100% 74%, 74% 100%, 0% 100%, 0% 50%, 0% 26%)",     // Bold diagonal slice
      "polygon(10% 10%, 50% 0%, 90% 10%, 100% 50%, 90% 90%, 50% 100%, 10% 90%, 0% 50%)",    // Faceted diamond-cut
      "polygon(0% 0%, 70% 0%, 100% 30%, 100% 100%, 30% 100%, 0% 70%, 0% 50%, 0% 25%)",      // Asymmetric architectural fold
      "polygon(50% 0%, 78% 14%, 100% 50%, 78% 86%, 50% 100%, 22% 86%, 0% 50%, 22% 14%)",    // Crisp compass diamond
      "polygon(0% 0%, 50% 12%, 100% 0%, 88% 50%, 100% 100%, 50% 88%, 0% 100%, 12% 50%)",    // Concave star-frame
      "polygon(22% 0%, 100% 10%, 92% 50%, 100% 90%, 78% 100%, 0% 90%, 8% 50%, 0% 10%)",      // Tilted parallelogram
      "polygon(14% 0%, 86% 0%, 100% 32%, 86% 68%, 74% 100%, 26% 100%, 14% 68%, 0% 32%)",    // Tapered crest
      "polygon(0% 22%, 34% 0%, 100% 0%, 100% 78%, 66% 100%, 0% 100%, 0% 60%, 0% 40%)",      // Offset twin-cut
      "polygon(28% 0%, 72% 0%, 100% 40%, 100% 100%, 72% 100%, 28% 100%, 0% 100%, 0% 40%)",   // Architectural arch-cut
      "polygon(8% 0%, 92% 0%, 100% 8%, 84% 50%, 100% 92%, 92% 100%, 8% 100%, 0% 92%)"        // Notched ribbon frame
    ];
    let lastShape = -1;

    function applyRandomShape() {
      if (!shutter || portrait.matches(":hover")) {
        return;
      }
      let next = Math.floor(Math.random() * shapes.length);
      if (next === lastShape) {
        next = (next + 1 + Math.floor(Math.random() * (shapes.length - 1))) % shapes.length;
      }
      lastShape = next;
      shutter.style.clipPath = shapes[next];
    }

    portrait.addEventListener("pointermove", (e) => {
      const r = portrait.getBoundingClientRect();
      portrait.style.setProperty("--px", `${(((e.clientX - r.left) / r.width - 0.5) * 14).toFixed(1)}px`);
      portrait.style.setProperty("--py", `${(((e.clientY - r.top) / r.height - 0.5) * 14).toFixed(1)}px`);
    });
    portrait.addEventListener("pointerleave", () => {
      portrait.style.setProperty("--px", "0px");
      portrait.style.setProperty("--py", "0px");
    });

    if (shutter) {
      shutter.addEventListener("animationend", () => {
        shutter.style.animation = "none";
        window.setTimeout(applyRandomShape, 1400);
      }, { once: true });

      window.setInterval(applyRandomShape, 2600);
    }
  }

  initHeroParticles();
  initScrollCube();
  initProjectStack();
})();
