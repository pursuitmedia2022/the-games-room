// The Truth Machine's pieces (games/lie-detector.js, phone/truthlab.js, css/truthmachine.css): the glass tanks that fill with gunge, and the sounds.
// The pictures are made by tools/truth-machine/build.sh. Every part of a tank is drawn in the same frame, so they simply lie on top of each other.
import { h } from "./util.js";
import { soundSet } from "./fx.js";

const P = "/brand/truth-machine/", PARTS = ["tub", "glass", "goo", "top", "nozzle", "cap", "puddle"];
/** Wrong calls that fill a tank. */
export const FULL = 3;
const load = (src) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = src; });
/** Every picture the TV needs, so nothing is half drawn when the curtain opens. */
export const labReady = () => Promise.all(["room", "prof", ...PARTS].map((n) => load(`${P}${n}.webp`)));

const part = (n, cls = n) => h("img", { class: `tm-i ${cls}`, src: `${P}${n}.webp`, alt: "" });
/** One tank with a chip standing in it. fill(wrong calls) pours gunge in; gunge() tips the lot over whoever is inside; drain() empties it. */
export function tub(chip, start = 0) {
  const goo = h("div", { class: "tm-goo" }, part("goo")), stream = h("i", { class: "tm-stream" });
  const el = h("div", { class: "tm-tub" }, part("tub"), h("div", { class: "tm-chip" }, chip), goo, part("top"), part("glass"), stream, part("nozzle"), part("puddle"), part("cap"));
  let timers = [], tipped = false;
  const later = (fn, ms) => timers.push(setTimeout(fn, ms)), stop = () => { timers.forEach(clearTimeout); timers = []; el.classList.remove("pour"); };
  const level = (n) => { el.style.setProperty("--l", n >= FULL ? 1 : n ? 0.08 + (n / FULL) * 0.76 : 0); el.classList.toggle("some", n > 0); };
  level(start);
  return {
    el, stop,
    fill(n) { stop(); el.classList.add("pour"); later(() => level(n), 260); later(() => el.classList.remove("pour"), 1500); },
    gunge() { stop(); tipped = true; el.classList.add("pour"); later(() => level(FULL), 260); later(() => el.classList.add("gunged"), 1250); later(() => el.classList.remove("pour"), 2000); },
    drain() { if (!tipped) return; stop(); tipped = false; el.classList.add("draining"); el.classList.remove("gunged"); level(0); later(() => el.classList.remove("draining"), 900); },
  };
}

export const labSfx = soundSet({ on: "neon", ask: "slide", lock: "lockin", right: "right", wrong: "wrong", pour: [["m-glug", 0.15, 0.8]], gunge: [["m-glug", 0.1, 0.8], ["splat", 1.25], ["gasp", 1.3, 0.7]], win: [["victory"], ["applause", 0.3]] });
