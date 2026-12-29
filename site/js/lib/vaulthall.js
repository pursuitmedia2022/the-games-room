// The vault's first room (Kevin 2026-12-29): "sections on the walls", Stats, Challenges, High scores and Global leaderboards, two arches either side of a jewelled fountain,
// one crystal ornament in each. One painting (brand/vault/room.webp) with the ornaments, the treasure in front of them (front.webp) and the falling water laid over it.
import { h } from "./util.js";

// id, name (a word or two to a line), the middle of its arch on the 1280-wide painting
export const PARTS = [["stats", ["Stats"], 171], ["challenges", ["Challenges"], 391], ["high", ["High", "scores"], 886], ["global", ["Global", "leaderboards"], 1106]];
export const partName = (id) => { const p = PARTS.find((x) => x[0] === id); return p ? p[1].join(" ") : ""; };
// the falls: left, top, width, height on the painting, and how much further out the bottom is than the top
const FALLS = [[557, 192, 50, 50, -5], [673, 192, 50, 50, 5], [541, 298, 60, 80, -8], [680, 298, 60, 80, 8], [507, 436, 70, 56, -4], [686, 436, 83, 56, 4]];
const GLINTS = [[640, 55], [574, 146], [706, 146], [660, 253], [548, 254], [734, 396], [526, 396], [640, 397], [586, 516], [700, 516], [640, 523]];
let last = "stats"; // the arch you came back from

/** Returns { el, buttons, pick(button) }. open(id) is called for the chosen one. */
export function vaultHall(open) {
  const px = (n) => `${(n / 12.8).toFixed(3)}%`, py = (n) => `${(n / 7.2).toFixed(3)}%`;
  const buttons = PARTS.map(([id, words, x]) => h("button", { type: "button", class: "vh-arch", "data-part": id, "aria-label": words.join(" "), style: { left: px(x - 91) }, onclick: () => { last = id; open(id); } },
    h("b", {}, words.flatMap((w, i) => (i ? [h("br"), w] : [w]))), h("img", { src: `/brand/vault/${id}.webp?v=2`, alt: "", draggable: "false" })));
  const falls = FALLS.map(([x, y, w, t, out], i) => h("i", { class: "vh-fall", style: { left: px(x), top: py(y), width: px(w), height: py(t), transform: `skewX(${-out}deg)` } }, h("u", { style: { animationDelay: `${-i * .37}s` } })));
  const glints = GLINTS.map(([x, y], i) => h("i", { class: "vh-glint", style: { left: px(x), top: py(y), animationDelay: `${-(i * 1.7) % 6}s` } }));
  const el = h("div", { class: "vh" }, h("div", { class: "vh-page" }, h("div", { class: "vh-up" }), h("div", { class: "vh-down" }), h("div", { class: "vh-side l" }), h("div", { class: "vh-side r" }), h("div", { class: "vh-pic" }), falls, glints, h("div", { class: "vh-shade" }), buttons, h("div", { class: "vh-front" })));
  const pick = (b) => buttons.forEach((x) => x.classList.toggle("sel", x === b));
  buttons.forEach((b) => { b.addEventListener("focus", () => pick(b)); b.addEventListener("mouseenter", () => b.focus({ preventScroll: true })); });
  pick(buttons[PARTS.findIndex((p) => p[0] === last)]);
  return { el, buttons, pick, get sel() { return buttons.find((b) => b.classList.contains("sel")) || buttons[0]; } };
}
