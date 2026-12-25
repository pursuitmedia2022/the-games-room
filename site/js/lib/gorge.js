// Double Bill's gorge (games/double-bill.js, css/doublebill.css): two rope bridges over a river, the temple with the Golden Popcorn, Gerald the
// crocodile, and the sounds. The pictures are painted ones, fitted together by tools/double-bill/paint.py. Everything is in stage units, 1600 x 900.
import { h } from "./util.js";
import { soundSet } from "./fx.js";

const P = "/brand/double-bill/";
const load = (n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `${P}${n}.webp`; });
/** Every picture the TV needs, so no bridge falls half drawn. */
export const gorgeReady = () => Promise.all(["whole", "brokenl", "brokenr", "midl", "midr", "sign", "bucket", "kernel", "gerald", "geraldopen"].map(load));

/** Where feet go: [x, y, size of a chip]. Eight places on each bridge, front two first, then every other row so faces stay clear. */
const near = [[255, 745, 98], [450, 745, 98], [320, 642, 82], [468, 642, 82], [418, 552, 66], [522, 552, 66], [492, 474, 54], [572, 474, 54]];
const wet = [[694, 776, 60], [912, 776, 60], [702, 712, 50], [898, 712, 50], [724, 655, 43], [880, 655, 43], [768, 598, 36], [836, 598, 36]];
const flip = (l) => l.map(([x, y, s]) => [1600 - x, y, s]);
export const SPOTS = { l: near, r: flip(near) }, WATER = { l: wet, r: flip(wet) };
export const START = { l: [291, 930, 124], r: [1309, 930, 124] }, FAR = { l: [652, 258, 30], r: [948, 258, 30] };
const TOP = [800, 50]; // the golden popcorn

const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Keyframes for a jump from a to b: up is how high it goes, turn how far it spins. */
export function arc(a, b, up, turn = 0) {
  return Array.from({ length: 11 }, (_, i) => { const t = i / 10; return { transform: `translate(${a[0] + (b[0] - a[0]) * t}px, ${a[1] + (b[1] - a[1]) * t - up * 4 * t * (1 - t)}px) rotate(${turn * t}deg) scale(${(a[2] + (b[2] - a[2]) * t) / 100})` }; });
}
/** Keyframes for running along the planks: a few little hops, getting smaller with distance. */
export function hops(a, b, n) {
  const out = [], steps = n * 6;
  for (let i = 0; i <= steps; i++) { const t = i / steps, s = a[2] + (b[2] - a[2]) * t, up = Math.abs(Math.sin(t * n * Math.PI)) * s * .3; out.push({ transform: `translate(${a[0] + (b[0] - a[0]) * t}px, ${a[1] + (b[1] - a[1]) * t - up}px) rotate(${Math.sin(t * n * Math.PI) * 6}deg) scale(${s / 100})` }); }
  return out;
}

/** The scene. el goes at the back of the stage. */
export function gorge() {
  const glow = h("div", { class: "db-glow" }), half = { l: h("div", { class: "db-broken l" }), r: h("div", { class: "db-broken r" }) }, falling = h("div", { class: "db-falling" });
  const water = h("div", { class: "db-layer" }), folk = h("div", { class: "db-layer" }), gerald = h("div", { class: "db-gerald", "aria-hidden": "true" }, h("div", { class: "db-gin" }, h("img", { src: P + "gerald.webp", alt: "" }), h("img", { class: "open", src: P + "geraldopen.webp", alt: "" })), h("i", { class: "db-ring" }));
  water.append(gerald);
  const whole = h("div", { class: "db-whole" }), el = h("div", { class: "db-world" }, whole, glow, half.l, half.r, falling, folk, water);
  const mouth = [0, 0];
  const g = {
    el, folk, water,
    /** How far everybody has come, from 0 (first crossing) to 1 (the last): the Golden Popcorn shines brighter. */
    near(t) { glow.style.opacity = t.toFixed(2); glow.style.transform = `scale(${(.6 + .4 * t).toFixed(2)})`; },
    creak(on) { el.classList.toggle("creak", on); },
    /** The middle of one bridge gives way, plank by plank from where it breaks. */
    fall(side) {
      const N = 11, H = 325 / N; el.classList.add("jolt"); setTimeout(() => el.classList.remove("jolt"), 500);
      half[side].classList.add("on"); if (calm()) return;
      falling.className = `db-falling ${side}`;
      falling.replaceChildren(...Array.from({ length: N }, (_, i) => {
        const s = h("i", { style: { top: `${i * H}px`, height: `${H + 1}px`, backgroundPosition: `0 ${-i * H}px` } }), far = Math.abs(i - 6);
        s.animate([{ transform: "none", opacity: 1 }, { opacity: 1, offset: .75 }, { transform: `translate(${Math.random() * 60 - 30}px, ${300 - i * 9}px) rotate(${Math.random() * 44 - 22}deg) scale(.86)`, opacity: 0 }], { duration: 620 + Math.random() * 160, delay: far * 45, easing: "cubic-bezier(.5,0,.9,.6)", fill: "both" });
        return s;
      }));
      setTimeout(() => falling.replaceChildren(), 1400);
    },
    /** Rings and drops where something hits the water. */
    splash(x, y, s) {
      const e = h("div", { class: "db-splash", style: { left: `${x}px`, top: `${y}px`, "--s": s / 100 } }, h("i"), h("i"), ...Array.from({ length: 9 }, () => h("b"))); water.append(e);
      e.querySelectorAll("b").forEach((b, i) => { const a = (i / 8 - .5) * 2.3, d = 70 + Math.random() * 60; b.animate([0, .25, .5, .75, 1].map((t) => ({ transform: `translate(${Math.sin(a) * d * t}px, ${-Math.cos(a) * d * 4 * t * (1 - t) * 1.1}px) scale(${1.2 - t * .6})`, opacity: t < 1 ? 1 : 0 })), { duration: 620 + Math.random() * 200, fill: "both" }); });
      setTimeout(() => e.remove(), 1500);
    },
    /** Popcorn flying from one place to another. from "top": out of the golden bucket on the temple. */
    corn(from, to, n = 8) {
      if (calm()) return; const a = from === "top" ? TOP : from;
      for (let i = 0; i < n; i++) {
        const k = h("img", { class: "db-kernel", src: P + "kernel.webp", alt: "" }), b = [to[0] + Math.random() * 40 - 20, to[1] + Math.random() * 26 - 13]; folk.append(k);
        const f = arc([a[0], a[1], from === "top" ? 60 : 100], [b[0], b[1], 90], 60 + Math.random() * 90, Math.random() * 700 - 350);
        k.animate(f, { duration: 520 + Math.random() * 240, delay: i * 45, fill: "both", easing: "ease-in" }).finished.catch(() => {}).then(() => k.remove());
      }
    },
    /** Gerald comes up in the middle of the river, and his mouth's place is where popcorn should fly. */
    surface() {
      const x = 803, y = 780; mouth[0] = x; mouth[1] = y - 66;
      gerald.classList.add("on"); gerald.style.transform = `translate(${x}px, ${y}px)`;
      gerald.animate([{ transform: "translate(800px, 625px) scale(.3)" }, { transform: `translate(${x}px, ${y}px)` }], { duration: 900, easing: "cubic-bezier(.3,.1,.4,1)" });
      return mouth;
    },
    chomp() { gerald.classList.remove("chomp"); void gerald.offsetWidth; gerald.classList.add("chomp"); },
    dive() { gerald.classList.remove("on", "chomp"); },
    /** Mend everything for the next gorge. */
    mend() { half.l.classList.remove("on"); half.r.classList.remove("on"); falling.replaceChildren(); gerald.classList.remove("on", "chomp"); },
  };
  return g;
}
export const cornRain = () => h("div", { class: "db-rain", "aria-hidden": "true" }, Array.from({ length: 60 }, () => h("img", { src: P + "kernel.webp", alt: "", style: { left: `${(Math.random() * 100).toFixed(1)}%`, width: `${26 + Math.round(Math.random() * 34)}px`, "--turn": `${Math.round(Math.random() * 900 - 450)}deg`, animationDelay: `${(Math.random() * 2.6).toFixed(2)}s`, animationDuration: `${(2.2 + Math.random() * 1.8).toFixed(2)}s` } })));

export const gorgeSfx = soundSet({ ask: "slide", run: "checker", leap: "swipe", rush: "drum", creak: "tension", crack: [["trapdoor"], ["fall", .12, .8]], splash: "splash", chomp: "capture", corn: "coins", right: "right", wrong: "wrong", holds: "ooh", march: "march", win: [["victory"], ["applause", .3]], dinner: "awww" });
