/* Lenis smooth scroll + GSAP: hero entrance, scroll reveals, timeline fill, count-up numbers.
   Skipped entirely for reduced motion or if the libraries fail to load (the page is complete without it). */
(function () {
  "use strict";
  var path = document.getElementById("path");
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger || !window.Lenis) {
    if (path) path.style.setProperty("--fill", "1");
    return;
  }
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  var lenis = new window.Lenis({ duration: 1.15, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    var id = a.getAttribute("href").slice(1), t = id ? document.getElementById(id) : null;
    if (id && !t) return;
    e.preventDefault();
    lenis.scrollTo(t || 0, { offset: t ? -90 : 0, duration: 1.3 });
    if (history.pushState) history.pushState(null, "", id ? "#" + id : location.pathname + location.search);
    if (t && id === "main") t.focus({ preventScroll: true });
  });

  // Hero: title lines rise in, then the rest
  var tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.15 });
  tl.from(".hero .eyebrow", { autoAlpha: 0, y: 20, duration: 0.8 })
    .from("h1 .l1, h1 .l2", { yPercent: 60, autoAlpha: 0, duration: 1.2, stagger: 0.12 }, "-=0.5")
    .from(".role, .intro, .cta", { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.08 }, "-=0.8")
    .from(".id-card", { autoAlpha: 0, y: 30, scale: 0.96, duration: 1 }, "-=0.7")
    .from(".scroll-cue", { autoAlpha: 0, duration: 0.8 }, "-=0.5");
  tl.eventCallback("onComplete", function () { gsap.set(".hero *", { clearProps: "transform,opacity,visibility" }); });

  // Hero copy drifts up and fades as you scroll away (depth effect over the 3D orb)
  gsap.to(".hero-copy", { yPercent: -18, autoAlpha: 0.15, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
  gsap.to("#orb, .orb-fallback", { scale: 1.12, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

  // Section reveals. Cards use a separate batch so the filter can show/hide them freely.
  var items = gsap.utils.toArray(".sec-head > *, .tile, .stats > div, .path > li, .extras > *, .rv-form, .foot > *:not(.foot-glow)");
  gsap.set(items, { autoAlpha: 0, y: 36 });
  ScrollTrigger.batch(items, {
    start: "top 90%", once: true,
    onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out", stagger: 0.08, overwrite: true, clearProps: "transform" }); }
  });
  var cards = gsap.utils.toArray(".card");
  gsap.set(cards, { autoAlpha: 0, y: 50, rotateX: 8 });
  ScrollTrigger.batch(cards, {
    start: "top 92%", once: true,
    onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, rotateX: 0, duration: 1, ease: "power3.out", stagger: 0.1, overwrite: true, clearProps: "transform" }); }
  });

  // Experience: the glowing line fills as you read
  if (path) {
    ScrollTrigger.create({ trigger: path, start: "top 70%", end: "bottom 60%", scrub: true,
      onUpdate: function (s) { path.style.setProperty("--fill", s.progress.toFixed(3)); } });
  }

  // Count-up numbers
  gsap.utils.toArray("[data-count]").forEach(function (el) {
    var end = parseFloat(el.getAttribute("data-count")), st = { v: 0 };
    el.textContent = "0";
    ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: function () {
      gsap.to(st, { v: end, duration: 1.6, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(st.v); } });
    } });
  });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
