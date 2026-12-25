// Chess: the little scene when a piece is taken (Kevin 2026-12-26: "Love the kings feast video little scenes things"). The attacker charges across the
// banquet table, hits the other piece, and its rider's head is knocked flying: into the wine, off the roast goose, or smack into the camera.
// Every kind of piece has its own charge. Everything is Web Animations started together, so a scene can be stepped (tools/chess/medieval/film.cjs).
// The scene is 1600 x 900 units and always runs left to right; when the blue army attacks, the whole table is mirrored.
import { h } from "./util.js";
import { play as sound } from "./fx.js";

const SRC = "/brand/chess/", NAME = { P: "Pawn", R: "Rook", N: "Knight", B: "Bishop", Q: "Queen", K: "King" };
// The pictures: width for a height of 1, the middle of the base across the picture, and the width of the base (printed by tools/chess/medieval/paint.py).
export const SIZE = {
  wP: [.674, .693, .410], wR: [.553, .506, .534], wN: [.650, .400, .323], wB: [.502, .646, .352], wQ: [.563, .628, .415], wK: [.524, .538, .481],
  bP: [.644, .351, .453], bR: [.592, .495, .566], bN: [.698, .602, .350], bB: [.490, .395, .387], bQ: [.616, .374, .423], bK: [.581, .440, .508],
};
const BARE = {
  wP: [.840, .672, .546], wR: [.913, .511, .811], wN: [.835, .360, .441], wB: [.744, .647, .521], wQ: [.853, .628, .629],
  bP: [.785, .385, .604], bR: [.975, .495, .848], bN: [.933, .619, .483], bB: [.706, .394, .557], bQ: [.923, .375, .634],
};
const HEAD = { wP: 1.212, wR: .764, wN: .783, wB: .707, wQ: .802, bP: 1.188, bR: .771, bN: .783, bB: .707, bQ: 1.007 };
const TALL = { P: 370, R: 450, N: 520, B: 500, Q: 520, K: 540 }, HEADS = { P: 165, R: 235, N: 290, B: 240, Q: 245 };
const FLOOR = 700, HIT = 1250, MS = 3150, CUP = { x: 1440, y: 379 }, ENDS = ["cup", "lens", "goose"];
const pic = (n) => `${SRC}${n}.webp`;
const got = new Map();
/** Fetches pictures ahead of time. */
export const fetchPics = (names) => Promise.all(names.map((n) => { if (!got.has(n)) { const i = new Image(); i.src = pic(n); got.set(n, i); } return got.get(n).decode().catch(() => {}); }));
export const clashReady = () => fetchPics(["clash", ...Object.keys(BARE).flatMap((k) => [`x-${k}`, `h-${k}`])]);

/** Knight takes Pawn: by and vic are board letters, capitals for White. */
export const clashName = (by, vic) => `${NAME[by.toUpperCase()]} takes ${NAME[vic.toUpperCase()]}`;
const key = (p) => (p === p.toUpperCase() ? "w" : "b") + p.toUpperCase();

// How each piece charges: the way across (x from 0 to 1) and what it does on the way (y up, r = lean in degrees, sx = turned side to side).
const CHARGE = {
  P: { x: [[0, 0], [.3, .27], [.36, .27], [.62, .56], [.68, .56], [1, 1]], y: [[0, 0], [.15, 78, 9], [.3, 0, -7], [.36, 0, 0], [.49, 84, 9], [.62, 0, -7], [.68, 0, -12], [.86, 96, 6], [1, 6, 26], [1.14, 0, 5], [1.3, 0, 0]] },
  R: { x: [[0, 0], [.34, .1], [.52, .06], [1, 1]], y: [[0, 0, 0], [.3, 0, 4], [.5, 0, -9], [.7, 7, 2], [.8, 0, 4], [.9, 6, 3], [1, 0, 9], [1.12, 26, 15], [1.28, 0, 0]] },
  N: { x: [[0, 0], [1, 1]], ease: "cubic-bezier(.5,.1,.8,.7)", y: [[0, 0, 4], [.16, 74, -9], [.32, 0, 7], [.48, 82, -9], [.64, 0, 7], [.84, 104, -11], [1, 34, 9], [1.16, 0, 5], [1.34, 0, 0]] },
  B: { x: [[0, 0], [.6, .82], [.8, .82], [1, 1]], y: [[0, 0, 3], [.6, 0, 2], [.8, 0, -30], [1, 0, 34], [1.14, 0, 28], [1.4, 0, 0]] },
  Q: { x: [[0, 0], [.7, .86], [1, 1]], y: [[0, 0, 2], [.42, 0, 0, 1], [.55, 14, 0, -1], [.68, 0, 0, 1], [.84, 0, -13], [1, 0, 21], [1.16, 0, 14], [1.36, 0, 0]] },
  K: { x: [[0, 0], [.2, .2], [.4, .42], [.6, .62], [1, 1]], y: [[0, 0, 0], [.1, 26, 7], [.2, 0, 0], [.3, 26, -7], [.4, 0, 0], [.5, 26, 7], [.6, 0, -8], [.82, 250, -6], [1, 12, 15], [1.1, 0, 6], [1.24, 0, 0]] },
};
const SOUNDS = { P: [["step", 130], ["step", 480], ["swipe", 1010]], R: [["ride", 120, .55, 1000]], N: [["gallop", 80, 1.2, 1150]], B: [["fall", 1000, .5], ["swipe", 1080]], Q: [["swipe", 540], ["swipe", 1080]], K: [["step", 230], ["step", 470], ["step", 710], ["swipe", 1000]] };
const CLANG = { P: "capture", R: "clash", N: "clash", B: "capture", Q: "slap", K: "boom" };

/** Builds one scene. Returns { el, ms, run() } where run() starts it and answers with the animations; cues lists its sounds as [id, ms, volume, length]. */
export function buildClash(by, vic, end = ENDS[Math.floor(Math.random() * ENDS.length)]) {
  const A = key(by), V = key(vic), a = A[1], v = V[1], flip = A[0] === "b", todo = [];
  const go = (el, frames, delay, duration, easing = "linear", fill = "both") => todo.push([el, frames, { delay, duration, easing, fill }]), then = (el, frames, delay, duration, easing) => go(el, frames, delay, duration, easing, "forwards"); // then: carries on from another movement of the same thing
  const box = (cls, x, ...kids) => h("div", { class: cls, style: { left: `${x}px`, top: `${FLOOR}px` } }, ...kids);
  // a picture standing with the middle of its base on the spot (mirrored pictures face the other way)
  const stand = (name, [w, m], tall) => { const mid = flip ? 1 - m : m; return h("img", { class: "cl-pic", src: pic(name), alt: "", style: { height: `${tall}px`, width: `${w * tall}px`, left: `${-mid * w * tall}px`, transformOrigin: `${mid * 100}% 100%` } }); };
  const glass = (name, size, tall) => h("div", { class: "cl-glass" }, stand(name, size, tall));
  const shade = (w) => h("i", { class: "cl-shade", style: { width: `${w * 1.5}px`, height: `${w * .34}px`, marginLeft: `${-w * .75}px`, marginTop: `${-w * .2}px` } });

  const at = TALL[a], vt = TALL[v], [aw, am] = SIZE[A], [vw, vm] = SIZE[V], front = aw * at * (1 - (flip ? 1 - am : am)), back = vw * vt * (flip ? 1 - vm : vm);
  const vx = 905, ax = vx - Math.min(back, SIZE[V][2] * vt * .5 + 20) - front + (a === "N" ? 60 : 34), x0 = -260, c = CHARGE[a];
  // the attacker
  const aBody = h("div", { class: "cl-body" }, stand(A, SIZE[A], at)), aShade = shade(SIZE[A][2] * at), att = box("cl-man", 0, glass(A, SIZE[A], at), aShade, aBody);
  go(att, c.x.map(([t, u]) => ({ offset: t, transform: `translateX(${x0 + (ax - x0) * u}px)` })), 0, HIT, c.ease || "linear");
  const long = c.y[c.y.length - 1][0];
  go(aBody, c.y.map(([t, y, r = 0, sx = 1]) => ({ offset: t / long, transform: `translateY(${-y}px) rotate(${r}deg) scaleX(${sx})`, easing: "ease-in-out" })), 0, HIT * long);
  go(aShade, c.y.map(([t, y]) => ({ offset: t / long, opacity: 1 - Math.min(.7, y / 200), transform: `scale(${1 - y / 500})` })), 0, HIT * long);
  [0, 1].forEach((k) => then(aBody, [{ transform: "none" }, { transform: "translateY(-46px) rotate(-4deg)", easing: "ease-in" }, { transform: "none" }], 2060 + k * 330, 300, "ease-out")); // very pleased with itself
  // the victim shakes, then loses its rider
  const whole = stand(V, SIZE[V], vt), bareTall = SIZE[V][2] * vt / BARE[V][2], bare = stand(`x-${V}`, BARE[V], bareTall), vBody = h("div", { class: "cl-body" }, whole), vBare = h("div", { class: "cl-body" }, bare), vGlass = glass(V, SIZE[V], vt), vShade = shade(SIZE[V][2] * vt);
  const victim = box("cl-man", vx, vGlass, vShade, vBody, vBare), on = (el, from, to, t) => go(el, [{ opacity: from }, { opacity: from, offset: .999 }, { opacity: to }], t - 20, 20);
  go(vBody, Array.from({ length: 13 }, (_, k) => ({ transform: `translateX(${k % 12 ? (k % 2 ? 5 : -5) * (k / 12) : 0}px) rotate(${k % 12 ? (k % 2 ? 1.6 : -1.6) * (k / 12) : 0}deg)` })), 420, HIT - 420);
  on(vBody, 1, 0, HIT); on(vBare, 0, 1, HIT); on(vGlass, 1, 0, HIT); on(vShade, 1, 0, HIT);
  const fly = Array.from({ length: 13 }, (_, k) => { const u = k / 12; return { transform: `translate(${u * 1000}px, ${-330 * 4 * u * (1 - u) * .62 + u * u * 420}px) rotate(${u * 330}deg)` }; });
  vBare.style.transformOrigin = `0 ${-bareTall / 2}px`; go(vBare, fly, HIT, 950, "cubic-bezier(.12,.5,.7,1)");
  // the head
  const ht = HEADS[v], hw = HEAD[V] * ht, head = h("div", { class: "cl-head", style: { height: `${ht}px`, width: `${hw}px`, marginLeft: `${-hw / 2}px`, marginTop: `${-ht / 2}px` } }, h("img", { src: pic(`h-${V}`), alt: "" }));
  const hx = vx, hy = FLOOR - vt + ht * .45, H = HIT + 20; on(head, 0, 1, HIT);
  const arc = (x1, y1, x2, y2, up, r1, r2, s1, s2, n = 16) => Array.from({ length: n + 1 }, (_, k) => { const u = k / n; return `translate(${x1 + (x2 - x1) * u}px, ${y1 + (y2 - y1) * u - 4 * up * u * (1 - u)}px) rotate(${r1 + (r2 - r1) * u}deg) scale(${s1 + (s2 - s1) * u})`; });
  const drops = h("div", { class: "cl-drops" }), over = h("i", { class: "cl-over" });
  const burst = (x, y, n, cls, t, reach, fall) => { for (let k = 0; k < n; k++) { const q = (k + .5) / n * Math.PI * (cls === "wine" ? 1 : 2) + (k * 7 % 5) * .09, r = reach * (.5 + (k * 13 % 10) / 18), z = 9 + (k * 11 % 5) * 5, e = h("i", { class: cls, style: { width: `${z}px`, height: `${z}px`, left: `${x}px`, top: `${y}px` } }); drops.append(e);
    go(e, Array.from({ length: 9 }, (_, j) => { const u = j / 8; return { opacity: j === 0 ? 0 : j === 8 ? 0 : 1, transform: `translate(${Math.cos(q) * r * u}px, ${-Math.sin(q) * r * u + fall * u * u}px) rotate(${u * 500}deg)` }; }), t, 820); } };
  let last = 0; const cues = [...SOUNDS[a], [CLANG[a], HIT - 30, 1], ["swipe", HIT + 130, .8]];
  if (end === "cup") {
    const s = Math.min(.74, 118 / hw), land = H + 830, lift = .15 * ht * s; last = land;
    go(head, arc(hx, hy, CUP.x, CUP.y - 10, Math.min(250, (hy + CUP.y) / 2 - 135), 0, 720, 1.1, s).map((transform) => ({ transform })), H, 830);
    then(head, [[60, 0], [-44, -9], [-20, 7], [-34, -4], [-28, 0]].map(([y, r]) => ({ transform: `translate(${CUP.x}px, ${CUP.y + y - (y < 0 ? lift : 0)}px) rotate(${r}deg) scale(${s})`, easing: "ease-in-out" })), land, 1000);
    burst(CUP.x, CUP.y, 18, "wine", land, 210, 300); cues.push(["splash", land - 40, .9], ["laugh", land + 330, .5]); over.classList.add("on");
  } else if (end === "lens") {
    const land = H + 520; last = land;
    go(head, arc(hx, hy, 800, 420, 60, 0, 372, 1.1, 720 / ht).map((transform) => ({ transform })), H, 520, "ease-in");
    then(head, [["translate(800px, 420px) rotate(12deg)", 1.12, .86, 0], ["translate(800px, 420px) rotate(12deg)", 1, 1, .12], ["translate(800px, 432px) rotate(12deg)", 1, 1.02, .42], ["translate(790px, 1500px) rotate(4deg)", .97, 1.1, 1]].map(([t, x, y, offset]) => ({ offset, transform: `${t} scale(${x * 720 / ht}, ${y * 720 / ht})`, easing: offset > .4 ? "ease-in" : "ease-out" })), land, 1250);
    cues.push(["slap", land - 50, 1], ["ooh", land + 260, .5]);
  } else {
    const gx = 1470, gy = 372, land = H + 640; last = land;
    go(head, arc(hx, hy, gx, gy, Math.min(210, (hy + gy) / 2 - 135), 0, 400, 1.1, .95).map((transform) => ({ transform })), H, 640);
    then(head, arc(gx, gy, 930, 1120, 460, 400, -240, .95, 1.5).map((transform) => ({ transform })), land, 1000, "cubic-bezier(.3,.3,.7,.8)");
    burst(gx, gy + 60, 14, "crumb", land, 200, 260); cues.push(["boing", land - 30, 1], ["laugh", land + 380, .5]);
  }
  burst(vx - 60, FLOOR - vt * .62, 20, V[0] === "w" ? "chip ivory" : "chip", HIT, 420, 330);
  const star = h("i", { class: "cl-star", style: { left: `${vx - 70}px`, top: `${FLOOR - vt * .6}px` } }), flash = h("i", { class: "cl-flash" });
  go(star, [{ opacity: 0, transform: "scale(.2) rotate(-12deg)" }, { opacity: 1, transform: "scale(1.1) rotate(0deg)", offset: .3 }, { opacity: 1, transform: "scale(1) rotate(3deg)", offset: .6 }, { opacity: 0, transform: "scale(1.25) rotate(8deg)" }], HIT - 20, 380, "ease-out");
  go(flash, [{ opacity: 0 }, { opacity: .4, offset: .1 }, { opacity: 0 }], HIT - 20, 330);
  // the camera leans in, jolts when they hit, and again when the head lands
  const cam = h("div", { class: "cl-cam" }, h("i", { class: "cl-room" }), h("i", { class: "cl-fire" }), victim, att, star, end === "cup" ? [head, over, drops] : [drops, head], flash);
  const jolt = (t, z, s) => [[0, 0, 0], [.15, -z, z * .6], [.35, z * .8, -z * .5], [.55, -z * .5, z * .3], [.78, z * .25, 0], [1, 0, 0]].map(([o, x, y]) => [t + o * 380, x, y, s]);
  const shots = [[0, 0, 0, 1], [HIT, 0, 0, 1.06], ...jolt(HIT + 1, 24, 1.09), ...jolt(last + 1, end === "lens" ? 26 : 10, 1.07), [MS, 0, 0, 1.04]].sort((p, q) => p[0] - q[0]);
  go(cam, shots.map(([t, x, y, s]) => ({ offset: t / MS, transform: `translate(${x}px, ${y}px) scale(${s})` })), 0, MS);
  const say = h("div", { class: "cl-say" }, clashName(by, vic));
  go(say, [{ opacity: 0, transform: "scale(1.7) rotate(-3deg)" }, { opacity: 1, transform: "scale(.96) rotate(-1.5deg)", offset: .7 }, { opacity: 1, transform: "scale(1) rotate(-1.5deg)" }], HIT + 170, 300, "ease-out");
  const stage = h("div", { class: "cl-stage" }, h("div", { class: "cl-side" + (flip ? " flip" : "") }, cam), say), el = h("div", { class: "cl", "aria-label": clashName(by, vic) }, stage);
  go(el, [{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .94 }, { opacity: 0 }], 0, MS);
  const fit = () => { const k = Math.max(innerWidth / 1600, innerHeight / 900); stage.style.transform = `translate(${innerWidth / 2 - 800 * k}px, ${innerHeight / 2 - 450 * k}px) scale(${k})`; say.style.fontSize = `${Math.min(92, innerWidth / k * .062)}px`; };
  return { el, ms: MS, cues, fit, run: () => todo.map(([e, f, o]) => e.animate(f, o)) };
}

let turn = Math.floor(Math.random() * 3);
/** Plays the scene over the whole screen; a click or a key moves on. */
export async function clash(by, vic) {
  await Promise.race([fetchPics(["clash", key(by), key(vic), `x-${key(vic)}`, `h-${key(vic)}`]), new Promise((r) => setTimeout(r, 2500))]);
  const s = buildClash(by, vic, ENDS[turn++ % 3]); document.body.append(s.el); s.fit(); s.run();
  const stops = s.cues.map(([id, t, vol = 1, len]) => { const stop = sound(id, { delay: t / 1000, vol }); if (len) setTimeout(stop, t + len); return stop; });
  await new Promise((done) => {
    const off = () => { clearTimeout(timer); removeEventListener("pointerdown", skip, true); removeEventListener("keydown", skip, true); removeEventListener("gamesroom:leave", cut); removeEventListener("resize", s.fit); s.el.remove(); done(); };
    const cut = () => { stops.forEach((f) => f?.()); off(); }, skip = (e) => { e.preventDefault(); e.stopPropagation(); cut(); }, timer = setTimeout(off, s.ms);
    addEventListener("pointerdown", skip, true); addEventListener("keydown", skip, true); addEventListener("gamesroom:leave", cut); addEventListener("resize", s.fit);
  });
}
