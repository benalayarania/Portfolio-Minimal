/* Cursor-tracking hero avatar.
   1. Illustrated avatar (inline SVG): the head tilts, the face shifts a little further than the head (a gentle 3D turn)
      and the eyes look at the cursor; she blinks now and then. Nothing distorts a photo.
   2. Avatar clip mode (optional): put data-sprite="img/sheet.webp" data-frames="33" (frames side by side, looking from
      left to right) or data-video="img/clip.mp4" on .portrait-stage, and the cursor picks the frame instead.
   3. A warm glow and the Left / Center / Right indicator follow the cursor; a cursor ring follows the pointer site-wide
      and grows over links and buttons (fine pointers only, the system cursor stays).
   Touch screens get a slow look-around; with reduced motion nothing moves. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var stage = document.querySelector(".portrait-stage");
  var hero = document.getElementById("home");
  var pointer = { x: 0, y: 0, tx: 0, ty: 0, px: innerWidth / 2, py: innerHeight / 2, seen: false };

  window.addEventListener("pointermove", function (e) {
    pointer.px = e.clientX; pointer.py = e.clientY;
    if (e.pointerType !== "mouse") return;
    pointer.seen = true;
    var r = stage ? stage.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    // -1..1 relative to the avatar's eyes, clamped so far-away cursors do not over-rotate
    pointer.tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.4)));
    pointer.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.45)) / (innerHeight * 0.5)));
  }, { passive: true });

  /* ---------- cursor ring ---------- */
  var ring = document.querySelector(".cursor");
  if (ring && fine.matches && !reduce.matches) {
    document.documentElement.classList.add("has-cursor");
    var rx = pointer.px, ry = pointer.py;
    var hot = "a, button, input, textarea, label, select, [role='button']";
    document.addEventListener("pointerover", function (e) { ring.classList.toggle("hot", !!(e.target.closest && e.target.closest(hot))); });
    document.addEventListener("pointerdown", function () { ring.classList.add("down"); });
    document.addEventListener("pointerup", function () { ring.classList.remove("down"); });
    document.addEventListener("pointerleave", function () { ring.classList.add("gone"); });
    document.addEventListener("pointerenter", function () { ring.classList.remove("gone"); });
    (function follow() {
      rx += (pointer.px - rx) * 0.2; ry += (pointer.py - ry) * 0.2;
      ring.style.transform = "translate3d(" + rx.toFixed(1) + "px," + ry.toFixed(1) + "px,0)";
      requestAnimationFrame(follow);
    })();
  }

  if (!stage || !hero) return;
  var glow = document.querySelector(".portrait-glow");
  var dirs = document.querySelectorAll(".look [data-dir]"), lastDir = "center";
  var visible = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);

  function ease() {
    if (!pointer.seen) { // touch screens and before the first mouse move: a slow look-around
      var t = performance.now() / 1000;
      pointer.tx = Math.sin(t * 0.5) * 0.6; pointer.ty = Math.sin(t * 0.33) * 0.3;
    }
    pointer.x += (pointer.tx - pointer.x) * 0.08;
    pointer.y += (pointer.ty - pointer.y) * 0.08;
    if (glow) glow.style.transform = "translate3d(" + (pointer.x * 38).toFixed(1) + "px," + (pointer.y * 26).toFixed(1) + "px,0)";
    var d = pointer.x < -0.28 ? "left" : pointer.x > 0.28 ? "right" : "center";
    if (d !== lastDir) { lastDir = d; dirs.forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-dir") === d); }); }
  }
  function loop(draw) {
    (function frame() {
      if (visible && !document.hidden && !reduce.matches) { ease(); draw(); }
      requestAnimationFrame(frame);
    })();
  }

  /* ---------- optional sprite sheet ---------- */
  var sprite = stage.getAttribute("data-sprite"), frames = parseInt(stage.getAttribute("data-frames") || "0", 10);
  if (sprite && frames > 1) {
    var sheet = new Image();
    sheet.onload = function () {
      var box = document.createElement("div");
      box.className = "portrait-media portrait-sprite"; box.setAttribute("aria-hidden", "true");
      box.style.backgroundImage = "url(" + sprite + ")"; box.style.backgroundSize = (frames * 100) + "% 100%";
      stage.classList.add("is-video"); stage.appendChild(box);
      loop(function () { var n = Math.round(((pointer.x + 1) / 2) * (frames - 1)); box.style.backgroundPosition = (n / (frames - 1) * 100) + "% 0"; });
    };
    sheet.src = sprite;
    return;
  }

  /* ---------- optional video ---------- */
  var videoSrc = stage.getAttribute("data-video");
  if (videoSrc) {
    var v = document.createElement("video");
    v.src = videoSrc; v.muted = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("aria-hidden", "true");
    v.className = "portrait-media";
    v.addEventListener("loadeddata", function () {
      stage.classList.add("is-video"); stage.appendChild(v);
      loop(function () { if (v.duration) v.currentTime = ((pointer.x + 1) / 2) * (v.duration - 0.05); });
    }, { once: true });
    return;
  }

  /* ---------- illustrated avatar ---------- */
  var svg = stage.querySelector(".avatar");
  if (!svg) return;
  var head = svg.querySelector(".av-head"), face = svg.querySelector(".av-face"), rim = svg.querySelector(".av-rim");
  var body = svg.querySelector(".av-body"), pupils = svg.querySelectorAll(".av-pupil");
  var f = function (n) { return n.toFixed(2); };
  loop(function () {
    var x = pointer.x, y = pointer.y;
    body.setAttribute("transform", "translate(" + f(x * 3) + " 0)");
    head.setAttribute("transform", "translate(" + f(x * 9) + " " + f(y * 5) + ") rotate(" + f(x * 5) + " 200 250)");
    rim.setAttribute("transform", "translate(" + f(x * 5) + " " + f(y * 3) + ")");
    face.setAttribute("transform", "translate(" + f(x * 13) + " " + f(y * 8) + ")");
    pupils.forEach(function (p) { p.setAttribute("transform", "translate(" + f(x * 4.5) + " " + f(y * 3) + ")"); });
  });

  // blink every few seconds (skipped with reduced motion)
  (function blink() {
    setTimeout(function () {
      if (!reduce.matches && visible) { svg.classList.add("blink"); setTimeout(function () { svg.classList.remove("blink"); }, 140); }
      blink();
    }, 2600 + Math.random() * 3200);
  })();
})();
