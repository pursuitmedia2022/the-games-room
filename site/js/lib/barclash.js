// Chess, Night Bar: the little scene when a piece is taken (Kevin 2026-12-26 on the first ones: "Love the kings feast video little scenes things"; new for
// the poster 2026-12-29). The attacker crosses the bar in its own way and knocks the other piece into the martini, smack into the glass, or to
// pieces: flat cubist ones. Everything is Web Animations started together, so a scene can be stepped (tools/chess/bar/film.cjs).
// 1600 x 900 units, the attacker always comes from the left, where there is room to run up; the glass is on the right.
import { h } from "./util.js";
import { play as sound } from "./fx.js";

const SRC = "/brand/chess/bar/", NAME = { P: "Pawn", R: "Rook", N: "Knight", B: "Bishop", Q: "Queen", K: "King" };
// The pictures: width for a height of 1, the middle of the foot across the picture, and the width of the foot (printed by tools/chess/bar/paint.py).
export const SIZE = {
  wP: [.737, .497, .733], wR: [.703, .498, .7], wN: [.662, .464, .615], wB: [.534, .498, .532], wQ: [.505, .498, .503], wK: [.432, .498, .43],
  bP: [.727, .497, .723], bR: [.697, .498, .693], bN: [.669, .467, .624], bB: [.544, .498, .542], bQ: [.526, .498, .523], bK: [.448, .498, .446],
};
const TALL = { P: 300, R: 340, N: 385, B: 430, Q: 480, K: 540 }, FLOOR = 735, HIT = 1200, MS = 3000, ENDS = ["glass", "lens", "cubes"], WET = { x: 1300, y: 200 };
const pic = (n) => `${SRC}${n}.webp`, got = new Map();
/** Fetches pictures ahead of time. */
export const fetchPics = (names) => Promise.all(names.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = pic(n); got.set(n, i); } return got.get(n).decode().catch(() => {}); }));
/** Knight takes Pawn: by and vic are board letters, capitals for White. */
export const clashName = (by, vic) => `${NAME[by.toUpperCase()]} takes ${NAME[vic.toUpperCase()]}`;
const key = (p) => (p === p.toUpperCase() ? "w" : "b") + p.toUpperCase();

// How each piece comes: the way across (x from 0 to 1) and what it does on the way (y up, r = lean in degrees, sx = turned side to side).
const CHARGE = {
  P: { x: [[0, 0], [.3, .27], [.36, .27], [.62, .56], [.68, .56], [1, 1]], y: [[0, 0], [.15, 78, 9], [.3, 0, -7], [.36, 0, 0], [.49, 84, 9], [.62, 0, -7], [.68, 0, -12], [.86, 96, 6], [1, 6, 26], [1.14, 0, 5], [1.3, 0, 0]] },
  R: { x: [[0, 0], [.34, .1], [.52, .06], [1, 1]], y: [[0, 0, 0], [.3, 0, 4], [.5, 0, -9], [.7, 7, 2], [.8, 0, 4], [.9, 6, 3], [1, 0, 9], [1.12, 26, 15], [1.28, 0, 0]] },
  N: { x: [[0, 0], [1, 1]], ease: "cubic-bezier(.5,.1,.8,.7)", y: [[0, 0, 4], [.16, 74, -9], [.32, 0, 7], [.48, 82, -9], [.64, 0, 7], [.84, 104, -11], [1, 34, 9], [1.16, 0, 5], [1.34, 0, 0]] },
  B: { x: [[0, 0], [.6, .82], [.8, .82], [1, 1]], y: [[0, 0, 3], [.6, 0, 2], [.8, 0, -30], [1, 0, 34], [1.14, 0, 28], [1.4, 0, 0]] },
  Q: { x: [[0, 0], [.7, .86], [1, 1]], y: [[0, 0, 2], [.42, 0, 0, 1], [.55, 14, 0, -1], [.68, 0, 0, 1], [.84, 0, -13], [1, 0, 21], [1.16, 0, 14], [1.36, 0, 0]] },
  K: { x: [[0, 0], [.2, .2], [.4, .42], [.6, .62], [1, 1]], y: [[0, 0, 0], [.1, 26, 7], [.2, 0, 0], [.3, 26, -7], [.4, 0, 0], [.5, 26, 7], [.6, 0, -8], [.82, 200, -6], [1, 12, 15], [1.1, 0, 6], [1.24, 0, 0]] },
};
const SOUNDS = { P: [["step", 130], ["step", 480], ["swipe", 1010]], R: [["rake", 420, .5]], N: [["gallop", 80, 1, 1100]], B: [["fall", 960, .5], ["swipe", 1030]], Q: [["swipe", 540], ["swipe", 1030]], K: [["step", 230], ["step", 470], ["step", 710], ["swipe", 960]] };
const CLANG = { P: "capture", R: "clash", N: "clash", B: "capture", Q: "slap", K: "boom" };
// A piece cut into flat planes, as parts of its picture.
const PLANES = ["0 0, 50% 0, 50% 34%, 0 26%", "50% 0, 100% 0, 100% 22%, 50% 34%", "0 26%, 50% 34%, 30% 62%, 0 56%", "50% 34%, 100% 22%, 100% 58%, 62% 66%", "50% 34%, 62% 66%, 44% 82%, 30% 62%", "0 56%, 30% 62%, 44% 82%, 0 100%", "44% 82%, 62% 66%, 100% 58%, 100% 80%", "0 100%, 44% 82%, 100% 80%, 100% 100%"];

/** Builds one scene. Returns { el, ms, run() } where run() starts it and answers with the animations; cues lists its sounds as [id, ms, volume, length]. */
export function buildClash(by, vic, end = ENDS[0]) {
  const A = key(by), V = key(vic), a = A[1], v = V[1], todo = [], go = (el, frames, delay, duration, easing = "linear", fill = "both") => todo.push([el, frames, { delay, duration, easing, fill }]);
  const [aw, am, af] = SIZE[A], [vw, vm, vf] = SIZE[V], at = TALL[a], vt = TALL[v], px = (n) => `${n}px`;
  const img = (n, w, m, tall, more = {}) => h("img", { class: "cl-pic", src: pic(n), alt: "", style: { height: px(tall), width: px(w * tall), left: px(-m * w * tall), transformOrigin: `${m * 100}% 100%`, ...more } });
  const shade = (w) => h("i", { class: "cl-shade", style: { width: px(w * 1.9), height: px(w * .34), left: px(-w * .5), top: px(-w * .26) } });
  const man = (x, ...kids) => h("div", { class: "cl-man", style: { left: px(x), top: px(FLOOR) } }, ...kids);
  // the attacker
  const vx = 850, ax = vx - (af * at + vf * vt) / 2 + 18 - (a === "N" ? 40 : 0), x0 = -260, c = CHARGE[a], long = c.y[c.y.length - 1][0];
  const body = h("div", { class: "cl-body" }, img(A, aw, am, at)), under = shade(af * at), att = man(0, under, body);
  go(att, c.x.map(([t, u]) => ({ offset: t, transform: `translateX(${x0 + (ax - x0) * u}px)` })), 0, HIT, c.ease || "linear");
  go(body, c.y.map(([t, y, r = 0, sx = 1]) => ({ offset: t / long, transform: `translateY(${-y}px) rotate(${r}deg) scaleX(${sx})`, easing: "ease-in-out" })), 0, HIT * long);
  go(under, c.y.map(([t, y]) => ({ offset: t / long, opacity: 1 - Math.min(.7, y / 200) })), 0, HIT * long);
  go(body, [{ transform: "none" }, { transform: "rotate(9deg)", offset: .4 }, { transform: "rotate(9deg)", offset: .6 }, { transform: "none" }], 2050, 700, "ease-in-out", "forwards"); // a small bow
  // the victim trembles, then goes flying
  const vBody = h("div", { class: "cl-body" }, img(V, vw, vm, vt)), vShade = shade(vf * vt), victim = man(vx, vShade, vBody), H = HIT + 10, w = vw * vt;
  go(vBody, Array.from({ length: 13 }, (_, k) => ({ transform: `translateX(${k % 12 ? (k % 2 ? 4 : -4) * (k / 12) : 0}px) rotate(${k % 12 ? (k % 2 ? 1.4 : -1.4) * (k / 12) : 0}deg)` })), 420, HIT - 420);
  const on = (el, from, to, t) => go(el, [{ opacity: from }, { opacity: from, offset: .999 }, { opacity: to }], t - 20, 20); on(vBody, 1, 0, HIT); on(vShade, 1, 0, HIT);
  const fly = h("div", { class: "cl-fly", style: { width: px(w), height: px(vt), left: px(-w / 2), top: px(-vt / 2) } }, h("img", { src: pic(V), alt: "" })), front = h("i", { class: "cl-front" }), drops = h("div", { class: "cl-drops" });
  const sx = vx + (.5 - vm) * w, sy = FLOOR - vt / 2, arc = (x1, y1, x2, y2, up, r1, r2, s1, s2, n = 16) => Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return { transform: `translate(${x1 + (x2 - x1) * u}px, ${y1 + (y2 - y1) * u - 4 * up * u * (1 - u)}px) rotate(${r1 + (r2 - r1) * u}deg) scale(${s1 + (s2 - s1) * u})` }; });
  const burst = (x, y, n, cls, t, reach, fall, half) => { for (let k = 0; k < n; k++) { const q = (k + .5) / n * Math.PI * (half ? 1 : 2) + (k * 7 % 5) * .09, r = reach * (.5 + (k * 13 % 10) / 18), z = 12 + (k * 11 % 5) * 6, e = h("i", { class: `${cls} s${k % 3}`, style: { width: px(z), height: px(z), left: px(x), top: px(y) } }); drops.append(e);
    go(e, Array.from({ length: 9 }, (_, j) => { const u = j / 8; return { opacity: j === 0 || j === 8 ? 0 : 1, transform: `translate(${Math.cos(q) * r * u}px, ${-Math.sin(q) * r * u + fall * u * u}px) rotate(${u * 400}deg)` }; }), t, 820); } };
  let last = HIT, acting = [fly]; const cues = [...SOUNDS[a], [CLANG[a], HIT - 30, 1], ["swipe", HIT + 130, .8]];
  if (end === "glass") { // plop: upside down in the martini, next to the olive
    const k = Math.min(.8, 215 / vt), land = H + 780, y = WET.y + 4; last = land; on(fly, 0, 1, HIT);
    go(fly, arc(sx, sy, WET.x, y, Math.min(230, (sy + y) / 2 - 190), 0, 540, 1, k), H, 780, "linear", "forwards");
    go(fly, [[90, 168], [-26, 186], [18, 176], [-8, 183], [0, 178]].map(([d, r]) => ({ transform: `translate(${WET.x}px, ${y + d}px) rotate(${r}deg) scale(${k})`, easing: "ease-in-out" })), land, 1000, "linear", "forwards");
    burst(WET.x, WET.y, 18, "wet", land, 230, 330, true); front.classList.add("on"); cues.push(["splash", land - 40, .9], ["laugh", land + 330, .45]);
  } else if (end === "lens") { // smack into the camera, then it slides down
    const land = H + 500, k = 760 / Math.max(vt, w); last = land; on(fly, 0, 1, HIT); go(fly, arc(sx, sy, 800, 430, 60, 0, 376, 1, k), H, 500, "ease-in", "forwards");
    go(fly, [["translate(800px, 430px) rotate(16deg)", 1.1, .86, 0], ["translate(800px, 430px) rotate(16deg)", 1, 1, .12], ["translate(800px, 442px) rotate(16deg)", 1, 1.02, .42], ["translate(790px, 1600px) rotate(6deg)", .97, 1.08, 1]].map(([t, x, y, offset]) => ({ offset, transform: `${t} scale(${x * k}, ${y * k})`, easing: offset > .4 ? "ease-in" : "ease-out" })), land, 1250, "linear", "forwards");
    cues.push(["slap", land - 50, 1], ["ooh", land + 260, .45]);
  } else { // it comes apart into flat planes, hangs there like a painting, and drops
    acting = PLANES.map((shape, k) => { const e = fly.cloneNode(true); e.style.clipPath = `polygon(${shape})`; const [cx, cy] = shape.split(",").map((q) => q.trim().split(" ").map(parseFloat)).reduce(([x, y], [i, j]) => [x + i / 400, y + j / 400], [0, 0]);
      e.style.transformOrigin = `${cx * 100}% ${cy * 100}%`; on(e, 0, 1, HIT); const dx = 90 + (cx - .5) * 620 + k * 14, dy = (cy - .5) * 420 - 70, r = (k % 2 ? 1 : -1) * (14 + k * 5), to = (x, y, q, z = 1) => ({ transform: `translate(${sx + x}px, ${sy + y}px) rotate(${q}deg) scale(${z})` });
      go(e, [{ ...to(0, 0, 0), easing: "cubic-bezier(.1,.7,.3,1)" }, { ...to(dx, dy, r, 1.12), offset: .35, easing: "linear" }, { ...to(dx * 1.08, dy - 8, r * 1.35, 1.14), offset: .62, easing: "ease-in" }, to(dx * 1.2, 900, r * 5, 1)], H, 1500, "linear", "forwards"); return e; });
    cues.push(["crack", HIT, .7], ["ooh", HIT + 420, .4]);
  }
  burst(vx - 40, FLOOR - vt * .55, 16, V[0] === "w" ? "red" : "teal", HIT, 380, 300);
  // where they hit: a fan of flat light, like the beams in the painting
  const rays = h("i", { class: "cl-rays", style: { left: px(vx - 40), top: px(FLOOR - vt * .55) } }), flash = h("i", { class: "cl-flash" });
  go(rays, [{ opacity: 0, transform: "scale(.2) rotate(-14deg)" }, { opacity: 1, transform: "scale(1) rotate(0deg)", offset: .25 }, { opacity: .8, transform: "scale(1.1) rotate(4deg)", offset: .6 }, { opacity: 0, transform: "scale(1.3) rotate(9deg)" }], HIT - 20, 520, "ease-out");
  go(flash, [{ opacity: 0 }, { opacity: .35, offset: .1 }, { opacity: 0 }], HIT - 20, 330);
  const cam = h("div", { class: "cl-cam" }, h("i", { class: "cl-room" }), rays, victim, att, ...(end === "glass" ? [...acting, front, drops] : [drops, ...acting]), flash);
  const jolt = (t, z, q) => [[0, 0, 0], [.15, -z, z * .6], [.35, z * .8, -z * .5], [.55, -z * .5, z * .3], [.78, z * .25, 0], [1, 0, 0]].map(([o, x, y]) => [t + o * 380, x, y, q]);
  const shots = [[0, 0, 0, 1], [HIT, 0, 0, 1.05], ...jolt(HIT + 1, 20, 1.07), ...(last > HIT ? jolt(last + 1, end === "lens" ? 24 : 9, 1.06) : []), [MS, 0, 0, 1.04]];
  go(cam, shots.map(([t, x, y, q]) => ({ offset: t / MS, transform: `translate(${x}px, ${y}px) scale(${q})` })), 0, MS);
  const say = h("div", { class: "cl-say" }, h("span", {}, clashName(by, vic)));
  go(say, [{ opacity: 0, transform: "translateX(-60px)" }, { opacity: 1, transform: "none" }], HIT + 170, 300, "ease-out");
  const stage = h("div", { class: "cl-stage" }, cam, say), el = h("div", { class: "cl", "aria-label": clashName(by, vic), "data-end": end }, stage);
  go(el, [{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .94 }, { opacity: 0 }], 0, MS);
  // a poster of its own in the middle, with the dimmed game round it (Kevin 2026-12-29: "I like the scenes not going all the way to the edges of the screen")
  const fit = () => { const top = document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0, foot = document.querySelector(".fe-bar")?.getBoundingClientRect().top || innerHeight, hh = foot - top, k = Math.min(innerWidth * .74 / 1600, hh * .9 / 900); stage.style.transform = `translate(${innerWidth / 2 - 800 * k}px, ${top + hh / 2 - 450 * k}px) scale(${k})`; };
  return { el, ms: MS, cues, fit, run: () => todo.map(([e, f, o]) => e.animate(f, o)) };
}

let turn = 0;
/** Plays the scene over the dimmed board; a click or a key moves on. */
export async function clash(by, vic) {
  await Promise.race([fetchPics(["scene", key(by), key(vic)]), new Promise((r) => setTimeout(r, 2500))]);
  const s = buildClash(by, vic, ENDS[turn++ % 3]); document.body.append(s.el); s.fit(); s.run();
  const stops = s.cues.map(([id, t, vol = 1, len]) => { const stop = sound(id, { delay: t / 1000, vol }); if (len) setTimeout(stop, t + len); return stop; });
  await new Promise((done) => {
    const off = () => { clearTimeout(timer); removeEventListener("pointerdown", skip, true); removeEventListener("keydown", skip, true); removeEventListener("gamesroom:leave", cut); removeEventListener("resize", s.fit); s.el.remove(); done(); };
    const cut = () => { stops.forEach((f) => f?.()); off(); }, skip = (e) => { e.preventDefault(); e.stopPropagation(); cut(); }, timer = setTimeout(off, s.ms);
    addEventListener("pointerdown", skip, true); addEventListener("keydown", skip, true); addEventListener("gamesroom:leave", cut); addEventListener("resize", s.fit);
  });
}
