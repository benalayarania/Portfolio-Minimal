/* Lenis smooth scroll + GSAP reveals and count-up. Skipped for reduced motion or if the libraries fail to load. */
(function () {
  "use strict";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.gsap || !window.ScrollTrigger || !window.Lenis) return;
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  var lenis = new window.Lenis({ duration: 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); } });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
  gsap.ticker.lagSmoothing(0);

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    var id = a.getAttribute("href").slice(1), t = id ? document.getElementById(id) : null;
    if (id && !t) return;
    e.preventDefault();
    lenis.scrollTo(t || 0, { offset: t ? -96 : 0, duration: 1.2 });
    if (history.pushState) history.pushState(null, "", id ? "#" + id : location.pathname + location.search);
  });

  // Hero: gentle staggered entrance
  gsap.from([".hero-text > *", ".arch", ".badge", ".note"], { opacity: 0, y: 28, duration: 0.9, ease: "power3.out", stagger: 0.1, delay: 0.1, clearProps: "opacity,transform" });

  // Sections: soft fade-up, neighbours stagger. Cards are excluded so the filter can show/hide them freely.
  var items = gsap.utils.toArray(".works-head, .about, .services h2, .services li, .path-sec > *, .path > li, .stats > div, .reviews > *, .foot > *");
  gsap.set(items, { autoAlpha: 0, y: 30 });
  ScrollTrigger.batch(items, {
    start: "top 92%", once: true,
    onEnter: function (b) { gsap.to(b, { autoAlpha: 1, y: 0, duration: 0.85, ease: "power3.out", stagger: 0.08, overwrite: true, clearProps: "transform" }); }
  });

  // Count-up numbers
  gsap.utils.toArray("[data-count]").forEach(function (el) {
    var end = parseFloat(el.getAttribute("data-count")), st = { v: 0 };
    el.textContent = "0";
    ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: function () {
      gsap.to(st, { v: end, duration: 1.5, ease: "power2.out", onUpdate: function () { el.textContent = Math.round(st.v); } });
    } });
  });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
