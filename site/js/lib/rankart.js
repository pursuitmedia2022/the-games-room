// Rank & File art and rules data (Classic hub hidden-rank capture-the-banner game, Kevin 2026-12-06).
// All original: two armies (Sun = crimson, Moon = blue), eleven kinds of piece drawn as thin gold-outline icons in the
// same style as the Classic chess pieces, a 10x8 field with three stone towers in the middle you can't cross.
export const COLS = 10, ROWS = 8, SETUP_ROWS = 3;
export const UNITS = [
  { id: "warlord", name: "Warlord", rank: 9, n: 1, tip: "Beats everyone, but an Assassin who strikes first takes them down." },
  { id: "champion", name: "Champion", rank: 8, n: 1 },
  { id: "knight", name: "Knight", rank: 7, n: 2 },
  { id: "lancer", name: "Lancer", rank: 6, n: 2 },
  { id: "swordsman", name: "Swordsman", rank: 5, n: 4 },
  { id: "guard", name: "Guard", rank: 4, n: 4 },
  { id: "sapper", name: "Sapper", rank: 3, n: 4, tip: "The only piece that can clear a Trap." },
  { id: "rider", name: "Rider", rank: 2, n: 6, tip: "Gallops any distance in a straight line." },
  { id: "assassin", name: "Assassin", rank: 1, n: 1, tip: "Takes down the Warlord if the Assassin strikes first." },
  { id: "trap", name: "Trap", rank: 0, n: 4, still: true, tip: "Never moves. Anyone who walks in is lost, except a Sapper." },
  { id: "banner", name: "Banner", rank: 0, n: 1, still: true, tip: "Never moves. Capture the other army's Banner to win." },
];
export const BY = Object.fromEntries(UNITS.map((u) => [u.id, u]));
export const ARMY = UNITS.flatMap((u) => Array(u.n).fill(u.id)); // 30 pieces
export const SIDES = [
  { id: "sun", name: "Sun", fill: ["#b3283a", "#6e0f1c"], edge: "#e2c07f", glow: "#ff6a5a" },
  { id: "moon", name: "Moon", fill: ["#2c5aa8", "#122a5c"], edge: "#e2c07f", glow: "#7fb0ff" },
];
/** Stone towers in the middle rows: nobody can stand on or cross them. */
export const TOWERS = new Set([[3, 2], [4, 2], [3, 4], [3, 5], [4, 4], [4, 5], [3, 7], [4, 7]].map(([r, c]) => r * COLS + c));

const L = (d, w = 4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w * 1.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d) => `<path d="${d}" fill="currentColor"/>`;
const C = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" ${fill ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="6"'}/>`;
function leaves(side) {
  let o = "";
  for (let k = 0; k < 6; k++) {
    const t = 0.12 + k * 0.15, a = Math.PI * (0.62 + t * 0.78), x = 50 + side * 30 * Math.cos(a), y = 54 - 30 * Math.sin(a) * -1;
    const rot = (side > 0 ? 180 - (a * 180) / Math.PI : (a * 180) / Math.PI) + (side > 0 ? -50 : 50);
    o += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="9" ry="4.2" transform="rotate(${rot.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="none" stroke="currentColor" stroke-width="5"/>`;
  }
  return o;
}
/** Each piece's icon, 100x100, drawn in currentColor. */
export const ICONS = {
  warlord: L("M20 72 L15 34 L34 50 L50 24 L66 50 L85 34 L80 72 Z") + L("M20 82 H80") + C(15, 30, 4.5, 1) + C(50, 20, 4.5, 1) + C(85, 30, 4.5, 1) + C(50, 60, 5),
  champion: leaves(-1) + leaves(1) + L("M38 84 Q50 78 62 84", 3.6) + C(50, 46, 9) ,
  knight: L("M28 34 Q28 16 50 16 Q72 16 72 34 V72 Q72 84 50 86 Q28 84 28 72 Z") + L("M33 44 H67", 5) + L("M50 52 V80") + F("M40 62h4v4h-4zM56 62h4v4h-4zM40 72h4v4h-4zM56 72h4v4h-4z"),
  lancer: L("M22 86 L74 18") + L("M74 18 L80 10 L77 22 Z", 3) + L("M60 36 L84 44 L66 54", 3.5) + L("M32 66 L40 74", 5),
  swordsman: L("M50 10 L57 22 V62 H43 V22 Z") + L("M50 22 V58", 2.4) + L("M30 64 H70", 5) + L("M50 66 V80") + C(50, 86, 5),
  guard: L("M22 20 H78 V46 Q78 72 50 88 Q22 72 22 46 Z") + L("M50 26 V80 M30 44 H70", 3.6),
  sapper: L("M24 88 L62 34", 5) + L("M24 40 Q52 14 86 30", 5),
  rider: L("M30 20 V54 Q30 80 50 80 Q70 80 70 54 V20", 11) + F("M27.5 30h5v4h-5zM67.5 30h5v4h-5zM27.5 46h5v4h-5zM67.5 46h5v4h-5z").replace(/currentColor/, "#0006"),
  assassin: L("M24 86 Q24 50 38 32 Q50 14 50 14 Q50 14 62 32 Q76 50 76 86") + F("M38 46 Q50 36 62 46 Q66 62 50 70 Q34 62 38 46 Z") + `<path d="M43 54h5M52 54h5" stroke="#f6dc9c" stroke-width="3" stroke-linecap="round" opacity=".9"/>`,
  trap: L("M12 46 Q50 98 88 46") + L("M18 52 L24 30 L32 60 L40 36 L50 66 L60 36 L68 60 L76 30 L82 52", 3.2) + C(50, 84, 5, 1),
  banner: L("M28 12 V90") + L("M28 18 H76 L64 33 L76 48 H28") + L("M28 33 H58", 2.6) + C(28, 10, 4.5, 1),
  sun: C(50, 50, 16) + Array.from({ length: 12 }, (_, k) => { const a = (k * Math.PI) / 6, r1 = k % 2 ? 24 : 23, r2 = k % 2 ? 32 : 40; return L(`M${(50 + r1 * Math.cos(a)).toFixed(1)} ${(50 + r1 * Math.sin(a)).toFixed(1)} L${(50 + r2 * Math.cos(a)).toFixed(1)} ${(50 + r2 * Math.sin(a)).toFixed(1)}`, 4); }).join(""),
  moon: L("M60 16 A34 34 0 1 0 84 66 A27 27 0 1 1 60 16 Z") + C(70, 34, 3, 1) + C(80, 22, 2.2, 1) + C(84, 44, 2, 1),
  tower: L("M24 30 V84 H76 V30") + L("M18 30 H82 M18 30 V18 H30 V26 H44 V18 H56 V26 H70 V18 H82 V30") + L("M44 84 V64 Q50 56 56 64 V84", 3.4),
};
export const iconSvg = (id, size = 40, color = "#e2c07f", extra = "") =>
  `<svg viewBox="0 0 100 100" width="${size}" height="${size}" style="color:${color}" aria-hidden="true" ${extra}>${ICONS[id] || ""}</svg>`;

/**
 * One piece as an upright tile (w x 1.15w). side 0/1. unit null = face down (shows the army emblem).
 * opts: known (revealed to everyone: small eye), dim, sel.
 */
export function pieceSvg(side, unit, w = 60, { known = false, sel = false, gid = "" } = {}) {
  const S = SIDES[side], H = Math.round(w * 1.22), u = unit ? BY[unit] : null, id = `rf${side}${gid}`;
  const num = u && u.rank ? `<text x="${w * 0.5}" y="${H * 0.3}" font-family="Cinzel, Marcellus, serif" font-weight="700" font-size="${w * 0.26}" fill="#f6dc9c" text-anchor="middle">${u.rank}</text>` : "";
  const ic = u ? ICONS[u.id] : ICONS[S.id];
  const iw = u ? w * (u.rank ? 0.6 : 0.7) : w * 0.62, ix = (w - iw) / 2, iy = u ? (u.rank ? H * 0.34 : (H - iw) / 2) : (H - iw) / 2;
  return `<svg class="rf-piece" viewBox="0 0 ${w} ${H}" width="${w}" height="${H}">
<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${S.fill[0]}"/><stop offset="1" stop-color="${S.fill[1]}"/></linearGradient></defs>
<rect x="1.5" y="1.5" width="${w - 3}" height="${H - 3}" rx="${w * 0.12}" fill="url(#${id})" stroke="${sel ? "#fff4d0" : S.edge}" stroke-width="${sel ? 3.5 : 2}"/>
<rect x="${w * 0.08}" y="${w * 0.08}" width="${w * 0.84}" height="${H - w * 0.16}" rx="${w * 0.07}" fill="none" stroke="#e2c07f" stroke-opacity=".38" stroke-width="1"/>
${num}<svg x="${ix}" y="${iy}" width="${iw}" height="${iw}" viewBox="0 0 100 100" style="color:#e2c07f">${ic}</svg>
${u && !u.rank ? "" : ""}${known ? `<circle cx="${w * 0.83}" cy="${H * 0.15}" r="${w * 0.07}" fill="#f6dc9c"/>` : ""}</svg>`;
}

/** The battle rule. Returns "a" (attacker wins), "d" (defender wins) or "both". Attacking a Banner always wins the game. */
export function fight(att, def) {
  if (def === "banner") return "a";
  if (def === "trap") return att === "sapper" ? "a" : "d";
  if (att === "assassin" && def === "warlord") return "a";
  const a = BY[att].rank, d = BY[def].rank;
  return a > d ? "a" : a < d ? "d" : "both";
}
