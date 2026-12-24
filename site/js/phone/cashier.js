// The final score on the phone: your own teller window from the TV's Cashier page (lib/cashier.js).
import { h } from "../lib/util.js";
import { ARCH, BARS, pile } from "../lib/cashier.js";

const box = (cls, html) => { const d = h("div", { class: cls }); d.innerHTML = html; return d; };

/** m = { game, score, place, of }; chip = your chip; color = your seat colour (for the winner's pile). */
export function cashier(m, { chip, color, ordinal }) {
  const win = m.of > 1 && m.place === 1;
  chip.classList.add("cs-nchip");
  return h("div", { class: "pc-cashier" },
    h("div", { class: "cs-word", role: "heading", "aria-level": 1, "aria-label": "Cashier" }, ..."CASHIER".split("").map((c, i) => h("span", { style: { "--i": i }, "aria-hidden": "true" }, c))),
    h("p", { class: "pc-game" }, m.game),
    h("div", { class: "cs-tw" + (win ? " lit" : "") }, h("div", { class: "cs-glass" }, h("div", { class: "cs-glow" }), chip, box("cs-bars", BARS), box("cs-arch", ARCH), win ? pile({ color }, 0.5) : null)),
    h("p", { class: "pc-place" }, m.of > 1 ? `${ordinal(m.place)} of ${m.of}` : "Final score"),
    h("div", { class: "big-score" }, typeof m.score === "number" ? m.score.toLocaleString() : m.score));
}
