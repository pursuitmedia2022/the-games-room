import { h } from "./util.js";
/** Lie Detector's lives: three little lamps that go dark one by one. */
export const livesEl = (n, of = 3) => h("span", { class: "lamps", role: "img", "aria-label": `${n} ${n === 1 ? "life" : "lives"} left` },
  Array.from({ length: of }, (_, i) => h("i", { class: i < n ? "" : "off" })));
