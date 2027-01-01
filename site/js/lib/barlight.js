// Chess, Night Bar: the squares are lit from below (Kevin's pick 2026-12-30, "Lit from below"). The house lights go down, the square of the piece you picked
// is the brightest, the squares it can go to glow gold with light rising out of them, and a piece it can take stands on red. Each light is painted once, on a
// small canvas of its own, and after that only fades, so a slow TV has nothing to draw. Everything here is measured as the camera sees it: x to the right and
// y away from you in squares from the middle of the board, h up.
import { h } from "./util.js";

const GOLD = "240,178,72", RED = "226,52,30", CREAM = "255,190,74", WHITE = "255,250,236", HOT = "255,150,110", INK = "14,15,18", rgba = (c, a) => `rgba(${c},${a})`;
let noise = null; // the coarse grain of an airbrush
function grain(g, a) {
  if (!noise) { noise = h("canvas", { width: 256, height: 256 }); const n = noise.getContext("2d"), d = n.createImageData(256, 256); for (let i = 3; i < d.data.length; i += 4) d.data[i] = Math.random() ** 2.2 * 255; n.putImageData(d, 0, 0); }
  g.save(); g.setTransform(1.6, 0, 0, 1.6, 0, 0); g.globalCompositeOperation = "destination-out"; g.globalAlpha = a; g.fillStyle = g.createPattern(noise, "repeat"); g.fillRect(0, 0, g.canvas.width, g.canvas.height); g.restore();
}

/** P(x, y, h) = where a point is on the stage, and how big a square is there. put(floor, air) places the two layers: under the pieces and over them. */
export function barLight(P, put) {
  const floor = h("div", { class: "fe-lights", "aria-hidden": "true" }), air = h("div", { class: "fe-lights", "aria-hidden": "true" }), lit = new Map(); let dark = null; put(floor, air); // lit: square -> { el, look }
  const poly = (g, q) => { g.beginPath(); q.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
  const tile = (x, y, m) => [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => P(x + a * (.5 - m), y + b * (.5 - m), 0));
  const glow = (g, x, y, r, c, a, mid) => { const p = P(x, y, 0), R = r * p[2]; g.save(); g.translate(p[0], p[1]); g.scale(1, .52); const q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, rgba(c, a)); q.addColorStop(mid, rgba(c, a * .55)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); };
  const wall = (g, x, y, [a, b], [c, d], col, al, up) => { const A = P(x + a * .48, y + b * .48, 0), B = P(x + c * .48, y + d * .48, 0), A2 = P(x + a * .54, y + b * .54, up), B2 = P(x + c * .54, y + d * .54, up), w = g.createLinearGradient(0, (A[1] + B[1]) / 2, 0, (A2[1] + B2[1]) / 2);
    w.addColorStop(0, rgba(col, al)); w.addColorStop(.35, rgba(col, al * .45)); w.addColorStop(1, rgba(col, 0)); poly(g, [A, B, B2, A2]); g.fillStyle = w; g.fill(); };
  const LOOK = { go: [GOLD, WHITE, .85], take: [RED, HOT, .85], base: [CREAM, WHITE, 1.7] };
  /** A canvas over a part of the stage, drawn on in stage units. */
  const sheet = (l, t, w, hh, z) => { const c = h("canvas", { width: Math.ceil(w * z), height: Math.ceil(hh * z), style: { left: `${l}px`, top: `${t}px`, width: `${w}px`, height: `${hh}px` } }), g = c.getContext("2d"); g.setTransform(z, 0, 0, z, -l * z, -t * z); return [c, g]; };
  const fade = (el, ms) => { el.style.transition = `opacity ${ms}ms`; void el.offsetWidth; el.style.opacity = 0; el.dataset.off = "1"; clearTimeout(el.bye); el.bye = setTimeout(() => el.remove(), ms + 40); };

  function lamp(i, x, y, look, scale, wait) {
    const old = lit.get(i); if (old && old.look === look && old.el.isConnected) { clearTimeout(old.el.bye); delete old.el.dataset.off; old.el.style.transition = "opacity .15s"; old.el.style.opacity = 1; return; }
    if (old) fade(old.el, 200);
    const [c, hot, up] = LOOK[look], r = look === "base" ? 1.6 : 1.25, m = P(x, y, 0)[2] * r, p = P(x, y, 0), l = p[0] - m, top = Math.min(p[1] - m * .52, P(x, y + .54, up)[1]), [cv, g] = sheet(l, top, m * 2, p[1] + m * .52 - top, scale);
    glow(g, x, y, r, c, look === "base" ? .95 : .55, .45); poly(g, tile(x, y, .02)); g.fillStyle = rgba(c, 1); g.fill();
    g.save(); g.clip(); glow(g, x, y, .95, hot, 1, .6); glow(g, x, y, .6, hot, 1, .6); if (look === "base") { g.fillStyle = rgba(hot, .55); g.fillRect(0, 0, 1600, 900); } g.restore();
    if (look === "base") { poly(g, tile(x, y, -.01)); g.strokeStyle = "#f0a526"; g.lineWidth = 9; g.stroke(); } poly(g, tile(x, y, .05)); g.strokeStyle = rgba(WHITE, .9); g.lineWidth = 2.5; g.stroke();
    wall(g, x, y, [-1, 1], [1, 1], c, .95, up); wall(g, x, y, [-1, 1], [-1, -1], c, .7, up); wall(g, x, y, [1, 1], [1, -1], c, .7, up); grain(g, look === "base" ? .08 : .2);
    const el = h("div", { class: `fe-lamp ${look}`, style: { zIndex: 50 - Math.round(y * 5) } }, cv); floor.append(el); lit.set(i, { el, look });
    el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: wait, easing: "ease-out", fill: "backwards" });
  }
  /** The dark over everything, with the lit squares left out of it. win = the part of the stage that is on the screen, and its scale. */
  function dim(list, win) {
    const z = Math.min(win.k, 1200 / win.w), [cv, g] = sheet(win.l, win.t, win.w, win.h, z); g.fillStyle = rgba(INK, .5); g.fillRect(win.l, win.t, win.w, win.h);
    g.globalCompositeOperation = "destination-out"; for (const [, x, y, look] of list) { poly(g, tile(x, y, -.02)); g.fillStyle = "#000"; g.fill(); glow(g, x, y, 1.5, "0,0,0", .75, .5); }
    g.globalCompositeOperation = "source-over"; for (const [, x, y, look] of list) wall(g, x, y, [-1, -1], [1, -1], LOOK[look][0], .62, LOOK[look][2]);
    grain(g, .16); return cv;
  }
  return {
    /** list: [square, x, y, "base" | "go" | "take"], the piece's own square first; empty puts the house lights back on. quick: no fading in. */
    set(list, win, quick) {
      const want = new Set(list.map((d) => d[0])); for (const [i, o] of lit) if (!want.has(i)) { fade(o.el, quick ? 0 : 260); }
      const [, bx, by] = list[0] || [], far = list.map((d) => [d, Math.hypot(d[1] - bx, d[2] - by)]).sort((a, b) => a[1] - b[1]), step = Math.min(70, 420 / far.length), z = Math.min(1.5, win.k * (globalThis.devicePixelRatio || 1));
      far.forEach(([[i, x, y, look]], n) => lamp(i, x, y, look, z, quick ? 0 : n * step));
      for (const [i, o] of lit) if (!o.el.isConnected) lit.delete(i);
      const was = dark; dark = null;
      if (list.length) { dark = dim(list, win); air.append(dark); if (!was && !quick) dark.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" }); }
      if (was) dark ? was.remove() : fade(was, 300);
    },
    /** The square a piece is on its way to stays lit until it has landed. */
    land(i, x, y, look, win) { lamp(i, x, y, look, Math.min(1.5, win.k * (globalThis.devicePixelRatio || 1)), 0); },
    landed(i) { const o = lit.get(i); if (o && !o.el.dataset.off) fade(o.el, 520); },
  };
}
