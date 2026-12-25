// Full House bingo cards: four columns of four, numbers 1 to 24 (1-6, 7-12, 13-18, 19-24). Shared by the TV and the phones.
import { h, pick } from "./util.js";

export const HEADS = ["1–6", "7–12", "13–18", "19–24"];
export const NUMBERS = Array.from({ length: 24 }, (_, i) => i + 1);
/** A new card: 16 numbers, row by row. */
export function newCard() {
  const cols = [0, 1, 2, 3].map((c) => pick([1, 2, 3, 4, 5, 6].map((n) => c * 6 + n), 4));
  return Array.from({ length: 16 }, (_, i) => cols[i % 4][i >> 2]);
}
/** The rows that are finished, as 0 to 3. got = a Set of square positions. */
export const rowsDone = (got) => [0, 1, 2, 3].filter((r) => [0, 1, 2, 3].every((c) => got.has(r * 4 + c)));

/** The card. Returns { el, cells, dab(i), light(rows), open(n, done) }. */
export function cardEl(card, got, color = "var(--me)") {
  const cells = card.map((n, i) => h("button", { type: "button", class: "fh-cell" + (got.has(i) ? " got" : ""), disabled: true, "aria-label": got.has(i) ? `${n}, dabbed` : String(n) }, h("i"), h("b", {}, n)));
  const el = h("div", { class: "fh-card", style: { "--dab": color } }, HEADS.map((t, i) => h("span", { class: "fh-head c" + i }, t)), cells);
  const api = {
    el, cells,
    dab(i) { cells[i].classList.remove("hint", "miss"); cells[i].classList.add("got", "now"); cells[i].disabled = true; cells[i].setAttribute("aria-label", `${card[i]}, dabbed`); },
    light(rows) { rows.forEach((r) => [0, 1, 2, 3].forEach((c) => cells[r * 4 + c].classList.add("lit"))); },
    /** Lets the player look for number n and press it. done(i) once they do; a wrong square just shakes. */
    open(n, done) {
      const at = card.indexOf(n);
      cells.forEach((b, i) => {
        if (got.has(i)) return;
        b.disabled = false;
        b.onclick = () => {
          if (i !== at) { b.classList.remove("no"); void b.offsetWidth; b.classList.add("no"); return; }
          api.close(); api.dab(i); done(i);
        };
      });
    },
    close() { cells.forEach((b) => { b.disabled = true; b.onclick = null; b.classList.remove("hint"); }); },
  };
  return api;
}
/** A tiny picture of a card for the leaders list. */
export function miniCard(got) {
  const lit = rowsDone(got);
  return h("span", { class: "fh-mini", "aria-label": `${got.size} of 16` }, Array.from({ length: 16 }, (_, i) => h("i", { class: got.has(i) ? (lit.includes(i >> 2) ? "on lit" : "on") : "" })));
}
