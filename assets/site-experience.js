(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const topbar = document.querySelector(".topbar");
  const revealSelector = "[data-reveal]";

  function observeReveals(root = document) {
    const elements = root.querySelectorAll(revealSelector);
    if (!elements.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      elements.forEach((element) => element.classList.add("is-visible"));
      return;
    }

    if (!window.__ffsRevealObserver) {
      window.__ffsRevealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -42px 0px" });
    }

    elements.forEach((element) => {
      if (element.dataset.revealObserved) return;
      element.dataset.revealObserved = "true";
      window.__ffsRevealObserver.observe(element);
    });
  }

  window.siteExperience = { observe: observeReveals };

  if (!reduceMotion) document.documentElement.classList.add("motion-ready");
  observeReveals();

  if (topbar) {
    let ticking = false;
    const updateHeader = () => {
      topbar.classList.toggle("is-scrolled", window.scrollY > 16);
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateHeader);
    }, { passive: true });
    updateHeader();
  }

  // Keep the current year correct without requiring another data request.
  document.querySelectorAll("[data-current-year]").forEach((node) => {
    node.textContent = String(new Date().getFullYear());
  });

  // Pointer tilt is intentionally tiny and desktop-only; touch users get no extra work.
  const heroArt = document.querySelector(".hero-art");
  if (heroArt && !reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    heroArt.addEventListener("pointermove", (event) => {
      const rect = heroArt.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      heroArt.style.setProperty("--pointer-x", (Math.max(-1, Math.min(1, x)) * 2).toFixed(2) + "deg");
      heroArt.style.setProperty("--pointer-y", (Math.max(-1, Math.min(1, y)) * 2).toFixed(2) + "deg");
    }, { passive: true });
    heroArt.addEventListener("pointerleave", () => {
      heroArt.style.setProperty("--pointer-x", "0deg");
      heroArt.style.setProperty("--pointer-y", "0deg");
    }, { passive: true });
  }
})();