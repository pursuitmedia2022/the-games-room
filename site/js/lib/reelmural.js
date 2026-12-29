// Final Reel's jewel questions (Kevin 2026-12-30): "a beautiful art deco mural with the jewel at the center", self contained above
// the question, that folds out from the jewel. Four pictures take turns: Moon Cranes, The Feather Fans, Skyline, Golden Leopards.
// The jewel comes off the board, a gold fan opens behind it, and the rest unfolds or stacks up round it. The unfolding is drawn on
// three canvases for about two seconds and then stops; after that only cheap css movement is left (light, rays, sparkles), for slow
// TVs. The pieces are made by tools/final-reel/mural/pack.py. Look: css/reel-ny.css (.jm-). Numbers are points of a 1920 x 1080 picture.
import { CATS } from "../data/reel.js";
import { NY } from "./reelboard.js";

export const MURALS = ["cranes", "chorus", "skyline", "leopards"];
const X0 = 140, Y0 = 90, W = 1640, H = 570, CX = 960, CY = 376, DUR = 2300, D = Math.PI / 180, TAU = Math.PI * 2;
// where each piece sits on its painted sheet
const BOX = { crane: [52, 4, 1089, 1131], cfan: [1048, 57, 2009, 546], ccloud: [843, 822, 2027, 1123], girl: [14, 2, 990, 1138], gfan: [1010, 41, 2021, 610], stage: [966, 776, 2021, 1110],
  ta: [60, 26, 375, 1110], tb: [398, 290, 660, 1110], tc: [700, 626, 1105, 1110], sfan: [1128, 80, 2018, 511], plane: [1458, 585, 1922, 792], scloud: [1143, 858, 2023, 1110],
  cat: [12, 12, 960, 1122], lfan: [1103, 12, 2037, 487], palm: [1157, 508, 2037, 1139], leaf: [968, 825, 1413, 1139] };
const NEED = { cranes: ["cfan", "crane", "ccloud"], chorus: ["gfan", "girl", "stage"], skyline: ["sfan", "ta", "tb", "tc", "plane", "scloud"], leopards: ["lfan", "cat", "palm", "leaf"] };
const pics = {};
const load = (n) => (pics[n] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(pics[n].img = i); i.onerror = () => ok(null); i.src = `${NY}mural/${n}.webp`; }));
export const warmMurals = () => { MURALS.flatMap((m) => NEED[m]).forEach(load); new Image().src = `${NY}mural/star.webp`; };

const clamp = (x) => Math.max(0, Math.min(1, x)), ph = (t, a, d) => clamp((t - a) / d), out = (x) => 1 - (1 - x) ** 3, back = (x) => 1 + 2.35 * (x - 1) ** 3 + 1.35 * (x - 1) ** 2;
const wedge = (c, a, b) => { c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 1500, a, b); c.closePath(); };
/** Draw piece n (or the part of it in box b) with the sheet point px, py standing at 0, 0. */
function put(c, n, px, py, b = BOX[n]) {
  const im = pics[n]?.img, o = BOX[n]; if (!im) return;
  const f = im.naturalWidth / (o[2] - o[0]), g = im.naturalHeight / (o[3] - o[1]);
  c.drawImage(im, (b[0] - o[0]) * f, (b[1] - o[1]) * g, (b[2] - b[0]) * f, (b[3] - b[1]) * g, b[0] - px, b[1] - py, b[2] - b[0], b[3] - b[1]);
}
const at = (c, x, y, s, r, fn) => { c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(s, s); fn(); c.restore(); };
/** Both sides alike: fn draws the left one, x counted from the middle. */
const sides = (c, fn) => { for (const m of [1, -1]) { c.save(); c.translate(CX, 0); c.scale(m, 1); fn(m); c.restore(); } };
/** A fan of n slices round the jewel, above and below: they start upright and swing out to their places. */
function fan(c, name, hx, hy, t, s, n) {
  const p = ph(t, .4, .8); if (!p) return;
  const e = out(p), k = s * (.25 + .75 * back(ph(t, .4, .48))), order = [...Array(n).keys()].sort((i, j) => Math.abs(j - (n - 1) / 2) - Math.abs(i - (n - 1) / 2));
  c.save(); c.beginPath(); c.rect(X0, 0, W, 650); c.clip();
  for (const flip of [1, -1]) {
    c.save(); c.translate(CX, CY); c.scale(k, k * flip);
    if (e === 1) put(c, name, hx, hy);
    else for (const i of order) { const a = -Math.PI + Math.PI * i / n, b = a + Math.PI / n; c.save(); c.rotate((-Math.PI / 2 - (a + b) / 2) * (1 - e)); wedge(c, a - (i ? .008 : .07), b + (i < n - 1 ? .008 : .07)); c.clip(); put(c, name, hx, hy); c.restore(); }
    c.restore();
  }
  c.restore();
}
function clouds(c, name, t, a, y, s) {
  const p = out(ph(t, a, .8)); if (!p) return; const b = BOX[name];
  c.globalAlpha = clamp(p * 3); sides(c, () => at(c, 0, y + (1 - p) * 30, s * (.3 + .7 * p), 0, () => put(c, name, b[2] - 6, b[3]))); c.globalAlpha = 1;
}
/** Out from behind the jewel to x, y. */
const fly = (t, a, x, y, turn) => { const e = out(ph(t, a, .85)); return e && [x * e, CY + (y - CY) * e, .18 + .82 * e, turn * (1 - e)]; };

const HAIR = [[15, -5], [268, -5], [272, 120], [268, 170], [245, 200], [215, 226], [188, 232], [202, 250], [205, 330], [15, 330]].map((p) => p.map((v) => v * 2.048)); // round the dancer's fan
const TOWERS = [["tc", 902, -565, .5, [626, 783, 865, 937, 1108], 1], ["ta", 217, -398, .5, [26, 425, 835, 937, 1108], .8], ["tb", 529, -262, .47, [290, 486, 650, 875, 1108], 1]];
// each picture: [behind, sides, front]
const DRAW = {
  cranes: [(c, t) => fan(c, "cfan", 1528, 540, t, .6, 14),
    (c, t) => sides(c, () => { const f = fly(t, .8, -400, 398, -1.1); if (!f) return; at(c, f[0], f[1], .44 * f[2], f[3], () => {
      const px = 686, py = 676, n = 8, a0 = -200 * D, a1 = -110 * D, w = out(ph(t, 1.05, .95)); // the wing opens feather by feather
      if (w === 1) return put(c, "crane", px, py);
      for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n; c.save(); c.rotate((a0 - a) * (1 - w)); wedge(c, a - .006, a + (a1 - a0) / n + .006); c.clip(); put(c, "crane", px, py); c.restore(); }
      wedge(c, a1, a0 + TAU); c.clip(); put(c, "crane", px, py);
    }); }),
    (c, t) => clouds(c, "ccloud", t, 1.15, 652, .56)],
  chorus: [(c, t) => fan(c, "gfan", 1515, 606, t, .505, 16),
    (c, t) => sides(c, () => { const f = fly(t, .75, -392, 430, -.5); if (!f) return; at(c, f[0], f[1], .482 * f[2], f[3], () => {
      const px = 560, py = 700, hx = 399, hy = 420, n = 10, a0 = -265 * D, a1 = -35 * D, w = out(ph(t, 1.05, 1)); // and so does her fan
      if (w === 1) return put(c, "girl", px, py);
      const poly = (x, y) => { HAIR.forEach((p, i) => (i ? c.lineTo(p[0] - x, p[1] - y) : c.moveTo(p[0] - x, p[1] - y))); c.closePath(); };
      c.save(); c.translate(hx - px, hy - py);
      for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n, b = a + (a1 - a0) / n; c.save(); c.rotate((-140 * D - (a + b) / 2) * (1 - w)); c.beginPath(); poly(hx, hy); c.clip(); wedge(c, a - .006, b + .006); c.clip(); put(c, "girl", hx, hy); c.restore(); }
      c.restore(); c.beginPath(); c.rect(-3000, -3000, 6000, 6000); poly(px, py); c.clip("evenodd"); put(c, "girl", px, py);
    }); }),
    (c, t) => { // the stage stacks up, wide step first
      c.save(); c.beginPath(); c.rect(X0, 0, W, 657); c.clip();
      [[776, 832], [832, 900], [900, 1110]].forEach(([y0, y1], i) => { const q = ph(t, 1 + (2 - i) * .22, .45); if (!q) return; const hh = (y1 - y0) * .42; c.save(); c.translate(CX, 655 - (1110 - y0) * .42 + (1 - back(q)) * hh * 1.1); c.scale(.56, .42); put(c, "stage", 1493.5, y0, [966, y0, 2021, y1 + (i < 2 ? 1 : 0)]); c.restore(); });
      c.restore(); }],
  skyline: [(c, t) => fan(c, "sfan", 1573, 506, t, .66, 13),
    (c, t) => { c.save(); c.beginPath(); c.rect(X0, 0, W, 648); c.clip(); // every tower goes up floor by floor
      sides(c, () => { for (const [n, mx, x, s, cut, a] of TOWERS) for (let i = 0; i < 4; i++) { const q = ph(t, a + (3 - i) * .2, .42); if (!q) continue; const y0 = cut[i], y1 = cut[i + 1]; at(c, x, 648 + (y1 - y0) * s * (1 - out(q)), s, 0, () => put(c, n, mx, 1108, [BOX[n][0], y0, BOX[n][2], y1 + (i < 3 ? 1 : 0)])); } });
      c.restore(); const p = out(ph(t, 1.1, 1.2)); if (p) at(c, CX - 575 * p, CY + (210 - CY) * p, .36 * (.2 + .8 * p), -.12 + (1 - p) * .6, () => put(c, "plane", 1690, 690)); },
    (c, t) => clouds(c, "scloud", t, .9, 654, .66)],
  leopards: [(c, t) => fan(c, "lfan", 1570, 482, t, .62, 13),
    (c, t) => sides(c, () => {
      const w = out(ph(t, .95, .95)); if (w) { at(c, -330, 652, .56 * (.35 + .65 * w), 1 - w, () => put(c, "palm", 2018, 1132)); at(c, -560, 654, .5 * (.3 + .7 * w), 1.3 * (1 - w), () => put(c, "leaf", 1402, 1130)); }
      const s = .48, ox = -185 - 960 * s, e = out(ph(t, .85, .9)); // the cat steps out, on to blocks that stack up
      if (e) { c.save(); c.translate((ox + 480 * s) * e, CY + (652 - 520 * s - CY) * e); c.scale((.2 + .8 * e) * s, (.2 + .8 * e) * s); c.rotate(-.35 * (1 - e)); c.translate(-480, -598); c.beginPath(); [[0, 0], [980, 0], [980, 729], [690, 729], [690, 800], [505, 850], [505, 1152], [0, 1152]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.clip(); put(c, "cat", 0, 0); c.restore(); }
      [[512, 935, 1122], [512, 850, 935], [512, 726, 850]].forEach(([x, y0, y1], i) => { const q = ph(t, .7 + i * .16, .35); if (!q) return; c.save(); c.beginPath(); c.rect(-900, 0, 1200, 652); c.clip(); c.translate(ox, 652 - 1118 * s + (1 - out(q)) * (y1 - y0) * s * 1.2); c.scale(s, s); c.beginPath(); if (i === 2) c.rect(690, 729, 300, 200); else c.rect(505, 800, 500, 400); c.clip(); put(c, "cat", 0, 0, [x, y0, 960, y1]); c.restore(); });
    }), null],
};

const GLINTS = [[-128, -118], [104, -134], [150, 22], [92, 128], [-60, 150], [-158, 40], [-14, -182], [182, -88], [-190, -70], [200, 96], [-206, 110], [236, -10], [-246, 8], [-122, -228], [138, -222], [-640, 104], [640, 104], [-330, -262], [330, -262]];
const one = (cls, n, st) => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="${st(i)}"></i>`).join("");
const rays = () => { let s = ""; for (let i = 0; i < 72; i++) s += `<path d="M0 -140V${-[340, 268, 306, 268][i % 4]}" transform="rotate(${i * 5})"/>`; return `<svg class="jm-rays" viewBox="-350 -350 700 700"><defs><radialGradient id="jmr" gradientUnits="userSpaceOnUse" r="340"><stop offset=".6" stop-color="#ffe3a0"/><stop offset="1" stop-color="#ffe3a0" stop-opacity="0"/></radialGradient></defs><g fill="none" stroke="url(#jmr)" stroke-width="1.8">${s}</g></svg>`; };

/** Put picture `name` with the jewel of subject k into `host`. from: the element the jewel comes from. still: no movement, already open. */
export function mural(host, name, k, { from = null, still = false } = {}) {
  still ||= matchMedia("(prefers-reduced-motion: reduce)").matches;
  const el = document.createElement("div"); el.className = `jm jm-${name}${still ? " still" : ""}`; el.style.setProperty("--c", CATS[k].color); el.setAttribute("aria-hidden", "true");
  el.innerHTML = `<i class="jm-glow"></i><i class="jm-beams"></i>${rays()}<canvas class="jm-fan"></canvas><canvas class="jm-sides"></canvas><i class="jm-tint"></i><i class="jm-light"></i>${one("jm-b", 20, (i) => `--r:${i * 18}deg;--l:${[1, .7][i % 2]}`)}` +
    `<div class="jm-j"><img src="${NY}big${k}.webp" alt="" draggable="false"><i></i></div><canvas class="jm-front"></canvas>${one("jm-s", GLINTS.length, (i) => `--x:${GLINTS[i][0]};--y:${GLINTS[i][1]};--s:${[34, 22, 28][i % 3]};--d:${(i * 7 % 19) * .16}s`)}${one("jm-d", 14, (i) => `--x:${((i * 97) % 640) - 320};--y:${120 + (i * 53) % 130};--d:${(i * 5 % 14) * .32}s`)}`;
  host.prepend(el);
  const cv = [...el.querySelectorAll("canvas")], px = Math.min(1.25, Math.max(.4, el.clientWidth * (window.devicePixelRatio || 1) / W)), gem = el.querySelector(".jm-j");
  cv.forEach((c) => { c.width = Math.round(W * px); c.height = Math.round(H * px); });
  const draw = (t) => DRAW[name].forEach((fn, i) => { if (!fn) return; const c = cv[i].getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv[i].width, cv[i].height); c.setTransform(px, 0, 0, px, -X0 * px, -Y0 * px); c.imageSmoothingQuality = "high"; fn(c, t); });
  /** How to move the jewel so that it lies on element `on`. */
  const over = (on) => { const a = gem.getBoundingClientRect(), b = on?.getBoundingClientRect(); return b?.width && a.width ? `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${b.width / a.width * 1.04})` : "scale(.1)"; };
  let t0 = 0, dead = false, dir = 1;
  const tick = () => { if (dead) return; const t = performance.now() - t0; draw(dir > 0 ? t / 1000 : 2.15 * (1 - t / 700)); if (t < (dir > 0 ? DUR : 700)) requestAnimationFrame(tick); };
  Promise.all(NEED[name].map(load)).then(() => { if (dead) return; if (still) { draw(9); return; } t0 = performance.now(); tick(); });
  if (!still) gem.animate([{ transform: over(from) }, { transform: "translateY(-3%) scale(1.09)", offset: .7 }, { transform: "none" }], { duration: 620, easing: "cubic-bezier(.3,.1,.25,1)" });
  return {
    el, draw,
    /** Right: it blazes. Wrong: the light goes out of it. */
    done(right) { el.classList.add(right ? "won" : "lost"); },
    /** Fold it all away. to: the spot a won jewel drops into. then() runs when it is gone. */
    leave(to, then) {
      if (dead || el.classList.contains("out")) return;
      const end = () => { if (dead) return; dead = true; el.remove(); then?.(); };
      if (still) return end();
      el.classList.add("out"); dir = -1; t0 = performance.now(); tick();
      gem.animate(to ? [{ transform: "none", offset: 0 }, { transform: "scale(1.06)", offset: .35 }, { transform: over(to) }] : [{ transform: "none", opacity: 1 }, { transform: "scale(.6)", opacity: 0 }], { duration: to ? 1000 : 600, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
      setTimeout(end, to ? 1000 : 720);
    },
    drop() { dead = true; el.remove(); },
  };
}
