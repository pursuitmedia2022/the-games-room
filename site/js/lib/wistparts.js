// Behind the Wisteria: the small pieces both the TV and the phones draw (games/behind-the-wisteria.js, phone/wisteria.js).
import { h } from "./util.js";
import { ART, PETALS, PLACES } from "../data/wisteria.js";

let n = 0;
const SHAPE = "M50 96C22 80 8 54 22 28C29 15 41 8 50 4C59 8 71 15 78 28C92 54 78 80 50 96Z";
// Each petal has its own little picture in the glass.
const SIGN = { moon: '<path d="M58 30a20 20 0 1 0 6 34a24 24 0 0 1 -6 -34z"/>', rose: '<path d="M50 30c12 0 19 8 19 18s-8 20 -19 20s-19 -9 -19 -19s7 -19 19 -19zm0 9c-7 0 -10 5 -10 10s4 10 10 10s8 -5 7 -9s-6 -5 -7 -1" fill="none" stroke="#fff6df" stroke-width="5" stroke-linecap="round"/>', sun: '<circle cx="50" cy="48" r="11"/><path d="M50 24v8M50 64v8M26 48h8M66 48h8M33 31l6 6M61 59l6 6M67 31l-6 6M39 59l-6 6" stroke="#fff6df" stroke-width="5" stroke-linecap="round"/>',
  leaf: '<path d="M32 66c-4 -24 12 -38 36 -38c2 24 -12 40 -36 38z"/><path d="M30 70L58 40" stroke="#0f7a45" stroke-width="4"/>', swallow: '<path d="M22 36c12 0 20 4 27 12c5 -12 14 -18 28 -20c-8 6 -12 13 -14 22l12 20l-20 -10l-10 14l0 -18c-12 -3 -19 -10 -23 -20z"/>', moth: '<path d="M50 42c-6 -12 -18 -16 -28 -12c0 16 8 24 22 24c-8 4 -10 10 -6 16c6 0 10 -4 12 -12c2 8 6 12 12 12c4 -6 2 -12 -6 -16c14 0 22 -8 22 -24c-10 -4 -22 0 -28 12z"/>' };
const draw = (p, on = true) => { const id = "bwg" + ++n; return `<defs><radialGradient id="${id}" cx="42%" cy="34%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".28" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></radialGradient></defs><path d="${SHAPE}" fill="${on ? `url(#${id})` : "rgba(20,12,40,.55)"}" stroke="${on ? "#f6cf73" : "rgba(246,207,115,.55)"}" stroke-width="6"/>${on ? `<g fill="#fff6df">${SIGN[p.id]}</g>` : ""}`; };
/** One glass petal. */
export const petalEl = (p, on = true) => { const e = h("span", { class: "bw-petal", "data-petal": p.id }); e.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${draw(p, on)}</svg>`; return e; };
/** A player's window: six petals round a middle, the found ones lit. */
export function flower(have) {
  const e = h("span", { class: "bw-flower", role: "img", "aria-label": `${have.size ?? have.length} of 6 petals` }), got = new Set(have);
  e.innerHTML = `<svg viewBox="-100 -100 200 200" aria-hidden="true">${PETALS.map((p, i) => `<g transform="rotate(${i * 60}) translate(-36 -98) scale(.72 .92)">${draw(p, got.has(p.id))}</g>`).join("")}<circle r="13" fill="#f6cf73" stroke="#7a4b12" stroke-width="3"/></svg>`;
  return e;
}
export const castPic = (c, cls = "") => h("img", { class: "bw-cast " + cls, src: `${ART}c-${c.id || c}.webp`, alt: "", draggable: "false" });
/** Every place as a picture to press, with the petal it's hiding. Ones you already have can't be picked. */
export const placeGrid = (petals, have, go) => { const got = new Set(have); return h("div", { class: "bw-grid" }, PLACES.map((p) => { const x = PETALS.find((q) => q.id === petals[p.id]), b = h("button", { type: "button", class: "bw-place", disabled: got.has(x.id), "aria-label": `${p.name}, ${x.name} petal`, onclick: () => go(p.id, b) }, h("img", { src: `${ART}film/${p.id}-still.webp`, alt: "", loading: "lazy" }), petalEl(x), h("span", {}, p.name)); return b; })); };
/** The door's riddle, with its five answers. Without go it is only to look at. */
export const riddleBox = (q, opts, go, top) => h("div", { class: "bw-riddle" }, h("em", {}, top), h("p", {}, `“${q}”`), h("div", { class: "bw-opts" }, opts.map((o) => (go ? h("button", { type: "button", class: "bw-opt", onclick: () => go(o) }, o) : h("span", { class: "bw-opt" }, o)))));
