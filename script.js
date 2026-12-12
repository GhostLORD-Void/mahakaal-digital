(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Open navigation");
      navigation.classList.remove("is-open");
    };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
      navigation.classList.toggle("is-open", open);
    });
    $$("a", navigation).forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && navigation.classList.contains("is-open")) {
        closeMenu();
        menuButton.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 700) closeMenu();
    }, { passive: true });
  }

  const progress = $(".scroll-progress span");
  const header = $(".header");
  let scrollQueued = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const amount = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    if (progress) progress.style.width = amount + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 18);
    scrollQueued = false;
  };
  window.addEventListener("scroll", () => {
    if (scrollQueued) return;
    scrollQueued = true;
    window.requestAnimationFrame(updateScroll);
  }, { passive: true });
  updateScroll();

  const revealItems = $$(".reveal");
  if (!reduceMotion.matches && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -32px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const navLinks = $$("#site-nav a[href^='#']");
  const sections = navLinks.map(link => $(link.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.getAttribute("href") === "#" + entry.target.id) link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-38% 0px -52% 0px", threshold: 0 });
    sections.forEach(section => navObserver.observe(section));
  }

  const copyButton = $(".copy-handle");
  const copyFeedback = $(".copy-feedback");
  if (copyButton && copyFeedback) {
    copyButton.addEventListener("click", async () => {
      const value = copyButton.dataset.copy || "";
      try {
        if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
        await navigator.clipboard.writeText(value);
        copyFeedback.textContent = "GitHub handle copied.";
      } catch {
        copyFeedback.textContent = "Copy unavailable here — use @GhostLORD-Void on GitHub.";
      }
    });
  }

  // Pointer-driven depth is desktop-only and disabled for reduced-motion users.
  if (!reduceMotion.matches && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const hero = $(".hero");
    if (hero) {
      let pointerFrame = 0;
      hero.addEventListener("pointermove", event => {
        if (pointerFrame) return;
        pointerFrame = window.requestAnimationFrame(() => {
          const rect = hero.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - .5;
          const y = (event.clientY - rect.top) / rect.height - .5;
          hero.style.setProperty("--pointer-x", (x * -14).toFixed(1) + "px");
          hero.style.setProperty("--pointer-y", (y * -10).toFixed(1) + "px");
          pointerFrame = 0;
        });
      }, { passive: true });
      hero.addEventListener("pointerleave", () => {
        hero.style.setProperty("--pointer-x", "0px");
        hero.style.setProperty("--pointer-y", "0px");
      }, { passive: true });
    }
    $$(".featured-project, .cap-card, .journal-inner").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--glow-x", (event.clientX - rect.left) + "px");
        card.style.setProperty("--glow-y", (event.clientY - rect.top) + "px");
      }, { passive: true });
    });
  }


  // Live public GitHub profile telemetry. Gracefully retains placeholders on API failure.
  const statNodes = $$('[data-github-stat]');
  const updatedNode = $('[data-github-updated]');
  if (statNodes.length) {
    fetch('https://api.github.com/users/GhostLORD-Void', { headers: { Accept: 'application/vnd.github+json' } })
      .then(response => { if (!response.ok) throw new Error('GitHub API ' + response.status); return response.json(); })
      .then(profile => {
        statNodes.forEach(node => {
          const key = node.dataset.githubStat;
          const value = Number(profile[key]);
          if (Number.isFinite(value)) node.textContent = value.toLocaleString();
        });
        if (updatedNode) updatedNode.textContent = 'UPDATED ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      })
      .catch(() => { if (updatedNode) updatedNode.textContent = 'LIVE DATA TEMPORARILY UNAVAILABLE'; });
  }
})();
