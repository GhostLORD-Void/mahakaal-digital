(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const year = $("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  const menuButton = $(".menu-toggle");
  const navigation = $("#primary-navigation");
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
      if (window.innerWidth > 640) closeMenu();
    }, { passive: true });
  }

  const progress = $(".reading-progress span");
  const header = $(".site-header");
  const topButton = $(".back-to-top");
  let scrollPending = false;
  const updateScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const percent = max > 0 ? Math.min(100, Math.max(0, window.scrollY / max * 100)) : 0;
    if (progress) progress.style.width = percent + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 20);
    if (topButton) topButton.classList.toggle("is-visible", window.scrollY > 500);
    scrollPending = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollPending) {
      scrollPending = true;
      window.requestAnimationFrame(updateScroll);
    }
  }, { passive: true });
  updateScroll();
  topButton?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "auto" : "smooth" }));

  const revealItems = $$(".reveal");
  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-motion");
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    revealItems.forEach(item => revealObserver.observe(item));
  } else {
    revealItems.forEach(item => item.classList.add("is-visible"));
  }

  const navLinks = $$("#primary-navigation a[href^='#']");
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

  reducedMotion.addEventListener?.("change", event => {
    if (!event.matches) return;
    document.documentElement.classList.remove("js-motion");
    revealItems.forEach(item => item.classList.add("is-visible"));
  });
})();