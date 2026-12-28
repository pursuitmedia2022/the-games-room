// The talking scenes of Uphill Battle: between questions the climbers are seen somewhere on the way up, on a cliff edge, over a rope bridge or with an avalanche behind them, and two of them have
// something to say (Kevin 2026-12-28: "a bunch of cut shots in the game of people making funny comments as they climb the mountain, walk along narrow cliffs edges, avoid avalanches etc.").
// Each is one picture, what goes behind ("wave") or in front ("rail", "front") of the climbers, and the climbers themselves (brand/slope/chat/, made by tools/slope/chat_pack.py). A click or Enter ends it early.
// The lines: data/slopelines.js. The jungle's version of this: lib/junglechat.js.
import { h, sleep, shuffle } from "./util.js";
import { playerChipCanvas } from "./chips.js";
import { iconFor, ICONS } from "./players.js";
import { CHAT } from "../data/slopechat.js";
import { TALK, OWN } from "../data/slopelines.js";

const DIR = "/brand/slope/chat/", FACES = ["shock", "flat", "sly"], calm = matchMedia("(prefers-reduced-motion: reduce)");
const BOX = [528, 168], TAIL = 54; // the board's words, and how far its pointer sticks out
const files = (n) => [n, ...Object.keys(CHAT[n].parts).map((k) => `${n}-${k}`), "box", "box-tail"].map((k) => `${DIR}${k}.webp`);
const got = new Map(); // scene -> its pictures, only while they are wanted (lib/tidy.js)
/** Fetches a scene's pictures ahead of time. Resolves to true when they are all there. */
export function chatReady(n) {
  if (!CHAT[n]) return Promise.resolve(false);
  if (!got.has(n)) { const pics = files(n).map((src) => { const i = new Image(); i.src = src; return i; }); got.set(n, { pics, all: Promise.all(pics.map((i) => i.decode())).then(() => true, () => { got.delete(n); return false; }) }); }
  return got.get(n).all;
}
/** Lets go of a scene that was fetched but isn't going to be shown any more. */
export function chatDrop(n) { got.get(n)?.pics.forEach((i) => { i.src = ""; }); got.delete(n); }
export const SCENES = Object.keys(CHAT);

let deck = []; const told = new Set(); // no scene twice until all have been seen, no joke twice until they have all been told
/** The next scene to show. */
export function nextScene() { if (!deck.length) deck = shuffle(SCENES); return deck.pop(); }
const split = (s) => { const m = /^(shock|flat|sly):(.*)$/.exec(s); return m ? [m[1], m[2]] : ["chip", s]; };
/** Who says what: [[person, face, text], [person, face, text]]. */
export function pickTalk(name, cast) {
  const own = shuffle(cast.map((_, i) => i)).find((i) => { const o = OWN[cast[i].icon]; return o && (!o[2] || o[2].split(" ").includes(name)) && !told.has(cast[i].icon); }), mine = own !== undefined && Math.random() < .35, lines = TALK[name];
  if (lines.every((_, i) => told.has(name + i))) lines.forEach((_, i) => told.delete(name + i));
  const at = shuffle(lines.map((_, i) => i)).find((i) => !told.has(name + i)), pair = mine ? OWN[cast[own].icon] : lines[at]; told.add(mine ? cast[own].icon : name + at);
  const a = mine ? own : Math.floor(Math.random() * cast.length), b = shuffle(cast.map((_, i) => i).filter((i) => i !== a))[0];
  return [[a, ...split(pair[0])], [b, ...split(pair[1])]];
}
/** Somebody climbing on their own gets company: a few of the other characters. */
function company(people) {
  const all = people.map((p) => ({ color: p.color, icon: p.icon || iconFor(p) })), spare = shuffle(ICONS.map((i) => i.id).filter((id) => !all.some((p) => p.icon === id))), rims = shuffle([1, 2, 3, 4, 5, 6, 7, 8].map((n) => `--p${n}`).filter((c) => !all.some((p) => p.color === c)));
  while (all.length < 4) all.push({ color: rims.pop() || "--p4", icon: spare.pop() });
  return all;
}

/** A character lit by the place they are in. */
async function lit(p, mood, S) {
  const w = Math.round(S.d * 1.44 * 1.3), hh = Math.round(S.d * 1.5 * 1.3), pic = await playerChipCanvas(p.color || "--p4", p.icon, w, hh, [-22, -33, 144, 150], mood), c = document.createElement("canvas"), g = c.getContext("2d");
  c.width = w; c.height = hh; c.className = "uc-face f-" + (mood || "chip");
  g.drawImage(pic, 0, 0); g.globalCompositeOperation = S.dark ? "multiply" : "soft-light"; g.fillStyle = S.tint; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = "destination-in"; g.drawImage(pic, 0, 0);
  g.globalCompositeOperation = "source-atop"; const f = g.createLinearGradient(0, hh * .4, 0, hh); f.addColorStop(0, "rgba(20,40,90,0)"); f.addColorStop(1, "rgba(20,40,90,.30)"); g.fillStyle = f; g.fillRect(0, 0, w, hh);
  pic.width = 0; return c;
}
/** Falling snow: one tile, moved along by its own height again and again. wind: it comes from the side. */
function flakes(thick, wind) {
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 800; c.height = 900; c.className = "uc-part uc-snow"; g.lineCap = "round";
  for (let i = 0; i < 110 * thick; i++) {
    const x = Math.random() * 800, y = Math.random() * 450, r = .8 + Math.random() ** 2 * 2.6; g.fillStyle = g.strokeStyle = `rgba(255,255,255,${.45 + Math.random() * .5})`;
    for (const o of [0, 450]) for (const s of [0, 800]) { g.beginPath(); if (wind) { g.lineWidth = r; g.moveTo(x - s, y + o); g.lineTo(x - s + 9 + r * 9, y + o + 3 + r * 3); g.stroke(); } else { g.arc(x - s, y + o, r, 0, 7); g.fill(); } }
  }
  return c;
}

/** Plays a scene over the mountain. people: everybody in the game. Resolves when it is over (false = it wasn't ready in time). */
export async function chatScene(mountain, name, people, sfx) {
  const stage = h("div", { class: "uc-host" }); stage.style.left = getComputedStyle(document.body).paddingLeft; mountain.after(stage); // the whole screen, whatever its shape
  try { return await play(stage, name, people, sfx); } finally { stage.remove(); }
}
async function play(stage, name, people, sfx) {
  const S = CHAT[name], k = Math.max(stage.clientWidth / 1600, stage.clientHeight / 900), L = (1600 - stage.clientWidth / k) / 2, T = (900 - stage.clientHeight / k) / 2; // L and T: how much of the picture this screen cuts off
  const extra = S.stay ? 0 : 1, spots = S.at.filter(([x, y]) => x > L + S.d * .72 && x < 1600 - L - S.d * .72 && y - S.d * 1.1 > T && y < 902 - T), cast = shuffle(company(people)).slice(0, Math.min(5, spots.length - extra)); if (cast.length < 2) return false;
  const talk = pickTalk(name, cast), wants = cast.map((_, i) => [...new Set(talk.filter((t) => t[0] === i).map((t) => t[1]).concat(S.run ? "shock" : []).filter((f) => FACES.includes(f)))]);
  const faces = Promise.all(cast.map((p, i) => Promise.all([lit(p, "", S), ...wants[i].map((m) => lit(p, m, S))]))).catch(() => null);
  const ready = await Promise.race([Promise.all([chatReady(name), faces]).then(([a, b]) => a && b), sleep(2500).then(() => false)]); if (!ready || !stage.isConnected) return false;

  const el = (cls, ...kids) => h("div", { class: cls }, ...kids), pic = (n, b) => h("img", { class: "uc-part", src: `${DIR}${n}.webp`, alt: "", decoding: "sync", style: { left: b[0] + "px", top: b[1] + "px", width: b[2] + "px", height: b[3] + "px" } });
  const set = el("uc-set", h("img", { class: "uc-bg", src: `${DIR}${name}.webp`, alt: "", decoding: "sync" })), fit = el("uc-fit", set), box = el("uc", fit); box.dataset.scene = name; fit.style.transform = `translate(-50%, -50%) scale(${k})`;
  let over = false, end; const cut = new Promise((r) => (end = () => { over = true; r(); })), live = [];
  const run = (e, frames, ms, more = {}) => { if (over) return Promise.resolve(); const a = e.animate(frames, { duration: ms, fill: "both", easing: "linear", ...more }); live.push(a); return Promise.race([a.finished.catch(() => {}), cut, sleep(ms * (more.iterations || 1) + (more.delay || 0) + 300)]); };
  const wait = (ms) => (over ? Promise.resolve() : Promise.race([sleep(ms), cut])), moving = !calm.matches;
  if (S.parts.wave) { const w = pic(`${name}-wave`, S.parts.wave); w.style.transformOrigin = "0 100%"; set.append(w); if (moving) void run(w, [{ transform: "translate(-190px, -24px) scale(.95)" }, { transform: "translate(30px, 24px) scale(1.07)" }], 9500, { easing: "ease-in" }); } // the avalanche keeps coming
  if (S.fire) { const f = el("uc-fire"); f.style.left = S.fire[0] + "px"; f.style.top = S.fire[1] + "px"; set.append(f); if (moving) void run(f, [{ opacity: .5 }, { opacity: .95 }, { opacity: .6 }, { opacity: 1 }, { opacity: .5 }], 900, { iterations: 14 }); }
  for (const [x, y, s] of S.eyes || []) { const lid = h("i", { class: "uc-lid", style: { left: x - s * 1.6 + "px", top: y - s * 1.4 + "px", width: s * 3.2 + "px", height: s * 2.8 + "px" } }); set.append(lid); void run(lid, [{ transform: "scaleY(0)" }, { transform: "scaleY(0)", offset: .90 }, { transform: "scaleY(1)", offset: .93 }, { transform: "scaleY(1)", offset: .97 }, { transform: "scaleY(0)" }], 2300, { iterations: 6 }); }

  const men = cast.map((p, i) => {
    const body = el("uc-body", ...ready[i]), e = el("uc-man", h("i", { class: "uc-shade" }), body), m = { el: e, body, at: i + Math.max(0, Math.floor((spots.length - cast.length - extra) / 2)) }, put = ([x, y]) => `translate(${x}px, ${y}px)`; e.style.setProperty("--d", S.d + "px"); e.style.transform = put(spots[m.at]); set.append(e);
    m.face = (f) => { body.dataset.face = body.querySelector(".f-" + f) ? f : "chip"; }; m.face(S.run ? "shock" : "chip");
    const lean = (S.lean || 0) * 57 + (i % 2 ? 2.5 : -2.5); body.style.rotate = lean + "deg";
    if (moving) void run(body, [{ rotate: lean - 1.6 + "deg" }, { rotate: lean + 1.6 + "deg" }], S.run ? 260 : 1100 + i * 130, { iterations: S.run ? 40 : 12, direction: "alternate", easing: "ease-in-out" });
    if (S.run && moving) void run(body, [{ translate: "0 0" }, { translate: `0 ${-S.d * .16}px`, easing: "ease-in" }, { translate: "0 0" }], 330 + i * 17, { iterations: 34, easing: "ease-out", delay: i * 60 }); // bouncing down the slope as fast as they can
    /** On to the next place to stand, or a jump on the spot. */
    m.hop = async () => {
      const a = spots[m.at], b = S.stay ? a : spots[m.at + 1]; if (!b || over) return; if (!S.stay) m.at++; sfx("hop");
      if (!S.run) void run(body, [{ translate: "0 0" }, { translate: `0 ${-S.d * (S.stay ? .2 : .42)}px`, offset: .45, easing: "ease-in" }, { translate: "0 0" }], 380, { easing: "ease-out" }).then(() => run(body, [{ scale: "1.1 .88" }, { scale: "1 1" }], 180));
      await run(e, [{ transform: put(a) }, { transform: put(b) }], 380);
    };
    return m;
  });
  for (const n of ["rail", "front"]) if (S.parts[n]) set.append(pic(`${name}-${n}`, S.parts[n]));
  if (S.snow && moving) { const s = flakes(S.snow, S.wind); set.append(s); void run(s, S.wind ? [{ transform: "translate(-1600px, -900px)" }, { transform: "translate(0, 0)" }] : [{ transform: "translate(-160px, -900px)" }, { transform: "translate(0, 0)" }], S.wind ? 1500 : 9000 / Math.max(1, S.snow * 1.5), { iterations: 10 }); }

  /** One comment, on its board over (or beside) whoever says it. */
  async function say([i, face, text]) {
    if (over) return; const m = men[i], [x, y] = spots[m.at], [w, hh] = BOX, top = y - S.d * 1.36, room = T + 94 + hh / 2, high = top - TAIL - hh / 2 < room - 80, /* no room over their head: beside it */ left = x > 800, line = h("span", {}, text), words = h("span", { class: "uc-words" }, line), tail = h("img", { class: "uc-tail", src: DIR + "box-tail.webp", alt: "" });
    let cx = high ? x + (left ? -1 : 1) * (S.d * .74 + TAIL + w / 2) : x + (S.lean ? Math.sign(S.lean) * .34 : left ? -.16 : .16) * w, cy = high ? Math.max(room, y - S.d * .8) : Math.max(room, top - TAIL - hh / 2); cx = Math.max(L + w / 2 + 80, Math.min(1600 - L - w / 2 - 80, cx)); // clear of the edges, also when the picture has grown a little
    const b = el("uc-box", tail, h("img", { class: "uc-board", src: DIR + "box.webp", alt: "" }), words), px = high ? (left ? w / 2 : -w / 2) : Math.max(-w * .4, Math.min(w * .4, x - cx)), py = high ? 6 : hh / 2; b.setAttribute("role", "status");
    b.style.transform = `translate(${cx}px, ${cy}px)`; tail.style.transform = `translate(${px}px, ${py}px) rotate(${high ? (left ? -90 : 90) : 0}deg)`; set.append(b);
    let f = 50; words.style.fontSize = f + "px"; while (f > 26 && (line.offsetHeight > hh - 26 || line.offsetWidth > w - 60)) words.style.fontSize = --f + "px"; // as big as it goes
    m.face(face); sfx("board"); if (!S.run) void run(m.body, [{ scale: "1 1" }, { scale: "1.05 .95" }, { scale: ".97 1.05" }, { scale: "1 1" }], 260, { iterations: 4 });
    const place = `translate(${cx}px, ${cy}px)`; await run(b, [{ opacity: 0, transform: `${place} translate(${px * .6}px, ${high ? 0 : 60}px) scale(.3) rotate(-7deg)` }, { opacity: 1, transform: `${place} scale(1.07) rotate(1.4deg)`, offset: .65 }, { opacity: 1, transform: `${place} scale(1) rotate(-.6deg)` }], 300, { easing: "ease-out" });
    await wait(1100 + text.length * 48); await run(b, [{ opacity: 1 }, { opacity: 0 }], 160); b.remove();
  }

  const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } }, bye = () => end(); window.addEventListener("keydown", key, true); window.addEventListener("gamesroom:leave", bye); box.addEventListener("click", (e) => { e.stopPropagation(); end(); });
  stage.append(box); set.style.transformOrigin = "50% 60%"; if (moving) void run(set, [{ scale: "1" }, { scale: "1.05" }], 9500, { easing: "ease-out" });
  if (S.parts.wave && moving) { sfx("rumble"); void run(fit, [0, 1, 2, 3, 4, 5].map((n) => ({ translate: n % 5 ? `${(n % 2 ? -4 : 4)}px ${(n % 3 - 1) * 4}px` : "0 0" })), 300, { iterations: 32 }); } // the whole mountain shakes
  await Promise.race([box.animate([{ clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)" }], { duration: 380, easing: "ease-in", fill: "none" }).finished.catch(() => {}), sleep(600)]);
  try {
    for (const m of [...men].reverse()) { void m.hop(); await wait(170); }
    await wait(380); await say(talk[0]); men[talk[0][0]].face(S.run ? "shock" : "chip"); await wait(120); await say(talk[1]); await wait(260);
  } finally { window.removeEventListener("keydown", key, true); window.removeEventListener("gamesroom:leave", bye); over = true; }
  await Promise.race([box.animate([{ clipPath: "circle(75% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)" }], { duration: 320, easing: "ease-out", fill: "both" }).finished.catch(() => {}), sleep(520)]);
  live.forEach((a) => a.cancel()); box.remove(); box.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); chatDrop(name); return true;
}
