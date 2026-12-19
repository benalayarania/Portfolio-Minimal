/* Cursor-tracking hero portrait.
   1. 2.5D photo: a WebGL shader gives the portrait an approximate depth map (head, face, scarf, shoulders) and
      shifts each layer with the pointer, so the face seems to turn toward the cursor. A soft light follows the
      cursor and brightens the side of the face it is on. The photo's white background disappears with
      mix-blend-mode: multiply, so no cut-out image is needed.
   2. Avatar mode (optional): put data-sprite="img/sheet.webp" data-frames="33" (frames side by side, looking from left
      to right) or data-video="img/clip.mp4" on .portrait-stage, and the cursor picks the frame instead.
   3. A cursor ring follows the pointer site-wide and grows over links and buttons (fine pointers only).
   Without WebGL the plain photo stays; with reduced motion nothing moves. */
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
    // -1..1 relative to the portrait centre, clamped so far-away cursors do not over-rotate
    pointer.tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (innerWidth * 0.45)));
    pointer.ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (innerHeight * 0.55)));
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
  var img = stage.querySelector("img");
  var visible = true;
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);

  function ease() {
    if (!pointer.seen) { // touch screens and before the first mouse move: a slow look-around
      var t = performance.now() / 1000;
      pointer.tx = Math.sin(t * 0.5) * 0.55; pointer.ty = Math.sin(t * 0.33) * 0.25;
    }
    pointer.x += (pointer.tx - pointer.x) * 0.06;
    pointer.y += (pointer.ty - pointer.y) * 0.06;
    if (glow) glow.style.transform = "translate3d(" + (pointer.x * 38).toFixed(1) + "px," + (pointer.y * 26).toFixed(1) + "px,0)";
    stage.style.setProperty("--lx", (50 + pointer.x * 35).toFixed(1) + "%");
    var d = pointer.x < -0.28 ? "left" : pointer.x > 0.28 ? "right" : "center";
    if (d !== lastDir) { lastDir = d; dirs.forEach(function (el) { el.classList.toggle("on", el.getAttribute("data-dir") === d); }); }
  }

  /* ---------- optional sprite sheet: data-sprite="img/sheet.webp" data-frames="33" (frames side by side, left to right) ---------- */
  var sprite = stage.getAttribute("data-sprite"), frames = parseInt(stage.getAttribute("data-frames") || "0", 10);
  if (sprite && frames > 1) {
    var sheet = new Image();
    sheet.onload = function () {
      var box = document.createElement("div");
      box.className = "portrait-media portrait-sprite"; box.setAttribute("aria-hidden", "true");
      box.style.backgroundImage = "url(" + sprite + ")"; box.style.backgroundSize = (frames * 100) + "% 100%";
      stage.classList.add("is-video"); stage.appendChild(box);
      (function pick() {
        if (!reduce.matches && visible) { ease(); var n = Math.round(((pointer.x + 1) / 2) * (frames - 1)); box.style.backgroundPosition = (n / (frames - 1) * 100) + "% 0"; }
        requestAnimationFrame(pick);
      })();
    };
    sheet.src = sprite;
    return;
  }

  /* ---------- optional video scrubbing ---------- */

  var videoSrc = stage.getAttribute("data-video");
  if (videoSrc) {
    var v = document.createElement("video");
    v.src = videoSrc; v.muted = true; v.playsInline = true; v.preload = "auto"; v.setAttribute("aria-hidden", "true");
    v.className = "portrait-media";
    v.addEventListener("loadeddata", function () {
      stage.classList.add("is-video"); stage.appendChild(v);
      (function scrub() {
        if (!reduce.matches && visible) { ease(); if (v.duration) v.currentTime = ((pointer.x + 1) / 2) * (v.duration - 0.05); }
        requestAnimationFrame(scrub);
      })();
    }, { once: true });
    return;
  }

  /* ---------- 2.5D photo in WebGL ---------- */
  var canvas = document.createElement("canvas");
  canvas.className = "portrait-media"; canvas.setAttribute("aria-hidden", "true");
  var gl = canvas.getContext("webgl", { alpha: false, antialias: true, premultipliedAlpha: false });
  if (!gl || reduce.matches) { if (!reduce.matches) loopCssOnly(); return; }

  var VERT = "attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;v.y=1.-v.y;gl_Position=vec4(p,0.,1.);}";
  var FRAG = [
    "precision mediump float;varying vec2 v;uniform sampler2D tex;uniform vec2 m;uniform float k;uniform float f;",
    // approximate depth of the portrait, 0 = background, 1 = tip of the nose
    "float blob(vec2 u,vec2 c,vec2 r){return 1.-smoothstep(0.,1.,length((u-c)/r));}",
    "float depth(vec2 u){",
    "  float head=blob(u,vec2(.555,.37),vec2(.24,.29));",
    "  float face=blob(u,vec2(.505,.43),vec2(.15,.2));",
    "  float scarf=blob(u,vec2(.6,.74),vec2(.3,.34));",
    "  float body=smoothstep(.56,.8,u.y)*.55;",
    "  return clamp(max(max(head*.75+face*.45,scarf*.6),body),0.,1.);}",
    "void main(){",
    "  vec2 w=vec2(v.x,v.y*f);",                             // show the top part of the photo when the stage is wider than it
    "  float d=depth(w);",
    "  vec2 off=m*vec2(.032,.022)*k;",
    "  vec2 uv=w-off*d;",                                   // nearer layers move further: a gentle head turn
    "  uv=w-off*depth(uv);",                                // one refinement step reduces edge smearing
    "  vec3 c=texture2D(tex,clamp(uv,0.,1.)).rgb;",
    "  vec2 e=vec2(.004,0.);",
    "  vec2 g=vec2(depth(w+e.xy)-depth(w-e.xy),depth(w+e.yx)-depth(w-e.yx));",
    "  float lit=dot(normalize(vec3(-g*18.,1.)),normalize(vec3(m.x,-m.y*.6,1.2)));",
    "  c*=mix(1.,.9+.16*lit,smoothstep(.05,.3,d));",       // the side facing the cursor catches the light
    "  gl_FragColor=vec4(c,1.);}"
  ].join("\n");
  function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
  var vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) { loopCssOnly(); return; }
  var prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { loopCssOnly(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  var uM = gl.getUniformLocation(prog, "m"), uK = gl.getUniformLocation(prog, "k"), uF = gl.getUniformLocation(prog, "f");

  function start() {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch (err) { loopCssOnly(); return; }
    stage.appendChild(canvas);
    function size() {
      var w = img.clientWidth, h = img.clientHeight, q = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * q); canvas.height = Math.round(h * q);
      gl.viewport(0, 0, canvas.width, canvas.height);
      // fraction of the photo height shown: the stage crops from the top like object-fit: cover; object-position: top
      gl.uniform1f(uF, Math.min(1, (img.naturalWidth / img.naturalHeight) / (w / h)));
    }
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(img); else addEventListener("resize", size);
    stage.classList.add("is-3d");
    (function frame() {
      if (visible && !document.hidden) {
        ease();
        gl.uniform2f(uM, pointer.x, pointer.y);
        gl.uniform1f(uK, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      requestAnimationFrame(frame);
    })();
  }
  if (img.complete && img.naturalWidth) start(); else img.addEventListener("load", start, { once: true });

  // No WebGL: keep the photo still and let only the light follow the cursor.
  function loopCssOnly() { (function f() { if (visible) ease(); requestAnimationFrame(f); })(); }
})();
