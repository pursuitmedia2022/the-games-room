// The river of time along the bottom of Timeline (Kevin 2026-12-28: "the time portal going constantly along the bottom", "40% less high", and "pulsing
// occasionally with electricity"). The portal is one small shader. For a trip it rises over the whole screen, turns into a tunnel and sinks back. The
// electricity is a second canvas, empty most of the time. Both are drawn at less than full size and at most 30 times a second, and rest with lib/cool.js.
// Everything is in stage units. A screen without WebGL gets a still band instead (.tl-foot in css/timeline.css), and lib/tunnel.js its painted tunnel.
import { h } from "./util.js";
import { resting } from "./cool.js";
import { jagged, glowLine, rnd } from "./stormlogo.js";

const FRAG = `precision highp float; uniform float t, s, top, H; uniform vec4 v;
float h(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
vec3 pal(float v) { vec3 a = vec3(.075, .03, .23), b = vec3(.30, .11, .66), c = vec3(.80, .22, .68), d = vec3(1., .56, .44), e = vec3(1., .95, .84); v = clamp(v, 0., 1.); return v < .3 ? mix(a, b, v / .3) : v < .58 ? mix(b, c, (v - .3) / .28) : v < .8 ? mix(c, d, (v - .58) / .22) : mix(d, e, (v - .8) / .2); }
float rings(float q) { float id = floor(q * 2.6), f = fract(q * 2.6), w = .35 + .5 * h(vec2(id, 3.)); return smoothstep(0., .07, f) * smoothstep(w, w - .07, f) * (.35 + .75 * h(vec2(id, 9.))); }
void main() {
  vec2 p = v.xy + vec2(gl_FragCoord.x, -gl_FragCoord.y) * v.z + vec2(0., v.w); float rim = mix(top, v.y - 80., s) + 5. * sin(p.x * .006 + t * 1.3) + 3. * sin(p.x * .017 - t * 2.1), d = p.y - rim;
  if (d < -70.) { gl_FragColor = vec4(0.); return; }
  float y = clamp(d / mix(H, 1000., s), 0., 1.), th = asin(clamp(y * 1.7 - .85, -1., 1.)), u = (p.x + t * 250.) / 210., q = u + th * .42 + .1 * sin(th * 3. + u), shade = cos(th * .95), core = exp(-pow((y - .47) * 2.5, 2.));
  vec3 c = pal(.04 + (rings(q) + rings(q * 2.3 + 4.) * .5) * (.3 + .36 * core) * shade + .2 * core) + vec3(1., .8, .7) * pow(n(vec2((p.x + t * 640.) * .0045, p.y * .17)), 7.) * 1.4;
  c *= (.42 + .5 * shade) * mix(1., .5, exp(-pow((y - .52) * 2.6, 2.)));
  float z = smoothstep(.3, .75, s);
  if (z > 0.) { vec2 o = (p - vec2(787., 330.)) * vec2(.62, 1.); float r = length(o), a = atan(o.x, o.y), k = -log(max(r, 2.) / 500.) * 1.7 + t * 1.5, near = exp(-pow(r / 190., 2.));
    vec3 T = pal(.05 + (rings(k + .07 * sin(a * 3. + k * 1.2)) + rings(k * 2.1 + 3. + .1 * sin(a * 2. - k)) * .5) * (.34 + .36 * near) + .5 * near) + vec3(1., .8, .7) * pow(n(vec2(a * 46., log(max(r, 2.)) * 2. - t * 4.)), 6.) * 1.4;
    c = mix(c, mix(T, vec3(1., .97, .9), smoothstep(110., 20., r)), z); }
  float al = smoothstep(-1.5, 1.5, d), g = exp(min(d, 0.) * .06) * (1. - al); c = mix(c, vec3(1., .93, .78), exp(-abs(d) * .16) * .95 * al);
  gl_FragColor = vec4(c * al + vec3(1., .62, .5) * g * .6, max(al, g * .5)); }`;

function shader(canvas) {
  const g = canvas.getContext("webgl", { alpha: true, antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); if (!g) return null;
  const part = (kind, src) => { const x = g.createShader(kind); g.shaderSource(x, src); g.compileShader(x); return x; }, p = g.createProgram();
  g.attachShader(p, part(g.VERTEX_SHADER, "attribute vec2 a; void main() { gl_Position = vec4(a, 0., 1.); }")); g.attachShader(p, part(g.FRAGMENT_SHADER, FRAG)); g.bindAttribLocation(p, 0, "a"); g.linkProgram(p);
  if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
  g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["t", "s", "top", "H", "v"].map((n) => [n, g.getUniformLocation(p, n)]));
  /** box = the part of the stage the canvas covers, px = stage units to a dot. */
  return (t, s, G, box, px) => { g.viewport(0, 0, canvas.width, canvas.height); g.uniform1f(U.t, t); g.uniform1f(U.s, s); g.uniform1f(U.top, G.foot + 2); g.uniform1f(U.H, G.t + G.h - G.foot + 18); g.uniform4f(U.v, box.x, box.y, px, canvas.height * px); g.drawArrays(g.TRIANGLES, 0, 3); };
}

const clamp = (v) => Math.min(1, Math.max(0, v)), soft = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const EDGE = 70, EVERY = [7, 12], RUN = 1.5; // room for the glow over the river; seconds between two charges, and how long one takes to run along it

/** stops: () => [{ x, y }] where they are. Returns { el, sparks, ok, shape(G, scale), surge(ms), zap(from, ms), charge() }. */
export function river(stops) {
  const el = h("canvas", { class: "tl-river", "aria-hidden": "true" }), sparks = h("canvas", { class: "tl-sparks", "aria-hidden": "true" }), draw = shader(el), c = sparks.getContext("2d");
  let G = null, k = 1, fine = .7, last = 0, T = 20, up = null, zaps = null, run = null, next = 5, raf = 0, dirty = false, slow = 0, lost = false, seen = false;
  el.addEventListener("webglcontextlost", () => { lost = true; el.classList.add("off"); });
  /** Lay a canvas over part of the stage. d = dots to a stage unit. */
  const lay = (cv, box, d) => { const w = Math.max(1, Math.round(box.w * d)), H = Math.max(1, Math.round(box.h * d)); if (cv.width !== w || cv.height !== H) { cv.width = w; cv.height = H; } const s = `left:${box.x}px;top:${box.y}px;width:${box.w}px;height:${box.h}px`; if (cv.dataset.s !== s) { cv.dataset.s = s; cv.style.cssText = s; } };
  const whole = () => ({ x: G.l, y: G.t, w: G.w, h: G.h }), band = () => ({ x: G.l, y: G.foot - EDGE, w: G.w, h: G.t + G.h - G.foot + EDGE });
  const glow = (x, y, r, a) => { if (a <= 0) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(225,232,255,${a})`); g.addColorStop(.35, `rgba(130,150,255,${a * .5})`); g.addColorStop(1, "rgba(110,120,255,0)"); c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
  /** A charge runs from stop to stop. at = how far it has come, in stops. */
  function charge(at, sd) {
    const S = stops(), gap = S[1].x - S[0].x, e = gap * .2;
    for (let n = 0; n < S.length - 1; n++) { const d = at - n, a = S[n], b = S[n + 1]; if (d < -.2 || d > 1.7) continue; const v = d < .2 ? 1 : 1 - (d - .2) / 1.5; glowLine(c, jagged(a.x + e, a.y - 2, b.x - e, b.y - 2, .2, sd * 31 + n, 5), 2.2, v); if (rnd(sd, n, 2) > .45) glowLine(c, jagged(a.x + e * .6, a.y - gap * .22, b.x - e * .4, b.y + gap * .2, .26, sd * 17 + n + 50, 5), 1.2, v * .8); }
    S.forEach((s, n) => glow(s.x, s.y, gap * .76, clamp(1 - Math.abs(at - n) / 1.3) * .95));
  }
  /** The remote going off: sparks round its aerial, bolts down to the stops, then lightning right across the screen. */
  function blast(t, sd) {
    const { x, y, len } = zaps, on = clamp(t / .15) * clamp((.95 - t) / .15), S = stops();
    if (on > 0) { glow(x - 50, y + 130, 330, .6 * on); for (let i = 0; i < 6; i++) { const q = rnd(sd, i, 1) * 6.283, l = 60 + 95 * rnd(sd, i, 2); glowLine(c, jagged(x + Math.cos(q) * 40, y + Math.sin(q) * 40, x + Math.cos(q) * l, y + Math.sin(q) * l, .28, sd * 7 + i, 4), 1.6, on); } if (t > .3) for (const n of [1, 4, 7, 10, 12]) glowLine(c, jagged(x, y, S[n].x, S[n].y - 4, .17, sd * 5 + n, 6), 2.6, on); }
    const a = Math.sin(Math.PI * clamp((t - .4) / (len - .4)));
    if (a > 0) for (let i = 0; i < 4; i++) glowLine(c, jagged(G.l - 20, G.t + rnd(sd, i, 8) * G.h, G.l + G.w + 20, G.t + rnd(sd, i, 9) * G.h, .12, sd * 11 + i, 6), 2.6, a * .85);
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    if (!el.isConnected) { if (seen) { cancelAnimationFrame(raf); raf = 0; } return; } seen = true;
    if (!G || document.hidden || now - last < 32 || (resting() && !up && !zaps)) return;
    const gone = Math.min(.1, (now - last) / 1000); last = now; T = (T + gone) % 900;
    // a computer that can't keep up gets fewer dots, and at the end a river that stands still between trips
    if (!up && !zaps) { slow = slow * .95 + (gone > .06 ? .05 : 0); if (slow > .6 && fine > .3) { fine = Math.max(.3, fine - .2); slow = 0; } }
    const s = up ? Math.min(soft((now - up.at) / 600), soft((up.at + up.ms - now) / 650)) : 0; if (up && now > up.at + up.ms) up = null;
    if (draw && !lost) { const box = up ? whole() : band(), d = fine * k * (up ? .75 : 1); lay(el, box, d); draw(T, s, G, box, box.w / el.width); }
    next -= gone; if (next < 0 && !up && !zaps) { run = now; next = EVERY[0] + Math.random() * (EVERY[1] - EVERY[0]); }
    const z = zaps && now >= zaps.at, r = run && !z;
    if (zaps && now > zaps.at + zaps.len * 1000) zaps = null; if (run && now > run + RUN * 1000) run = null;
    if (!z && !r) { if (dirty) { c.clearRect(0, 0, sparks.width, sparks.height); sparks.width = sparks.height = 1; dirty = false; } return; }
    const box = z ? whole() : band(), d = Math.min(1, k * .8), sd = Math.floor(now / 66); lay(sparks, box, d); dirty = true;
    c.setTransform(d, 0, 0, d, -box.x * d, -box.y * d); c.clearRect(box.x, box.y, box.w, box.h);
    if (z && zaps) blast((now - zaps.at) / 1000, sd); else if (run) charge(-1 + (now - run) / 1000 / RUN * (stops().length + 1.5), sd);
  }
  raf = requestAnimationFrame(frame);
  return {
    el, sparks, get ok() { return !!draw && !lost; },
    shape(g, scale) { G = g; k = Math.min(1.25, scale * Math.min(1.5, devicePixelRatio || 1)); last = 0; },
    /** Rise over the whole screen and sink back. */
    surge(ms, wait = 0) { setTimeout(() => { up = { at: performance.now(), ms }; }, wait); },
    /** The remote goes off, with its aerial at x, y. */
    zap(x, y, len) { zaps = { at: performance.now(), x, y, len }; run = null; next = EVERY[0]; },
    charge() { run = performance.now(); },
  };
}
