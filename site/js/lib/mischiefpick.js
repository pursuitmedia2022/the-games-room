// Mischief in Colour: everybody looks at the four windows and one is picked (Kevin 2027-01-03: "why cant we just use them all? Maybe the player can pick their board style at the start?").
// The cursor keys or a finger at the TV, or the phone that drives the menus. Online every home has a say, and the window with the most votes wins.
import { h, countdown } from "./util.js";
import { BOARDS, KINDS } from "../data/mischief.js";
import { navView, navBar } from "./remote.js";
import { play } from "./fx.js";

const DIR = "/brand/mischief/", DECO = { garden: ["poppy", "lily", "sprig"], peacock: ["feather", "feather", "feather"], lamp: ["wist", "wistp", "moth"], seasons: ["blossom", "vine", "flake"] };
/** Resolves with one of KINDS, or null when nobody said anything in time. ms 0: no hurry. */
export function pickWindow(ui, { ms = 0, game = "" } = {}) {
  return new Promise((done) => {
    let t = null, over = false; const end = (k) => { if (over) return; over = true; t?.stop(); off(); window.removeEventListener("gamesroom:leave", bye); if (k) { play("mc-bloom", { vol: .8 }); page.classList.add("chosen"); cards.forEach((c) => c.classList.toggle("on", c.dataset.k === k)); setTimeout(() => done(k), 420); } else done(null); }, bye = () => end(null);
    const cards = KINDS.map((k) => h("button", { type: "button", class: "mcp-w " + k, "data-k": k, onclick: () => end(k) }, h("span", { class: "mcp-glass" }, h("img", { src: `${DIR}${k}-s.webp`, alt: "" })), ...DECO[k].map((n, i) => h("img", { class: `mcp-d d${i}`, src: `${DIR}bits/${n}.webp`, alt: "" })), h("span", { class: "mcp-n" }, BOARDS[k].name)));
    const fill = h("i"), page = h("div", { class: "mcp", id: "mcp" }, h("h2", {}, "Pick a window"), h("div", { class: "mcp-g" }, ...cards), ms ? h("div", { class: "mcp-time" }, fill) : null);
    ui.body.replaceChildren(page); window.addEventListener("gamesroom:leave", bye);
    if (game) navView({ v: "tv", game, title: "Pick a window", sub: "It’s the board you’ll race on." });
    const off = navBar(KINDS.map((k) => ({ id: k, label: BOARDS[k].name.replace(/^The /, "") })), (id) => end(id));
    if (ms) t = countdown(ms, (l) => { fill.style.transform = `scaleX(${l / ms})`; }, () => end(null));
    cards[0].focus({ preventScroll: true });
  });
}
