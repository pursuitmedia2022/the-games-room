// Broadside's sea chart, drawn on a canvas: the ships, the hits still burning, the misses and the square being aimed at.
// The TV lays it over the filmed map (seen at an angle), phones over a flat one, so everything goes through project(u, v),
// where u runs 0 to 10 across the columns and v 0 to 10 down the rows. The pictures are made by tools/broadside (pack.py).
import { ART } from "../data/broadsideart.js";

const load = (src) => { const i = new Image(); i.decoding = "async"; i.src = src; return i; };
const pics = { ships: {} };
/** The ship and fire pictures of these captains (each downloaded once). */
export const mapPics = (ids = []) => { pics.burn ||= load("/brand/broadside/burn.webp"); ids.forEach((id) => (pics.ships[id] ||= load(`/brand/broadside/ships-${id}.webp`))); return pics; };
const seaPics = () => { for (const n of ["splash", "raft", "barrel"]) pics[n] ||= load(`/brand/broadside/${n}.webp`); };
const ready = (i) => i.complete && i.naturalWidth > 0;

/** The filmed map: a square seen at an angle. Its rows stay level, so one weight for the near edge is enough. */
export function tilted([tl, tr, br, bl]) {
  const W = (tr[0] - tl[0]) / (br[0] - bl[0]);
  return (u, v) => { const s = u / 10, t = v / 10, w = 1 + (W - 1) * t, x = (a, b) => (a[0] + (b[0] - a[0]) * s); return [(x(tl, tr) * (1 - t) + x(bl, br) * W * t) / w, (tl[1] * (1 - t) + bl[1] * W * t) / w]; };
}
/** A flat chart: the grid starts at x, y and each square is s wide. */
export const flat = (x, y, s) => (u, v) => [x + u * s, y + v * s];

const UW = ART.cell, UH = ART.cellH; // one square in the middle of the pictures, in picture pixels
/** lanterns: draw the glowing grid as well (the TV). The phone's chart has its grid in the picture. */
export function seaMap(project, { lanterns = false } = {}) {
  const wide = (v) => project(5.5, v)[0] - project(4.5, v)[0], tall = (v) => project(5, v + .5)[1] - project(5, v - .5)[1];
  const quad = (c, u, v, w = 1, h = 1, i = 0) => { c.beginPath(); [[u + i, v + i], [u + w - i, v + i], [u + w - i, v + h - i], [u + i, v + h - i]].forEach(([a, b], k) => c[k ? "lineTo" : "moveTo"](...project(a, b))); c.closePath(); };
  function ship(c, s, t, { side = "dregs", alpha = 1, sink = 0, wreck = false, lift = 0 } = {}) {
    const P = mapPics([side]).ships[side]; if (!ready(P)) return;
    const [x, y, w, h, ax, ay] = ART.crew[side].ships[`${s.len}${s.vert ? "v" : "h"}${wreck || sink > .45 ? "x" : ""}`], st = s.cells[0], r = Math.floor(st / 10), k = st % 10;
    const u = k + (s.vert ? .5 : s.len / 2), v = r + (s.vert ? s.len / 2 : .5), [px, py] = project(u, v), sx = wide(v) / UW, sy = s.vert ? tall(v) / UH : sx;
    const [tx, ty] = project(u, v - 1), lean = s.vert ? (tx - px) / (ty - py) : 0; // ships pointing down the map follow its slanting lines
    c.save(); if (wreck && s.vert) c.translate(wide(v) * .22, 0); c.globalAlpha = alpha * (1 - Math.max(0, sink - .55) / .45); c.translate(px, py + Math.sin(t * 1.4 + st) * sy * 1.5 - lift);
    c.transform(1, 0, lean, 1, 0, 0); c.scale(sx, sy); c.rotate(Math.sin(t * 1.1 + st * 2) * .012 + sink * (s.vert ? .1 : .22));
    if (sink) { c.beginPath(); c.rect(-ax - 40, -ay - 80, w + 80, ay + 80 + (h - ay) * (1 - sink * .4)); c.clip(); c.translate(0, sink * 46); }
    if (lift) { c.shadowColor = "rgba(0,20,40,.5)"; c.shadowBlur = 14; c.shadowOffsetY = lift * 1.4; }
    c.drawImage(P, x, y, w, h, -ax, -ay, w, h); c.restore();
  }
  /* the lantern grid (Kevin's "Wild Sunset", 2026-12-29): glowing lines with a little sway, lettering in gold and lanterns on barrels.
     It never changes, so it is drawn once for each size of canvas and laid down again after that: glows are slow on old TVs. */
  let net = null, netKey = "";
  const wavy = (u, v) => { const [x, y] = project(u, v), q = wide(v) / UW; return [x + Math.sin(u * 2.1 + v * 1.7) * .8 * q, y + Math.sin(u * 1.6 + v * 2.3) * 1.9 * q]; };
  const POSTS = [[0, 0], [5, 0], [10, 0], [0, 5], [10, 5], [0, 10], [5, 10], [10, 10]];
  function grid(c, t) {
    seaPics(); const W = c.canvas.width, H = c.canvas.height, m = c.getTransform(), q = wide(5) / UW, font = document.fonts?.check?.('20px "IM Fell English"'), key = [W, H, m.a, font].join();
    if (key !== netKey) {
      netKey = key; net ||= document.createElement("canvas"); net.width = W; net.height = H; const g = net.getContext("2d"); g.setTransform(m);
      g.beginPath(); [[0, 0], [10, 0], [10, 10], [0, 10]].forEach((p, i) => g[i ? "lineTo" : "moveTo"](...project(...p))); g.closePath(); g.fillStyle = "rgba(0,18,20,.2)"; g.fill();
      g.strokeStyle = "rgba(255,208,120,.72)"; g.shadowColor = "#ff9a2e"; g.shadowBlur = 9 * m.a * q;
      for (let i = 0; i <= 10; i++) for (const f of [(k) => [i, k], (k) => [k, i]]) { g.lineWidth = (i % 10 ? 1.5 : 3) * q; g.beginPath(); for (let k = 0; k <= 10; k += .5) g[k ? "lineTo" : "moveTo"](...wavy(...f(k))); g.stroke(); }
      g.shadowColor = "rgba(0,10,14,.95)"; g.shadowBlur = 5 * m.a; g.fillStyle = "#ffe6b0"; g.textAlign = "center"; g.textBaseline = "middle"; const ln = (z) => { g.font = `400 ${z}px "IM Fell English", "IM Fell DW Pica", Georgia, serif`; };
      for (let i = 0; i < 10; i++) { ln(23 * q); g.fillText(i + 1, ...project(i + .5, -.42)); ln((21 + i * .75) * q); g.fillText("ABCDEFGHIJ"[i], ...project(-.5, i + .55)); }
    }
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(net, 0, 0); c.restore();
    if (!ready(pics.barrel)) return;
    POSTS.forEach(([u, v], i) => { const [x, y] = project(u, v), w = wide(v) * .56, h = w * pics.barrel.height / pics.barrel.width, b = Math.sin(t * 1.6 + i * 1.9) * 1.6 * q, a = .5 + .1 * Math.sin(t * 7 + i * 3) * Math.sin(t * 3.1 + i), r = w * 2.1, cy = y + b - h * .62, l = c.createRadialGradient(x, cy, 1, x, cy, r); l.addColorStop(0, `rgba(255,176,66,${a})`); l.addColorStop(1, "rgba(255,150,40,0)"); c.fillStyle = l; c.fillRect(x - r, cy - r, r * 2, r * 2); c.drawImage(pics.barrel, x - w / 2, y + b - h * .86, w, h); });
  }
  /** Draws one moment. ships: [{ cells, len, vert, side, wreck, sink, lift }], marks: Map(square -> "h" | "m"), seen: squares the spyglass found, aim: squares being aimed at. */
  function draw(c, t, { ships = [], marks = new Map(), seen = [], aim = [], cross = true, quiet = new Set(), pins = [] } = {}) {
    if (lanterns) grid(c, t); seaPics(); const afloat = new Set(ships.flatMap((s) => s.cells)); // where a ship can be seen, the fire is on the ship, not on a raft
    const P = mapPics().burn, at = (i) => [i % 10, Math.floor(i / 10)];
    for (const [i, k] of marks) if (k === "h" && (afloat.has(i) || quiet.has(i))) { const [u, v] = at(i); quad(c, u, v, 1, 1, .02); c.fillStyle = quiet.has(i) ? "rgba(150,20,24,.26)" : "rgba(196,24,34,.42)"; c.fill(); }
    for (const i of seen) if (!marks.has(i)) { const [u, v] = at(i); quad(c, u, v, 1, 1, .06); c.fillStyle = `rgba(255,214,110,${.36 + .14 * Math.sin(t * 5)})`; c.fill(); c.strokeStyle = "#ffe39a"; c.lineWidth = Math.max(1.5, wide(5) * .045); c.stroke(); }
    if (aim.length) {
      const us = aim.map((i) => i % 10), vs = aim.map((i) => Math.floor(i / 10)), u0 = Math.min(...us), v0 = Math.min(...vs), w = Math.max(...us) - u0 + 1, h = Math.max(...vs) - v0 + 1;
      if (cross) { c.fillStyle = "rgba(255,244,214,.2)"; quad(c, 0, v0, 10, h); c.fill(); quad(c, u0, 0, w, 10); c.fill(); }
      quad(c, u0, v0, w, h); c.fillStyle = `rgba(255,206,96,${.34 + .12 * Math.sin(t * 6)})`; c.fill(); c.strokeStyle = "#ffe08a"; c.lineWidth = Math.max(2, wide(5) * .05); c.lineJoin = "round"; c.stroke();
      if (aim.length === 1) { const [x, y] = project(u0 + .5, v0 + .5), z = wide(v0 + .5); c.save(); c.translate(x, y); c.scale(1, Math.min(1, tall(v0 + .5) / z)); c.strokeStyle = "#ffd65a"; c.lineWidth = Math.max(2, z * .065); c.beginPath(); c.arc(0, 0, z * .36, 0, 7); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2; c.moveTo(Math.cos(a) * z * .22, Math.sin(a) * z * .22); c.lineTo(Math.cos(a) * z * .5, Math.sin(a) * z * .5); } c.stroke(); c.restore(); }
    }
    for (const { cells, col } of pins) for (const i of cells) { const [u, v] = at(i); quad(c, u, v, 1, 1, .08); c.globalAlpha = .72; c.fillStyle = col; c.fill(); c.globalAlpha = 1; c.strokeStyle = "#fff3cf"; c.lineWidth = Math.max(2, wide(5) * .06); c.stroke(); }
    const things = ships.map((s) => [Math.floor(s.cells[s.cells.length - 1] / 10) + .4, () => ship(c, s, t, s)]);
    for (const [i, k] of marks) {
      const [u, v] = at(i), [x, y] = project(u + .5, v + .5), w = wide(v + .5);
      if (k === "m") things.push([v + .45, () => { // the splash where the shot went in
        const S = pics.splash; if (!ready(S)) return; const b = 1 + .03 * Math.sin(t * 2 + i), z = w * .92, h = z * S.height / S.width; c.globalAlpha = .9; c.drawImage(S, x - z / 2, y + w * .33 - h * b, z, h * b); c.globalAlpha = 1;
      }]);
      else if (!quiet.has(i) && !afloat.has(i) && ready(pics.raft)) things.push([v + .5, () => { // burning wreckage
        const R = pics.raft, z = w * 1.08, h = z * R.height / R.width, by = y + w * .4 + Math.sin(t * 1.7 + i) * w * .02, a = .34 + .12 * Math.sin(t * 11 + i) * Math.sin(t * 4.3 + i * 2), gx = x, gy = by - h * .45, l = c.createRadialGradient(gx, gy, 1, gx, gy, w * .85); l.addColorStop(0, `rgba(255,140,40,${a})`); l.addColorStop(1, "rgba(255,110,20,0)"); c.fillStyle = l; c.fillRect(gx - w, gy - w, w * 2, w * 2);
        const cut = R.height * .56, fh = h * .56, lick = 1 + .05 * Math.sin(t * 9 + i * 5) + .035 * Math.sin(t * 17 + i); // the planks stay put, the flames and smoke above them flicker
        c.drawImage(R, 0, cut, R.width, R.height - cut, x - z * .47, by - h + fh, z, h - fh); c.save(); c.translate(x - z * .47, by - h + fh + .5); c.transform(1, 0, .05 * Math.sin(t * 3.3 + i * 2), lick, 0, 0); c.drawImage(R, 0, 0, R.width, cut, 0, -fh, z, fh); c.restore();
      }]);
      else if (!quiet.has(i) && ready(P)) things.push([v + .5, () => { // still burning
        const B = ART.burn, f = Math.floor(t * 10 + i * 7) % B.n, q = w / UW; c.drawImage(P, (f % B.cols) * B.w, Math.floor(f / B.cols) * B.h, B.w, B.h, x - B.ax * q, y - B.ay * q, B.w * q, B.h * q);
      }]);
    }
    things.sort((a, b) => a[0] - b[0]).forEach(([, f]) => f());
  }
  return { draw, project, wide, tall };
}
