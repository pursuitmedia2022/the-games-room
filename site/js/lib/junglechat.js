// The wide scenes of Snakes Alive!: between rounds the players are seen on their way through the jungle, up a cliff or over a rope bridge, and two of them have something to say (Kevin
// 2026-12-28: "a bunch of well done artistic shots of the players climbing rocks, crossing bridges, in the jungle where they make comments that come up on the screen... litter through the game").
// Each is one painted picture, what hangs in front of the players, and the players themselves (brand/double-bill/chat/, made by tools/double-bill/jungle/chatpack.py). A tap or OK ends it early.
// The comments are in boxes, in the lettering of the logo: he asked for both. The lines: data/junglelines.js.
import { h, sleep, shuffle } from "./util.js";
import { playerChipCanvas } from "./chips.js";
import { iconFor } from "./players.js";
import { CHAT } from "../data/junglechat.js";
import { TALK, OWN } from "../data/junglelines.js";

const DIR = "/brand/double-bill/chat/", BOX = [486, 158], TAIL = 48, FACES = ["shock", "flat", "sly"];
const files = (n) => [n, ...Object.keys(CHAT[n].parts).map((k) => `${n}-${k}`), "box", "box-tail"].map((k) => `${DIR}${k}.webp`);
const got = new Map(); // scene -> its pictures, only while they are wanted (lib/tidy.js)
/** Fetches a scene's pictures ahead of time. Resolves to true when they are all there. */
export function chatReady(n) { if (!CHAT[n]) return Promise.resolve(false); if (!got.has(n)) { const pics = files(n).map((src) => { const i = new Image(); i.src = src; return i; }); got.set(n, { pics, all: Promise.all([...pics.map((i) => i.decode()), document.fonts.load('40px "Snakes Alive"')]).then(() => true, () => { got.delete(n); return false; }) }); } return got.get(n).all; }
export const SCENES = Object.keys(CHAT);

let deck = []; const told = new Set(); // no scene twice until all have been seen, no joke twice until they have all been told
/** The next scene to show. */
export function nextScene() { if (!deck.length) deck = shuffle(SCENES); return deck.pop(); }
const split = (s, n) => { const m = /^(shock|flat|sly):(.*)$/.exec(s); return { face: m ? m[1] : "chip", text: (m ? m[2] : s).replace("{n}", ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"][n]) }; };
/** Who says what: [[person, face, text], [person, face, text]]. */
export function pickTalk(name, cast) {
  const own = shuffle(cast.map((_, i) => i)).find((i) => OWN[cast[i].icon] && (!OWN[cast[i].icon][2] || OWN[cast[i].icon][2].split(" ").includes(name)) && !told.has(cast[i].icon)), mine = own !== undefined && Math.random() < .4;
  if (!TALK[name].some((_, i) => !told.has(name + i))) TALK[name].forEach((_, i) => told.delete(name + i));
  const at = shuffle(TALK[name].map((_, i) => i)).find((i) => !told.has(name + i)), pair = mine ? OWN[cast[own].icon] : TALK[name][at]; told.add(mine ? cast[own].icon : name + at);
  const a = mine ? own : Math.floor(Math.random() * cast.length), b = shuffle(cast.map((_, i) => i).filter((i) => i !== a))[0];
  return [[a, ...Object.values(split(pair[0], cast.length))], [b, ...Object.values(split(pair[1], cast.length))]];
}

/** A character lit by the place it is in. */
async function lit(p, mood, S) {
  const w = Math.round(S.d * 1.44 * 1.3), hh = Math.round(S.d * 1.5 * 1.3), pic = await playerChipCanvas(p.color || "--p4", p.icon, w, hh, [-22, -33, 144, 150], mood), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = hh; c.className = "jh-face f-" + (mood || "chip");
  g.drawImage(pic, 0, 0); g.globalCompositeOperation = S.dark ? "multiply" : "soft-light"; g.fillStyle = S.tint; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = "destination-in"; g.drawImage(pic, 0, 0);
  g.globalCompositeOperation = "source-atop"; const f = g.createLinearGradient(0, hh * .35, 0, hh); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(0,0,0,.28)"); g.fillStyle = f; g.fillRect(0, 0, w, hh); pic.width = 0; return c;
}

/** Plays a scene over the board. people: everybody in the game. Resolves when it is over (false = it wasn't ready in time). */
export async function chatScene(stage, name, people, sfx, leaving = () => {}) {
  const S = CHAT[name], k = Math.max(stage.clientWidth / 1600, stage.clientHeight / 900), L = (1600 - stage.clientWidth / k) / 2, T = (900 - stage.clientHeight / k) / 2; // L and T: how much of the picture this screen cuts off
  const spots = S.at.filter(([x, y]) => x > L + S.d * .78 && x < 1600 - L - S.d * .78 && y - S.d * 1.1 > T && y < 902 - T + S.d * .1), cast = shuffle(people.map((p) => ({ ...p, icon: p.icon || iconFor(p) }))).slice(0, Math.min(5, spots.length - 1)); if (cast.length < 2) return false;
  const talk = pickTalk(name, cast), wants = cast.map((_, i) => [...new Set(talk.filter((t) => t[0] === i).map((t) => t[1]).filter((f) => FACES.includes(f)))]);
  const faces = Promise.all(cast.map((p, i) => Promise.all([lit(p, "", S), ...wants[i].map((m) => lit(p, m, S))]))).catch(() => null);
  const ready = await Promise.race([Promise.all([chatReady(name), faces]).then(([a, b]) => a && b), sleep(2500).then(() => false)]); if (!ready || !stage.isConnected) return false;

  const el = (cls, ...kids) => h("div", { class: cls }, ...kids), pic = (n, b) => h("img", { class: "jc-part", src: `${DIR}${n}.webp`, alt: "", decoding: "sync", style: b ? { left: b[0] + "px", top: b[1] + "px", width: b[2] + "px", height: b[3] + "px" } : {} });
  const set = el("jc-set", h("img", { class: "jc-bg", src: `${DIR}${name}.webp`, alt: "", decoding: "sync" })), fit = el("jc-fit", set), box = el("jc jh", fit); box.dataset.scene = name; fit.style.transform = `translate(-50%, -50%) scale(${k})`;
  let over = false, end; const cut = new Promise((r) => (end = () => { over = true; r(); })), live = [];
  const run = (e, frames, ms, more = {}) => { if (over) return Promise.resolve(); const a = e.animate(frames, { duration: ms, fill: "both", easing: "linear", ...more }); live.push(a); return Promise.race([a.finished.catch(() => {}), cut, sleep(ms * (more.iterations || 1) + (more.delay || 0) + 300)]); };
  const wait = (ms) => (over ? Promise.resolve() : Promise.race([sleep(ms), cut]));
  if (S.rain) { const r = document.createElement("canvas"), g = r.getContext("2d"); r.width = 800; r.height = 900; r.className = "jc-part jh-rain"; g.lineCap = "round"; for (let i = 0; i < 150; i++) { const x = Math.random() * 800, y = Math.random() * 450, l = 22 + Math.random() * 40; g.strokeStyle = `rgba(235,250,255,${.16 + Math.random() * .3})`; g.lineWidth = 1 + Math.random() * 1.4; for (const o of [0, 450]) { g.beginPath(); g.moveTo(x, y + o); g.lineTo(x - l * .16, y + o + l); g.stroke(); } } set.append(r); void run(r, [{ transform: "translate(0, -900px)" }, { transform: "translate(-144px, 0)" }], 900, { iterations: 14 }); }
  for (const [x, y, s] of S.eyes || []) { const lid = h("i", { class: "jh-lid", style: { left: x - s * 2.6 + "px", top: y - s * 1.2 + "px", width: s * 5.2 + "px", height: s * 2.4 + "px" } }); set.append(lid); void run(lid, [{ transform: "scaleY(0)" }, { transform: "scaleY(0)", offset: .93 }, { transform: "scaleY(1)", offset: .95 }, { transform: "scaleY(1)", offset: .975 }, { transform: "scaleY(0)" }], 2300 + Math.random() * 1900, { iterations: 8, delay: -Math.random() * 3000 }); }

  const from = Math.max(0, Math.floor((spots.length - cast.length - 1) / 2)), men = cast.map((p, i) => {
    const body = el("jh-body", ...ready[i]), e = el("jh-man", h("i", { class: "jh-shade" }), body), m = { el: e, body, at: from + i }; e.style.setProperty("--d", S.d + "px"); set.append(e);
    m.put = () => { const [x, y] = spots[m.at]; e.style.transform = `translate(${x}px, ${y}px)`; }; m.put();
    m.face = (f) => { body.dataset.face = body.querySelector(".f-" + f) ? f : "chip"; }; m.face("chip");
    m.lean = (S.lean || 0) * 57 + (i % 2 ? 2.5 : -2.5); body.style.rotate = m.lean + "deg";
    void run(body, [{ rotate: m.lean - 1.6 + "deg" }, { rotate: m.lean + 1.6 + "deg" }], 1100 + i * 130, { iterations: 14, direction: "alternate", easing: "ease-in-out" });
    /** On to the next spot. */
    m.hop = async () => { const a = spots[m.at], b = spots[m.at + 1]; if (!b || over) return; m.at++; sfx("hop"); void run(body, [{ translate: "0 0" }, { translate: `0 ${-S.d * .42}px`, offset: .45, easing: "ease-in" }, { translate: "0 0" }], 380, { easing: "ease-out" }).then(() => run(body, [{ scale: "1.1 .88" }, { scale: "1 1" }], 180)); await run(e, [{ transform: `translate(${a[0]}px, ${a[1]}px)` }, { transform: `translate(${b[0]}px, ${b[1]}px)` }], 380); };
    return m;
  });
  for (const n of ["rail", "front"]) if (S.parts[n]) set.append(pic(`${name}-${n}`, S.parts[n]));

  /** One comment, in its box over (or beside) whoever says it. */
  async function say([i, face, text]) {
    if (over) return; const m = men[i], [x, y] = spots[m.at], [w, hh] = BOX, top = y - S.d * 1.36, high = top - hh - TAIL + 14 < T + 24, left = x > 800, line = h("span", {}, text), words = h("span", { class: "jh-words" }, line), tail = h("img", { class: "jh-tail", src: DIR + "box-tail.webp", alt: "" });
    let cx = high ? x + (left ? -1 : 1) * (S.d * .72 + TAIL + w / 2 - 12) : x + (S.lean ? -.36 : left ? -.16 : .16) * w, cy = high ? Math.max(T + 24 + hh / 2, y - S.d * .8) : top - TAIL + 8 - hh / 2; cx = Math.max(L + w / 2 + 26, Math.min(1600 - L - w / 2 - 26, cx));
    const b = el("jh-box", tail, h("img", { class: "jh-paper", src: DIR + "box.webp", alt: "" }), words), px = high ? (left ? w / 2 - 6 : 6 - w / 2) : Math.max(-w * .38, Math.min(w * .38, x - cx)), py = high ? 0 : hh / 2 - 10; b.setAttribute("role", "status");
    b.style.transform = `translate(${cx}px, ${cy}px)`; tail.style.transform = `translate(${px}px, ${py}px) rotate(${high ? (left ? -90 : 90) : 0}deg)`; b.style.transformOrigin = "0 0"; set.append(b);
    let f = 62; words.style.fontSize = f + "px"; while (f > 34 && (line.offsetHeight > hh - 22 || line.offsetWidth > w - 52)) words.style.fontSize = --f + "px"; // as big as it goes
    m.face(face); sfx("turn"); void run(m.body, [{ scale: "1 1" }, { scale: "1.05 .95" }, { scale: ".97 1.05" }, { scale: "1 1" }], 260, { iterations: 4 });
    const place = `translate(${cx}px, ${cy}px)`; await run(b, [{ opacity: 0, transform: `${place} translate(${px * .6}px, ${high ? 0 : 60}px) scale(.3) rotate(-7deg)` }, { opacity: 1, transform: `${place} scale(1.07) rotate(1deg)`, offset: .65 }, { opacity: 1, transform: `${place} scale(1) rotate(-1deg)` }], 300, { easing: "ease-out" });
    await wait(1100 + text.length * 48); await run(b, [{ opacity: 1 }, { opacity: 0 }], 160); b.remove();
  }

  const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } }; window.addEventListener("keydown", key, true); box.addEventListener("click", end);
  stage.append(box); set.style.transformOrigin = "50% 60%"; void run(set, [{ scale: "1" }, { scale: "1.05" }], 9000, { easing: "ease-out" });
  await Promise.race([box.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }], { duration: 380, easing: "ease-in", fill: "none" }).finished.catch(() => {}), sleep(600)]);
  try {
    for (const m of [...men].reverse()) { void m.hop(); await wait(170); }
    await wait(380); await say(talk[0]); men[talk[0][0]].face("chip"); await wait(120); await say(talk[1]); await wait(260);
  } finally { window.removeEventListener("keydown", key, true); over = true; leaving(); }
  await Promise.race([box.animate([{ clipPath: "circle(75% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }], { duration: 320, easing: "ease-out", fill: "both" }).finished.catch(() => {}), sleep(520)]);
  live.forEach((a) => a.cancel()); box.remove(); box.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); got.get(name)?.pics.forEach((i) => { i.src = ""; }); got.delete(name); return true;
}
