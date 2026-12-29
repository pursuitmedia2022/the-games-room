// The cast of Sum of the Gods. Every player is the god in their own colour, standing on a column that rises and falls.
// Pictures: site/brand/gods/ (tools/gods-maths/pack.py). css/sumgods.css.
import { h } from "./util.js";
import { soundSet } from "./fx.js";

export const PIX = "/brand/gods/";
const CAST = { "--p1": "ares", "--p2": "poseidon", "--p3": "dionysus", "--p4": "athena", "--p5": "hades", "--p6": "hermes", "--p7": "aphrodite", "--p8": "hera" };
export const godOf = (color) => CAST[color] || "athena";
export const godName = (g) => g[0].toUpperCase() + g.slice(1);
/** A god whose chip is as wide as --d; the point under the chip is the element's own bottom middle. */
export const godEl = (g, cls = "") => h("span", { class: `sg-god ${cls}` }, h("img", { src: `${PIX}${g}.webp`, alt: "", draggable: "false" }));

/** The ones who set the challenges, as big pictures (big-*.webp). */
const HOSTS = ["hercules", "athena", "poseidon", "aphrodite", "ares", "hades", "hera", "dionysus", "hermes"];
const ALL = ["laurel", "storm", "nameplate", "plate-tall", "sky", "water", "falls-a", "falls-b", "bank-1", "bank-2", "mist", "wisps", "zeus", ...Object.values(CAST), "cap", "shaft", "foot", "slab", "block", ...HOSTS.map((g) => `big-${g}`), "hercules"];
let ready = null;
/** Downloads every picture once. */
export const godsReady = () => (ready ||= Promise.all(ALL.map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `${PIX}${n}.webp`; }))));

export const godsSfx = soundSet({
  tap: "press", join: "tile", no: "boing", lock: "lockin", ask: "banner", title: [["warhorn"], ["drum", 1.2]], exact: [["choir"], ["right", .1]], right: "right", none: "awww", up: [["slide", .1, .8]],
  zap: [["lc-pow"], ["fall", .5, .8]], choose: "bell", lift: [["clash"], ["applause", .3]], drop: [["clash"], ["gasp", .2]], wave: "splash", glug: "m-glug", kiss: "heart", broken: "awww", late: "wrong", over: [["applause"]], win: [["choir"], ["applause", .4], ["victory", .2]], thunder: "lc-last",
});

/** Points won (a number in a laurel wreath) or lost (a number on a storm cloud). */
export const popEl = (by, cls = "") => h("div", { class: `sg-pop ${by < 0 ? "down" : "up"} ${cls}` }, h("b", {}, by > 0 ? `+${by}` : `−${-by}`));
