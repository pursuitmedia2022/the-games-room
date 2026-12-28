// CAPITALISM's board (Kevin 2026-12-28): Greedwich as a lit city on an island, with 40 glass tiles round it, every tile the same size and in
// its street's own solid colour. The city, the bare tiles and the logo are pictures (tools/capitalism/city); names, icons, prices, owners,
// buildings and glows are drawn over them here, leaning with each tile. Everything is measured in the picture's own units.
// "wide" = TVs, computers and sideways phones; "tall" = upright screens.
import { SPACES, ICON, money } from "./capart.js";
import { ISLE } from "../data/capisle.js";
import { cityPic, tyBig } from "../data/capcast.js";

let shape = "wide";
export const setIsle = (s) => { shape = s; };
export const isle = () => ISLE[shape];
const PIC = "/brand/capitalism/island/";
export const islePic = () => PIC + shape + ".webp";
export const isleSign = PIC + "sign.webp";
/** A box in the picture, in % of it. */
export const pct = ([x, y, w, h]) => ({ left: x / isle().w * 100, top: y / isle().h * 100, width: w / isle().w * 100, height: h / isle().h * 100 });

/* ---------- where things are on a tile ---------- */
// a point on tile i: u across and v down, both 0 to 1, leaning with the tile
function at(i, u, v) {
  const [ax, ay, bx, by, cx, cy, dx, dy] = isle().tiles[i], mix = (a, b, k) => a + (b - a) * k;
  return [mix(mix(ax, bx, u), mix(dx, cx, u), v), mix(mix(ay, by, u), mix(dy, cy, u), v)];
}
/** The box round tile i. */
export function tileBox(i) { const t = isle().tiles[i], xs = [t[0], t[2], t[4], t[6]], ys = [t[1], t[3], t[5], t[7]], x = Math.min(...xs), y = Math.min(...ys); return [x, y, Math.max(...xs) - x, Math.max(...ys) - y]; }
export const spot = (i) => at(i, .5, .5);
/** The room inside the ring of tiles. */
export function inside() {
  const [X, Y, W, H] = isle().box, m = [X + W / 2, Y + H / 2]; let l = X, r = X + W, t = Y, b = Y + H;
  SPACES.forEach((_, i) => { const [x, y, w, h] = tileBox(i), side = Math.abs(x + w / 2 - m[0]) / W > Math.abs(y + h / 2 - m[1]) / H;
    if (side && x < m[0]) l = Math.max(l, x + w); else if (side) r = Math.min(r, x); else if (y < m[1]) t = Math.max(t, y + h); else b = Math.min(b, y); });
  return [l, t, r - l, b - t];
}

/* ---------- the pieces: everybody stands on their tile, right in the middle of it, and shares it when there are more of them ---------- */
// where each tycoon really is in their picture: left, top, right, bottom (of 1), and how wide the picture is next to its height
const BODY = { max: [.245, .079, .761, .857], judy: [.217, .097, .781, .949], harry: [.211, .038, .869, .904], chip: [.198, .1, .841, .857], duchess: [.07, .127, .861, .966], rex: [.247, .126, .816, .995], rhett: [.245, .003, .758, .958], tiffany: [.173, .123, .839, .867] }, WIDE = .8743;
/** Where these tycoons go on space i: [{ x, y (feet), w (body), pw (their whole picture), dx, dy (its corner from the feet), z }]. */
export function seat(i, tys) {
  const t = isle().tiles[i], W = (t[2] - t[0] + t[4] - t[6]) / 2 - 8, H = (t[7] - t[1] + t[5] - t[3]) / 2 - 8, n = tys.length, tuck = .7; let best = null;
  for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), w = Math.min(W / (1 + (c - 1) * .9), H / 1.22 / (1 + (r - 1) * tuck)); if (!best || w > best.w + .5) best = { c, r, w }; }
  const slant = n === 2 && W < H; if (slant) best = { c: 1, r: 2, w: Math.min(W / 1.42, H / 1.22 / 1.42) }; // two on a narrow tile stand one behind the other
  const { c, r, w } = best, ch = n === 1 ? H : w * 1.22, cw = n === 1 ? W : w, over = slant ? .42 : tuck, all = ch * (1 + (r - 1) * over), [cx, cy] = spot(i), out = [];
  for (let row = 0, k = 0; row < r; row++) {
    const q = row === 0 && n % c ? n % c : c;
    for (let j = 0; j < q && k < n; j++, k++) {
      const e = BODY[tys[k]] || BODY.max, ar = (e[2] - e[0]) * WIDE / (e[3] - e[1]), hh = Math.min(ch, cw * 1.04 / ar), ww = hh * ar, ih = hh / (e[3] - e[1]), pw = ih * WIDE;
      out.push({ x: cx + (j - (q - 1) / 2) * cw * .9 + (slant ? (row - .5) * (W - w) * .95 : 0), y: cy - all / 2 + ch * (1 + row * over) - (n === 1 ? (ch - hh) / 2 : 0), w: ww, pw, dx: -ww / 2 - e[0] * pw, dy: -e[3] * ih, z: row * 10 + j });
    }
  }
  return out;
}
/** Dark glass over the writing of every tile somebody stands on. */
export const plates = (list) => `<svg viewBox="0 0 ${isle().w} ${isle().h}" preserveAspectRatio="none" aria-hidden="true">${list.map((i) => `<path d="${round(i, 9, 6)}" fill="#06060c" stroke="#06060c" stroke-width="13" stroke-linejoin="round" opacity=".6"/>`).join("")}</svg>`;

/* ---------- lettering ---------- */
// Names in thick Marcellus (Kevin 2026-12-28), prices in Open Sans bold, a little narrow; one size on every tile (Kevin: "commit to a font size so its consistent for all these tiles")
const ALONE = /^(POWER GRAB|HUSH MONEY|MONEY MEWS)$/, U = 873, NAME = 128, wrap = (s) => s.split(" ").reduce((o, w) => { const l = o.length - 1; if (l >= 0 && (o[l] + " " + w).length <= 10 && !ALONE.test(o[l] + " " + w)) o[l] += " " + w; else o.push(w); return o; }, []); // a tile is 873 of these units each way
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const SUB = { payday: "$200K", haven: "The pot", hall: "$50K", jail: "" };
const isSide = (i) => { const [, , w, h] = tileBox(i); return w > h * 1.1; };
function face(i, o) {
  const s = SPACES[i], st = s.kind === "st", f = (o && o.floors) || 0, gold = s.d === "bill", lines = wrap(s.name.toUpperCase()), lh = NAME * 1.13;
  const sub = f ? "" : o && o.pledged ? "PLEDGED" : s.kind === "corner" ? SUB[s.what] : s.kind === "tax" ? s.sub : s.price ? money(s.price) : "";
  const room = f ? 500 : isSide(i) ? 760 : 820, words = lines.length * lh + (sub ? lh : 0), ih = Math.min(236, room - words - 14), icon = ih > 90 && !(f && isSide(i)) ? ih : 0; // a side tile with buildings on it has no room for the icon
  let y = (f ? 34 : (U - words - icon - (icon ? 14 : 0)) / 2), g = "";
  if (icon) { g += `<g transform="translate(${U / 2} ${y + icon / 2}) scale(${(icon / (st || s.kind === "corner" ? 48 : 40)).toFixed(2)})" fill="none" stroke="${gold ? "#3a2000" : st ? "#ffe7a8" : "#f7ca66"}" stroke-width="${st ? 3.1 : 2.6}" stroke-linecap="round" stroke-linejoin="round">${ICON[s.icon]}</g>`; y += icon + 14; }
  const line = (t, col, nm) => { y += lh; g += `<text class="${nm ? "nm" : gold ? "" : "sh"}"${nm ? ` style="stroke:${col}"` : ""} x="${U / 2}" y="${(y - lh * .22).toFixed(0)}" text-anchor="middle" font-size="${nm ? 118 : NAME}" letter-spacing="${nm ? 5 : 2}" fill="${col}">${esc(t)}</text>`; };
  lines.forEach((l) => line(l, gold ? "#241400" : st ? "#fff" : "#ffe2a2", true));
  if (sub) line(sub.toUpperCase(), o && o.pledged ? (gold ? "#7d0b1d" : "#ff9a9a") : gold ? "#3a2000" : st ? "#ffe7a8" : "#fff");
  return g;
}

/* ---------- the board ---------- */
// the tile's outline, d inside its edge, with round corners
function round(i, d, r) {
  const t = isle().tiles[i], q = [[t[0] + d, t[1] + d], [t[2] - d, t[3] + d], [t[4] - d, t[5] - d], [t[6] + d, t[7] - d]], to = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a[0] + (b[0] - a[0]) * r / l, a[1] + (b[1] - a[1]) * r / l]; };
  const p = (c) => c.map((n) => n.toFixed(1)).join(" ");
  return q.map((c, k) => `${k ? "L" : "M"}${p(to(c, q[(k + 3) % 4]))}Q${p(c)} ${p(to(c, q[(k + 1) % 4]))}`).join("") + "Z";
}
// a glowing line round a tile: soft light in rings (no filters, they're slow on a TV), the colour, and a bright core
const glow = (i, c, k = 1) => [[24, .09], [17, .14], [11, .26]].map(([w, a]) => `<path d="${round(i, 1.5, 10)}" stroke="${c}" stroke-width="${w * k}" stroke-opacity="${a}"/>`).join("") + `<path d="${round(i, 1.5, 10)}" stroke="${c}" stroke-width="${5 * k}"/><path d="${round(i, 1.5, 10)}" stroke="#fff" stroke-width="${1.6 * k}" stroke-opacity=".85"/>`;
// the Paris set: a house, two houses, a complex and a hotel, with roofs in their owner's colour
const SIZE = { 1: [.36, .6704], 2: [.4, .9771], 3: [.38, 1.3246], 4: [.47, .6141] };
export const homePics = (tys) => tys.flatMap((ty) => [1, 2, 3, 4].map((f) => cityPic(`b${f}-${ty}`)));
function home(i, f, ty) {
  const [, , W, TH] = tileBox(i), [x, y] = at(i, .5, .96), [k, ar] = SIZE[f], h = Math.min(TH * k * (isSide(i) ? 1.3 : 1), W * .8 / ar), w = h * ar;
  return `<image href="${cityPic(`b${f}-${ty}`)}" x="${(x - w / 2).toFixed(1)}" y="${(y - h).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
}
const SIZES = Object.fromEntries(Object.entries(ISLE).map(([n, { tiles }]) => [n, Math.min(...tiles.flatMap(([ax, , bx, , , , , dy], i) => [bx - ax, (dy - tiles[i][1]) * 1.09])) / U]));
function tile(i, o, tyOf, can) {
  const [ax, ay, bx, by, cx, cy, dx, dy] = isle().tiles[i], ux = (bx - ax + cx - dx) / 2 / U, uy = (by - ay + cy - dy) / 2 / U, vx = (dx - ax + cx - bx) / 2 / U, vy = (dy - ay + cy - by) / 2 / U;
  // the letters are the same size on every tile and keep their shape, whichever way the tile lies; the corners' are a touch bigger
  const k = SIZES[shape] * (SPACES[i].kind === "corner" ? 1.12 : 1), sx = (u, v) => [u * k / ux, v * k / vy], [ox, oy] = at(i, .5, .5), M = [ux * sx(1, 0)[0], uy * sx(1, 0)[0], vx * sx(0, 1)[1], vy * sx(0, 1)[1]], f = (o && o.floors) || 0;
  const top = f ? at(i, .5, .02) : null, e = top ? top[0] - M[0] * U / 2 : ox - (M[0] + M[2]) * U / 2, g = top ? top[1] - M[1] * U / 2 : oy - (M[1] + M[3]) * U / 2;
  return `<g class="cap-sp${can ? " can" : ""}" data-i="${i}"><path d="${round(i, 0, 8)}" fill="${o && o.pledged ? "rgba(0,0,0,.5)" : "transparent"}"/><g transform="matrix(${[...M.map((n) => n.toFixed(5)), e.toFixed(1), g.toFixed(1)].join(" ")})">${face(i, o)}</g>${f ? home(i, f, tyOf(o.by)) : ""}</g>`;
}
/** Everything that changes on the board, to lie over the picture. own: space -> { by, floors, pledged }; tyOf = which tycoon that is; hot = the lit tile. */
export function isleBoard({ own = {}, colorOf, tyOf, hot = -1, pick = null } = {}) {
  const all = SPACES.map((_, i) => i);
  return `<svg class="cap-boardsvg" viewBox="0 0 ${isle().w} ${isle().h}" preserveAspectRatio="none" aria-hidden="true">${all.map((i) => tile(i, own[i], tyOf, pick && pick.includes(i))).join("")}<g fill="none" stroke-linejoin="round">${all.filter((i) => own[i]).map((i) => glow(i, colorOf(own[i].by))).join("")}${hot >= 0 ? glow(hot, "#ffd873", 1.25) : ""}</g></svg>`;
}
export const pieceEl = (ty) => { const s = document.createElement("span"); s.className = "cc-piece"; s.innerHTML = `<i></i><b><img src="${tyBig(ty)}" alt="" draggable="false"></b>`; return s; };
