// The cast and the Hydra for Sum of the Gods. Every player is the god in their own colour, standing on a column that rises and falls.
// Pictures: site/brand/gods/ (tools/gods-maths/pack.py). css/sumgods.css.
import { h } from "./util.js";
import { soundSet } from "./fx.js";

export const PIX = "/brand/gods/";
const CAST = { "--p1": "ares", "--p2": "poseidon", "--p3": "dionysus", "--p4": "athena", "--p5": "hades", "--p6": "hermes", "--p7": "aphrodite", "--p8": "hera" };
export const godOf = (color) => CAST[color] || "athena";
export const godName = (g) => g[0].toUpperCase() + g.slice(1);
/** A god whose chip is as wide as --d; the point under the chip is the element's own bottom middle. */
export const godEl = (g, cls = "") => h("span", { class: `sg-god ${cls}` }, h("img", { src: `${PIX}${g}.webp`, alt: "", draggable: "false" }));

const ALL = ["sky", "zeus", ...Object.values(CAST), "cap", "shaft", "foot", "slab", "block", "body", "head0", "head1", "head2", "head3", "head4", "head5"];
let ready = null;
/** Downloads every picture once. */
export const godsReady = () => (ready ||= Promise.all(ALL.map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `${PIX}${n}.webp`; }))));

export const godsSfx = soundSet({
  tap: "press", join: "tile", no: "boing", lock: "lockin", ask: "banner", title: [["warhorn"], ["drum", 1.2]], exact: [["choir"], ["right", .1]], right: "right", none: "awww", up: [["slide", .1, .8]],
  zap: [["lc-pow"], ["fall", .5, .8]], choose: "bell", chop: [["clash"], ["splat", .15]], regrow: [["lc-kaboom", 0, .6], ["boing", .3]], grow: "boing", late: "wrong", hydra: [["lc-kaboom", 0, .8], ["tension", .6]], dead: [["victory"], ["applause", .5]], away: "foghorn", win: [["choir"], ["applause", .4], ["victory", .2]], thunder: "lc-last",
});

/* ---------- the Hydra ---------- */
// [x, y, size, tilt, face] in the units of the 3D model; the body picture is 12 wide and 10 tall. Back heads come first.
const NECKS = [[-2.95, 3.7, .86, .14, 4], [3, 3.75, .86, -.14, 3], [0, 4, 1.05, 0, 1], [-4.3, 1.5, .8, .22, 0], [4.35, 1.5, .8, -.22, 4], [-1.55, 1.75, .86, .06, 2], [1.6, 1.8, .86, -.06, 5]];
const X = (x) => 50 + x / .12, Y = (y) => 50 - (y - 1.2) * 10;
/** A Hydra with seven necks. W: how wide the body picture is drawn. set(i, number or null), chop(i, colour), shake(). */
export function hydraEl(W = 700) {
  const u = W / 12, el = h("div", { class: "sg-hydra", style: { width: `${W}px`, height: `${W * .833}px` } }, h("img", { class: "sg-hbody", src: `${PIX}body.webp`, alt: "" }));
  const necks = NECKS.map(([x, y, s, tilt, face], i) => {
    const num = h("b"), medal = h("div", { class: "sg-medal", style: { left: `${X(x)}%`, top: `${Y(y - 1.5 * s)}%`, "--r": `${u * .56}px` } }, num);
    const head = h("img", { class: "sg-head", src: `${PIX}head${face}.webp`, alt: "", style: { left: `${X(x)}%`, top: `${Y(y + .25 * s)}%`, width: `${W * .3 * s}px`, "--t": `${-tilt}rad`, "--w": `${i * -.7}s` } });
    el.append(head, medal); return { head, medal, num, n: null };
  });
  const again = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
  necks.forEach((k) => { k.head.classList.add("off"); k.medal.classList.add("off"); });
  return {
    el, necks: necks.length,
    set(i, n) { const k = necks[i]; k.n = n; k.num.textContent = n; k.head.classList.remove("off", "cut"); k.medal.classList.remove("off", "hit"); again(k.head, "grow"); again(k.medal, "grow"); },
    chop(i) { const k = necks[i]; k.n = null; k.head.classList.remove("grow"); k.medal.classList.remove("grow"); k.head.style.setProperty("--fly", `${(i % 2 ? 1 : -1) * (160 + i * 24)}px`); again(k.head, "cut"); again(k.medal, "hit"); setTimeout(() => { if (k.n === null) { k.head.classList.add("off"); k.medal.classList.add("off"); } }, 900); },
    shake() { again(el, "shake"); },
  };
}
