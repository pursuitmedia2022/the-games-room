// Timeline's logo (Kevin 2026-12-28: "have it changing from one type of font/design to another with lightening/electricity around it", then
// "I like the first logo, but with the spiral behind it"). The word is painted in six styles, from Egypt to neon. Sparks jump round it, and every
// few seconds a bolt comes down, the word flashes white and it is the next style. The spiral is a picture turned by css/logofx.css; the rest is
// drawn here on one canvas. Always plays, like every other logo effect. The words come from tools/timeline-past/logo/electric.
import { resting } from "./cool.js";

const W = 1280, H = 640, CX = 640, CY = 320, N = 6;   // the stage everything is drawn on
const HOLD = 2.3, CHANGE = 1, HIT = .16, SWAP = .24;  // seconds: a style stays, the bolt's part, when it lands, when the word changes
const PAD = 60;                                       // room round a word for its glow
const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.ceil(w), height: Math.ceil(h) });
const clamp = (v) => Math.min(1, Math.max(0, v));
export const rnd = (...s) => { let h = 2166136261; for (const v of s) { h ^= (v * 7919.7 + 13) | 0; h = Math.imul(h, 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h ^= h >>> 15; } return (h >>> 0) / 4294967296; };

/* ---------- the words ---------- */
const eras = [];   // made when first needed, dropped when no logo has been on screen for a while
let shown = 0, dropping = 0;
function era(n) {
  if (eras[n]) return eras[n];
  const img = document.createElement("img"); // not new Image(): tidy.js would empty it when a game is left, and the menu needs it too
  const s = eras[n] = { ready: false };
  s.loaded = new Promise((ok) => { s.done = ok; });
  img.onerror = () => { s.done(false); if (eras[n] === s) delete eras[n]; };
  img.onload = () => {
    const w = img.naturalWidth * 1.25, h = img.naturalHeight * 1.25, x = CX - w / 2, y = CY - h / 2;
    const soft = (colour, blur, k, twice) => { // the word's shape in one colour, small, with a soft edge
      const shape = canvas(w * k, h * k), g = shape.getContext("2d"); g.drawImage(img, 0, 0, shape.width, shape.height); g.globalCompositeOperation = "source-in"; g.fillStyle = colour; g.fillRect(0, 0, shape.width, shape.height);
      if (!blur) return shape;
      const c = canvas((w + 2 * PAD) * k, (h + 2 * PAD) * k), d = c.getContext("2d"); d.filter = `blur(${blur * k}px)`; for (let i = 0; i <= twice; i++) d.drawImage(shape, PAD * k, PAD * k); return c;
    };
    // places along the outside of the letters, for the sparks to jump between
    const q = 5, k = canvas(w / q, h / q), g = k.getContext("2d"), edge = []; g.drawImage(img, 0, 0, k.width, k.height);
    const a = g.getImageData(0, 0, k.width, k.height).data, ink = (i, j) => a[(j * k.width + i) * 4 + 3] > 120, add = (i, j) => edge.push([x + i * q, y + j * q]);
    for (let i = 0; i < k.width; i++) { let j = 0, m = k.height - 1; while (j < m && !ink(i, j)) j++; if (!ink(i, j)) continue; while (!ink(i, m)) m--; add(i, j); add(i, m); }
    for (let j = 0; j < k.height; j++) { let i = 0, m = k.width - 1; while (i < m && !ink(i, j)) i++; if (!ink(i, j)) continue; while (!ink(m, j)) m--; add(i, j); add(m, j); }
    Object.assign(s, { ready: true, img, w, h, x, y, edge, white: soft("#f2f0ff", 0, .8), glow: soft("#8a72ff", 18, .3, 1), dark: soft("#0c0620", 11, .35, 5) });
    s.done(true);
  };
  img.src = `/brand/timeline/logo/era${n}.webp`;
  return s;
}

/* ---------- lightning ---------- */
export function jagged(x0, y0, x1, y1, rough, seed, depth) {
  let p = [[x0, y0], [x1, y1]], d = Math.hypot(x1 - x0, y1 - y0) * rough;
  for (let k = 0; k < depth; k++, d *= .53) {
    const q = [p[0]];
    for (let i = 1; i < p.length; i++) { const [ax, ay] = p[i - 1], [bx, by] = p[i], L = Math.hypot(bx - ax, by - ay) || 1, o = (rnd(seed, k, i) - .5) * 2 * d; q.push([(ax + bx) / 2 - (by - ay) / L * o, (ay + by) / 2 + (bx - ax) / L * o], p[i]); }
    p = q;
  }
  return p;
}
export function glowLine(c, p, w, a) {
  if (a <= 0) return;
  c.save(); c.globalCompositeOperation = "lighter"; c.lineJoin = c.lineCap = "round";
  c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  for (const [k, al, col] of [[9, .07, "120,120,255"], [5, .14, "120,120,255"], [2.6, .4, "120,120,255"], [1, 1, "238,240,255"]]) { c.lineWidth = w * k; c.strokeStyle = `rgba(${col},${al * a})`; c.stroke(); }
  c.restore();
}
function bolt(c, x0, y0, x1, y1, seed, w, a, forks) {
  const p = jagged(x0, y0, x1, y1, .2, seed, 6); glowLine(c, p, w, a);
  for (let f = 0; f < forks; f++) {
    const [x, y] = p[Math.floor(p.length * (.2 + .6 * rnd(seed, 77, f)))], g = Math.atan2(y1 - y0, x1 - x0) + (rnd(seed, 78, f) - .5) * 1.7, L = 60 + 130 * rnd(seed, 79, f);
    glowLine(c, jagged(x, y, x + Math.cos(g) * L, y + Math.sin(g) * L, .2, seed + f * 9 + 1, 4), w * .5, a * .8);
  }
}
/** Sparks jumping along the outside of the word: up to `n` at once, each lit `on` of the time. */
function jumps(c, s, t, n, on, w) {
  for (let k = 0; k < n; k++) {
    const T = t / (.34 + .05 * (k % 5)) + k * .37, i = Math.floor(T), f = T - i; if (rnd(k, i, 3) > on) continue;
    const e = s.edge, [ax, ay] = e[Math.floor(rnd(k, i, 1) * e.length)], reach = 120 + 200 * rnd(k, i, 5); let b = null;
    for (let z = 0; z < 12 && !b; z++) { const q = e[Math.floor(rnd(k, i, 20 + z) * e.length)], d = Math.hypot(q[0] - ax, q[1] - ay); if (d > 60 && d < reach && (q[1] - CY) * (ay - CY) > 0) b = q; }
    if (!b) continue;
    const mx = (ax + b[0]) / 2, my = (ay + b[1]) / 2 + (ay > CY ? 1 : -1) * (14 + 34 * rnd(k, i, 6)), sd = i * 31 + k * 7 + Math.floor(t * 18) * 101;
    glowLine(c, [...jagged(ax, ay, mx, my, .17, sd, 4), ...jagged(mx, my, b[0], b[1], .17, sd + 5, 4).slice(1)], w * (.7 + .6 * rnd(k, i, 8)), Math.min(1, f * 6, (1 - f) * 4) * (.7 + .3 * rnd(sd)));
  }
}
function embers(c, x, y, age, seed) {
  if (age > .9) return;
  c.save(); c.globalCompositeOperation = "lighter"; c.lineCap = "round";
  for (let i = 0; i < 46; i++) {
    const g = rnd(seed, i, 1) * Math.PI * 2, v = 120 + 420 * rnd(seed, i, 2), L = .35 + .5 * rnd(seed, i, 3); if (age > L) continue;
    const at = (a) => [x + Math.cos(g) * v * a, y + Math.sin(g) * v * a * .8 + 520 * a * a];
    c.strokeStyle = `rgba(${i % 3 ? "200,205,255" : "255,226,170"},${1 - age / L})`; c.lineWidth = 2.6 * (1 - age / L) + .6; c.beginPath(); c.moveTo(...at(Math.max(0, age - .03))); c.lineTo(...at(age)); c.stroke();
  }
  c.restore();
}
/** Bolts die away before the edge of the canvas instead of being cut off by it. */
function fadeEdges(c) {
  c.save(); c.globalCompositeOperation = "destination-out";
  for (const [x0, y0, x1, y1] of [[0, 0, 0, 90], [0, H, 0, H - 60], [0, 0, 60, 0], [W, 0, W - 60, 0]]) { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, "#000"); g.addColorStop(1, "rgba(0,0,0,0)"); c.fillStyle = g; c.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || W, Math.abs(y1 - y0) || H); }
  c.restore();
}

/** Paints the moment t (seconds). False while the painted word isn't there yet. */
export function drawStorm(c, t) {
  const i = Math.floor(t / (HOLD + CHANGE)), next = era((i + 1) % N), now = era(i % N);
  if (!now.ready) return false;
  strike(c, now, next.ready ? next : now, t - i * (HOLD + CHANGE) - HOLD, t, i);
  return true;
}
/** For the end of the intro film (lib/tlfilm.js): these eras, fetched and kept. */
export async function filmWords(list) { const l = list.map(era); return (await Promise.all(l.map((s) => s.loaded))).every(Boolean) && l; }
/** The same logo in a film: t seconds in, `words` one after another, with a bolt landing at each of `hits`. */
export function drawStrikes(c, words, hits, t) {
  let k = 0; while (k < hits.length - 1 && t >= hits[k + 1] - HIT) k++;
  const u = t - hits[k] + HIT;
  if (u < CHANGE) strike(c, words[k], words[k + 1], u, t, k); else strike(c, words[k + 1], words[k + 1], -1, t, k); // afterwards the word just stands there
}
/** One word being struck into the next. u = seconds since the bolt started down (below 0: not yet), i = which strike this is. */
function strike(c, from, to, u, t, i) {
  const s = u < SWAP ? from : to;
  const put = (img, a, pad = 0) => { if (a <= 0) return; c.globalAlpha = Math.min(1, a); c.drawImage(img, s.x - pad, s.y - pad, s.w + 2 * pad, s.h + 2 * pad); c.globalAlpha = 1; };
  const since = u - HIT, kick = since > 0 ? 1 + .09 * Math.exp(-since * 7) * Math.cos(since * 26) : 1;
  c.clearRect(0, 0, W, H);
  c.save(); c.translate(CX, CY); c.scale(kick, kick); c.translate(-CX, -CY);
  put(s.glow, .3 + .12 * Math.sin(t * 9) + .1 * rnd(Math.floor(t * 14)) + (since > 0 ? 1.4 * Math.exp(-since * 3.2) : 0), PAD);
  put(s.dark, .92, PAD); put(s.img, 1); put(s.white, since < 0 ? 0 : 1 - (u - SWAP - .06) / .34); c.restore();
  if (u < 0) { jumps(c, s, t, 8, .7, 2.5); return; }
  const x = CX + (rnd(i, 4) - .5) * 620, top = CY - 120, f = Math.floor(u * 22);
  if (since < 0) bolt(c, x + 60, -30, x + 20 * rnd(i, f), -30 + (top + 30) * clamp(u / HIT + .3), i * 50 + f, 2.4, .7, 2);
  else {
    if (u < .52) {
      const a = u < .4 ? (f % 3 === 1 ? .55 : 1) : 1 - (u - .4) / .12;
      bolt(c, x + 60, -30, x, top, i * 50 + 9 + (f >> 1), 5.5, a, 5);
      for (let q = 0; q < 6; q++) { const [ex, ey] = s.edge[Math.floor(rnd(i, q, 40) * s.edge.length)], g = Math.atan2((ey - CY) * 2.4, ex - CX), L = 90 + 130 * rnd(i, q, 41); bolt(c, ex, ey, ex + Math.cos(g) * L, ey + Math.sin(g) * L, i * 90 + q * 13 + f, 2.4, a * .9, 1); }
    }
    jumps(c, s, t, 16, .9 * (1 - since / (CHANGE - HIT)) + .3, 2.6); embers(c, x, top, since, i * 7);
  }
  fadeEdges(c);
}

class StormLogo extends HTMLElement {
  connectedCallback() {
    shown++; clearTimeout(dropping);
    this.t = HOLD - (this.closest(".curtain") ? 1.7 : .9); this.last = this.drawn = 0; // the first bolt comes soon; on the curtains, once they have shut
    const step = (now) => { this.raf = requestAnimationFrame(step); this.paint(now); };
    this.raf = requestAnimationFrame(step);
  }
  disconnectedCallback() {
    cancelAnimationFrame(this.raf);
    if (!--shown) dropping = setTimeout(() => { eras.length = 0; }, 20_000); // a TV needs the memory back
  }
  paint(now) {
    const c = this.querySelector("canvas"), wide = c.clientWidth, calm = this.t % (HOLD + CHANGE) < HOLD;
    if (now - this.last < (calm ? 48 : 30)) return; // 20 a second while it only sparks, 30 while the bolt is down
    const gone = Math.min(100, now - this.last) / 1000; this.last = now;
    if (!wide || document.hidden || resting()) return;
    const box = c.getBoundingClientRect(); if (box.right < 0 || box.left > innerWidth || box.bottom < 0 || box.top > innerHeight) return; // its card is off the side
    const w = Math.round(Math.min(W, wide * Math.min(2, Math.max(1.5, window.devicePixelRatio || 1))));
    if (c.width !== w) { c.width = w; c.height = Math.round(w * H / W); }
    const X = c.getContext("2d"); X.imageSmoothingQuality = "high"; X.setTransform(w / W, 0, 0, w / W, 0, 0);
    era(Math.floor(this.t / (HOLD + CHANGE) + 1) % N); // the next word is fetched while this one stands
    if (!drawStorm(X, this.t)) return;
    this.t += this.drawn ? gone : 0;
    if (!this.drawn) { this.drawn = 1; this.classList.add("on"); } // the still logo steps aside
  }
}
customElements.define("storm-logo", StormLogo);

export const STORM = "/brand/games/timeline.webp";
/** HTML for the moving logo. The still one shows until the first word is painted. */
export const stormLogo = () => `<span class="lgx-fit"><span class="lgx tls" data-logo="timeline" style="aspect-ratio:2;--r:2;--d:${-(Math.random() * 12).toFixed(2)}s"><storm-logo><img class="tls-still" src="${STORM}" alt=""><span class="tls-spiral"><img src="/brand/timeline/logo/swirl.webp" alt=""></span><canvas aria-hidden="true"></canvas></storm-logo></span></span>`;
