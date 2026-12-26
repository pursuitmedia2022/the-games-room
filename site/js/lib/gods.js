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

// The Classic Beast, seven necks and seven moods: [name, its head's left, top, right, bottom, where it turns x, y, its number x, y] in a picture 2048 wide and 1536 tall
// (tools/gods-maths/beastcut.py prints all but the last two). Back heads come first.
export const HEADS = [["smug", 290, 164, 726, 611, 509, 440, 628, 652], ["laugh", 1337, 126, 1800, 675, 1563, 430, 1424, 612], ["fury", 743, 7, 1289, 672, 1020, 305, 1026, 792], ["terror", 1, 530, 422, 1046, 185, 835, 352, 1140], ["hungry", 1648, 549, 2047, 1198, 1869, 843, 1722, 1160], ["sleepy", 443, 704, 852, 1264, 643, 911, 764, 1326], ["cross", 1151, 624, 1629, 1080, 1382, 920, 1372, 1196]];
const ALL = ["laurel", "storm", "nameplate", "sky", "zeus", ...Object.values(CAST), "cap", "shaft", "foot", "slab", "block", "hy-body", ...HEADS.map(([n]) => `hy-${n}`)];
let ready = null;
/** Downloads every picture once. */
export const godsReady = () => (ready ||= Promise.all(ALL.map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `${PIX}${n}.webp`; }))));

export const godsSfx = soundSet({
  tap: "press", join: "tile", no: "boing", lock: "lockin", ask: "banner", title: [["warhorn"], ["drum", 1.2]], exact: [["choir"], ["right", .1]], right: "right", none: "awww", up: [["slide", .1, .8]],
  zap: [["lc-pow"], ["fall", .5, .8]], choose: "bell", chop: [["clash"], ["splat", .15]], regrow: [["lc-kaboom", 0, .6], ["boing", .3]], grow: "boing", late: "wrong", hydra: [["lc-kaboom", 0, .8], ["tension", .6]], dead: [["victory"], ["applause", .5]], away: "foghorn", win: [["choir"], ["applause", .4], ["victory", .2]], thunder: "lc-last",
});

/* ---------- the Hydra ---------- */
/** A Hydra with seven necks. W: how wide the body picture is drawn. set(i, number or null), chop(i, colour), shake(). */
export function hydraEl(W = 700) {
  const el = h("div", { class: "sg-hydra", style: { width: `${W}px`, height: `${W * .75}px` } }, h("img", { class: "sg-hbody", src: `${PIX}hy-body.webp`, alt: "" })), X = (x) => `${x / 20.48}%`, Y = (y) => `${y / 15.36}%`;
  const necks = HEADS.map(([name, x0, y0, x1, y1, rx, ry, mx, my], i) => {
    const num = h("b"), medal = h("div", { class: "sg-medal", style: { left: X(mx), top: Y(my), "--r": `${W * .047}px` } }, num);
    const head = h("img", { class: "sg-head", src: `${PIX}hy-${name}.webp`, alt: "", style: { left: X(x0), top: Y(y0), width: X(x1 - x0), transformOrigin: `${(rx - x0) / (x1 - x0) * 100}% ${(ry - y0) / (y1 - y0) * 100}%`, "--w": `${i * -.7}s` } });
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
/** Blocks won (a number in a laurel wreath) or lost (a number on a storm cloud). */
export const popEl = (by, cls = "") => h("div", { class: `sg-pop ${by < 0 ? "down" : "up"} ${cls}` }, h("b", {}, by > 0 ? `+${by}` : `−${-by}`));
