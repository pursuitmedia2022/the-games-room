// Five Dice's rolling ivory dice (Kevin 2026-12-25; they were cherry red before Wanted!). Each die is a strip of 24 pictures drawn in 3D beforehand
// (tools/game-looks/r3/rolls.js), one strip per number for rolling out of the cup ("in") and one for being thrown
// again on the spot ("up"). The strip turns the die; the page moves it. Sizes are in --u units.
import { h, sleep } from "./util.js";

const COLS = 6, N = 24, UNIT = 169, LEAN = 0.62; // a die is 169 units wide at a picture size of 307 (the stage shows them smaller); LEAN = how much of its height the camera sees
const SRC = "/brand/five-dice/", KINDS = ["in", "up"];
const url = (kind, n, rest) => `url(${SRC}${kind}${n}${rest ? "-rest" : ""}.webp)`;
export const restSrc = (n, i = 0) => `${SRC}${KINDS[i % 2]}${n}-rest.webp`;

const strips = new Map();
export function preloadDice() {
  for (const k of KINDS) for (let n = 1; n <= 6; n++) for (const rest of ["", "-rest"]) {
    const key = k + n + rest;
    if (strips.has(key)) continue;
    const im = new Image(); im.src = `${SRC}${key}.webp`; strips.set(key, im);
  }
}
const loaded = (key) => Promise.race([strips.get(key)?.decode?.().catch(() => {}), sleep(900)]);

const FRAMES = Array.from({ length: N }, (_, k) => ({ offset: k / N, easing: "step-end", backgroundPosition: `${(k % COLS) / (COLS - 1) * 100}% ${Math.floor(k / COLS) / (N / COLS - 1) * 100}%` }));
FRAMES.push({ offset: 1, backgroundPosition: "100% 100%" });
// Bounces: one big hop, then smaller ones.
const hop = (u) => { let a = 0; for (const [len, k] of [[0.42, 1], [0.27, 0.34], [0.18, 0.12], [0.13, 0.03]]) { if (u < a + len) { const v = (u - a) / len; return 4 * v * (1 - v) * k; } a += len; } return 0; };

/** Five Dice has five, Mine's Bigger its own (lib/pyramidstage.js). spots: where each die lies (middle x, middle y, lean in degrees). from: the mouth of the cup. size: stage units to a --u. */
export function diceRow({ spots, from, size }) {
  const dice = spots.map((_, i) => {
    const shade = h("i", { class: "rd-shade" }), pic = h("i", { class: "rd-pic" }), keep = h("b", { class: "rd-keep" }, "Keep");
    const el = h("button", { type: "button", class: "rd-die", style: { "--x": spots[i][0] / size, "--y": spots[i][1] / size, "--lean": `${spots[i][2]}deg` } }, shade, pic, keep);
    return { el, shade, pic, kind: "in", anims: [] };
  });
  const el = h("div", { class: "rd-row", style: { "--u": `${size}px` } }, dice.map((d) => d.el));
  const still = (d, n) => { d.anims.forEach((a) => a.cancel()); d.anims = []; d.pic.style.backgroundImage = url(d.kind, n, true); d.pic.classList.add("rest"); };
  return {
    el,
    /** Shows the dice lying still. pick: called with a die's place when it is tapped. */
    show(values, held, { hidden = false, pick = null } = {}) {
      dice.forEach((d, i) => {
        d.el.classList.toggle("off", hidden); d.el.classList.toggle("held", !!held[i]);
        d.el.disabled = !pick; d.el.onclick = pick ? () => pick(i) : null;
        d.el.setAttribute("aria-label", hidden ? "Die, not rolled yet" : `Die ${i + 1} showing ${values[i]}${held[i] ? ", kept" : ""}`);
        if (!hidden) still(d, values[i]);
      });
    },
    focus: (i) => dice[i].el.focus({ preventScroll: true }),
    /** Rolls the dice in `which`. first: they roll out of the cup. slow: the last one takes its time. */
    async roll(values, which, { first = false, slow = false } = {}) {
      const kind = first ? "in" : "up", list = [...which];
      await Promise.all(list.map((i) => loaded(kind + values[i])));
      let longest = 0;
      list.forEach((i, k) => {
        const d = dice[i], delay = first ? (spots.length - 1 - i) * 110 : k * 100, dur = slow ? 2300 : first ? 1500 : 1350, high = first ? 0.85 : 1;
        longest = Math.max(longest, delay + dur);
        d.anims.forEach((a) => a.cancel());
        d.kind = kind; d.el.classList.remove("off", "held"); d.pic.classList.remove("rest"); d.pic.style.backgroundImage = url(kind, values[i]);
        const unit = d.el.offsetWidth / 307 || 1, path = [], ground = [];
        for (let s = 0; s <= 40; s++) {
          const u = s / 40, e = 1 - (1 - u) ** 2.3, up = hop(u) * high, x = first ? (1 - e) * (from[0] - spots[i][0]) : -Math.sin(e * Math.PI) * 0.22 * UNIT * unit, y = first ? (1 - e) * (from[1] - spots[i][1]) : 0, grow = first ? Math.min(1, 0.45 + u * 3) : 1;
          // the last die rocks on its edge before it settles
          const rock = slow && u > 0.55 ? Math.sin((u - 0.55) / 0.45 * Math.PI) * 9 * Math.cos(u * 26) : 0;
          path.push({ transform: `translate(${x.toFixed(1)}px, ${(y - up * UNIT * LEAN * unit * (first ? 0.7 : 1)).toFixed(1)}px) rotate(${rock.toFixed(2)}deg) scale(${grow.toFixed(3)})`, opacity: first && !s ? 0 : 1 });
          ground.push({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${((1 - up * 0.3) * grow).toFixed(3)})`, opacity: first && !s ? 0 : 1 - up * 0.55 });
        }
        const t = { duration: dur, delay, fill: "both" };
        d.anims = [d.pic.animate(FRAMES, t), d.pic.animate(path, t), d.shade.animate(ground, t)];
      });
      await sleep(longest + 60);
      list.forEach((i) => still(dice[i], values[i]));
    },
  };
}
