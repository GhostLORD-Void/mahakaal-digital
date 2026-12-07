(() => {
  "use strict";

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = () => motionQuery.matches;
  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Accessible mobile navigation.
  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  if (menuButton && navigation) {
    const closeMenu = () => {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    };
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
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
      if (window.innerWidth > 760) closeMenu();
    }, { passive: true });
  }

  // Reading progress, compact header state and back-to-top.
  const progressBar = $(".scroll-progress span");
  const header = $(".site-header");
  const backToTop = $(".back-to-top");
  let scrollTicking = false;
  function updateScrollUI() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
    if (progressBar) progressBar.style.width = Math.min(100, Math.max(0, progress)) + "%";
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
    if (backToTop) backToTop.classList.toggle("is-visible", window.scrollY > 600);
    scrollTicking = false;
  }
  window.addEventListener("scroll", () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();
  backToTop?.addEventListener("click", () => {
    if (window.lenisInstance && !reduced()) window.lenisInstance.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: reduced() ? "instant" : "smooth" });
  });

  // Active navigation state, with no scroll polling.
  const navLinks = $$("#site-nav a[href^='#']");
  const navSections = navLinks.map(link => $(link.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window && navSections.length) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => {
          if (link.getAttribute("href") === "#" + entry.target.id) {
            link.setAttribute("aria-current", "location");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px", threshold: 0 });
    navSections.forEach(section => sectionObserver.observe(section));
  }

  // AOS: content stays visible if the CDN is unavailable or motion is reduced.
  if (!reduced() && window.AOS) {
    window.AOS.init({
      once: true,
      duration: 700,
      easing: "ease-out-cubic",
      offset: 64,
      disable: () => reduced()
    });
    document.body.classList.add("aos-ready");
  }

  let lenis = null;
  let tickerCallback = null;
  let processTimeline = null;

  // Lenis is synchronized with GSAP's single animation clock.
  if (!reduced() && window.Lenis && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    lenis = new window.Lenis({
      autoRaf: false,
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
      anchors: true,
      respectReducedMotion: true
    });
    window.lenisInstance = lenis;
    lenis.on("scroll", window.ScrollTrigger.update);
    tickerCallback = time => lenis.raf(time * 1000);
    window.gsap.ticker.add(tickerCallback);
    window.gsap.ticker.lagSmoothing(0);
  }

  // Pinned process narrative on desktop; natural document flow on touch screens.
  function setupProcess() {
    const section = $(".section-process");
    const track = $(".process-track");
    const steps = $$(".process-step");
    const progress = $(".process-progress span");
    if (reduced() || !section || !track || steps.length !== 4 ||
        !window.gsap || !window.ScrollTrigger ||
        !window.matchMedia("(min-width: 761px)").matches) return;

    window.gsap.registerPlugin(window.ScrollTrigger);
    processTimeline = window.gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top+=86",
        end: "+=1700",
        pin: section,
        pinSpacing: true,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true
      },
      onUpdate: self => {
        const active = Math.min(3, Math.floor(self.progress * 4));
        steps.forEach((step, index) => step.classList.toggle("is-active", index === active));
      }
    });

    steps.forEach((step, index) => {
      processTimeline.to(step, {
        opacity: 1,
        borderTopColor: "rgba(215,155,67,.8)",
        duration: 0.7,
        ease: "none"
      }, index * 0.85);
      if (progress) {
        processTimeline.to(progress, {
          width: ((index + 1) * 25) + "%",
          duration: 0.7,
          ease: "none"
        }, index * 0.85);
      }
    });
    window.addEventListener("load", () => window.ScrollTrigger.refresh(), { once: true });
  }
  setupProcess();

  // Lazy-load the 3D hero only when needed; CSS remains the fallback.
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = () => reject(new Error("Unable to load visual effect"));
      document.head.appendChild(script);
    });
  }

  let vantaStarted = false;
  async function initVanta() {
    const hero = $("#hero-atmosphere");
    if (!hero || reduced() || vantaStarted || navigator.connection?.saveData) return;
    vantaStarted = true;
    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js");
      if (reduced()) return;
      await loadScript("https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.dots.min.js");
      if (reduced() || !window.VANTA?.DOTS || !window.THREE) return;
      window.mahakaalVanta = window.VANTA.DOTS({
        el: hero,
        THREE: window.THREE,
        color: 0xc8782b,
        color2: 0x49200c,
        backgroundColor: 0x0b0a08,
        size: 2.8,
        spacing: 32,
        showLines: false,
        mouseControls: true,
        touchControls: false,
        gyroControls: false,
        minHeight: 280,
        minWidth: 280
      });
    } catch (_) {
      // Keep the lightweight CSS ember gradient.
    }
  }

  const hero = $("#hero-atmosphere");
  if (hero && !reduced() && "IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some(entry => entry.isIntersecting)) {
        observer.disconnect();
        initVanta();
      }
    }, { rootMargin: "180px" });
    heroObserver.observe(hero);
  }

  function stopMotion() {
    lenis?.destroy();
    if (tickerCallback && window.gsap) window.gsap.ticker.remove(tickerCallback);
    processTimeline?.scrollTrigger?.kill();
    processTimeline?.kill();
    window.mahakaalVanta?.destroy?.();
    window.ScrollTrigger?.getAll?.().forEach(trigger => trigger.kill());
    document.body.classList.remove("aos-ready");
    $$("[data-aos]").forEach(element => {
      element.style.opacity = "1";
      element.style.transform = "none";
      element.style.visibility = "visible";
    });
    $$(".process-step").forEach((step, index) => {
      step.style.opacity = "1";
      step.style.borderTopColor = "transparent";
      step.classList.toggle("is-active", index === 0);
    });
    const progress = $(".process-progress span");
    if (progress) progress.style.width = "0";
  }

  motionQuery.addEventListener?.("change", event => {
    if (event.matches) stopMotion();
  });

  window.addEventListener("pagehide", () => {
    window.mahakaalVanta?.destroy?.();
    lenis?.destroy();
    if (tickerCallback && window.gsap) window.gsap.ticker.remove(tickerCallback);
  }, { once: true });
})();