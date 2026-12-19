/* Hero 3D scene: a ray-marched, morphing violet orb with an orbiting ring of light, written as one WebGL fragment shader
   (no 3D library to download). It follows the pointer, morphs while the hero scrolls away, renders at a reduced
   resolution, pauses when the hero is off screen or the tab is hidden, and draws a single still frame when the visitor
   prefers reduced motion. Without WebGL the CSS orb (.orb-fallback) simply stays. */
(function () {
  "use strict";
  var canvas = document.getElementById("orb");
  var fallback = document.querySelector(".orb-fallback");
  var hero = document.getElementById("home");
  if (!canvas || !hero) return;

  var gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: "low-power" });
  if (!gl) return;

  var VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes;uniform float uTime;uniform vec2 uMouse;uniform float uScroll;uniform vec2 uCenter;uniform float uScale;",
    "mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}",
    // smooth organic displacement built from layered sines (cheap and seamless)
    "float disp(vec3 p){",
    "  float t=uTime;",
    "  float d=sin(2.1*p.x+t*.9)*sin(2.3*p.y+t*.7)*sin(1.9*p.z+t*.8)*.2;",
    "  d+=sin(4.6*p.x-t*1.1)*sin(5.1*p.y+t*.6)*sin(4.3*p.z+t)*.07;",
    "  return d;}",
    "float sdTorus(vec3 p,vec2 t){vec2 q=vec2(length(p.xz)-t.x,p.y);return length(q)-t.y;}",
    "float blobD(vec3 p){",
    "  vec3 q=p;q.xz*=rot(uTime*.18+uMouse.x*.7);q.yz*=rot(-uMouse.y*.5+uScroll*.8);",
    "  return (length(q)-1.+disp(q*(1.+uScroll*.7))*(1.+uScroll*1.4))*.62;}",
    "float ringD(vec3 p){",
    "  vec3 r=p;r.yz*=rot(.32+sin(uTime*.25)*.06+uMouse.y*.12);r.xy*=rot(-.38+uScroll*1.1+uMouse.x*.15);",
    "  return sdTorus(r,vec2(1.75,.012));}",
    "float map(vec3 p){return min(blobD(p),ringD(p));}",
    "vec3 nrm(vec3 p){vec2 e=vec2(.002,-.002);",
    "  return normalize(e.xyy*map(p+e.xyy)+e.yyx*map(p+e.yyx)+e.yxy*map(p+e.yxy)+e.xxx*map(p+e.xxx));}",
    "void main(){",
    "  vec2 uv=(gl_FragCoord.xy-.5*uRes)/uRes.y;uv-=uCenter;uv*=uScale;",
    "  vec3 ro=vec3(0.,0.,4.2),rd=normalize(vec3(uv,-1.55));",
    "  float t=0.,gB=0.,gR=0.;bool hit=false;bool isRing=false;",
    "  for(int i=0;i<70;i++){",
    "    vec3 p=ro+rd*t;float b=blobD(p),r=ringD(p);float d=min(b,r);",
    "    gB+=.0035/(.03+b*b*6.);gR+=.0016/(.0025+r*r*30.);",
    "    if(d<.0015){hit=true;isRing=r<b;break;}",
    "    t+=d;if(t>9.)break;}",
    "  vec3 violet=vec3(.5,.28,1.),deep=vec3(.05,.02,.14),peach=vec3(1.,.62,.45);",
    "  vec3 col=vec3(0.);float a=0.;",
    "  if(hit){",
    "    vec3 p=ro+rd*t;",
    "    if(isRing){col=mix(vec3(.75,.6,1.),peach,.5+.5*sin(atan(p.y,p.x)*2.+uTime))*1.8;}",
    "    else{",
    "      vec3 n=nrm(p),v=-rd;",
    "      vec3 L1=normalize(vec3(-.6,.8,.7)),L2=normalize(vec3(.9,-.3,.2));",
    "      float dif=max(dot(n,L1),0.),back=max(dot(n,L2),0.);",
    "      float fr=pow(1.-max(dot(n,v),0.),2.6);",
    "      float spec=pow(max(dot(reflect(-L1,n),v),0.),38.);",
    "      vec3 irid=.5+.5*cos(6.2831*(vec3(.0,.12,.28)+dot(n,v)*.55+n.y*.2+.62));",
    "      col=mix(deep,violet,pow(dif,1.4)*.85+.05);",
    "      col+=back*peach*.45;",
    "      col=mix(col,irid*violet*1.4,.22);",
    "      col+=fr*mix(violet,peach,.35+.3*n.y)*1.5;",
    "      col+=spec*vec3(1.,.93,.9)*1.2;}",
    "    a=1.;}",
    "  vec3 glow=gB*violet*.55+gR*vec3(.8,.7,1.);",
    "  col+=glow*(hit?.25:1.);",
    "  a=max(a,clamp(length(glow)*.9,0.,1.));",
    "  col=1.-exp(-col*1.25);",       // soft tone map
    "  gl_FragColor=vec4(col*a,a);}"
  ].join("\n");

  function shader(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { if (window.console) console.warn(gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
  gl.useProgram(prog);

  var buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // one big triangle
  var loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  var U = {};
  ["uRes", "uTime", "uMouse", "uScroll", "uCenter", "uScale"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var still = mq.matches;
  var mouse = { x: 0, y: 0, tx: 0, ty: 0 }, scroll = 0, visible = true, raf = 0, t0 = performance.now(), shown = false;
  var layout = { cx: 0, cy: 0, scale: 1 };

  function resize() {
    var w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    // render below native resolution: the orb is soft and glowy, so this is invisible and keeps the GPU cool
    var q = Math.min(window.devicePixelRatio || 1, 1.5) * (w < 720 ? 0.6 : 0.7);
    canvas.width = Math.max(1, Math.round(w * q));
    canvas.height = Math.max(1, Math.round(h * q));
    gl.viewport(0, 0, canvas.width, canvas.height);
    var aspect = w / h;
    if (w >= 1025) { layout.cx = aspect * 0.5 * 0.42; layout.cy = 0.02; layout.scale = 2.9; }
    else if (w >= 721) { layout.cx = aspect * 0.5 * 0.42; layout.cy = 0.2; layout.scale = 3.6; }
    else { layout.cx = aspect * 0.5 * 0.5; layout.cy = 0.3; layout.scale = 3.9; }
    if (still) draw(4.0);
  }

  function draw(time) {
    gl.uniform2f(U.uRes, canvas.width, canvas.height);
    gl.uniform1f(U.uTime, time);
    gl.uniform2f(U.uMouse, mouse.x, mouse.y);
    gl.uniform1f(U.uScroll, scroll);
    gl.uniform2f(U.uCenter, layout.cx, layout.cy);
    gl.uniform1f(U.uScale, layout.scale);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (!shown) { shown = true; canvas.classList.add("on"); if (fallback) fallback.classList.add("off"); }
  }

  function frame(now) {
    raf = 0;
    if (still || !visible || document.hidden) return;
    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;
    draw((now - t0) / 1000);
    raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && !still && visible && !document.hidden) raf = requestAnimationFrame(frame); }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  window.addEventListener("scroll", function () {
    var h = hero.offsetHeight || 1;
    scroll = Math.min(1, Math.max(0, window.scrollY / h));
    if (still && visible) draw(4.0);
  }, { passive: true });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) { visible = entries[0].isIntersecting; start(); }, { threshold: 0 }).observe(hero);
  }
  document.addEventListener("visibilitychange", start);
  var onMq = function (e) { still = e.matches; if (still) draw(4.0); else start(); };
  if (mq.addEventListener) mq.addEventListener("change", onMq); else if (mq.addListener) mq.addListener(onMq);

  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); cancelAnimationFrame(raf); raf = 0; canvas.classList.remove("on"); if (fallback) fallback.classList.remove("off"); });

  var ro = window.ResizeObserver ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(canvas); else window.addEventListener("resize", resize);
  resize();
  if (still) draw(4.0); else start();
})();
