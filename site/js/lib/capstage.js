// Small pieces CAPITALISM shares with its phones, its opening and the cashier page: a tycoon's picture, a cut jewel with words on it, and the silk
// sash with an outcome on it. The full screens are lib/cappages.js.
import { h } from "./util.js";
import { tyPic, tyBig, sashPic, LETTERS } from "../data/capcast.js";

/** A long cut jewel with words on it, as wide as the words need: green, red, gold or blue. */
export const gem = (text, colour) => h("div", { class: "st-gem", style: { "--gem": `url(/brand/cashier/bar-${colour}.webp?v=2)` } }, h("span", {}, text));
/** A silk sash tied across the tile, with the outcome on it in gold. A long word is set smaller to fit. */
export function sash(text, colour = "strip") {
  const kids = []; let w = 0;
  for (const c of text.toUpperCase()) {
    if (!LETTERS[c]) { w += .3; kids.push(h("i", { style: { width: ".3em" } })); continue; }
    const [next, at, n] = LETTERS[c]; w += next;
    kids.push(h("i", { style: { width: next + "em" } }, h("u", { style: { left: -at + "em", backgroundPosition: `${-(n % 9) * 1.25}em ${-Math.floor(n / 9) * 1.25}em` } })));
  }
  return h("div", { class: "st-sash", role: "img", "aria-label": text }, h("img", { src: sashPic(colour), alt: "" }), h("b", { style: { "--fit": Math.min(1, 3.45 / w).toFixed(3) } }, kids));
}
/** A tycoon where a player's chip would go (it wears the chip's class, so every list and card places it the same way). */
export const tyEl = (id, cls = "pchip") => h("span", { class: cls + " ty" }, h("img", { src: tyPic(id), alt: "", draggable: "false" }));

const seen = new Set();
/** Fetch pictures ahead of time, so a screen never opens empty. */
export function preload(urls) { for (const u of urls) if (!seen.has(u)) { seen.add(u); const im = new Image(); im.src = u; } }
export const preloadCast = (ids) => preload([...ids, "banker"].map(tyBig));
