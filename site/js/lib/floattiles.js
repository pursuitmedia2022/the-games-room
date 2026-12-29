// Wordsmith's moving background, on the TV and the phones (css/wordsmith.css, .wt-float).
import { h } from "./util.js";

/** Big blue letter tiles drifting slowly upwards behind everything (Kevin 2026-12-29: "a bit more dynamic"). n: how many. run: what plays each movement. */
export function floatTiles(n = 18, run = (a) => a) {
  const el = h("div", { class: "wt-float", "aria-hidden": "true" }), spread = (i, b) => { let f = 1, r = 0; while (i) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  for (let k = 0; k < n; k++) {
    const z = .35 + .65 * k / n, t = h("i", { style: { "--z": z.toFixed(3) } }, "WORDSMITHAEKZQUBNLCGYPFVJX"[k % 26]), x = spread(k + 1, 2) * 106 - 5, lean = (k * 37 % 50) - 25, turn = (k % 2 ? 1 : -1) * (8 + k * 5 % 14);
    el.append(t);
    // --f is the size of a tile in the layer; a trip goes from below the bottom edge to above the top one
    const steps = Array.from({ length: 13 }, (_, i) => ({ transform: `translate(${(x + Math.sin(i / 12 * Math.PI * 4) * 1.1).toFixed(2)}vw, ${(104 - i / 12 * 130).toFixed(2)}vh) rotate(${(lean + turn * Math.sin(i / 12 * Math.PI * 2)).toFixed(1)}deg)` }));
    if (!t.animate) continue;
    const ms = 1170 / (18 + z * 34) * 1000, a = t.animate(steps, { duration: ms, iterations: Infinity });
    a.currentTime = spread(k + 1, 3) * ms; run(a);
  }
  return el;
}
