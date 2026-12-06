// Shared bits for Broadside, Motive and Wordsmith (Classic hub, Kevin 2026-12-06):
// each game's felt colour, the table rail along the bottom (a gold line that curves DOWN at both ends, with
// captions in the gold letter-spaced Games Room lettering, all the same size), and the sailing ship drawing
// used by Broadside on the TV and on phones.
import { h } from "./util.js";

/** Colours the felt for this game (navy, wine, green) until the player leaves. */
export function tableTheme(name) {
  document.body.dataset.felt = name;
  const off = () => { if (document.body.dataset.felt === name) delete document.body.dataset.felt; };
  window.addEventListener("gamesroom:leave", off, { once: true });
  window.addEventListener("hashchange", off, { once: true });
}

/** The table rail. set(left, mid, right) with strings or elements (null leaves it as it is). */
export function rail() {
  const L = h("div", { class: "c3-cap l" }), M = h("div", { class: "c3-cap m", "aria-live": "polite" }), R = h("div", { class: "c3-cap r" });
  const el = h("div", { class: "c3-rail" }, L, M, R);
  el.insertAdjacentHTML("afterbegin", '<svg class="c3-line" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true"><path d="M2 100 Q2 18 70 14 H930 Q998 18 998 100" fill="none" stroke="#d4b07a" stroke-opacity=".75" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>');
  const put = (box, v) => { if (v == null) return; box.replaceChildren(...(Array.isArray(v) ? v : [v]).map((x) => (typeof x === "string" ? document.createTextNode(x) : x))); };
  const off = () => el.remove();
  window.addEventListener("gamesroom:leave", off, { once: true });
  window.addEventListener("hashchange", off, { once: true });
  return { el, set(l, m, r) { put(L, l); put(M, m); put(R, r); } };
}

/* ---------- Broadside ships: a sailing ship seen from above, gold outline, yards across the deck ---------- */
export const FLEET = [["Galleon", 5], ["Frigate", 4], ["Brig", 3], ["Schooner", 3], ["Sloop", 2]];
/** SVG markup for a ship of n cells, each s px. opts: vert, x, y, stroke, fill, sw */
export function shipSvg(n, s, { vert = false, x = 0, y = 0, stroke = "#e2c07f", fill = "rgba(0,0,0,.35)", sw = 2 } = {}) {
  const w = n * s, hh = s, t = s * 0.15;
  const hull = `M${s * .1} ${t + 2} Q${s * .03} ${hh / 2} ${s * .1} ${hh - t - 2} L${w - s * .9} ${hh - t} Q${w - s * .25} ${hh - t} ${w - s * .03} ${hh / 2} Q${w - s * .25} ${t} ${w - s * .9} ${t} Z`;
  let yards = "";
  for (let i = 0; i < Math.max(1, n - 1); i++) { const cx = s * (i + .75 + (n > 2 ? .1 : .25)); yards += `<path d="M${cx} ${t - s * .06} V${hh - t + s * .06}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/><circle cx="${cx}" cy="${hh / 2}" r="${s * .07}" fill="${stroke}"/>`; }
  let ports = "";
  for (let i = 0; s * (.45 + i * .45) < w - s * .9; i++) { const px = s * (.45 + i * .45); ports += `<rect x="${px}" y="${t + 1}" width="${s * .12}" height="${s * .06}" fill="${stroke}" opacity=".7"/><rect x="${px}" y="${hh - t - s * .06 - 1}" width="${s * .12}" height="${s * .06}" fill="${stroke}" opacity=".7"/>`; }
  const tr = vert ? `translate(${x + s} ${y}) rotate(90)` : `translate(${x} ${y})`;
  return `<g transform="${tr}"><path d="${hull}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>${ports}${yards}</g>`;
}
/** Miss splash and hit marker, centred in a cell of size s at (x, y). */
export const missSvg = (x, y, s) => `<g transform="translate(${x + s / 2} ${y + s / 2})"><circle r="${s * .3}" fill="none" stroke="#e8f4ff" stroke-opacity=".55" stroke-width="1.5"/><circle r="${s * .16}" fill="#e8f4ff" fill-opacity=".85"/></g>`;
export const hitSvg = (x, y, s) => `<g transform="translate(${x + s / 2} ${y + s / 2})"><circle r="${s * .38}" fill="#ff3b2a" opacity=".25"/><circle r="${s * .24}" fill="url(#c3hit)" stroke="#2a0505" stroke-width="1"/><circle cx="${-s * .07}" cy="${-s * .07}" r="${s * .06}" fill="#fff" opacity=".6"/></g>`;
export const C3DEFS = `<defs><radialGradient id="c3hit"><stop offset="0" stop-color="#ffd0a0"/><stop offset=".35" stop-color="#ff4a2a"/><stop offset="1" stop-color="#9a0f12"/></radialGradient></defs>`;

/**
 * A 10x10 sea chart as SVG (no cells clickable). marks: Map(idx -> "h" | "m"), ships: [{ cells, len, vert, sunk }] to draw.
 * cross: idx to aim at. labels: show A-J / 1-10.
 */
export function chartSvg(s, { marks = new Map(), ships = [], cross = null, labels = true, pad = 26 } = {}) {
  const P = labels ? pad : 2, W = s * 10 + P + 4, L = "ABCDEFGHIJ";
  let g = `<rect x="${P}" y="${P}" width="${s * 10}" height="${s * 10}" fill="rgba(4,18,36,.35)" stroke="#e2c07f" stroke-width="2"/>`;
  for (let i = 1; i < 10; i++) g += `<path d="M${P + i * s} ${P} V${P + s * 10} M${P} ${P + i * s} H${P + s * 10}" stroke="#e2c07f" stroke-opacity=".28" stroke-width="1"/>`;
  if (labels) for (let i = 0; i < 10; i++) g += `<text x="${P + i * s + s / 2}" y="${P - 8}" text-anchor="middle" font-family="Montserrat, Open Sans, sans-serif" font-weight="700" font-size="${Math.max(10, s * .3)}" fill="#e2c07f">${i + 1}</text><text x="${P - 11}" y="${P + i * s + s / 2 + s * .11}" text-anchor="middle" font-family="Montserrat, Open Sans, sans-serif" font-weight="700" font-size="${Math.max(10, s * .3)}" fill="#e2c07f">${L[i]}</text>`;
  for (const sh of ships) {
    const r = Math.floor(sh.cells[0] / 10), c = sh.cells[0] % 10;
    g += shipSvg(sh.len, s, { x: P + c * s, y: P + r * s, vert: sh.vert, ...(sh.sunk ? { stroke: "#ff8a6a", fill: "rgba(150,20,10,.35)" } : sh.style || {}) });
  }
  for (const [i, k] of marks) g += (k === "h" ? hitSvg : missSvg)(P + (i % 10) * s, P + Math.floor(i / 10) * s, s);
  if (cross != null) {
    const r = Math.floor(cross / 10), c = cross % 10, cx = P + c * s + s / 2, cy = P + r * s + s / 2;
    g += `<rect x="${P}" y="${P + r * s}" width="${s * 10}" height="${s}" fill="#f6dc9c" opacity=".08"/><rect x="${P + c * s}" y="${P}" width="${s}" height="${s * 10}" fill="#f6dc9c" opacity=".08"/>
      <g class="c3-cross" stroke="#f6dc9c" stroke-width="2.5" fill="none"><circle cx="${cx}" cy="${cy}" r="${s * .42}"/><path d="M${cx - s * .62} ${cy} h${s * .32} M${cx + s * .3} ${cy} h${s * .32} M${cx} ${cy - s * .62} v${s * .32} M${cx} ${cy + s * .3} v${s * .32}"/></g>`;
  }
  return { svg: `<svg viewBox="0 0 ${W} ${W}" width="${W}" height="${W}">${C3DEFS}${g}</svg>`, size: W, pad: P };
}
/** The little fleet tally: five ships, sunk ones crossed out in red. */
export function fleetRow(sunk = [], s = 12) {
  let x = 0, o = "";
  FLEET.forEach(([, l], i) => { const k = sunk.includes(i); o += shipSvg(l, s, { x, stroke: k ? "#ff5a4a" : "#e2c07f", fill: k ? "rgba(255,60,40,.2)" : "rgba(0,0,0,.3)", sw: 1.3 }); if (k) o += `<path d="M${x + 3} 3 L${x + l * s - 3} ${s - 3}" stroke="#ff5a4a" stroke-width="2"/>`; x += l * s + 7; });
  const el = h("span", { class: "c3-fleet", "aria-label": `${5 - sunk.length} ships afloat` });
  el.innerHTML = `<svg width="${x}" height="${s}" viewBox="0 0 ${x} ${s}">${o}</svg>`;
  return el;
}
export const coord = (i) => "ABCDEFGHIJ"[Math.floor(i / 10)] + (i % 10 + 1);
