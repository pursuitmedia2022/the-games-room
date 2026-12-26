// CAPITALISM's full screens (Kevin 2026-12-26: "the big tile", with things piled round it and a cut jewel for the label).
// The square you landed on stands on black glass as one huge tile, the tycoon it's about stands beside it, and the words,
// the money and the buttons sit on the right (underneath on an upright phone). The outcome (SOLD, PAID...) is on
// a silk sash across the tile. All sizes are TV units (1600 x 900) times --a for the picture and --s for the words.
import { h } from "./util.js";
import { sfx } from "./sfx-classic.js";
import { TYCOONS, tyPic, tyBig, scenePic, namePic, gemPic, sashPic, LETTERS } from "../data/capcast.js";

/** A cut jewel with words on it, as wide as the words need. */
export const gem = (text, colour, cls = "") => h("div", { class: "st-gem " + cls, style: { "--gem": `url(${gemPic(colour)})` } }, h("span", {}, text));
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
export const preloadCast = (ids) => preload([...ids.flatMap((id) => [tyPic(id), tyBig(id)]), tyBig("banker"), tyBig("mayor"), tyBig("audrey"), ...["fin", "strip", "old"].map(sashPic), sashPic("letters")]);

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/**
 * Open a screen. pic: the square's picture ("" = bare glass), name: whose name goes on its bar. who: tycoon id standing beside it.
 * words: { gem: [text, colour], title, sub, big, rows: [[label, amount]], rowsOn, rowsHead, extra: element }.
 */
export function stagePage({ pic = "", name = "", who = null, words = {}, cls = "" }) {
  const head = document.querySelector("header.topbar"), top = head && head.offsetParent !== null ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
  const art = h("div", { class: "st-art" }), text = h("div", { class: "st-text" }), acts = h("div", { class: "st-acts" });
  const panel = h("div", { class: "st-words" }, text, acts), el = h("div", { class: "cap-ev st " + cls, style: { "--top": top + "px" } }, h("div", { class: "st-box" }, art, panel));
  if (pic) art.append(h("img", { class: "st-pic", src: scenePic(pic), alt: "" }));
  if (name) art.append(h("img", { class: "st-name", src: namePic(name), alt: "" })); // the square's name in gold on its colour bar (Kevin)
  let person = null, over = null;
  const api = {
    el, art, acts,
    /** Somebody new steps up beside the tile (the one who was there steps away). */
    who(id, pose = "") {
      if (person) { const old = person; old.classList.add("off"); setTimeout(() => old.remove(), 420); }
      person = null; if (!id) return;
      person = h("div", { class: "st-who w-" + id + (pose ? " " + pose : "") }, h("i"), h("img", { class: "st-mirror", src: tyBig(id), alt: "" }), h("img", { class: "st-body", src: tyBig(id), alt: "" }));
      art.append(person);
    },
    words(w) {
      const kids = [];
      if (w.gem) kids.push(gem(...w.gem));
      if (w.title) kids.push(h("h1", { class: w.title.length > 18 ? "long" : "" }, w.title));
      if (w.line) { const d = h("div", { class: "st-line" }); d.innerHTML = w.line; kids.push(d); }
      if (w.sub) kids.push(h("p", {}, w.sub));
      if (w.big != null) kids.push(h("strong", {}, w.big));
      if (w.rows) kids.push(h("div", { class: "st-rows" }, h("u", {}, w.rowsHead || "Rent you charge"), w.rows.map(([a, b], i) => h("div", { class: i === w.rowsOn ? "on" : "" }, h("span", {}, a), h("b", {}, b)))));
      if (w.extra) kids.push(w.extra);
      text.replaceChildren(...kids); kids.forEach((k, i) => k.style.setProperty("--i", i));
    },
    big(v) { const b = text.querySelector("strong"); if (b) b.textContent = v; },
    /** The outcome, on a sash across the tile, behind whoever stands there (Kevin). */
    drop(word, colour = "strip") { over?.remove(); over = sash(word, colour); art.append(over); sfx("capStamp"); if (!still()) art.animate([{ transform: "none" }, { transform: "translateY(1.1%)" }, { transform: "translateY(-.4%)" }, { transform: "none" }], { duration: 320, delay: 190 }); },
    close() { el.classList.add("bye"); setTimeout(() => el.remove(), 380); },
  };
  api.who(who); api.words(words); document.body.append(el);
  return api;
}

/** Everybody chooses who to be. pick() waits for a tap; take() puts a player's name on a card. */
export function tycoonPicker(hint) {
  let done = null; const gone = {};
  const cards = TYCOONS.map((t, i) => h("button", { type: "button", class: "ty-card", "data-id": t.id, style: { "--c": t.col, "--i": i }, onclick: () => { if (done && !gone[t.id]) { const d = done; done = null; d(t.id); } } },
    h("span", { class: "ty-pic" }, h("img", { src: tyBig(t.id), alt: "", draggable: "false" })), h("b", {}, t.name), h("small", {}, t.line), h("em", {})));
  const head = document.querySelector("header.topbar"), top = head && head.offsetParent !== null ? Math.max(0, head.getBoundingClientRect().bottom) : 0;
  const el = h("div", { class: "cap-ev ty-pick", style: { "--top": top + "px" } }, h("div", { class: "ty-in" }, h("h1", {}, "Who will you be?"), h("p", {}, hint), h("div", { class: "ty-grid" }, cards)));
  document.body.append(el);
  return {
    pick: () => new Promise((r) => { done = r; cards.find((c) => !gone[c.dataset.id])?.focus({ preventScroll: true }); }),
    take(id, name) { gone[id] = name; const c = cards.find((x) => x.dataset.id === id); c.classList.add("got"); c.querySelector("em").textContent = name; },
    close() { el.classList.add("bye"); setTimeout(() => el.remove(), 380); },
  };
}
