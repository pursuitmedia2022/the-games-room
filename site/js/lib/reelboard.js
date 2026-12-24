// The Final Reel board, shared by the TV (games/final-reel.js) and the phones (phone/reel.js) so both draw the very same
// spaces, holes, pieces and die.
import { CATS, catIcon } from "../data/reel.js";

export const NSP = 42, STEP = 360 / NSP;

/* The board: 42 spaces round a film reel. Each sixth starts with a big piece space; one roll-again space each. */
export const SPACES = (() => {
  const a = [];
  for (let k = 0; k < 6; k++) {
    a.push({ t: "piece", c: k });
    a.push({ t: "cat", c: (k + 1) % 6 }, { t: "cat", c: (k + 2) % 6 });
    a.push({ t: "roll" });
    a.push({ t: "cat", c: (k + 3) % 6 }, { t: "cat", c: (k + 4) % 6 }, { t: "cat", c: (k + 5) % 6 });
  }
  return a;
})();

export const polar = (r, a) => { const t = (a - 90) * Math.PI / 180; return { x: 500 + r * Math.cos(t), y: 500 + r * Math.sin(t) }; };
export const icon = (id, fg, bg) => `<svg viewBox="-30 -30 60 60" aria-hidden="true">${catIcon(id, fg, bg)}</svg>`;
export function arc(cx, cy, R, r, a0, a1) {
  const pt = (rad, a) => { const t = (a - 90) * Math.PI / 180; return (cx + rad * Math.cos(t)).toFixed(2) + " " + (cy + rad * Math.sin(t)).toFixed(2); };
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${pt(R, a0)} A${R} ${R} 0 ${big} 1 ${pt(R, a1)} L${pt(r, a1)} A${r} ${r} 0 ${big} 0 ${pt(r, a0)} Z`;
}
export function ringSvg(pieces) {
  let s = '<svg viewBox="0 0 100 100" aria-hidden="true">';
  CATS.forEach((c, i) => { s += `<path d="${arc(50, 50, 48, 22, i * 60 + 2, (i + 1) * 60 - 2)}" fill="${pieces && pieces[c.id] ? c.color : "#2a2a2e"}"/>`; });
  return s + '<circle cx="50" cy="50" r="18" fill="#141416"/></svg>';
}
let BOARD_SVG = null;
export function boardSvg() {
  if (BOARD_SVG) return BOARD_SVG;
  let s = '<svg class="fr-bsvg" viewBox="0 0 1000 1000" aria-hidden="true"><defs>' +
    '<radialGradient id="frHub" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#1f1f23"/><stop offset="1" stop-color="#09090a"/></radialGradient></defs>';
  s += '<circle cx="500" cy="500" r="498" fill="#0b0b0c" stroke="rgba(212,176,122,.35)" stroke-width="2"/>';
  for (let i = 0; i < NSP; i++) {
    const sp = SPACES[i], a = i * STEP, a0 = a - STEP / 2 + 0.5, a1 = a + STEP / 2 - 0.5;
    let R = 482, r = 388, fill, extra = "";
    if (sp.t === "piece") { R = 494; r = 372; fill = CATS[sp.c].color; } else if (sp.t === "roll") fill = "#1c1c20"; else fill = CATS[sp.c].color;
    s += `<path id="fr-sp-${i}" class="sp${sp.t === "roll" ? " roll" : ""}" data-a="go-sp" data-i="${i}" d="${arc(500, 500, R, r, a0, a1)}" fill="${fill}"` +
      (sp.t === "cat" ? ' fill-opacity=".78"' : "") + (sp.t === "roll" ? ' stroke="rgba(212,176,122,.55)" stroke-width="2"' : "") + "/>";
    const p = polar((R + r) / 2, a);
    if (sp.t === "piece") extra = `<g transform="scale(.75)">${catIcon(CATS[sp.c].id, "rgba(10,10,12,.82)", fill)}</g>`;
    else if (sp.t === "roll") extra = '<rect x="-17" y="-17" width="34" height="34" rx="7" fill="#f4f1ea"/><circle cx="-8" cy="-8" r="3.6" fill="#111"/><circle cx="0" cy="0" r="3.6" fill="#111"/><circle cx="8" cy="8" r="3.6" fill="#111"/>';
    if (extra) s += `<g transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})${sp.t === "roll" ? ` rotate(${a.toFixed(1)})` : ""}" pointer-events="none">${extra}</g>`;
  }
  // film-strip band with sprocket holes
  s += '<circle cx="500" cy="500" r="352" fill="#151518"/>';
  for (let h = 0; h < 60; h++) { const hp = polar(338, h * 6); s += `<rect x="-7" y="-5" width="14" height="10" rx="2" fill="#070708" transform="translate(${hp.x.toFixed(1)} ${hp.y.toFixed(1)}) rotate(${h * 6})"/>`; }
  s += '<circle cx="500" cy="500" r="318" fill="url(#frHub)" stroke="rgba(212,176,122,.4)" stroke-width="2"/>';
  // six reel holes, in the category colours (they fill in as the current player wins pieces)
  CATS.forEach((c, k) => { const cp = polar(250, k * 60 + 30); s += `<g class="hole" data-c="${c.id}" transform="translate(${cp.x.toFixed(1)} ${cp.y.toFixed(1)})"><circle r="34" fill="#070708" stroke="${c.color}" stroke-opacity=".55" stroke-width="3"/></g>`; });
  BOARD_SVG = s + "</svg>";
  return BOARD_SVG;
}
const PIPS = { 1: [[50, 50]], 2: [[27, 27], [73, 73]], 3: [[25, 25], [50, 50], [75, 75]], 4: [[27, 27], [73, 27], [27, 73], [73, 73]], 5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
export const FACE_ROT = { 1: [0, 0], 6: [0, 180], 2: [0, -90], 5: [0, 90], 3: [-90, 0], 4: [90, 0] };
export function dieHtml(v) {
  let h = "";
  for (const f of [1, 6, 2, 5, 3, 4]) h += `<div class="f f${f}">${PIPS[f].map((p) => `<i style="left:${p[0]}%;top:${p[1]}%"></i>`).join("")}</div>`;
  const r = FACE_ROT[v || 1];
  return `<div class="fr-dicebox" id="fr-dicebox"><div class="fr-die" id="fr-die" style="transform:rotateX(${r[0] - 18}deg) rotateY(${r[1] + 24}deg)">${h}</div><div class="fr-dshadow"></div></div>`;
}

// an ivory die for the right end of the Roll button (same face as Capitalism's roll button)
export const ivoryDie = (n) => {
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n] || [];
  return `<svg viewBox="-50 -50 100 100"><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#f1e9d6"/>${P.map(([x, y]) => `<circle cx="${x * 25}" cy="${y * 25}" r="9.5" fill="#000"/>`).join("")}</svg>`;
};
// Kevin 2026-12-08: no arrows; each way button starts with that space's subject poker chip, or an ivory die on Roll again
export const wayChip = (c, id) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="48" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="14.2 11"/><circle cx="50" cy="50" r="33" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".95"/><g transform="translate(50 50) scale(.78)">${catIcon(id, "#111", c)}</g></svg>`;
export const spaceLabel = (i) => { const sp = SPACES[i]; return sp.t === "roll" ? "Roll again" : CATS[sp.c].name + (sp.t === "piece" ? " piece" : ""); };

/** Put the players' chips on their spaces, spread out when they share one. list: [{ el, pos }], turn: whose chip stands out. */
export function placeChips(list, turn) {
  const groups = {};
  list.forEach((p, i) => (groups[p.pos] = groups[p.pos] || []).push(i));
  list.forEach((p, i) => {
    if (!p.el) return;
    const g = groups[p.pos], n = g.length, k = g.indexOf(i), c = polar(435, p.pos * STEP);
    let ox = 0, oy = 0;
    if (n > 1) { const a = (k / n) * Math.PI * 2; ox = Math.cos(a) * 26; oy = Math.sin(a) * 26; }
    p.el.style.left = (c.x + ox) / 10 + "%"; p.el.style.top = (c.y + oy) / 10 + "%";
    p.el.className = "fr-btok" + (i === turn ? " me" : "") + (n > 1 ? " sm" : "");
  });
}
/** Fill the six reel holes with the pieces won so far. won(id) says whether that subject's piece is in. */
export function fillReel(root, won) {
  root.querySelectorAll(".fr-bsvg .hole").forEach((g) => {
    const c = CATS.find((x) => x.id === g.dataset.c), has = g.querySelector(".won");
    if (won(c.id) && !has) g.insertAdjacentHTML("beforeend", `<g class="won" pointer-events="none"><circle r="34" fill="${c.color}"/><g transform="scale(.82)">${catIcon(c.id, "rgba(10,10,12,.85)", c.color)}</g></g>`);
    if (!won(c.id) && has) has.remove();
  });
}
