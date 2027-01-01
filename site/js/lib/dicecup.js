// Five Dice's leather cup and ivory dice, in real 3D (Kevin 2026-12-29: "I would even like the dice throwing cup and effect fixed please").
// The cup shakes and tips the dice out across the table; on a last roll it comes down on the table upside down and is lifted off them. How the dice fall
// was worked out beforehand with real physics (data/dicethrows.js, tools/five-dice/throw/sim.mjs); a small shader draws them on a see-through canvas over the
// painted table. Units: a die is 1 wide, the table is y = 0, x to the right, z towards us. Places on the stage are the game's 1600 x 900.
import { THROWS } from "../data/dicethrows.js";

export const VIEW = { x: 0, y: 130, w: 1172, h: 680 };            // the part of the stage the canvas covers
const EYE = 24, TILT = 0.66, ONE = 100, MID = [560, 688];          // camera: how far, how steep, a die's width on the stage, and where the middle of the table is on it
export const ROW = (i, n = 5) => [.25 + (i - (n - 1) / 2) * 1.47, 0.86]; // where the dice are lined up (x, z)
const HOME = [-4.4, -.4], LANE = -0.9;                          // the cup's place, and where throws happen
const { sin, cos, PI, min, max, abs, hypot, floor, random } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };

/* ---------- turns (quaternions, x y z w) and matrices ---------- */
const qmul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const qax = (x, y, z, a) => { const s = sin(a / 2) / (hypot(x, y, z) || 1); return [x * s, y * s, z * s, cos(a / 2)]; };
const qmix = (a, b, t) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = d < 0 ? -1 : 1, q = a.map((v, i) => mix(v, b[i] * s, t)), l = hypot(...q); return q.map((v) => v / l); };
const turn = (q, v) => { const [x, y, z, w] = q, tx = 2 * (y * v[2] - z * v[1]), ty = 2 * (z * v[0] - x * v[2]), tz = 2 * (x * v[1] - y * v[0]); return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx]; };
const back = (q) => [-q[0], -q[1], -q[2], q[3]];
const FACE = { 1: [0, 1, 0], 6: [0, -1, 0], 2: [0, 0, 1], 5: [0, 0, -1], 3: [1, 0, 0], 4: [-1, 0, 0] }; // which way each number looks on the die
/** The turn that brings direction a round to b. */
const between = (a, b) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; if (d > .999) return [0, 0, 0, 1]; if (d < -.999) return abs(a[1]) > .9 ? [1, 0, 0, 0] : [0, 1, 0, 0]; const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; return qax(...c, Math.acos(clamp(d, -1, 1))); };
/** What to turn a die by first, so that the side a throw leaves on top shows n. */
const loaded = (q, n) => { const up = turn(back(q), [0, 1, 0]), k = up.map(abs), m = k.indexOf(max(...k)); return between(FACE[n], [0, 1, 2].map((i) => (i === m ? Math.sign(up[i]) : 0))); };
/** Lined up: n on top, turned a little so three sides show. */
const LEAN = [.34, .22, .3, .26, .32], lined = (n, i) => qmul(qax(0, 1, 0, LEAN[i]), between(FACE[n], [0, 1, 0]));

/* ---------- shapes ---------- */
function cube(N = 9, R = .17) { // a rounded cube, 1 wide
  const p = [], nn = [], ix = [], E = .5 - R;
  for (let f = 0; f < 6; f++) {
    const a = f >> 1, s = f & 1 ? 1 : -1, b = (a + 1) % 3, c = (a + 2) % 3, at = p.length / 3;
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const g = (k) => { const u = k / N * 2 - 1; return Math.sign(u) * (abs(u) < .5 ? abs(u) / .5 * E : E + (abs(u) - .5) / .5 * R); }, v = [0, 0, 0]; v[a] = s * .5; v[b] = g(i); v[c] = g(j);
      const inn = v.map((q) => clamp(q, -E, E)), d = v.map((q, k) => q - inn[k]), l = hypot(...d) || 1, n = d.map((q) => q / l); p.push(...inn.map((q, k) => q + n[k] * R)); nn.push(...n);
      if (i < N && j < N) { const o = at + j * (N + 1) + i, x = s > 0 ? [o, o + 1, o + N + 2, o, o + N + 2, o + N + 1] : [o, o + N + 2, o + 1, o, o + N + 1, o + N + 2]; ix.push(...x); }
    }
  }
  return { p, n: nn, ix };
}
export const CUP = { h: 2.12, r0: .86, r1: 1.1 };
function cup(S = 56) { // turned on a lathe: outside, over the rim, down the inside. Its foot is at y = 0
  const { h, r0, r1 } = CUP, W = .13, prof = [[.001, 0], [r0 - .1, 0], [r0 - .02, .03], [r0, .1]]; for (let i = 1; i < 10; i++) prof.push([mix(r0, r1, i / 10), mix(.1, h - .1, i / 10)]);
  prof.push([r1 + .005, h - .1], [r1 + .01, h - .04], [r1 - .02, h - .005], [r1 - .065, h], [r1 - W + .015, h - .01], [r1 - W, h - .06], [r0 - W + .03, .28], [r0 - W - .08, .2], [.001, .2]);
  const p = [], n = [], ix = [], M = prof.length;
  prof.forEach(([r, y], k) => { const a = prof[max(0, k - 1)], b = prof[min(M - 1, k + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy) || 1; for (let s = 0; s <= S; s++) { const t = s / S * 2 * PI; p.push(cos(t) * r, y, sin(t) * r); n.push(cos(t) * dy / l, -dx / l, sin(t) * dy / l); if (s < S && k < M - 1) { const o = k * (S + 1) + s; ix.push(o, o + S + 1, o + 1, o + 1, o + S + 1, o + S + 2); } } });
  return { p, n, ix };
}

/* ---------- the shaders ---------- */
const VS = "attribute vec3 p, n; uniform mat4 cam, sun; uniform vec4 q; uniform vec3 at; uniform float flip; varying vec3 P, N, L; varying vec4 S; vec3 tw(vec3 v){ return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); } void main(){ L = p; P = tw(p) + at; N = tw(n); S = sun * vec4(P, 1.); vec3 w = P; w.y *= flip; gl_Position = cam * vec4(w, 1.); }";
const DEPTH = "precision highp float; varying vec4 S; void main(){ float d = clamp(S.z * .5 + .5, 0., .9999); vec3 e = fract(d * vec3(1., 255., 65025.)); gl_FragColor = vec4(e - e.yzz * vec3(1. / 255., 1. / 255., 0.), 1.); }";
const LIT = `
uniform sampler2D shade; varying vec4 S;
float far(vec2 u){ return dot(texture2D(shade, u).rgb, vec3(1., 1. / 255., 1. / 65025.)); }
float light(float slack, float soft){ vec3 s = S.xyz * .5 + .5; if (s.x < 0. || s.y < 0. || s.x > 1. || s.y > 1.) return 1.; float a = 0.; float z = s.z - slack, k = soft / 1024.;
  for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) a += step(z, far(s.xy + (vec2(float(i), float(j)) - 1.5) * k)); return a / 16.; }`;
const FS = `precision highp float; varying vec3 P, N, L; uniform float kind, ghost, fade; uniform vec3 eye; uniform vec4 d[5]; ${LIT}
float h1(vec3 p){ p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ns(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(mix(mix(h1(i), h1(i + vec3(1,0,0)), f.x), mix(h1(i + vec3(0,1,0)), h1(i + vec3(1,1,0)), f.x), f.y), mix(mix(h1(i + vec3(0,0,1)), h1(i + vec3(1,0,1)), f.x), mix(h1(i + vec3(0,1,1)), h1(i + 1.), f.x), f.y), f.z); }
// the saloon as the dice see it: sunset through the window on the left, lamps, the dark wall, the warm table under them
vec3 room(vec3 r, float rough){ float up = r.y * .5 + .5; vec3 c = mix(vec3(.34, .17, .07), vec3(.17, .10, .07), smoothstep(.2, .8, up));
  float w = smoothstep(.55 - rough * .5, .95, dot(r, normalize(vec3(-.86, .42, -.1)))); c += vec3(1.9, 1.15, .52) * w; c += vec3(1.5, .85, .36) * pow(max(0., dot(r, normalize(vec3(.75, .35, -.55)))), mix(70., 7., rough)); c += vec3(.95, .86, .72) * pow(max(0., dot(r, normalize(vec3(-.15, .72, .68)))), mix(46., 4., rough)) * .85; return c; }
float dots(vec2 u, float n){ float r = .088, a = .245, m = 9.; vec2 b = abs(u); // how far from the edge of the nearest dot
  if (mod(n, 2.) > .5) m = min(m, length(u)); if (n > 1.5) m = min(m, min(length(u - vec2(-a, a)), length(u - vec2(a, -a)))); if (n > 3.5) m = min(m, length(b - a)); if (n > 5.5) m = min(m, length(vec2(b.x - a, u.y))); return m - r; }
void main(){ vec3 n = normalize(N), v = normalize(eye - P), key = normalize(vec3(-.62, .74, .18)); if (ghost > 0.) v.y = -v.y; vec3 base; float gloss, rough, hole = 1.;
  if (kind < .5) { // ivory, with drilled dots
    vec3 a = abs(L), s = sign(L); vec2 u; float k; if (a.y > a.x && a.y > a.z) { u = L.xz; k = s.y > 0. ? 1. : 6.; } else if (a.z > a.x) { u = L.xy; k = s.z > 0. ? 2. : 5.; } else { u = L.yz; k = s.x > 0. ? 3. : 4.; }
    float e = dots(u, k), px = .012; hole = smoothstep(-px, px, e); base = mix(vec3(.80, .66, .50), vec3(.90, .78, .63), ns(L * 5. + k)); base *= 1. - .07 * smoothstep(.55, .8, ns(L * vec3(3., 16., 3.) + 9.)); base = mix(vec3(.055, .03, .022), base, hole); gloss = mix(.35, .95, hole); rough = .16; base *= 1. - .3 * smoothstep(.03, 0., e) * hole; }
  else { // oxblood leather, two rows of stitches, a brass rim and a brass star
    float an = atan(L.z, L.x), r = length(L.xz), out_ = step(0., dot(n, n)); float t = L.y / ${CUP.h.toFixed(2)}, inside = step(r, mix(${CUP.r0.toFixed(2)}, ${CUP.r1.toFixed(2)}, t) - .05); float g = ns(L * 9.) * .5 + ns(L * 24.) * .32 + ns(L * 60.) * .18;
    base = mix(vec3(.075, .017, .010), vec3(.215, .058, .028), g); base = mix(base, base * vec3(1.35, 1.2, 1.05), smoothstep(.35, .7, ns(L * 2.3))); gloss = .5; rough = .55; n = normalize(n + (vec3(ns(L * 40.), ns(L * 40. + 7.), ns(L * 40. + 13.)) - .5) * .22);
    float band = max(smoothstep(.035, .025, abs(t - .16)), smoothstep(.035, .025, abs(t - .84))); base *= mix(1., .62, band * (1. - inside)); float st = max(smoothstep(.0085, .005, abs(abs(t - .16) - .022)), smoothstep(.0085, .005, abs(abs(t - .84) - .022))) * smoothstep(.36, .28, abs(fract(an * 7.) - .5)); base = mix(base, vec3(.93, .78, .5), st * (1. - inside));
    float brass = smoothstep(.955, .965, t); vec2 q = vec2((an - 1.62) * .98, L.y - 1.06); float sa = atan(q.x, q.y), sr = length(q), pt = abs(mod(sa + .6283, 1.2566) - .6283); vec2 e1 = vec2(.2 * .809 - .42, .2 * .588), e2 = vec2(sr * cos(pt) - .42, sr * sin(pt)); float star = smoothstep(-.008, .008, (e1.x * e2.y - e1.y * e2.x) / length(e1)) * (1. - inside), ring = smoothstep(.034, .022, abs(sr - .52)) * (1. - inside); if (abs(an - 1.62) > 1.2) { star = 0.; ring = 0.; } star = max(star, ring);
    if (star > .01) n = normalize(n + vec3(sin(sa * 5.), cos(sa * 5.), 0.) * .16 * star); brass = max(brass, star); base = mix(base, vec3(.93, .62, .2), brass); gloss = mix(gloss, 2.6, brass); rough = mix(rough, .22, brass); base *= mix(1., .42 + .5 * t * t, inside); if (inside > .5 && t < .9) gloss *= .35; }
  float lit = light(.006, 2.6), nl = max(0., dot(n, key)); vec3 r = reflect(-v, n); float fr = .04 + .96 * pow(1. - max(0., dot(n, v)), 5.);
  float ao = 1.; for (int i = 0; i < 5; i++) { vec3 w = d[i].xyz - P; float l = length(w); if (d[i].w > .5 && l > .56) ao *= 1. - .42 * max(0., dot(n, w / l)) / (l * l * 1.6 + .2); } ao *= mix(.5, 1., smoothstep(-.05, .75, P.y + n.y * .3 + .15));
  vec3 c = base * (room(n, 1.) * .74 * ao + vec3(1.42, 1.10, .80) * nl * lit + vec3(.50, .40, .30) * max(0., dot(n, normalize(vec3(.1, .35, .95)))) * ao);
  if (kind > .5 && gloss > 1.) c = c * .35 + base * room(r, rough) * 1.25 * ao; else c += room(r, rough) * (fr * .9 + .035) * gloss * mix(.45, 1., lit) * ao; vec3 hv = normalize(key + v); c += vec3(1.25, .95, .6) * pow(max(0., dot(n, hv)), mix(220., 16., rough)) * lit * gloss * mix(.65, .13, rough) * hole;
  c = c / (1. + c * .28) * 1.16; float a = fade; if (ghost > 0.) a *= ghost * smoothstep(1.35, 0., P.y) * smoothstep(1., .9, length((P.xz - vec2(-1.6, 1.)) / vec2(6.9, 2.95))); gl_FragColor = vec4(pow(clamp(c, 0., 1.), vec3(.86)) * a, a); }`;
// the table itself is painted: only the shadows on it are drawn
const TABLE = `precision highp float; varying vec3 P, N, L; uniform vec4 d[5]; uniform vec4 pot; ${LIT}
void main(){ float s = 1. - light(.002, 7.), a = 0.; for (int i = 0; i < 5; i++) { if (d[i].w < .5) continue; vec2 w = P.xz - d[i].xz; float h = max(0., d[i].y - .5); a = max(a, .8 * smoothstep(.98 + h * .5, .3, length(w)) / (1. + h * 2.4)); }
  if (pot.w > .01) { float h = max(0., pot.y); a = max(a, .85 * pot.w * smoothstep(1.6 + h * .4, .8, length(P.xz - pot.xz)) / (1. + h * 1.6)); } float k = (1. - (1. - s * .62) * (1. - a * .72)) * smoothstep(1.02, .93, length((P.xz - vec2(-1.6, 1.)) / vec2(6.9, 2.95))); gl_FragColor = vec4(vec3(.035, .012, .004) * k, k); }`;
const PVS = "attribute vec4 a; attribute vec4 b; uniform mat4 cam; uniform float px; varying vec4 C; void main(){ gl_Position = cam * vec4(a.xyz, 1.); gl_PointSize = a.w * px / gl_Position.w; C = b; }";
const PFS = "precision mediump float; varying vec4 C; uniform float add; void main(){ vec2 u = gl_PointCoord * 2. - 1.; float r = dot(u, u); if (r > 1.) discard; float a = C.a * (add > .5 ? pow(1. - r, 2.) : (1. - r) * (1. - r)); gl_FragColor = vec4(C.rgb * a, add > .5 ? 0. : a); }";

/** The canvas with the cup and five dice on it. null when the screen can't draw it (the game then keeps its older picture dice). */
export function diceTable({ onSound = () => {}, still = false } = {}) {
  const el = document.createElement("canvas"); el.className = "dc-canvas"; const gl = el.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true, preserveDrawingBuffer: still, powerPreference: "low-power" });
  if (!gl) return null;
  const make = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } ["p", "n"].forEach((n, i) => { if (vs === VS) gl.bindAttribLocation(p, i, n); }); if (vs === PVS) { gl.bindAttribLocation(p, 0, "a"); gl.bindAttribLocation(p, 1, "b"); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
  let PR; try { PR = { depth: make(VS, DEPTH), thing: make(VS, FS), table: make(VS, TABLE), puff: make(PVS, PFS) }; } catch (e) { console.warn("dice cup:", e.message); return null; }
  const mesh = ({ p, n, ix }) => { const b = [p, n].map((v) => { const o = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, o); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); return o; }), i = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW); return { b, i, len: ix.length }; };
  const DIE = mesh(cube()), POT = mesh(cup()), TOP = mesh({ p: [-7, 0, -3.4, 7, 0, -3.4, 7, 0, 3, -7, 0, 3], n: [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], ix: [0, 2, 1, 0, 3, 2] });
  const draw = (m) => { m.b.forEach((b, i) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 0, 0); }); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.i); gl.drawElements(gl.TRIANGLES, m.len, gl.UNSIGNED_SHORT, 0); };
  // the camera looks down on the table; its middle and scale are set so that places here fall on the painted table
  const s = sin(TILT), c = cos(TILT), eye = [0, s * EYE, c * EYE], fx = 2 * ONE * EYE / VIEW.w, fy = 2 * ONE * EYE / VIEW.h, ox = (MID[0] - VIEW.x) / VIEW.w * 2 - 1, oy = 1 - (MID[1] - VIEW.y) / VIEW.h * 2, near = 8, far = 44, A = (far + near) / (near - far), B = 2 * far * near / (near - far);
  // rows: view x = x, view y = c*y - s*z, view z = s*y + c*z - EYE; w = -view z
  const cam = new Float32Array([fx, -s * oy * 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
  const col = (vx, vy, vz, t) => [fx * vx - ox * vz, fy * vy - oy * vz, A * vz + (t ? B : 0), -vz];
  [col(1, 0, 0), col(0, c, s), col(0, -s, c), col(0, 0, -EYE, 1)].forEach((v, i) => cam.set(v, i * 4));
  /** Where a place on the table is on the stage. */
  const onStage = (x, y, z) => { const v = [0, 1, 2, 3].map((r) => cam[r] * x + cam[4 + r] * y + cam[8 + r] * z + cam[12 + r]); return [VIEW.x + (v[0] / v[3] + 1) / 2 * VIEW.w, VIEW.y + (1 - v[1] / v[3]) / 2 * VIEW.h, ONE * EYE / v[3]]; };
  const K = [-.62, .74, .18].map((v, _, a) => v / hypot(...a)), RX = (() => { const v = [K[2], 0, -K[0]], l = hypot(...v); return v.map((q) => q / l); })(), RY = [K[1] * RX[2], K[2] * RX[0] - K[0] * RX[2], -K[1] * RX[0]], SW = 7.4, SH = 5.2;
  const sun = new Float32Array([RX[0] / SW, RY[0] / SH, -K[0] / 12, 0, RX[1] / SW, RY[1] / SH, -K[1] / 12, 0, RX[2] / SW, RY[2] / SH, -K[2] / 12, 0, 0, 0, 0, 1]);
  const dark = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, dark); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1024, 1024, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const fb = gl.createFramebuffer(), rb = gl.createRenderbuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, dark, 0); gl.bindRenderbuffer(gl.RENDERBUFFER, rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, 1024, 1024); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, rb);
  const pbuf = gl.createBuffer(), dots = [];                       // dust and sparks: { p, v, size, life, age, c, add }

  const dice = Array.from({ length: 5 }, (_, i) => ({ n: 1, on: false, p: [ROW(i)[0], .5, ROW(i)[1]], q: lined(1, i) })), pot = { p: [HOME[0], 0, HOME[1]], q: [0, 0, 0, 1], a: 1 };
  function paint() {
    const w = el.width, h = el.height, D = new Float32Array(20); dice.forEach((d, i) => D.set([...d.p, d.on && d.p[1] > -.5 ? 1 : 0], i * 4));
    const things = [...dice.filter((d) => d.on).map((d) => [DIE, d.q, d.p, 0]), [POT, pot.q, pot.p, 1]];
    gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 1024, 1024); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(PR.depth.p); gl.uniformMatrix4fv(PR.depth.u("cam"), false, sun); gl.uniformMatrix4fv(PR.depth.u("sun"), false, sun); gl.uniform1f(PR.depth.u("flip"), 1);
    for (const [m, q, p] of things) { gl.uniform4fv(PR.depth.u("q"), q); gl.uniform3fv(PR.depth.u("at"), p); draw(m); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.bindTexture(gl.TEXTURE_2D, dark);
    const common = (P) => { gl.useProgram(P.p); gl.uniformMatrix4fv(P.u("cam"), false, cam); gl.uniformMatrix4fv(P.u("sun"), false, sun); gl.uniform4fv(P.u("d[0]"), D); };
    const T = PR.thing, each = (ghost) => { common(T); gl.uniform3fv(T.u("eye"), eye); gl.uniform1f(T.u("ghost"), ghost); gl.uniform1f(T.u("flip"), ghost ? -1 : 1); for (const [m, q, p, k] of things) { gl.uniform1f(T.u("kind"), k); gl.uniform1f(T.u("fade"), k ? pot.a : 1); gl.uniform4fv(T.u("q"), q); gl.uniform3fv(T.u("at"), p); draw(m); } };
    each(.2); gl.clear(gl.DEPTH_BUFFER_BIT); // what the varnish shows of them
    gl.disable(gl.DEPTH_TEST); common(PR.table); gl.uniform1f(PR.table.u("flip"), 1); gl.uniform4f(PR.table.u("pot"), pot.p[0], pot.p[1] - (turn(pot.q, [0, 1, 0])[1] < 0 ? CUP.h : 0), pot.p[2], pot.a); gl.uniform4f(PR.table.u("q"), 0, 0, 0, 1); gl.uniform3f(PR.table.u("at"), 0, 0, 0); draw(TOP);
    gl.enable(gl.DEPTH_TEST); each(0);
    if (dots.length) { gl.depthMask(false); gl.useProgram(PR.puff.p); gl.uniformMatrix4fv(PR.puff.u("cam"), false, cam); gl.uniform1f(PR.puff.u("px"), ONE * EYE * w / VIEW.w); for (const add of [0, 1]) { const l = dots.filter((o) => o.add === add && o.age >= 0); if (!l.length) continue; const v = new Float32Array(l.length * 8); l.forEach((o, i) => { const u = o.age / o.life; v.set([...o.p, o.size * (add ? 1 - u * .5 : 1 + u * 2.4), ...o.c, o.a * (add ? 1 - u * u : (1 - u) * min(1, u * 9))], i * 8); }); gl.uniform1f(PR.puff.u("add"), add); gl.bindBuffer(gl.ARRAY_BUFFER, pbuf); gl.bufferData(gl.ARRAY_BUFFER, v, gl.DYNAMIC_DRAW); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); } gl.drawArrays(gl.POINTS, 0, l.length); } gl.depthMask(true); }
  }
  const puff = (x, z, n, much, r0 = .2) => { for (let i = 0; i < n; i++) { const a = random() * 2 * PI, v = (2 + random() * 5) * much; dots.push({ p: [x + cos(a) * r0, .1 + random() * .1, z + sin(a) * r0], v: [cos(a) * v, .5 + random() * 1.2 * much, sin(a) * v * .8], drag: 4.5, g: 0, size: .5 + random() * .7 * much, life: .5 + random() * .5, age: 0, c: [.86, .62, .38], a: .26, add: 0 }); } };
  const spark = (x, y, z, n, much) => { for (let i = 0; i < n; i++) { const a = random() * 2 * PI, v = (2 + random() * 7) * much; dots.push({ p: [x, y, z], v: [cos(a) * v, 3 + random() * 9 * much, sin(a) * v * .7], drag: .6, g: -24, size: .07 + random() * .1, life: .4 + random() * .6, age: 0, c: [1, .72 + random() * .2, .3], a: .95, add: 1 }); } };
  let last = null; const step = (dt) => { for (const o of dots) { o.age += dt; if (o.age < 0) continue; const k = Math.exp(-o.drag * dt); o.v = [o.v[0] * k, o.v[1] * k + o.g * dt, o.v[2] * k]; o.p = o.p.map((v, i) => v + o.v[i] * dt); if (o.add && o.p[1] < .05) { o.p[1] = .05; o.v[1] *= -.4; } } for (let i = dots.length; i--;) if (dots[i].age > dots[i].life) dots.splice(i, 1); };

  /* ---------- a throw, as a function of time ---------- */
  const poseAt = (d, u) => { const f = clamp(u * 30, 0, d.at.length / 7 - 1), i = floor(f), k = f - i, g = (j) => { const a = d.at.slice(j * 7, j * 7 + 7).map((v) => v / 100); return [a.slice(0, 3), a.slice(3)]; }, [p, q] = g(i), [p2, q2] = g(min(i + 1, d.at.length / 7 - 1)); return [p.map((v, m) => mix(v, p2[m], k)), qmix(q, q2, k)]; };
  const cupTilt = (a) => qax(0, 0, 1, -a); // over to the right
  /** Everything about one throw. values = all five numbers, which = the dice that are thrown, kind = "pour" or "slam". fromRow: they are on the table and jump into the cup first. */
  function plan(values, which, kind, { fromRow = false, tense = false } = {}) {
    const list = [...which], shots = THROWS[kind + list.length], shot = shots[floor(random() * shots.length)], start = list.map((i) => ({ p: [...dice[i].p], q: dice[i].q })), order = list.map((_, k) => k);
    // the dice that end furthest left go to the places furthest left
    const ends = shot.map((d) => d.at[d.at.length - 7] / 100), rank = [...order].sort((a, b) => ends[a] - ends[b]), of = []; [...order].sort((a, b) => list[a] - list[b]).forEach((k, j) => { of[k] = shot[rank[j]]; });
    const fix = of.map((d, k) => loaded(d.at.slice(-4).map((v) => v / 100), values[list[k]])), IN = fromRow ? .5 + list.length * .05 : 0, SHAKE = kind === "slam" ? .62 : .5, GO = IN + SHAKE, len = max(...of.map((d) => d.from + d.at.length / 7)) / 30;
    const HOLD = kind === "slam" ? (tense ? 1.0 : .5) : 0, OUT = kind === "slam" ? GO + .3 + HOLD : GO + .16, REST = OUT + len, END = REST + .5, cx = -3.1, said = new Set(), once = (k, t, at, fn) => { if (t >= at && !said.has(k)) { said.add(k); fn(); } };
    const shaking = (t) => { const a = t * 2 * PI * 5.4, k = ease((t) / .12) * ease((SHAKE - t) / .1); return [sin(a) * .2 * k, abs(sin(a)) * .5 * k, sin(a + .7) * .24 * k]; };
    return { length: END, at(t) {
      // the cup
      let p = [...pot.home], q = [0, 0, 0, 1];
      const u = t - IN, ready = [cx, 1.5, LANE - .2];
      if (u < 0) { const k = ease(t / .22) * 1; p = [mix(HOME[0], -3.7, k), .5 * k + (fromRow ? 0 : 0), mix(HOME[1], -.9, k)]; q = cupTilt(.42 * k); }
      else if (u < SHAKE) { const from = fromRow ? [-3.7, .5, -.9] : [HOME[0], 0, HOME[1]], k = ease(u / .16), [sx, sy, sr] = shaking(u); p = [mix(from[0], cx, k) + sx, mix(from[1], 1.1, k) + sy, mix(from[2], LANE - .2, k)]; q = cupTilt(mix(fromRow ? .42 : 0, .12, k) + sr); }
      else if (kind === "pour") { const v = u - SHAKE, k = ease(v / .16), b = ease((v - .55) / .55), a = mix(.12, 1.95, k) * (1 - b); p = [mix(mix(cx, -3.9, k), HOME[0], b), mix(mix(1.1, 1.95, k), 0, b) + sin(b * PI) * .3, mix(LANE - .2, HOME[1], b)]; q = cupTilt(a); }
      else { const v = u - SHAKE, k = clamp(v / .3), up = sin(k * PI * .72) * 2.1, drop = ease((k - .5) / .5), a = mix(.12, PI, ease(k / .72)); const L = t - OUT, lift = ease(L / .2), b = ease((L - .2) / .5); // over, down hard, wait, up and away
        const down = [0, CUP.h, LANE], jig = L < 0 && k >= 1 ? sin(v * 75) * .025 * Math.exp(-(v - .3) * 9) : 0, tremble = tense && L < 0 && k >= 1 ? sin(v * 60) * .02 * ease((v - .5) / .6) : 0;
        p = k < 1 ? [mix(cx, 0, ease(k / .7)), mix(1.1 + up + 1.6 * ease(k / .72), CUP.h, drop), LANE] : [down[0] + jig + tremble, down[1], down[2]]; q = cupTilt(a);
        if (L > 0) { const y = CUP.h + lift * 2.1; p = [mix(0, HOME[0], b), mix(y, 0, ease((b - .15) / .85)), mix(LANE, HOME[1], b)]; q = cupTilt(PI * (1 - b)); } }
      pot.p = p; pot.q = q;
      // the dice
      list.forEach((i, k) => { const d = dice[i], src = of[k], turnIn = fix[k], go = kind === "slam" ? OUT + .09 : OUT + src.from / 30 - .02, [rx, rz] = ROW(i); d.on = true;
        if (t < IN && fromRow) { const v = clamp((t - .16 - k * .05) / .32), e = v, mouth = turn(cupTilt(.42), [0, CUP.h * .75, 0]); d.p = [mix(start[k].p[0], -3.7 + mouth[0], e), mix(start[k].p[1], .5 + mouth[1], e) + sin(e * PI) * 2.0, mix(start[k].p[2], -.9, e)]; d.q = qmul(qax(.3, .2, 1, e * 7), start[k].q); if (v >= 1) d.on = false; if (v > .92) once("in" + k, t, 0, () => onSound("drop")); }
        else if (t < go) d.on = false;
        else { const v = t - go, [p1, q1] = poseAt(src, v), g = ease((t - REST - .06 - k * .035) / .3), e = lined(values[i], i); let qq = qmul(q1, turnIn); if (g > 0) { d.p = [mix(p1[0], rx, g), mix(p1[1], .5, g) + sin(g * PI) * .55, mix(p1[2], rz, g)]; d.q = g >= 1 ? e : qmix(qq, square(qq, e), g); } else { d.p = p1; d.q = qq; } if (kind === "pour" && g <= 0) { const ax = turn(q, [0, 1, 0]), along = (d.p[0] - p[0]) * ax[0] + (d.p[1] - p[1]) * ax[1] + (d.p[2] - p[2]) * ax[2]; if (v < .3 && along < CUP.h - .45) d.on = false; } }
      });
      if (u > 0) once("shake", t, 0, () => onSound("shake")); if (kind === "pour") { once("out", t, OUT, () => { onSound("throw"); puff(-1.6, LANE, 5, .5); }); once("land", t, OUT + .28, () => puff(0, LANE, 6, .45)); } else { once("slam", t, GO + .3, () => { onSound("slam"); puff(0, LANE, 34, 1.5, 1.4); }); once("lift", t, OUT, () => { onSound("lift"); spark(0, .4, LANE, 46, .9); }); }
      if (t >= REST) once("rest", t, 0, () => onSound("rest"));
    } };
  }
  /** The turn of the lined-up die that is nearest to how it fell (it may be a quarter turn round), so it never spins on its way there. */
  const square = (q, e) => { let best = e, d = -1; for (let k = 0; k < 4; k++) { const r = qmul(qax(0, 1, 0, k * PI / 2), e), v = abs(r[0] * q[0] + r[1] * q[1] + r[2] * q[2] + r[3] * q[3]); if (v > d) { d = v; best = r; } } return best; };
  pot.home = [HOME[0], 0, HOME[1]];
  let raf = 0, busy = null; const alive = () => el.isConnected;
  const size = (w, h) => { if (el.width !== w || el.height !== h) { el.width = w; el.height = h; } };
  const tick = (now) => { raf = 0; if (!alive()) return; const dt = last == null ? 0 : min(.05, (now - last) / 1000); last = now; step(dt); if (busy) { busy.t += dt; busy.plan.at(min(busy.t, busy.plan.length)); if (busy.t >= busy.plan.length) { const b = busy; busy = null; b.done(); } } paint(); if (busy || dots.length) raf = requestAnimationFrame(tick); else last = null; };
  const wake = () => { if (!raf) raf = requestAnimationFrame(tick); };
  return {
    el, onStage, size, paint, step, plan, dice, pot, puff, spark, redraw: wake,
    /** The dice lying in their row. hidden: they are in the cup. */
    show(values, { hidden = false } = {}) { if (busy) return; dice.forEach((d, i) => { const [x, z] = ROW(i); d.on = !hidden; if (d.n !== values[i] || hidden || hypot(d.p[0] - x, d.p[2] - z) > .01) d.q = lined(values[i], i); d.n = values[i]; d.p = [x, .5, z]; }); pot.p = [...pot.home]; pot.q = [0, 0, 0, 1]; wake(); },
    throw(values, which, kind, o) { return new Promise((done) => { values.forEach((n, i) => { dice[i].n = n; }); busy = { plan: plan(values, which, kind, o), t: 0, done }; last = null; wake(); }); },
    /** How long this screen needs to draw it once, in ms. Reading a dot back makes it finish. */
    speed() { const one = new Uint8Array(4), go = () => { paint(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, one); }; go(); const t = performance.now(); go(); go(); go(); return (performance.now() - t) / 3; },
    /** Is anything moving? */ get busy() { return !!busy; },
    gone() { gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
