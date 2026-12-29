// The gold in Greedy Guts (Kevin 2026-12-29: "piles of gold bars, stacked up, not random stuff"): how the bars are stacked, and how they fall down.
// Every card adds a layer, turned the other way from the one below: one bar seen from the side, then three seen from the end.
import { h } from "./util.js";
import { last } from "./greedyrules.js";

const DIR = "/brand/greedy/";
// how wide and how high each layer is drawn, and how far the next one sinks into it (the top faces that get covered)
const T = { long: [214, 49.7, 6], "long-2": [214, 49.7, 6], ends: [202, 52.8, 11], "ends-2": [202, 52.8, 11] };
export const PICS = ["cave", "awake", "seat", "seat-front", "wild", ...Object.keys(T).map((k) => "gold-" + k)].map((n) => `${DIR}${n}.webp`);
// where one bar stops and the next starts in a layer of three (%), for when they come apart
const THREE = ["0 0, 36.4% 0, 33.4% 100%, 0 100%", "36.4% 0, 64.7% 0, 66.5% 100%, 33.4% 100%", "64.7% 0, 100% 0, 100% 100%, 66.5% 100%"], MIDDLE = [17, 50, 83];

function design() {
  let y = 0;
  return Array.from({ length: 12 }, (_, i) => {
    const k = (i % 2 ? "ends" : "long") + (Math.random() < .6 ? "" : "-2"), [w, hh, sink] = T[k], it = { k, w, y, x: i ? (Math.random() - .5) * 11 : 0, r: i ? (Math.random() - .5) * 1.2 : 0 }; // stacked with care, but by hand
    y += hh - sink; return it;
  });
}
/** A layer about to fall: a long bar goes in one piece, three short ones go their own ways. */
function loose(i) {
  if (!i.src.includes("ends")) return [i];
  const bars = THREE.map((shape, n) => { const b = i.cloneNode(); b.style.clipPath = `polygon(${shape})`; b.style.transformOrigin = `${MIDDLE[n]}% 50%`; return b; }); i.replaceWith(...bars); return bars;
}
/** One pile. set(n) shows n layers straight away, add() drops the next one on, fall() sends every bar flying. */
export function tower(x) {
  const el = h("div", { class: "gt-tower", style: { left: x + "px" } }), sway = h("div", { class: "gt-sway" }); el.append(sway); let plan = design(), items = [];
  const lean = () => { sway.style.setProperty("--sway", `${(Math.max(0, items.length - 3) * .1).toFixed(2)}deg`); sway.style.animationDuration = `${2.6 - items.length * .1}s`; };
  const one = (drop) => {
    const o = plan[items.length]; if (!o) return null;
    const i = h("img", { class: "gt-thing" + (drop ? " drop" : ""), src: `${DIR}gold-${o.k}.webp`, alt: "", draggable: "false", style: { width: o.w + "px", left: `${o.x - o.w / 2}px`, bottom: o.y + "px", rotate: `${o.r}deg` } });
    items.push(i); sway.append(i); lean(); return i;
  };
  return {
    el, get n() { return items.length; }, get top() { return items.length ? plan[items.length - 1].y + last(items).offsetHeight : 0; }, get next() { return plan[items.length]?.y ?? 0; },
    set(n) { items.forEach((i) => i.remove()); items = []; while (items.length < n) one(false); lean(); },
    add() { return one(true); },
    fall() {
      const gone = items; items = []; plan = design(); lean(); const way = Math.random() < .5 ? -1 : 1;
      gone.flatMap(loose).forEach((i, k) => {
        const far = way * (40 + k * 16) + (Math.random() - .5) * 130, down = parseFloat(i.style.bottom) + 60 + Math.random() * 60, up = 20 + Math.random() * 60, spin = way * (120 + Math.random() * 420);
        i.classList.remove("drop"); const a = i.animate([{ transform: "none", easing: "cubic-bezier(.2,.6,.5,1)" }, { transform: `translate(${far * .35}px, ${-up}px) rotate(${spin * .3}deg)`, offset: .28, easing: "cubic-bezier(.5,0,.8,.6)" }, { transform: `translate(${far * .9}px, ${down}px) rotate(${spin}deg)`, offset: .78 },
          { transform: `translate(${far}px, ${down - 26}px) rotate(${spin * 1.08}deg)`, offset: .87 }, { transform: `translate(${far * 1.08}px, ${down}px) rotate(${spin * 1.12}deg)`, opacity: 1, offset: .95 }, { transform: `translate(${far * 1.08}px, ${down}px) rotate(${spin * 1.12}deg)`, opacity: 0 }], { duration: 1500 + k * 12, fill: "forwards" });
        a.onfinish = () => i.remove();
      });
    },
  };
}
