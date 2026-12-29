// Final Reel's New York hotel (Kevin 2026-12-30: "Love the characters. Love the full screen. Do up an intro explainer in that style to start the game. Do a bunch
// more cut scenes in this style. Then do a cool one for a win."). Full screen gold leaf paintings with the hotel's guests and staff standing in them, and a
// comment straight on the picture: no frames, no boxes. hotelIntro() explains the game, cutScene() is a famous film moment gone wrong, hotelWin() is the winner's.
// Pictures: tools/final-reel/hotel/pack.py. The cast: tools/profile-chips/hotel.js. Sounds ho-*: tools/sounds/finalhotel.py. Look: css/reel-hotel.css.
import { h } from "./util.js";
import { play } from "./fx.js";
import { navBar } from "./remote.js";
import { musicDuck, musicStop, filmSong, loadSong, cashierMusic } from "./music.js";
import { playerChipSvg } from "./chips.js";
import { curtainsOpen } from "./curtain.js";

const DIR = "/brand/final-reel/ny/scenes/", wait = (ms) => new Promise((r) => setTimeout(r, ms));
// who stands where on a 1280 x 720 picture: [picture, middle of the chip across, down, how wide the chip is, how it moves (css/reel-hotel.css)]
export const SCENES = {
  pigeon: { t: "Kindly do not feed the pigeon", s: "Cornelius Loot, briefly a guest", y: 604, c: [["loot-shock", 640, 502, 138, "swing"], ["claws", 640, 383, 96], ["bunny-wide2", 1010, 540, 112]] },
  shower: { t: "Relax, it’s only the plumber", s: "Room 101, three in the morning", y: 622, c: [["drip-shade", 640, 340, 178, "loom"], ["fluff-shock", 330, 510, 150], ["buttons-shock", 952, 510, 150]] },
  shark: { t: "The pool has had one small complaint", s: "Nobody tell Bunny", y: 612, c: [["bunny", 640, 134, 94, "float"]] },
  moon: { t: "We’ll always have the minibar", s: "Hunch and Stella, still owing $4", y: 612, c: [["hunch", 528, 470, 196], ["stella-sly", 752, 470, 196]] },
  stairs: { t: "I’m ready for my sandwich", s: "Dame Gloria, nightly at eight", y: 612, c: [["reginald", 282, 498, 150], ["miles", 998, 498, 150], ["gloria", 640, 335, 210, "down"]] },
  dog: { t: "She’s usually very good on walks", s: "Duchess, 87th floor", y: 612, c: [["bunny-wide2", 300, 505, 158], ["miles-wide1", 980, 505, 158]] },
  door: { t: "Sorry, this door’s fully booked", s: "Loot had the last single", y: 612, c: [["loot", 700, 296, 136, "float"], ["reginald-flat", 452, 440, 136, "dip"]] },
  twins: { t: "We’ve come to turn down your bed", s: "Forever and ever. It’s in the rates", y: 612, c: [["fluff", 540, 455, 160], ["fluff", 740, 455, 160]] },
  saucer: { t: "Late checkout has been denied", s: "Buttons, now leaving for the 9,000th floor", y: 612, c: [["buttons-shock", 640, 440, 140, "rise"]] },
  clock: { t: "Has anyone got the time?", s: "Loot, running late", y: 612, c: [["loot-shock", 872, 462, 132, "swing"]] },
  heist: { t: "It’s only borrowing if you tip", s: "Kitty Slipaway, just browsing", y: 612, c: [["kitty-wide2", 640, 286, 118, "lower"]] },
  rain: { t: "The forecast said jazz", s: "Stella, all wet by the second verse", y: 612, c: [["stella", 637, 400, 172, "sway"]] },
  boiler: { t: "It’s alive! The hot water’s back on", s: "Drip Dalton, plumber, genius", y: 612, c: [["drip-wide2", 300, 505, 158], ["fluff-shock", 980, 505, 158]] },
  duel: { t: "This lift isn’t big enough for the both of us", s: "Maximum eight persons", y: 612, c: [["hunch-sly", 330, 480, 170], ["kitty", 950, 480, 170]] },
  pearl: { t: "Excuse me, you dropped an earring", s: "Kitty, taking the stairs", y: 612, c: [["loot-shock", 1118, 370, 118, "run"], ["kitty-wide2", 958, 336, 128, "run"]] },
};
// which scenes suit which moment
const POOLS = { jewel: ["heist", "pearl", "rain", "moon", "duel"], wrong: ["pigeon", "shark", "door", "shower", "saucer"], right: ["dog", "boiler", "twins"], late: ["clock"], all: ["stairs"] };
const PAUSE = { jewel: 1, wrong: 2, right: 4, late: 1, all: 0 }; // so many answers between the last scene and this one

/** The scene for this moment, or null when it is too soon for another. seen = kept with the game: { gap, used: {} }. */
export function pickScene(kind, seen) {
  seen.gap = (seen.gap ?? 1) + 1;
  if (kind === "late" && seen.used.clock) kind = "wrong";
  if (seen.gap <= PAUSE[kind]) return null;
  let left = POOLS[kind].filter((id) => !seen.used[id]);
  if (!left.length) { for (const id of POOLS[kind]) delete seen.used[id]; left = POOLS[kind].filter((id) => id !== seen.last || POOLS[kind].length === 1); }
  const id = left[Math.floor(Math.random() * left.length)]; seen.used[id] = 1; seen.last = id; seen.gap = 0; return id;
}

const src = (n) => `${DIR}${n}.webp`;
const intro = (need, all) => [
  { bg: "in1", t: "Welcome to the Final Reel Hotel", s: "Six jewels. One penthouse. No refunds", y: 612, c: [["miles", 250, 480, 140], ["fluff", 1030, 480, 140], ["buttons", 430, 490, 150], ["gloria", 850, 490, 150], ["ding", 640, 480, 184]] },
  { bg: "in2", t: "Roll the die and go either way round", s: "Then answer the question you land on", y: 612, c: [["buttons", 330, 490, 156], ["fluff", 950, 490, 156]] },
  { bg: "in3", t: need < all ? `Win any ${["", "one", "two", "three", "four", "five"][need]} jewels` : "Win a jewel in every subject", s: "Land on a jewel and get it right", y: 612, c: [["kitty", 640, 435, 216]] },
  { bg: "in4", t: "Get it right and roll again", s: "Get it wrong and wait for the next lift", y: 612, c: [["miles", 640, 482, 170]] },
  { bg: "green", t: "Then one last question", s: "Get it right and the penthouse is yours", y: 612, c: [["reginald", 385, 480, 132], ["stella", 895, 480, 132], ["gloria", 640, 192, 172]] },
];

/** Fetch the pictures ahead of time, one after another so the game keeps its share of the network. */
export function warmIntro() { for (const p of intro(6, 6)) for (const n of [p.bg, ...p.c.map((c) => c[0])]) new Image().src = src(n); }
let warmed = false;
export async function warmScenes() {
  if (warmed) return; warmed = true;
  for (const n of new Set([...Object.entries(SCENES).flatMap(([id, s]) => [id, ...s.c.map((c) => c[0])]), "win"])) await new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = src(n); });
}

const img = (n, cls, style) => h("img", { src: src(n), class: cls, style, alt: "", draggable: "false" });
/** Somebody in the picture. The chip itself is 329 across in a 720 x 823 picture, with its middle at (360, 538). */
function person([n, x, y, d, move = "hop"], i) {
  if (n === "claws") return img(n, "hs-claws hs-swing", { left: x - d / 2 + "px", top: y - d * .475 + "px", width: d + "px", transformOrigin: "50% 0" });
  const k = d / 329; return h("div", { class: "hs-who hs-" + move, style: { left: x - 360 * k + "px", top: y - 538 * k + "px", width: 720 * k + "px", height: 823 * k + "px", "--i": i } }, img(n));
}
/** One picture with its people and its words. Its sides carry on as mirror images on a wide screen. */
function picture({ bg, t, s, y, c }, extra) {
  const pics = [img(bg, "hs-pic")], who = c.map(person); if (innerWidth / innerHeight > 1.79) pics.push(img(bg, "hs-pic l"), img(bg, "hs-pic r"));
  const el = h("div", { class: "hs-scene" }, h("div", { class: "hs-zoom" }, pics), h("div", { class: "hs-dim" }), who, extra, h("div", { class: "hs-say", style: { top: y + "px" } }, h("b", {}, t), h("span", {}, s)));
  const ready = Promise.all([...el.querySelectorAll("img")].map((i) => i.decode().then(() => true, () => false))).then((a) => a.every(Boolean));
  return { el, ready };
}
/** The screen the pictures are shown on, over everything. */
function screen(label, cls = "") {
  const stage = h("div", { class: "hs-stage" }), el = h("div", { class: "hs " + cls, role: "dialog", "aria-label": label }, stage);
  const fit = () => { const W = innerWidth, H = innerHeight, k = Math.min(H / 720, W / 760); stage.style.transform = `translate(${(W - 1280 * k) / 2}px, ${(H - 720 * k) / 2}px) scale(${k})`;
    el.style.setProperty("--w", Math.min(1240, W / k - 44) + "px"); el.style.setProperty("--small", Math.max(19, Math.min(30, 13 / k)) + "px"); el.classList.toggle("tall", H / k > 740); el.classList.toggle("slim", W / k < 1180); };
  fit(); addEventListener("resize", fit);
  let over = false, done; const end = new Promise((r) => (done = () => { if (!over) { over = true; r(); } })); addEventListener("gamesroom:leave", done);
  return { el, stage, end, done, over: () => over, show(p) { const was = stage.lastElementChild; stage.append(p.el); if (was) setTimeout(() => was.remove(), 700); },
    off() { done(); removeEventListener("resize", fit); removeEventListener("gamesroom:leave", done); el.classList.add("out"); setTimeout(() => el.remove(), 450); } };
}
/** Enter, space or a click goes on. */
function pressed(el, on, skip = on) {
  const key = (e) => { if (!["Enter", " ", "Escape"].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) (e.key === "Escape" ? skip : on)(); }, click = () => on();
  addEventListener("keydown", key, true); el.addEventListener("click", click); return () => { removeEventListener("keydown", key, true); el.removeEventListener("click", click); };
}

/** A cut scene, about five seconds. A press ends it. behind() puts the next screen there as the picture fades off it. */
export async function cutScene(id, { sound = true, behind = () => {} } = {}) {
  const S = SCENES[id], tune = `ho-${id}`, v = screen(S.t), p = picture({ bg: id, ...S });
  const ok = await Promise.race([p.ready, wait(1500).then(() => false), v.end.then(() => false)]);
  if (!ok) { v.off(); behind(); return; } // the pictures aren't here: on with the game
  v.show(p); document.body.append(v.el);
  const quiet = sound ? play(tune) : () => {}; if (sound) musicDuck("silent");
  const offBar = navBar([{ id: "skip", label: "Skip" }], v.done); let offKeys = () => {}; setTimeout(() => { if (!v.over()) offKeys = pressed(v.el, v.done); }, 350);
  await Promise.race([wait(5000), v.end]);
  offKeys(); offBar(); quiet(); if (sound) musicDuck(false); behind(); v.off();
}

/** The intro: five pictures that explain the game. The last one waits for somebody. need = how many jewels, phones(done, go) = puts it on the phones too. */
export async function hotelIntro({ need = 6, all = 6, sound = true, phones = () => {} } = {}) {
  const v = screen("How to play Final Reel", "hs-in"), pages = intro(need, all), song = sound ? loadSong("goingup") : null; let at = 0, turn = () => {}, last = false; musicStop();
  const dots = h("div", { class: "hs-dots", "aria-hidden": "true" }, pages.map(() => h("i"))), go = h("button", { type: "button", class: "hs-go" }, "Check in"), skip = h("button", { type: "button", class: "hs-skip" }, "Skip");
  const start = () => { if (v.over()) return; play("start"); v.done(); };
  skip.addEventListener("click", (e) => { e.stopPropagation(); start(); }); go.addEventListener("click", (e) => { e.stopPropagation(); start(); });
  let next = picture({ bg: pages[0].bg, ...pages[0] }); await Promise.race([Promise.all([next.ready, song]), wait(4000), v.end]);
  if (v.over()) return v.off();
  v.el.append(dots, skip); v.show(next); document.body.append(v.el); await Promise.race([curtainsOpen(), v.end]);
  if (v.over()) return v.off();
  const t0 = performance.now(), stopSong = sound ? filmSong("goingup", () => (performance.now() - t0) / 1000) : () => {};
  const on = () => (last ? start() : turn()), offBar = phones(v.end, start) ? () => {} : navBar([{ id: "next", label: "Next" }, { id: "skip", label: "Skip" }], (id) => (id === "skip" ? start() : on())); // a phone with the rules on it has its own button
  let offKeys = () => {}; setTimeout(() => { if (!v.over()) offKeys = pressed(v.el, on, start); }, 350); skip.focus({ preventScroll: true });
  for (; at < pages.length && !v.over(); at++) {
    if (at) { v.show(next); play("curtain", { vol: .5 }); }
    [...dots.children].forEach((d, i) => d.classList.toggle("on", i === at));
    if (at === pages.length - 1) { last = true; skip.remove(); v.el.append(go); go.focus({ preventScroll: true }); break; }
    next = picture({ bg: pages[at + 1].bg, ...pages[at + 1] });
    await Promise.race([wait(4400), new Promise((r) => (turn = r)), v.end]); await Promise.race([next.ready, wait(2500), v.end]);
  }
  await v.end; offKeys(); offBar(); stopSong(); v.off();
}

/** The winner's own picture: in the gold disc at the top of the stairs, with the hotel's staff and gold leaf coming down. Resolves when it is time for the scores. */
export async function hotelWin({ name, color, icon, sound = true }) {
  const v = screen(`${name} has the penthouse`, "hs-win"), star = h("div", { class: "hs-star" }); star.innerHTML = playerChipSvg(color, icon);
  const leaf = h("div", { class: "hs-leaf", "aria-hidden": "true" }, Array.from({ length: 22 }, (_, i) => h("i", { style: { left: `${(i * 61.8) % 100}%`, "--d": `${(i * .73) % 5}s`, "--t": `${5 + (i * 1.37) % 4}s`, "--z": .6 + (i * .37) % .9, "--x": `${(i % 2 ? 1 : -1) * (30 + (i * 23) % 60)}px` } })));
  const p = picture({ bg: "win", t: name, s: "Has taken the penthouse", y: 596, c: [["buttons", 418, 520, 82], ["kitty", 512, 494, 82], ["ding", 766, 494, 82], ["gloria", 862, 520, 82], ["reginald", 318, 548, 82], ["stella", 962, 548, 82]] }, star);
  p.el.querySelector(".hs-say b").style.fontSize = `${Math.min(76, 1400 / Math.max(1, name.length))}px`; p.el.append(leaf);
  await Promise.race([p.ready, wait(4000), v.end]); if (v.over()) return { off: v.off };
  const go = h("button", { type: "button", class: "hs-go" }, "See the scores"); v.show(p); v.el.append(go); document.body.append(v.el);
  if (sound) cashierMusic("final-reel", v.el); // the song carries on under the scores
  const offBar = navBar([{ id: "go", label: "See the scores" }], v.done); let offKeys = () => {}; setTimeout(() => { if (!v.over()) { offKeys = pressed(v.el, v.done); go.focus({ preventScroll: true }); } }, 900);
  await Promise.race([wait(14000), v.end]); offKeys(); offBar(); return { off: v.off };
}
