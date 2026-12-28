// The treasure in Greedy Guts: which things are piled up, how big, and how they fall down. A tower is twelve things out of sixteen, one for each card.
import { h, shuffle } from "./util.js";
import { last } from "./greedyrules.js";

const DIR = "/brand/greedy/";
// how wide and how high each is drawn, and how far the next one sinks into it
const T = { chest: [76, 69, 9], crown: [66, 71, 24], goblet: [40, 63, 8], shield: [64, 67, 7], bars: [78, 55, 7], vase: [44, 65, 7], throne: [50, 76, 9], helmet: [45, 69, 13], harp: [44, 74, 10],
  teapot: [73, 56, 11], toilet: [36, 70, 9], candles: [44, 71, 10], diamond: [68, 57, 6], plates: [70, 45, 7], duck: [55, 62, 13], ruby: [52, 55, 7] };
const BASE = ["chest", "bars", "plates", "throne"], CROWN = ["diamond", "candles", "ruby", "duck"], HIGH = 530; // eleven things have to stay on the screen
export const PICS = ["cave", "awake", "seat", "seat-front", "wild", ...Object.keys(T).map((k) => "t-" + k)].map((n) => `${DIR}${n}.webp`);

function design() {
  const base = shuffle(BASE)[0], top = shuffle(CROWN.filter((x) => x !== base))[0], rest = shuffle(Object.keys(T).filter((x) => x !== base && x !== top)).slice(0, 10);
  const list = [base, ...rest.slice(0, 9), top, rest[9]].map((k, i) => { const f = 1.34 - i * .052; return { k, w: T[k][0] * f, hh: T[k][1] * f, sink: T[k][2] * f }; }); // smaller and smaller on the way up
  const s = Math.min(1.15, HIGH / list.slice(0, 11).reduce((t, x) => t + x.hh - x.sink, 0)); let y = 0, x = 0;
  return list.map((o, i) => { const it = { k: o.k, w: o.w * s, y, x, r: i ? (Math.random() - .5) * 9 : 0 }; y += (o.hh - o.sink) * s; x = Math.max(-11, Math.min(11, x + (Math.random() - .5) * 11)); return it; });
}
/** One treasure pile. set(n) shows n things straight away, add() drops the next one on, fall() sends the lot flying. */
export function tower(x) {
  const el = h("div", { class: "gt-tower", style: { left: x + "px" } }), sway = h("div", { class: "gt-sway" }); el.append(sway); let plan = design(), items = [];
  const lean = () => { sway.style.setProperty("--sway", `${(Math.max(0, items.length - 3) * .16).toFixed(2)}deg`); sway.style.animationDuration = `${2.6 - items.length * .1}s`; };
  const one = (drop) => {
    const o = plan[items.length]; if (!o) return null;
    const i = h("img", { class: "gt-thing" + (drop ? " drop" : ""), src: `${DIR}t-${o.k}.webp`, alt: "", draggable: "false", style: { width: o.w + "px", left: `${o.x - o.w / 2}px`, bottom: o.y + "px", rotate: `${o.r}deg` } });
    items.push(i); sway.append(i); lean(); return i;
  };
  return {
    el, get n() { return items.length; }, get top() { return items.length ? plan[items.length - 1].y + last(items).offsetHeight : 0; }, get next() { return plan[items.length]?.y ?? 0; },
    set(n) { items.forEach((i) => i.remove()); items = []; while (items.length < n) one(false); lean(); },
    add() { return one(true); },
    fall() {
      const gone = items; items = []; plan = design(); lean(); const way = Math.random() < .5 ? -1 : 1;
      gone.forEach((i, k) => {
        const far = way * (40 + k * 26) + (Math.random() - .5) * 130, down = parseFloat(i.style.bottom) + 60 + Math.random() * 60, up = 20 + Math.random() * 60, spin = way * (120 + Math.random() * 420);
        i.classList.remove("drop"); const a = i.animate([{ transform: "none", easing: "cubic-bezier(.2,.6,.5,1)" }, { transform: `translate(${far * .35}px, ${-up}px) rotate(${spin * .3}deg)`, offset: .28, easing: "cubic-bezier(.5,0,.8,.6)" }, { transform: `translate(${far * .9}px, ${down}px) rotate(${spin}deg)`, offset: .78 },
          { transform: `translate(${far}px, ${down - 26}px) rotate(${spin * 1.08}deg)`, offset: .87 }, { transform: `translate(${far * 1.08}px, ${down}px) rotate(${spin * 1.12}deg)`, opacity: 1, offset: .95 }, { transform: `translate(${far * 1.08}px, ${down}px) rotate(${spin * 1.12}deg)`, opacity: 0 }], { duration: 1500 + k * 18, fill: "forwards" });
        a.onfinish = () => i.remove();
      });
    },
  };
}
