// Odd One Overboard's pieces (games/odd-one-out.js, phone/overboard.js, css/overboard.css): balloons, crates, splashes and the sounds.
// The pictures are made by tools/odd-one-out (over.py, clouds.py, pack.py).
import { h } from "./util.js";
import { soundSet } from "./fx.js";
import { rimOf } from "../data/avatars.js";

const P = "/brand/overboard/";
/** Heights in metres: where everybody starts (100 more on your own), the dotted line (one more wrong answer from under it and you're in), and how fast you sink while you think. */
export const START = 200, LINE = 100, SINK = 4;
/** How far up the sky a height is drawn, 0 to 1. The first few hundred metres take most of the room, so every drop near the water shows. */
export const up = (m) => Math.min(1, (Math.max(0, m) / (Math.max(0, m) + 500)) / 0.75);

/** One of the pictures; a missing one comes back empty rather than stopping the game. */
export const load = (n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = () => done(i); i.src = `${P}${n}.webp`; });
/** Every picture the TV needs, so nothing is half drawn when the curtain opens. */
export const skyReady = () => Promise.all(["b0", "b1", "b2", "b3", "b4", "b5", "b6", "b7", "shark", "fin", "crate", "sign", "sea", "cloud-a", "cloud-b", "cloud-c"].map(load));
export const pic = (n, cls = "") => h("img", { class: cls, src: `${P}${n}.webp`, alt: "", draggable: "false" });
/** Which of the eight balloons goes with a player's colour. */
export const balloonOf = (color) => (rimOf(color) - 1) % 8;
/** A balloon with a chip in the basket. Its size is --h, the height in px. */
export const balloon = (n, chip) => h("div", { class: "ob-balloon" }, pic("b" + n), h("div", { class: "ob-rider" }, chip));
/** The two colours of each balloon's cloth. */
export const CLOTH = [["#e3242b", "#fffaf0"], ["#1f6fe5", "#fffaf0"], ["#14a04c", "#fffaf0"], ["#ffd000", "#fffaf0"], ["#8638e0", "#fffaf0"], ["#f4660f", "#fffaf0"], ["#ee3a94", "#fffaf0"], ["#0cb0ab", "#fffaf0"]];
/** A chip up to its neck in the sea. */
export const swimmer = (chip) => h("div", { class: "ob-swim" }, chip);

/* ---------- water ---------- */
const rnd = (s) => { const x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }, cl = (x) => Math.max(0, Math.min(1, x));
let soft = null;
const drop = () => {
  if (soft) return soft;
  soft = document.createElement("canvas"); soft.width = soft.height = 64;
  const x = soft.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(0.4, "rgba(240,252,255,.35)"); g.addColorStop(1, "rgba(230,250,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return soft;
};
/** Water thrown up, a crown of drops and mist. age = seconds since it hit; it is over after 1.9. */
export function splash(c, x, y, age, size, seed = 1) {
  if (age <= 0 || age > 1.9) return;
  const g = 900 * size, d = drop(), share = Math.min(1, size * 1.4);
  for (let i = 0; i < 70 * share; i++) {
    const a = (rnd(seed + i) - 0.5) * 1.5, v = (240 + 330 * rnd(seed + i * 3.1)) * size, t = age * (0.8 + 0.4 * rnd(i + 9)), r = (12 + 34 * rnd(i * 5)) * size * (0.7 + t);
    const px = x + (rnd(i * 7 + seed) - 0.5) * 90 * size + Math.sin(a) * v * t * 0.7, py = y - Math.cos(a) * v * t * 0.86 + (g * t * t) / 2;
    if (py > y + 8) continue; c.globalAlpha = cl(1 - age / 1.5) * 0.5; c.drawImage(d, px - r, py - r * 1.15, r * 2, r * 2.3);
  }
  c.lineCap = "round";
  for (let i = 0; i < 420 * share; i++) {
    const a = (rnd(seed * 3 + i * 1.7) - 0.5) * 2, v = (170 + 480 * rnd(seed + i * 2.3) ** 1.3) * size, vx = Math.sin(a) * v * 0.75, vy = -Math.cos(a) * v + g * age;
    const px = x + (rnd(i * 11 + seed) - 0.5) * 110 * size + vx * age, py = y - Math.cos(a) * v * age + (g * age * age) / 2; if (py > y + 6) continue;
    c.globalAlpha = cl(1.5 - age) * (0.45 + 0.5 * rnd(i)); c.strokeStyle = rnd(i * 13) > 0.25 ? "#fff" : "#b8ecf4"; c.lineWidth = (0.8 + 2.8 * rnd(i * 17) ** 3) * Math.max(0.7, size);
    c.beginPath(); c.moveTo(px, py); c.lineTo(px - vx * 0.016, py - vy * 0.016); c.stroke();
  }
  c.globalAlpha = 1;
}
/** A broken ring of foam lying on the water. */
export function foam(c, x, y, r, k, seed, alpha = 1) {
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 + rnd(i + seed) * 0.2, q = r * (0.72 + 0.5 * rnd(i * 3 + seed)), s = (6 + 14 * rnd(i * 5 + seed)) * k;
    c.globalAlpha = alpha * (0.18 + 0.42 * rnd(i * 7 + seed)); c.drawImage(drop(), x + Math.cos(a) * q - s, y + Math.sin(a) * q * 0.2 - s * 0.3, s * 2, s * 0.6);
  }
  c.globalAlpha = 1;
}
/** The white water a fin leaves behind it, w to the left (or right, if w is negative). */
export function wake(c, x, y, w, seed, t) {
  for (let i = 0; i < 40; i++) {
    const u = rnd(i + seed), s = 6 + 16 * rnd(i * 3 + seed); c.globalAlpha = 0.5 * (1 - u) + 0.1;
    c.drawImage(drop(), x - u * w - s, y + (rnd(i * 5 + seed) - 0.5) * (6 + 20 * u) - s * 0.22 + Math.sin(t * 5 + i) * 1.2, s * 2, s * 0.44);
  }
  c.globalAlpha = 1;
}

export const seaSfx = soundSet({ on: "harp", ask: "slide", lock: "swipe", right: "right", wrong: "wrong", crate: [["splash", 0.75, 0.45]], fall: [["fall", 0.9, 0.7], ["splash", 1.5], ["gasp", 1.55, 0.8]],
  // the three bites (obbites.js), from the moment the balloon starts to drop
  swallow: [["fall", 0, 0.6], ["g-erupt", 0.9, 0.8], ["gasp", 1.05, 0.6], ["g-crunch", 1.6], ["splash", 2.45, 0.8], ["g-burp", 3.25, 0.6], ["splash", 3.3, 0.6], ["splash", 4.4, 0.4]],
  snatch: [["fall", 0, 0.6], ["splash", 0.55, 0.7], ["gasp", 0.9, 0.6], ["g-crunch", 1.52], ["splash", 1.75, 0.9], ["splash", 3, 0.6], ["splash", 4.1, 0.4]],
  drag: [["fall", 0, 0.6], ["splash", 1.5, 0.8], ["g-lurk", 1.6, 0.9], ["gasp", 2.4, 0.6], ["g-swallow", 3.43], ["g-erupt", 4, 0.8], ["g-burp", 4.65], ["splash", 5.7, 0.6]],
  near: [["splash", 0.1, 0.6], ["ooh", 0.2, 0.8]], win: [["victory"], ["applause", 0.3]] });
