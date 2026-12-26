// The end-of-game page: the Cashier (Kevin 2026-12-06).
// CASHIER lettered in gold across the top, a row of line-drawn teller windows (one per player, the winner's lit
// and taller), the winner's chips dropping onto the counter in piles, rank + score under each window.
import { h } from "./util.js";
import { nameChipEl } from "./players.js";

let uid = 0;
const colourOf = (p) => (p.color && !String(p.color).startsWith("--") ? p.color : getComputedStyle(document.documentElement).getPropertyValue(p.color || "--p4").trim() || "#c8475b");

/** A stack of n edge-on chips; each chip is its own element so it can drop in on its own delay. */
function stack(n, colours, d0, W = 76) {
  const T = 10, RY = W * 0.16, R = W / 2, CH = T + RY * 2 + 2, cx = R + 2, y = RY + 1;
  let out = `<div class="cs-stk" style="width:${W + 4}px;height:${n * T + RY * 2 + 4}px">`;
  for (let i = 0; i < n; i++) {
    const c = colours[i % colours.length], rot = (i * 37) % 60, id = "csg" + uid++;
    let stripes = "";
    for (let k = 0; k < 6; k++) {
      const a = ((k * 60 + rot) * Math.PI) / 180;
      if (Math.cos(a) < 0.15) continue;
      const x = cx + R * Math.sin(a), w = 9 * Math.cos(a);
      stripes += `<rect x="${(x - w / 2).toFixed(1)}" y="${y + 1.5}" width="${w.toFixed(1)}" height="${T - 3}" fill="#f4efe4"/>`;
    }
    const body = `M${cx - R} ${y} v${T} a${R} ${RY} 0 0 0 ${W} 0 v${-T} a${R} ${RY} 0 0 1 ${-W} 0z`;
    const top = `<ellipse cx="${cx}" cy="${y}" rx="${R}" ry="${RY}" fill="${c}"/><ellipse cx="${cx}" cy="${y}" rx="${R * 0.86}" ry="${RY * 0.86}" fill="none" stroke="#f4efe4" stroke-width="4" stroke-dasharray="10 12"/><ellipse cx="${cx}" cy="${y}" rx="${R * 0.58}" ry="${RY * 0.58}" fill="${c}" stroke="rgba(0,0,0,.25)"/>`;
    out += `<svg class="cs-chip" viewBox="0 0 ${W + 4} ${CH}" width="${W + 4}" height="${CH}" style="bottom:${i * T}px;animation-delay:${(d0 + i * 0.055).toFixed(3)}s"><defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity=".12"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs><path d="${body}" fill="${c}"/>${stripes}<path d="${body}" fill="url(#${id})"/><path d="M${cx - R} ${y + T} a${R} ${RY} 0 0 0 ${W} 0" fill="none" stroke="rgba(0,0,0,.45)" stroke-width="1.2"/>${top}</svg>`;
  }
  return out + "</div>";
}
const el = (cls, html, style) => { const e = h("div", { class: cls, style }); e.innerHTML = html; return e; };

/** The winner's pile: a back row and a front row of stacks plus two loose chips. */
export function pile(p, d0 = 1.6) {
  const pc = colourOf(p), black = "#1c1c1f", gold = "#b8893e";
  const rows = [[-104, 16, 8, [pc]], [-20, 18, 11, [pc, pc, black]], [66, 16, 9, [black]], [136, 14, 6, [pc, gold]],
    [-140, 0, 6, [pc]], [-62, -2, 10, [pc, pc, pc, black]], [24, -3, 12, [pc]], [108, 0, 8, [gold, pc]]];
  return h("div", { class: "cs-pile" },
    rows.map(([x, y, n, c], i) => el("cs-st" + (y > 10 ? " rear" : ""), stack(n, c, d0 + i * 0.28), { left: `${x}px`, bottom: `${y}px` })),
    el("cs-loose", stack(1, [pc], d0 + 2.4, 72), { left: "-215px", bottom: "-16px", "--r": "-12deg" }),
    el("cs-loose", stack(1, [black], d0 + 2.55, 72), { left: "205px", bottom: "-18px", "--r": "9deg" }));
}

const ORD = (i) => ["1st", "2nd", "3rd"][i] || `${i + 1}th`;
export const ARCH = `<svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path d="M6 400 V120 Q6 6 150 6 Q294 6 294 120 V400" fill="none" stroke="#d4b07a" stroke-width="2" vector-effect="non-scaling-stroke"/><path d="M18 400 V124 Q18 18 150 18 Q282 18 282 124 V400" fill="none" stroke="#d4b07a" stroke-opacity=".35" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>`;
// Bars drawn in the arch's own 300x400 box and clipped to its inner curve, so they never poke above it (Kevin 2026-12-08).
export const BARS = `<svg viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><defs><clipPath id="cs-bars-clip"><path d="M22 400 V126 Q22 22 150 22 Q278 22 278 126 V400 Z"/></clipPath></defs><g clip-path="url(#cs-bars-clip)">${Array.from({ length: 11 }, (_, i) => `<line x1="${30 + i * 24}" x2="${30 + i * 24}" y1="0" y2="264" stroke="#d4b07a" stroke-opacity=".45" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`).join("")}</g></svg>`;

/**
 * Builds the page. ranked = players best first. score(p) gives the number shown under each window.
 * foot = elements for the bottom row (high score note, name form, buttons). side = optional element shown to the right
 * of the windows (the high score board in a solo game).
 */
export function cashierPage(ranked, { foot = [], side = null, label = null, value = (p) => (typeof p.score === "number" ? p.score.toLocaleString() : String(p.score)) } = {}) {
  const n = ranked.length;
  // winner in the middle-left, then 3rd, 4th… to the right, 2nd on the left
  const order = n > 1 ? [ranked[1], ranked[0], ...ranked.slice(2)] : [ranked[0]];
  const win = (p) => {
    const i = ranked.indexOf(p);
    return h("div", { class: "cs-tw" + (i === 0 ? " lit" : ""), style: { "--o": (i === 0 ? 0.2 : 0.4 + i * 0.25) + "s" } },
      h("div", { class: "cs-glass" }, h("div", { class: "cs-glow" }), nameChipEl(p, "cs-nchip"), el("cs-bars", BARS), el("cs-arch", ARCH),
        n > 2 && i === n - 1 ? h("div", { class: "cs-closed" }, "Closed") : null,
        i === 0 ? pile(p) : null),
      h("div", { class: "cs-cap" }, h("span", {}, label || (n > 1 ? ORD(i) : "Final score")), h("em", { class: n === 1 ? "big-score" : null }, value(p))));
  };
  const root = h("div", { class: "cashier result", style: { "--n": n } },
    h("div", { class: "cs-head" }, h("div", { class: "cs-word", "aria-label": "Cashier" }, ..."CASHIER".split("").map((c, i) => h("span", { style: { "--i": i }, "aria-hidden": "true" }, c))), h("div", { class: "cs-rule" })),
    h("div", { class: "cs-mid" }, h("div", { class: "cs-row" }, order.map(win))),
    h("div", { class: "cs-foot" }, foot), side);
  if (side) root.classList.add("has-side");
  fit(root);
  return root;
}

/** Scales the windows so any number of players fits the screen. */
function fit(root) {
  const set = () => {
    const n = Number(root.style.getPropertyValue("--n")) || 1;
    const side = root.querySelector(".cs-side") && window.innerWidth > 760 ? 0.28 : 0; // the windows have two thirds of the page
    const wAvail = window.innerWidth * (0.9 - side);
    const want = 270 * (n - 1) + 340 + 70 * (n - 1);
    const k = Math.max(0.2, Math.min(1, wAvail / want, (window.innerHeight * 0.34) / 420));
    root.style.setProperty("--k", k.toFixed(3));
  };
  set();
  const ro = () => { if (!root.isConnected) return window.removeEventListener("resize", ro); set(); };
  window.addEventListener("resize", ro);
}

/** Play again as a round replay icon (Kevin 2026-12-06). */
export const AGAIN_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.34-5.66" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M20.5 3.5v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
