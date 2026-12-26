// CAPITALISM's board: The Island (Kevin 2026-12-27, "I think the island is the way to go"). A painted island with a hill and the Welcome
// to Greedwich sign on it, and the 32 spaces lying round it as black glass tiles. The painting, the blank tiles and the sign are
// pictures (tools/capitalism/island); names, prices, owners, floors and glows are drawn over them here, in each tile's own perspective.
// "wide" = TVs, computers and sideways phones; "tall" = upright screens.
import { SPACES, ICON, money, GOLD } from "./capart.js";
import { ISLE } from "../data/capisle.js";

let shape = "wide";
export const setIsle = (s) => { shape = s; };
export const isle = () => ISLE[shape];
const PIC = "/brand/capitalism/island/";
export const islePic = () => PIC + shape + ".webp";
export const isleSign = PIC + "sign.webp";
/** The picture's place, in % of the board's box. */
export const pct = ([x, y, w, h]) => { const [X, Y, W, H] = isle().box; return { left: (x - X) / W * 100, top: (y - Y) / H * 100, width: w / W * 100, height: h / H * 100 }; };

/* ---------- where things are on a tile ---------- */
// a point on tile i: u across and v down, both 0 to 1, leaning with the tile
function at(i, u, v) {
  const [ax, ay, bx, by, cx, cy, dx, dy] = isle().tiles[i], mix = (a, b, k) => a + (b - a) * k;
  return [mix(mix(ax, bx, u), mix(dx, cx, u), v), mix(mix(ay, by, u), mix(dy, cy, u), v)];
}
const wide = (i) => { const [a, b] = [at(i, 0, .5), at(i, 1, .5)]; return b[0] - a[0]; };
/** The box round tile i, in % of the board. */
export function tileBox(i) { const t = isle().tiles[i], xs = [t[0], t[2], t[4], t[6]], ys = [t[1], t[3], t[5], t[7]], x = Math.min(...xs), y = Math.min(...ys); return pct([x, y, Math.max(...xs) - x, Math.max(...ys) - y]); }
/** Which row a space is in: the top and bottom rows and the two sides. */
const row = (i) => { const n = shape === "wide" ? 13 : 9, m = 16 - n; return i < n ? "top" : i < n + m ? "right" : i < 2 * n + m ? "bottom" : "left"; };
/** The room inside the ring of tiles, in % of the board. */
export function inside() {
  const p = SPACES.map((_, i) => i), of = (r) => p.filter((i) => row(i) === r), l = Math.max(...of("left").map((i) => at(i, 1, .5)[0])), r = Math.min(...of("right").map((i) => at(i, 0, .5)[0]));
  const t = Math.max(...of("top").map((i) => at(i, .5, 1)[1])), b = Math.min(...of("bottom").map((i) => at(i, .5, 0)[1]));
  return pct([l + 14, t + 8, r - l - 28, b - t - 14]);
}
/** The middle of tile i, for the camera, in % of the board. */
export function spot(i) { const [x, y] = at(i, .5, .5), q = pct([x, y, 0, 0]); return { left: q.left, top: q.top }; }
/** Where a tycoon's feet go on space i and how tall they are, in % of the board. They stand on the coloured end of the tile, clear of its
 * name; on the sides they stand on the tile's inner edge. k = which of the n players here. */
export function stand(i, k = 0, n = 1) {
  const r = row(i), W = wide(i), H = W * (n === 1 ? (r === "top" ? .75 : .82) : n === 2 ? .68 : n <= 4 ? .58 : .52); let x, y;
  const across = n <= 3 ? n : Math.ceil(n / 2), back = k >= across, c = back ? k - across : k, m = back ? n - across : across;
  if (r === "top" || r === "bottom") { [x, y] = at(i, .5, .255); x += (c - (m - 1) / 2) * W * (n === 2 ? .5 : n === 3 ? .4 : 1.2 / across); y -= back ? H * .5 : 0; }
  else { const dir = r === "right" ? -1 : 1; [x, y] = at(i, r === "right" ? 0 : 1, .95); x += dir * W * (.12 + c * (n <= 3 ? .46 : .4)); y -= back ? H * .75 : 0; }
  const [, , , BH] = isle().box, q = pct([x, y, 0, 0]);
  return { left: q.left, top: q.top, h: H / BH * 100, z: Math.round(y) };
}

/* ---------- lettering ---------- */
// Open Sans capitals, bold, a little narrow: how wide each letter is, so long names can be sized to fit their tile
const WIDTHS = { A: .61, B: .6, C: .56, D: .65, E: .5, F: .48, G: .65, H: .68, I: .3, J: .3, K: .59, L: .49, M: .86, N: .72, O: .7, P: .56, Q: .7, R: .59, S: .5, T: .51, U: .66, V: .58, W: .87, X: .57, Y: .55, Z: .51, " ": .22, ",": .27, "%": .84 };
const wideOf = (t) => [...t].reduce((n, c) => n + (WIDTHS[c] ?? .52), 0);
const TW = 140, TH = 174, ROOM = 117; // a tile in its own units
const wrap = (s) => s.split(" ").reduce((o, w) => { const l = o.length - 1; if (l >= 0 && (o[l] + " " + w).length <= 10) o[l] += " " + w; else o.push(w); return o; }, []);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const text = (y, t, size, col, ls, cls = "") => `<text class="${cls}" x="${TW / 2 + ls * size / 2}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${size.toFixed(1)}" letter-spacing="${(ls * size).toFixed(2)}" fill="${col}">${esc(t)}</text>`;
const SUB = { payday: "Collect $200K", haven: "Collect the pot", hall: "$50K, free floor", jail: "Lawyer up" };
// The luxury floors: little 3D buildings standing on the front of the tile, in their owner's colour (tools/capitalism/island/buildings.py).
// Every picture is the same 247 x 420 box with the ground at the same height, so a fourth level simply towers over the rest.
const homePic = (ty, f) => `${PIC}b/${ty}-${f}.webp`;
export const homePics = (tys) => tys.flatMap((ty) => [1, 2, 3, 4].map((f) => homePic(ty, f)));
const HOME_H = [0, .51, .62, .73, 1.09]; // how tall each one is, next to the picture's width
function homes(i, f, ty) {
  const [x, y] = at(i, .5, 1.08), [, under] = at(i, .5, nameEnd(i) / TH), w = Math.min(wide(i) * (f === 4 ? 1.1 : 1), (y - under) / HOME_H[f]), h = w * 420 / 247; // never over the street's name
  return `<image href="${homePic(ty, f)}" x="${(x - w / 2).toFixed(1)}" y="${(y - h * .875).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`;
}
const nameSize = (lines, most) => Math.min(most, ...lines.map((l) => ROOM / (wideOf(l) + .1 * l.length)));
const nameEnd = (i) => { const l = wrap(SPACES[i].name.toUpperCase()); return 47 + l.length * nameSize(l, BUILT) * 1.16; };
const BUILT = 15.8; // a street with buildings on it: a slightly smaller name at the top, so the buildings get the room
function face(i, o) {
  const s = SPACES[i], st = s.kind === "st", f = (o && o.floors) || 0, pl = o && o.pledged, name = { scandal: "Scandal", tip: "Insider Tip" }[s.kind] || s.name;
  const lines = wrap(name.toUpperCase()), ic = { scandal: "paper", tip: "tip", tax: "tax" }[s.kind] || s.icon;
  const size = nameSize(lines, f ? BUILT : 18.4), lh = size * 1.16;
  const sub = pl ? "PLEDGED" : s.kind === "corner" ? SUB[s.what] : s.kind === "tax" ? s.sub : s.price && !f ? money(s.price) : "", ps = pl ? 15 : st || s.kind === "big" ? 19 : 14;
  const iconH = ic && !st ? 52 : 0, subH = sub ? ps + 7 : 0, top = st ? 45 : 8, tall = iconH + lines.length * lh + subH;
  let y = f ? 47 : top + (166 - top - tall) / 2, g = "";
  if (iconH) { g += `<g transform="translate(${TW / 2} ${y + 23}) scale(1.24)" fill="none" stroke="#f2c463" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${ICON[ic]}</g>`; y += iconH; }
  lines.forEach((l) => { y += lh; g += text(y - lh * .22, l, size, st ? "#fff" : "#ffe0a0", .1); });
  if (sub) g += text(y + ps + 2, sub, Math.min(ps, ROOM / (wideOf(sub.toUpperCase()) * .92)), pl ? "#ff9a9a" : "#ffd982", pl ? .08 : .02);
  return g;
}

/* ---------- the board ---------- */
const poly = (i, inset, R = 9) => { const u = inset / TW, v = inset / TH; const U = u + R / TW, V = v + R / TH, p = (a, b) => at(i, a, b).map((n) => n.toFixed(1)).join(" ");
  return `M${p(U, v)}L${p(1 - U, v)}Q${p(1 - u, v)} ${p(1 - u, V)}L${p(1 - u, 1 - V)}Q${p(1 - u, 1 - v)} ${p(1 - U, 1 - v)}L${p(U, 1 - v)}Q${p(u, 1 - v)} ${p(u, 1 - V)}L${p(u, V)}Q${p(u, v)} ${p(U, v)}Z`; };
function tile(i, o, { colorOf, tyOf }, hot, can) {
  const [ax, ay, bx, by, cx, cy, dx, dy] = isle().tiles[i], ux = (bx - ax + cx - dx) / 2 / TW, uy = (by - ay + cy - dy) / 2 / TW, vx = (dx - ax + cx - bx) / 2 / TH, vy = (dy - ay + cy - by) / 2 / TH;
  const mx = (ax + bx + cx + dx) / 4, my = (ay + by + cy + dy) / 4, m = [ux, uy, vx, vy, mx - ux * TW / 2 - vx * TH / 2, my - uy * TW / 2 - vy * TH / 2].map((n) => n.toFixed(4)).join(" ");
  const line = (inset, w, col, more = "") => `<path d="${poly(i, inset)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" ${more}/>`;
  let g = `<g class="cap-sp${can ? " can" : ""}" data-i="${i}"><path d="${poly(i, 0)}" fill="${o && o.pledged ? "rgba(0,0,0,.45)" : "transparent"}"/>`;
  if (hot) for (const [w, a] of [[34, .1], [24, .16], [15, .3], [7, 1]]) g += line(-1, w, "#ffdf7a", `stroke-opacity="${a}"`);
  if (o && o.by != null) g += line(5.5, 6, colorOf(o.by)) + line(3.4, 1, "#fff", 'stroke-opacity=".55"');
  if (i === 0) g += line(4, 4, "#f0c86c") + `<path d="${poly(i, 4)}" fill="none" stroke="#ffedb0" stroke-opacity=".35" stroke-width="10" stroke-linecap="round" pathLength="100" stroke-dasharray="14 86"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="3.6s" repeatCount="indefinite"/></path><path d="${poly(i, 4)}" fill="none" stroke="#fff6da" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="14 86"><animate attributeName="stroke-dashoffset" from="100" to="0" dur="3.6s" repeatCount="indefinite"/></path>`;
  if (can) g += line(4, 4, "#ffdf95", 'stroke-dasharray="10 7"');
  return g + `<g transform="matrix(${m})">${face(i, o)}</g>${o && o.floors ? homes(i, o.floors, tyOf(o.by)) : ""}</g>`;
}
/** Everything that changes on the board, to lie over the picture. own: space -> { by, floors, pledged }; tyOf = which tycoon that is; hot = the glowing tile. */
export function isleBoard({ own = {}, colorOf = () => GOLD, tyOf = () => "tiffany", hot = -1, pick = null } = {}) {
  const order = SPACES.map((_, i) => i).sort((a, b) => (a === hot) - (b === hot)); // the glowing tile last, so its glow lies over its neighbours
  return `<svg class="cap-boardsvg" viewBox="${isle().box.join(" ")}" preserveAspectRatio="none" aria-hidden="true">${order.map((i) => tile(i, own[i], { colorOf, tyOf }, i === hot, pick && pick.includes(i))).join("")}</svg>`;
}
