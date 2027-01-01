// The Last Million's pieces (games/last-million.js, css/lastmillion.css): the piles of cash the players sit on, falling notes and the sounds.
// The pictures: brand/last-million/gallery/ (tools/million/gallery/pack.py). The tank and vault pictures beside it are only for the films (lib/lmfilm.js).
import { h } from "./util.js";
import { soundSet } from "./fx.js";

const P = "/brand/last-million/", G = P + "gallery/", NOTES = [0, 1, 2, 5];
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = src; });
/** Every picture the question screen needs. */
export const vaultReady = () => Promise.all([G + "room.webp", G + "foot.webp", ...[1, 2, 3, 4, 5, 6].map((i) => `${G}pile${i}.webp`)].map(load));

export const money = (n) => n.toLocaleString("en-AU");
export const cash = (n) => "$" + money(n);

/* ---------- the piles ---------- */
// Each pile picture: where somebody sits on it (part of its height, sideways shift), whether the pile is in front of them, and its width for a height of 1.
export const PILE = [0, [.72, -.2, 1, 2.014], [1, -.2, 1, .86], [1, 0, 1, .404], [1, 0, 1, .281], [.93, .012, 0, .266], [.87, .012, 1, .252]];
// How much money makes which piles: [from, [picture, height], [picture, height, side], [picture, height, side]]. The first one is in front with the player on top;
// a second and then a third get packed in half behind it (Kevin 2026-12-29).
const SIZES = [[0, [1, 34]], [3000, [1, 46]], [7000, [2, 66]], [14_000, [2, 88]], [25_000, [3, 112]], [45_000, [3, 138]], [80_000, [3, 150], [2, 92, 1]], [150_000, [4, 168], [3, 118, -1]], [300_000, [4, 188], [3, 142, -1], [2, 104, 1]],
  [600_000, [5, 200], [3, 154, -1], [4, 136, 1]], [1_200_000, [5, 212], [4, 170, -1], [3, 140, 1]], [2_500_000, [6, 220], [4, 180, -1], [5, 158, 1]], [6_000_000, [6, 230], [5, 192, -1], [4, 168, 1]], [16_000_000, [6, 238], [5, 206, -1], [6, 180, 1]]];
/** The piles for this much money. Within a size they still grow a little, so every win shows. */
export function pilesFor(n) {
  let i = SIZES.length - 1; while (i && n < SIZES[i][0]) i--;
  const [from, ...l] = SIZES[i], next = SIZES[i + 1], part = next ? (n - from) / (next[0] - from) : 1, room = next ? next[1][1] / l[0][1] : 1;
  return l.map(([pic, high, side = 0]) => ({ pic, side, high: Math.round(high * (1 + (Math.max(1, room) - 1) * .7 * part)) }));
}
/** A player's piles with the player on top. x = 0 is the middle of the front pile, y = 0 the floor. set(money) changes them. */
export function heap(chip, size) {
  const back = [h("img", { alt: "" }), h("img", { alt: "" })], front = h("img", { alt: "" }), seat = h("div", { class: "lm-seat" }, chip), el = h("div", { class: "lm-heap", "aria-hidden": "true" }, back, front, seat);
  const put = (img, p, x, y) => { const src = `${G}pile${p.pic}.webp`; if (img.getAttribute("src") !== src) img.src = src; img.style.cssText = `height:${p.high}px;width:${p.high * PILE[p.pic][3]}px;transform:translate(calc(${x.toFixed(1)}px - 50%), ${-y}px)`; };
  return { el, set(n) {
    const [f, ...b] = pilesFor(n), [top, dx, over] = PILE[f.pic], fw = f.high * PILE[f.pic][3];
    put(front, f, 0, -3); front.style.zIndex = over ? 2 : 4;
    back.forEach((img, i) => { const p = b[i]; if (p) put(img, p, p.side * (fw * .38 + p.high * PILE[p.pic][3] * .22), 13); img.classList.toggle("on", !!p); });
    seat.style.transform = `translate(${(dx * f.high).toFixed(1)}px, ${(3 - f.high * top - size * .44 + size / 2).toFixed(1)}px)`;
  } };
}

const note = (cls, style) => h("img", { class: cls, src: `${P}note${NOTES[Math.floor(Math.random() * 4)]}.webp`, alt: "", style });
/** Money falling all over the screen, for a big winner. */
export const shower = () => h("div", { class: "lm-shower", "aria-hidden": "true" }, Array.from({ length: 70 }, () => note("", { left: `${(Math.random() * 104 - 4).toFixed(1)}%`, "--turn": `${Math.round(Math.random() * 900 - 450)}deg`, width: `${70 + Math.round(Math.random() * 70)}px`, animationDelay: `${(Math.random() * 3).toFixed(2)}s`, animationDuration: `${(2.6 + Math.random() * 2).toFixed(2)}s` })));

export const vaultSfx = soundSet({ ask: "slide", lock: "lockin", right: "right", wrong: "wrong", up: [["riffle", 0.1], ["coins", 0.35]], down: [["wads", 0.1, 0.8]], choose: "drum", million: [["jackpot"], ["fireworks", 0.4], ["applause", 0.8]], win: [["victory"], ["applause", 0.3]],
  // the cut scenes (lib/lmscenes.js)
  delivery: [["ub-car", 0.3, 0.5], ["hammer", 2.25, 0.8], ["wads", 2.3, 0.9], ["coins", 2.7, 0.6]], clean: [["slide", 0.4, 0.5], ["vacuum", 1.1], ["gasp", 1.8, 0.7]], lamp: [["harp", 0.6, 0.8], ["ooh", 1.8, 0.8], ["coins", 2.2, 0.5]],
  gavel: [["drum", 0.6, 0.7], ["gavel", 2.35], ["m-smash", 2.4, 0.8], ["coins", 2.7, 0.6], ["awww", 3.3, 0.6]], rare: [["lights", 0.5, 0.7], ["choir", 0.7, 0.6], ["awww", 2.8, 0.6]], nobody: [["slide", 0.7, 0.6], ["clock", 1.4, 0.7], ["boing", 2.2, 0.4], ["awww", 3.4, 0.4]] });
