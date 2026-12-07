(() => {
  "use strict";

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isReduced = () => motionQuery.matches;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  // Accessible mobile navigation.
  const menuButton = $(".menu-toggle");
  const navigation = $("#site-nav");
  if (menuButton && navigation) {
    menuButton.addEventListener("click", () => {
      const open = menuButton.getAttribute("aria-expanded") !== "true";
      menuButton.setAttribute("aria-expanded", String(open));
      navigation.classList.toggle("is-open", open);
    });
    $$("a", navigation).forEach(link => link.addEventListener("click", () => {
      menuButton.setAttribute("aria-expanded", "false");
      navigation.classList.remove("is-open");
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") {
        menuButton.setAttribute("aria-expanded", "false");
        navigation.classList.remove("is-open");
        menuButton.focus();
      }
    });
  }

  // AOS: visible content remains visible if the library fails to load.
  if (!isReduced() && window.AOS) {
    document.body.classList.add("aos-ready");
    window.AOS.init({
      once: true,
      duration: 750,
      easing: "ease-out-cubic",
      offset: 70,
      disable: () => isReduced()
    });
  }

  // Lenis + GSAP share one animation clock. Native touch scrolling is retained.
  let lenis = null;
  let tickerCallback = null;

  if (!isReduced() && window.Lenis && window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    lenis = new window.Lenis({
      autoRaf: false,
      duration: 1.05,
      smoothWheel: true,
      syncTouch: false,
      anchors: true
    });
    lenis.on("scroll", window.ScrollTrigger.update);
    tickerCallback = time => lenis.raf(time * 1000);
    window.gsap.ticker.add(tickerCallback);
    window.gsap.ticker.lagSmoothing(0);
  }

  // Pinned, step-by-step process on desktop only. Mobile keeps natural flow.
  function setupProcess() {
    const section = $(".section-process");
    const track = $(".process-track");
    const steps = $$(".process-step");
    const progress = $(".process-progress span");
    if (isReduced() || !section || !track || steps.length !== 4 ||
        !window.gsap || !window.ScrollTrigger ||
        !window.matchMedia("(min-width: 761px)").matches) return;

    window.gsap.registerPlugin(window.ScrollTrigger);
    const timeline = window.gsap.timeline({
      scrollTrigger: {
        trigger: track,
        start: "top top+=90",
        end: "+=1500",
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
        invalidateOnRefresh: true
      }
    });

    steps.forEach((step, index) => {
      timeline.to(step, {
        opacity: 1,
        borderTopColor: "rgba(215,155,67,.75)",
        duration: 0.55,
        onStart: () => {
          steps.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === index));
        },
        onReverseComplete: () => {
          const previous = Math.max(0, index - 1);
          steps.forEach((item, itemIndex) => item.classList.toggle("is-active", itemIndex === previous));
        }
      }, index * 0.8);
      if (progress) timeline.to(progress, { width: ((index + 1) * 25) + "%", duration: 0.55 }, index * 0.8);
    });

    window.addEventListener("load", () => window.ScrollTrigger.refresh(), { once: true });
  }
  setupProcess();

  // Vanta is the heaviest dependency: fetch it only when the hero is near view.
  // Three.js + Vanta are not included in the initial page payload.
  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function initVanta() {
    const hero = $("#hero-atmosphere");
    if (!hero || isReduced() || navigator.connection?.saveData ||
        !("IntersectionObserver" in window)) return;

    try {
      await loadScript("https://cdnjs.cloudflare.com/ajax/libs/three.js/r134/three.min.js");
      await loadScript("https://cdn.jsdelivr.net/npm/vanta@0.5.24/dist/vanta.dots.min.js");
      if (isReduced() || !window.VANTA?.DOTS || !window.THREE) return;

      window.mahakaalVanta = window.VANTA.DOTS({
        el: hero,
        THREE: window.THREE,
        color: 0xc8782b,
        color2: 0x49200c,
        backgroundColor: 0x0b0a08,
        size: 3.0,
        spacing: 30,
        showLines: false,
        mouseControls: true,
        touchControls: false,
        gyroControls: false,
        minHeight: 300,
        minWidth: 300
      });
    } catch (_) {
      // The CSS ember atmosphere remains as the graceful fallback.
    }
  }

  const hero = $("#hero-atmosphere");
  if (hero && !isReduced() && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries, obs) => {
      if (entries.some(entry => entry.isIntersecting)) {
        obs.disconnect();
        initVanta();
      }
    }, { rootMargin: "160px" });
    observer.observe(hero);
  }

  // If the preference changes while the page is open, stop active motion.
  function handleMotionChange(event) {
    if (!event.matches) return;
    lenis?.destroy();
    if (tickerCallback && window.gsap) window.gsap.ticker.remove(tickerCallback);
    window.mahakaalVanta?.destroy?.();
    window.ScrollTrigger?.getAll?.().forEach(trigger => trigger.kill());
    document.body.classList.remove("aos-ready");
    $$("[data-aos]").forEach(element => {
      element.style.opacity = "1";
      element.style.transform = "none";
    });
  }
  motionQuery.addEventListener?.("change", handleMotionChange);

  window.addEventListener("pagehide", () => {
    window.mahakaalVanta?.destroy?.();
    lenis?.destroy();
    if (tickerCallback && window.gsap) window.gsap.ticker.remove(tickerCallback);
  }, { once: true });
})();