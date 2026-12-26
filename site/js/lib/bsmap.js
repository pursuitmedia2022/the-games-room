// Broadside's sea chart, drawn on a canvas: the ships, the hits still burning, the misses and the square being aimed at.
// The TV lays it over the filmed map (seen at an angle), phones over a flat one, so everything goes through project(u, v),
// where u runs 0 to 10 across the columns and v 0 to 10 down the rows. The pictures are made by tools/broadside (pack.py).
import { ART } from "../data/broadsideart.js";

const load = (src) => { const i = new Image(); i.decoding = "async"; i.src = src; return i; };
const pics = { ships: {} };
/** The ship and fire pictures of these captains (each downloaded once). */
export const mapPics = (ids = []) => { pics.burn ||= load("/brand/broadside/burn.webp"); ids.forEach((id) => (pics.ships[id] ||= load(`/brand/broadside/ships-${id}.webp`))); return pics; };
const ready = (i) => i.complete && i.naturalWidth > 0;

/** The filmed map: a square seen at an angle. Its rows stay level, so one weight for the near edge is enough. */
export function tilted([tl, tr, br, bl]) {
  const W = (tr[0] - tl[0]) / (br[0] - bl[0]);
  return (u, v) => { const s = u / 10, t = v / 10, w = 1 + (W - 1) * t, x = (a, b) => (a[0] + (b[0] - a[0]) * s); return [(x(tl, tr) * (1 - t) + x(bl, br) * W * t) / w, (tl[1] * (1 - t) + bl[1] * W * t) / w]; };
}
/** A flat chart: the grid starts at x, y and each square is s wide. */
export const flat = (x, y, s) => (u, v) => [x + u * s, y + v * s];

const UW = ART.cell, UH = ART.cellH; // one square in the middle of the pictures, in picture pixels
export function seaMap(project) {
  const wide = (v) => project(5.5, v)[0] - project(4.5, v)[0], tall = (v) => project(5, v + .5)[1] - project(5, v - .5)[1];
  const quad = (c, u, v, w = 1, h = 1, i = 0) => { c.beginPath(); [[u + i, v + i], [u + w - i, v + i], [u + w - i, v + h - i], [u + i, v + h - i]].forEach(([a, b], k) => c[k ? "lineTo" : "moveTo"](...project(a, b))); c.closePath(); };
  function ship(c, s, t, { side = "dregs", alpha = 1, sink = 0, wreck = false, lift = 0 } = {}) {
    const P = mapPics([side]).ships[side]; if (!ready(P)) return;
    const [x, y, w, h, ax, ay] = ART.crew[side].ships[`${s.len}${s.vert ? "v" : "h"}${wreck || sink > .45 ? "x" : ""}`], st = s.cells[0], r = Math.floor(st / 10), k = st % 10;
    const u = k + (s.vert ? .5 : s.len / 2), v = r + (s.vert ? s.len / 2 : .5), [px, py] = project(u, v), sx = wide(v) / UW, sy = s.vert ? tall(v) / UH : sx;
    const [tx, ty] = project(u, v - 1), lean = s.vert ? (tx - px) / (ty - py) : 0; // ships pointing down the map follow its slanting lines
    c.save(); c.globalAlpha = alpha * (1 - Math.max(0, sink - .55) / .45); c.translate(px, py + Math.sin(t * 1.4 + st) * sy * 1.5 - lift);
    c.transform(1, 0, lean, 1, 0, 0); c.scale(sx, sy); c.rotate(Math.sin(t * 1.1 + st * 2) * .012 + sink * (s.vert ? .1 : .22));
    if (sink) { c.beginPath(); c.rect(-ax - 40, -ay - 80, w + 80, ay + 80 + (h - ay) * (1 - sink * .4)); c.clip(); c.translate(0, sink * 46); }
    if (lift) { c.shadowColor = "rgba(0,20,40,.5)"; c.shadowBlur = 14; c.shadowOffsetY = lift * 1.4; }
    c.drawImage(P, x, y, w, h, -ax, -ay, w, h); c.restore();
  }
  /** Draws one moment. ships: [{ cells, len, vert, side, wreck, sink, lift }], marks: Map(square -> "h" | "m"), seen: squares the spyglass found, aim: squares being aimed at. */
  function draw(c, t, { ships = [], marks = new Map(), seen = [], aim = [], cross = true, quiet = new Set(), pins = [] } = {}) {
    const P = mapPics().burn, at = (i) => [i % 10, Math.floor(i / 10)];
    for (const [i, k] of marks) if (k === "h") { const [u, v] = at(i); quad(c, u, v, 1, 1, .02); c.fillStyle = "rgba(196,24,34,.42)"; c.fill(); }
    for (const i of seen) if (!marks.has(i)) { const [u, v] = at(i); quad(c, u, v, 1, 1, .06); c.fillStyle = `rgba(255,214,110,${.36 + .14 * Math.sin(t * 5)})`; c.fill(); c.strokeStyle = "#ffe39a"; c.lineWidth = Math.max(1.5, wide(5) * .045); c.stroke(); }
    if (aim.length) {
      const us = aim.map((i) => i % 10), vs = aim.map((i) => Math.floor(i / 10)), u0 = Math.min(...us), v0 = Math.min(...vs), w = Math.max(...us) - u0 + 1, h = Math.max(...vs) - v0 + 1;
      if (cross) { c.fillStyle = "rgba(255,244,214,.2)"; quad(c, 0, v0, 10, h); c.fill(); quad(c, u0, 0, w, 10); c.fill(); }
      quad(c, u0, v0, w, h); c.fillStyle = `rgba(255,232,160,${.5 + .16 * Math.sin(t * 6)})`; c.fill(); c.strokeStyle = "#fff3cf"; c.lineWidth = Math.max(2, wide(5) * .055); c.lineJoin = "round"; c.stroke();
    }
    for (const { cells, col } of pins) for (const i of cells) { const [u, v] = at(i); quad(c, u, v, 1, 1, .08); c.globalAlpha = .72; c.fillStyle = col; c.fill(); c.globalAlpha = 1; c.strokeStyle = "#fff3cf"; c.lineWidth = Math.max(2, wide(5) * .06); c.stroke(); }
    const things = ships.map((s) => [Math.floor(s.cells[s.cells.length - 1] / 10) + .4, () => ship(c, s, t, s)]);
    for (const [i, k] of marks) {
      const [u, v] = at(i), [x, y] = project(u + .5, v + .5), w = wide(v + .5);
      if (k === "m") things.push([v + .45, () => { // a float bobbing where the shot went in
        const b = Math.sin(t * 2 + i) * w * .025, r = w * .2, q = Math.min(1, tall(v + .5) / w);
        c.save(); c.translate(x, y); c.scale(1, q); c.lineWidth = Math.max(1, w * .03); c.strokeStyle = `rgba(255,255,255,${.4 + .15 * Math.sin(t * 2 + i)})`; c.beginPath(); c.arc(0, 0, r * (1.5 + .12 * Math.sin(t * 2 + i)), 0, 7); c.stroke();
        c.fillStyle = "rgba(0,40,70,.35)"; c.beginPath(); c.arc(0, r * .3, r * 1.05, 0, 7); c.fill(); c.translate(0, b - r * .2); c.fillStyle = "#cfdde2"; c.beginPath(); c.arc(0, r * .22, r, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill();
        c.fillStyle = "#8fa9b4"; c.beginPath(); c.arc(0, 0, r * .4, 0, 7); c.fill(); c.restore();
      }]);
      else if (!quiet.has(i) && ready(P)) things.push([v + .5, () => { // still burning
        const B = ART.burn, f = Math.floor(t * 10 + i * 7) % B.n, q = w / UW; c.drawImage(P, (f % B.cols) * B.w, Math.floor(f / B.cols) * B.h, B.w, B.h, x - B.ax * q, y - B.ay * q, B.w * q, B.h * q);
      }]);
    }
    things.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  }
  return { draw, project, wide, tall };
}
