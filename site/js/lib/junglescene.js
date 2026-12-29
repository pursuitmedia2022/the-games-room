// The cut scenes of Snakes Alive!: a painted island in the middle of a soft green jungle, two characters on it, and what they say on pieces of the treasure map either side (Kevin 2026-12-29: "more artistic
// style ones like the welcome to greedwich scenes with the scene sort of in the middle of the screen instead of taking the whole screen up"). Two kinds: stoneScene(), what happens on a special stone, once a game
// each, and chatScene(), a stop on the way between rounds. A tap or OK ends either early. The places: data/junglescenes.js, all in painting pixels, 2048 x 1360. The lines: data/junglelines.js.
// The pictures are packed by tools/double-bill/jungle/islepack.py. Everything moves by transform and opacity only, for the TVs.
import { h, sleep, shuffle } from "./util.js";
import { playerChipCanvas } from "./chips.js";
import { iconFor } from "./players.js";
import { STONE, CHAT } from "../data/junglescenes.js";
import { TALK, OWN, YELL } from "../data/junglelines.js";

const DIR = "/brand/double-bill/", src = (n) => DIR + n + ".webp", FACES = ["shock", "flat", "sly"], D = 300;
const INK = { "--p1": "#b3202a", "--p2": "#1b56b8", "--p3": "#12753a", "--p4": "#8a6208", "--p5": "#5a2aa0", "--p6": "#b8560c", "--p7": "#b8247c", "--p8": "#0d7f7f" }; // names on the map paper
const pathOf = (n) => (n.includes("/") ? n : "isle/p-" + n), placeOf = (name, S) => S.file || "isle/" + name;
/** Every picture a scene needs. */
export const picturesOf = (name, kind) => { const S = (kind === "chat" ? CHAT : STONE)[name]; return ["win/jungle", placeOf(name, S), ...(S.parts || []).map(pathOf), "chat/box", "chat/box-tail"].map(src); };
const got = new Map(); // scene -> its pictures, only while they are wanted: they are big, and a TV has little room (lib/tidy.js)
const ready = (name, kind) => {
  const key = kind + name; if (!(kind === "chat" ? CHAT : STONE)[name]) return Promise.resolve(false);
  if (!got.has(key)) { const pics = picturesOf(name, kind).map((s) => { const i = new Image(); i.src = s; return i; }); got.set(key, { pics, all: Promise.all([...pics.map((i) => i.decode()), document.fonts.load('40px "Snakes Alive"')]).then(() => true, () => { got.delete(key); return false; }) }); }
  return got.get(key).all;
};
const drop = (key) => { got.get(key)?.pics.forEach((i) => { i.src = ""; }); got.delete(key); };
/** Fetches a scene's pictures ahead of time. Resolves to true when they are all there. */
export const stoneReady = (name) => ready(name, "stone"), chatReady = (name) => ready(name, "chat");

/* ---------- who says what ---------- */
let deck = []; const told = new Set(); // no place twice until all have been seen, no joke twice until they have all been told
export const PLACES = Object.keys(CHAT);
/** The next place to stop for a chat. */
export function nextScene() { if (!deck.length) deck = shuffle(PLACES); return deck.pop(); }
const split = (s, n) => { const m = /^(shock|flat|sly):(.*)$/.exec(s); return [m ? m[1] : "", (m ? m[2] : s).replace("{n}", ["none", "one", "two", "three", "four", "five", "six", "seven", "eight"][n])]; };
const fresh = (key, list) => { if (!list.some((_, i) => !told.has(key + i))) list.forEach((_, i) => told.delete(key + i)); const i = shuffle(list.map((_, k) => k)).find((k) => !told.has(key + k)); told.add(key + i); return list[i]; };
/** Two people and their lines for a chat: [[person, face, text], [person, face, text]]. */
export function pickTalk(name, cast) {
  const all = shuffle(cast.map((_, i) => i)), own = all.find((i) => { const o = OWN[cast[i].icon]; return o && (!o[2] || o[2].split(" ").includes(name)) && !told.has(cast[i].icon); }), mine = own !== undefined && Math.random() < .4;
  const pair = mine ? OWN[cast[own].icon] : fresh(name, TALK[name]); if (mine) told.add(cast[own].icon);
  const a = mine ? own : all[0], b = all.find((i) => i !== a); return [[a, ...split(pair[0], cast.length)], [b, ...split(pair[1], cast.length)]];
}

/* ---------- the stage ---------- */
/** A character lit by the place it is in. */
async function lit(p, mood, S) {
  const w = Math.round(D * 1.44 * 1.2), hh = Math.round(D * 1.5 * 1.2), pic = await playerChipCanvas(p.color || "--p4", p.icon, w, hh, [-22, -33, 144, 150], mood), c = document.createElement("canvas"), g = c.getContext("2d"); c.width = w; c.height = hh; c.className = "ji-face f-" + (mood || "chip");
  g.drawImage(pic, 0, 0); g.globalCompositeOperation = S.dark ? "multiply" : "soft-light"; g.fillStyle = S.tint; g.fillRect(0, 0, w, hh); g.globalCompositeOperation = "destination-in"; g.drawImage(pic, 0, 0);
  g.globalCompositeOperation = "source-atop"; const f = g.createLinearGradient(0, hh * .35, 0, hh); f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(20,8,0,.24)"); g.fillStyle = f; g.fillRect(0, 0, w, hh); pic.width = 0; return c;
}
const wave = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n)), mix = (a, b, u) => a + (b - a) * u, R = Math.random, between = (a, b) => a + R() * (b - a);

/** What moves by itself in a place. */
function fx(set, list, front) {
  const loop = (cls, style, frames, ms, more = {}) => { const e = h("i", { class: "ji-fx " + cls, style }); (more.under ? set : front).append(e); e.animate(frames, { duration: ms, iterations: Infinity, delay: -R() * ms, easing: "linear", ...(more.opt || {}) }); return e; };
  const at = (x, y, s = 1) => `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) scale(${s})`;
  for (const [kind, a, b, c, d, col] of list) {
    if (kind === "mist") for (let i = 0; i < 7; i++) { const x = between(a, b), y = between(c, d), s = between(.8, 1.5); loop("mist", { "--c": col || "235,248,250" }, [{ transform: at(x - 60, y + 40, s), opacity: 0 }, { transform: at(x, y, s), opacity: .3 }, { transform: at(x + 60, y - 60, s * 1.2), opacity: 0 }], between(5000, 8000)); }
    if (kind === "fire") loop("fire", { width: 2 * c + "px", height: 2 * c + "px", margin: -c + "px" }, wave(12, (u) => ({ transform: at(a, b, u % 1 ? between(.92, 1.08) : 1), opacity: u % 1 ? between(.35, .7) : .5 })), between(1300, 1800));
    if (kind === "embers") for (let i = 0; i < 12; i++) { const x = between(a, b), y = c, r = between(180, 360); loop("spot", { "--c": d }, [{ transform: at(x, y, 1), opacity: 0 }, { transform: at(x + 14, y - r * .15, 1), opacity: .95, offset: .15 }, { transform: at(x + between(-50, 50), y - r, .4), opacity: 0 }], between(1800, 3200)); }
    if (kind === "motes" || kind === "flies") for (let i = 0; i < 14; i++) { const x = between(180, 1870), y = between(230, 1000); loop("spot", { "--c": kind === "flies" ? "#d8ff6e" : "#ffe7ad" }, [{ transform: at(x, y, .9), opacity: 0 }, { transform: at(x + between(-40, 40), y - 25, 1), opacity: kind === "flies" ? 1 : .75 }, { transform: at(x + between(-60, 60), y - 60, .9), opacity: 0 }], between(2600, 5200)); }
    if (kind === "glint") for (let i = 0; i < 12; i++) { const x = between(a, b), y = between(c, d); loop("glint", {}, [{ transform: at(x, y, 0), opacity: 0 }, { transform: at(x, y, 0), opacity: 0, offset: .7 }, { transform: at(x, y, 1.1), opacity: 1, offset: .85 }, { transform: at(x, y, 0), opacity: 0 }], between(2400, 4600)); }
    if (kind === "sparks") for (let i = 0; i < 11; i++) { const r = between(150, 330), up = between(30, 140); loop("spark", {}, [{ transform: at(a, b), opacity: 1 }, { transform: at(a - r * .5, b - up), opacity: .9 }, { transform: at(a - r, b + 30), opacity: 0 }], between(420, 700)); }
    if (kind === "glug") for (let i = 0; i < 6; i++) { const x = 420 + i * 230 + between(-30, 30), y = between(780, 960); loop("ring", {}, [{ transform: at(x, y, .2), opacity: 0 }, { transform: at(x, y, .5), opacity: .8, offset: .3 }, { transform: at(x, y, 1.3), opacity: 0 }], between(2400, 3800), { under: true }); }
    if (kind === "drops") for (let i = 0; i < 26; i++) { const x = i < 13 ? between(120, 420) : between(1500, 1930), y = i < 13 ? 330 : 560; loop("drop", {}, [{ transform: at(x, y), opacity: 0 }, { transform: at(x - 4, y + 60), opacity: .8, offset: .15 }, { transform: at(x - 20, between(840, 1000)), opacity: .7, offset: .95 }, { transform: at(x - 20, 1000), opacity: 0 }], between(620, 900)); }
  }
}

/** Opens an island over the board and hands back everything needed to play on it, or false when it wasn't ready in time. */
async function open(stage, key, name, S, two, sfx, patience) {
  const wants = two.map((t) => (t.p ? ["", ...new Set([t.face, "shock"].filter((f) => FACES.includes(f)))] : [])), faces = Promise.all(two.map((t, i) => Promise.all(wants[i].map((m) => lit(t.p, m, S))))).catch(() => null);
  const ok = await Promise.race([Promise.all([got.get(key)?.all ?? ready(name, key.startsWith("chat") ? "chat" : "stone"), faces]).then(([a, b]) => a && b), sleep(patience).then(() => false)]); if (!ok || !stage.isConnected) return false;
  const el = (cls, ...kids) => h("div", { class: cls }, ...kids), img = (n, cls, style = {}) => h("img", { class: cls, src: src(n), alt: "", decoding: "sync", style });
  const set = el("ji-set", img(placeOf(name, S), "ji-place")), front = el("ji-set ji-over"), isle = el("ji-isle", set, front), paper = el("ji-paper"), fit = el("ji-fit", isle, paper), glow = h("i", { class: "ji-glow", style: { "--g": S.glow } }), box = el("ji", img("win/jungle", "ji-bg"), glow, fit); box.dataset.scene = name;
  const k = Math.min(stage.clientWidth / 1900, stage.clientHeight / 1015); fit.style.transform = `translate(-50%, -50%) scale(${k})`; glow.style.transform = `translate(-50%, -50%) scale(${k})`; isle.style.top = 215 + (S.dy || 0) + "px";
  let over = false, end; const cut = new Promise((r) => (end = () => { over = true; r(); }));
  const run = (e, frames, ms, more = {}) => { if (over) return Promise.resolve(); const a = e.animate(frames, { duration: ms, fill: "both", easing: "linear", ...more }); return Promise.race([a.finished.catch(() => {}), cut, sleep(ms * (more.iterations || 1) + (more.delay || 0) + 300)]); };
  const wait = (ms) => (over ? Promise.resolve() : Promise.race([sleep(ms), cut])), cue = (id) => { if (!over) sfx(id); };
  /** One of the moving pictures, w wide, with its middle on x, y; o = the point it turns on, from its top left corner, 0 to 1. */
  const part = (n, x, y, w, o = [.5, .5], into = set) => { const i = img(pathOf(n), "ji-part"), pic = got.get(key).pics[picturesOf(name, key.startsWith("chat") ? "chat" : "stone").indexOf(src(pathOf(n)))], r = pic.naturalHeight / pic.naturalWidth; Object.assign(i.style, { left: x - w / 2 + "px", top: y - w * r / 2 + "px", width: w + "px", height: w * r + "px", transformOrigin: `${o[0] * 100}% ${o[1] * 100}%` }); into.append(i); return i; };
  const shake = (ms, far = 14) => run(isle, wave(12, (u) => ({ translate: `${((R() - .5) * far * 2 * (1 - u)).toFixed(1)}px ${((R() - .5) * far * 2 * (1 - u)).toFixed(1)}px` })), ms, { fill: "none" });
  const bits = (x, y, cls, n, far = 220) => { if (over) return; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = far * (.35 + R() * .8), b = h("i", { class: "ji-bit " + cls }); front.append(b); run(b, [{ opacity: 1, transform: `translate(${x}px, ${y}px) scale(.6)` }, { opacity: 1, transform: `translate(${x + Math.cos(a) * r}px, ${y + Math.sin(a) * r * .7 - 110}px) scale(1.5)`, offset: .5, easing: "ease-in" }, { opacity: 0, transform: `translate(${x + Math.cos(a) * r * 1.4}px, ${y + Math.sin(a) * r * .7 + 180}px) scale(1)` }], 650 + R() * 400).then(() => b.remove()); } };
  const men = two.map((t, i) => {
    if (!t.p) return null; const [x0, y0, d0, lean] = S.at[i], body = el("ji-body", ...ok[i]), chip = el("ji-chip", body), shade = h("i", { class: "ji-shade" }), e = el("ji-man", shade, chip); set.append(e);
    const m = { el: e, body, chip, shade, x: x0, y: y0, d: d0, home: [x0, y0, d0] }, tf = (x, y, d) => `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(d / D).toFixed(4)})`;
    m.face = (f) => { chip.dataset.face = chip.querySelector(".f-" + f) ? f : "chip"; }; m.face("chip"); chip.style.rotate = lean + "deg"; body.animate([{ rotate: "-1.7deg" }, { rotate: "1.7deg" }], { duration: 1200 + i * 170, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
    m.put = (x, y, d = m.d) => { Object.assign(m, { x, y, d }); e.style.transform = tf(x, y, d); };
    /** Along f(u) = [x, y, how wide, turn]. */
    m.go = (ms, f, n = 20) => { const F = wave(n, f), l = F[n]; Object.assign(m, { x: l[0], y: l[1], d: l[2] ?? m.d }); if (F.some((q) => q[3])) void run(chip, F.map((q) => ({ transform: `rotate(${q[3] || 0}deg)` })), ms); return run(e, F.map((q) => ({ transform: tf(q[0], q[1], q[2] ?? l[2] ?? m.d) })), ms); };
    m.hop = async (x, y, d = m.d, ms = 360, high = 120) => { const a = [m.x, m.y, m.d]; cue("hop"); await m.go(ms, (u) => [mix(a[0], x, u), mix(a[1], y, u) - high * 4 * u * (1 - u), mix(a[2], d, u), 8 * Math.sin(u * 6.28)], 12); void run(body, [{ scale: "1.1 .88" }, { scale: "1 1" }], 180, { fill: "none" }); };
    m.shiver = (ms, deg = 5) => run(body, [{ translate: "-9px 0", rotate: `${-deg}deg` }, { translate: "9px 0", rotate: `${deg}deg` }], 80, { iterations: Math.ceil(ms / 80), direction: "alternate", fill: "none" });
    m.show = (on) => { e.style.visibility = on ? "" : "hidden"; }; m.put(x0, y0, d0); return m;
  });
  if (S.over) { const o = img(placeOf(name, S), "ji-place"); o.style.clipPath = `polygon(${S.over.map(([x, y]) => `${x}px ${y}px`).join()})`; o.style.webkitClipPath = o.style.clipPath; set.append(o); men.forEach((m) => { m.shade.hidden = true; }); }
  fx(set, S.fx || [], front); if (S.bob) isle.animate([{ transform: "translateY(0)" }, { transform: `translateY(${S.bob}px)` }], { duration: 1700, iterations: Infinity, direction: "alternate", easing: "ease-in-out" });
  /** A comment on the map paper, on the speaker's side of the island. */
  async function say(i, face, text, keep = true) {
    if (over || !text) return; const t = two[i], left = t.left ?? i === 0, m = men[i], line = h("span", {}, text), name = h("small", { style: { color: INK[t.p?.color] || "#7a2a10" } }, t.name || ""), words = el("ji-words", line, ...(t.name ? [name] : []));
    const b = el("ji-box " + (left ? "left" : "right"), img("chat/box-tail", "ji-tail"), img("chat/box", "ji-map"), words); b.setAttribute("role", "status"); paper.append(b);
    let f = 46; words.style.fontSize = f + "px"; while (f > 26 && (line.offsetHeight > (t.name ? 88 : 120) || line.scrollWidth > 312)) words.style.fontSize = --f + "px"; if (t.name) { let n = 28; while (n > 16 && name.offsetWidth > 340) name.style.fontSize = --n + "px"; } // as big as it goes
    m?.face(face || "chip"); cue("turn"); if (m) void run(m.body, [{ scale: "1 1" }, { scale: "1.05 .95" }, { scale: ".97 1.05" }, { scale: "1 1" }], 260, { iterations: 4, fill: "none" });
    await run(b, [{ opacity: 0, transform: "scale(.3) rotate(-6deg)" }, { opacity: 1, transform: "scale(1.06) rotate(1deg)", offset: .65 }, { opacity: 1, transform: `scale(1) rotate(${left ? -1.4 : 1.2}deg)` }], 300, { easing: "ease-out" }); if (over) b.style.opacity = 1; await wait(650 + text.length * 36); if (!keep) b.remove();
  }
  const title = (big, small, tone) => { if (over) return; paper.append(h("b", { class: "ji-title " + tone }, big, small ? h("span", {}, small) : "")); };
  const onKey = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } }; window.addEventListener("keydown", onKey, true); box.addEventListener("click", end); stage.append(box);
  void run(box, [{ opacity: 0 }, { opacity: 1 }], 260, { fill: "none" }); void run(fit, [{ scale: ".93" }, { scale: "1" }], 480, { easing: "cubic-bezier(.2,1.3,.5,1)", fill: "none" });
  const close = async (leaving) => { window.removeEventListener("keydown", onKey, true); over = true; leaving(); await Promise.race([box.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: "both" }).finished.catch(() => {}), sleep(480)]); box.remove(); box.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); drop(key); };
  return { S, set, front, isle, men, run, wait, cue, part, shake, bits, say, title, close, el, get over() { return over; } };
}

/** A stop on the way: two of them have something to say. people: everybody in the game. Resolves when it is over (false = it wasn't ready in time). */
export async function chatScene(stage, name, people, sfx, leaving = () => {}) {
  const cast = people.map((p) => ({ ...p, icon: p.icon || iconFor(p) })); if (cast.length < 2) return false; const talk = pickTalk(name, cast), two = talk.map(([i, face]) => ({ p: cast[i], name: cast[i].name, face }));
  const X = await open(stage, "chat" + name, name, CHAT[name], two, sfx, 2500); if (!X) return false; const [a, b] = X.men;
  for (const m of X.men) { const [x, y, d] = m.home; m.put(x, y - 700, d); m.show(false); }
  try {
    await X.wait(260); for (const m of [a, b]) { const [x, y, d] = m.home; m.show(true); void m.go(420, (u) => [x, y - 700 * (1 - u * u), d]).then(() => { X.cue("hop"); void X.run(m.body, [{ scale: "1.14 .82" }, { scale: ".96 1.05" }, { scale: "1 1" }], 300, { fill: "none" }); }); await X.wait(200); }
    await X.wait(480); await X.say(0, ...talk[0].slice(1)); a.face("chip"); await X.say(1, ...talk[1].slice(1)); await X.wait(700);
  } finally { await X.close(leaving); }
  return true;
}

/** What happens on a stone. me: the player it happens to; other: somebody who sees it. big: its name; small: what it means for the player. Resolves when it is over (false = it wasn't ready in time). */
export async function stoneScene(stage, name, me, other, big, small, tone, sfx, leaving = () => {}) {
  const [l0, l1] = fresh("!" + name, YELL[name]).map((s) => split(s, 2)), who = (p) => ({ p: { ...p, icon: p.icon || iconFor(p) }, name: p.name }), monkey = name === "swing";
  const two = [{ ...who(me), face: l0[0], left: !monkey }, monkey ? { name: "Monkey", left: true } : { ...who(other), face: l1[0], left: false }];
  const X = await open(stage, "stone" + name, name, STONE[name], two, sfx, 1500); if (!X) return false; X.first = () => X.say(0, ...l0); X.second = () => X.say(1, ...l1); X.tell = () => X.title(big, small, tone);
  try { await X.wait(240); await PLAY[name](X, X.men[0], X.men[1]); await X.wait(700); } finally { await X.close(leaving); }
  return true;
}

/* ---------- what happens in each place. m = the player, o = whoever is watching ---------- */
const PLAY = {
  async bridge(X, m, o) {
    const { wait, run, cue } = X; o.face("chip"); await X.first(); await m.hop(800, 712); await m.hop(1056, 716); await Promise.all([m.shiver(520), wait(520)]);
    const gap = X.part("gap", 1058, 704, 220), p1 = X.part("plank1", 1003, 704, 105), p2 = X.part("plank2", 1112, 704, 108); X.set.append(m.el); void gap; m.face("shock"); m.shade.hidden = true; cue("snap"); X.bits(1056, 720, "wood", 14, 260); void X.shake(320); X.tell();
    void run(p1, wave(10, (u) => ({ transform: `translate(${-70 * u}px, ${560 * u * u}px) rotate(${-190 * u}deg)`, opacity: u > .8 ? 0 : 1 })), 760); void run(p2, wave(10, (u) => ({ transform: `translate(${60 * u}px, ${600 * u * u}px) rotate(${230 * u}deg)`, opacity: u > .8 ? 0 : 1 })), 800);
    void m.shiver(420, 9); await wait(420); cue("snake"); void run(m.el, [{ opacity: 1 }, { opacity: 1, offset: .75 }, { opacity: 0 }], 800); await m.go(800, (u) => [1056, 716 + 430 * u * u, 280 * (1 - .55 * u), 420 * u]); m.show(false); cue("splash"); X.bits(1060, 1080, "water", 18, 200); await wait(350); await X.second();
  },
  async snake(X, m, o) {
    const { wait, run, cue } = X, c = X.part("cobra", 1030, 340, 640, [.5, .955]); X.set.append(m.el, o.el); const sway = (ms) => run(c, wave(14, (u) => ({ transform: `rotate(${3.4 * Math.sin(u * 6.28)}deg)` })), ms);
    await run(c, [{ transform: "scale(.7, .1)" }, { transform: "scale(.96, 1.05)", offset: .75 }, { transform: "none" }], 620, { easing: "ease-out" }); cue("hiss"); void sway(2600); await X.first(); m.face("shock"); void m.shiver(500);
    await run(c, [{ transform: "none" }, { transform: "rotate(9deg) scale(1.04, .9)" }], 300, { easing: "ease-out" }); if (!X.over) X.set.append(c); await run(c, [{ transform: "rotate(9deg) scale(1.04, .9)" }, { transform: "rotate(-131deg) scale(.98, 1.02)" }], 170, { easing: "ease-in" });
    cue("chomp"); m.show(false); void X.shake(300); X.bits(690, 900, "dust", 10); X.tell(); o.face("shock"); void o.shiver(500, 4); await wait(170); await run(c, [{ transform: "rotate(-131deg) scale(.98, 1.02)" }, { transform: "rotate(5deg)", offset: .8 }, { transform: "none" }], 460, { easing: "ease-out" }); if (!X.over) X.set.append(o.el);
    cue("snake"); await run(c, wave(16, (u) => ({ transform: `scale(${1 + .07 * Math.abs(Math.sin(u * 9.42))}, ${1 - .06 * Math.abs(Math.sin(u * 9.42))})` })), 800); cue("burp"); X.bits(1070, 190, "goo", 9, 130); void sway(4000); await X.second();
  },
  async boulder(X, m, o) {
    const { wait, run, cue } = X, W = 430, r = X.part("boulder", 0, 0, W), put = (x, y, w, turn) => ({ transform: `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px) scale(${(w / W).toFixed(3)}) rotate(${turn.toFixed(0)}deg)` }), way = (u) => (u < .55 ? put(mix(575, 960, (u / .55) ** 1.4), mix(285, 665, (u / .55) ** 1.4), mix(150, 400, u / .55), u * 330) : put(mix(960, 2230, (u - .55) / .45), 700 + (u > .9 ? (u - .9) * 2600 : 0), 430, u * 560));
    Object.assign(r.style, put(575, 285, 150, 0), { opacity: 0 }); X.set.append(m.el, o.el); await X.first(); cue("rock"); void X.shake(1900, 8); m.face("shock"); o.face("shock"); void m.shiver(700); r.style.opacity = 1; X.set.append(r); const roll = run(r, wave(40, way), 1900, { easing: "linear" });
    await wait(1150); X.tell(); cue("squash"); X.bits(1080, 900, "dust", 16, 300); void run(m.body, [{ transform: "none" }, { transform: "scale(1.4, .16)" }], 90); await wait(110); void o.hop(1640, 902, 270, 760, 560); await roll; r.remove(); await wait(260); await run(m.body, [{ transform: "scale(1.4, .16)" }, { transform: "scale(.82, 1.18)", offset: .6 }, { transform: "none" }], 320); o.face("chip"); await X.second();
  },
  async trap(X, m, o) {
    const { wait, run, cue } = X, W = 620, op = X.part("open", 1020, 372, W, [.5, .98]), sh = X.part("shut", 1020, 382, W, [.5, .98]); sh.style.visibility = "hidden"; X.set.append(m.el, o.el); void run(op, [{ transform: "none" }, { transform: "scale(1.02, .97) rotate(1.4deg)" }], 620, { iterations: 5, direction: "alternate", easing: "ease-in-out" });
    await X.first(); await m.hop(760, 850); if (!X.over) X.set.append(m.el); await m.hop(1020, 384, 215, 560, 330); m.shade.hidden = true; await Promise.all([m.shiver(420, 4), wait(420)]);
    cue("chomp"); m.show(false); op.style.visibility = "hidden"; sh.style.visibility = ""; void X.shake(280); X.tell(); o.face("shock"); X.bits(1020, 300, "goo", 10);
    for (let i = 0; i < 3; i++) { if (i) { cue("chomp"); X.bits(1020, 320, "goo", 5); } await run(sh, [{ transform: "none" }, { transform: `scale(1.06, .9) rotate(${i % 2 ? 3 : -3}deg)` }, { transform: "scale(.97, 1.05)" }, { transform: "none" }], 330); }
    cue("burp"); if (!X.over) { sh.style.visibility = "hidden"; op.style.visibility = ""; m.show(true); X.set.append(m.el); } X.bits(1020, 300, "goo", 14, 300); void m.go(900, (u) => [1020 - 1350 * u, 384 - 560 * u + 420 * u * u, 215 + 90 * u, -900 * u]).then(() => m.show(false)); await wait(500); await X.second();
  },
  async darts(X, m, o) {
    const { wait, run, cue } = X; await X.first(); const cy = m.y - m.d * .52;
    for (let i = 0; i < 6; i++) {
      const last = i === 5, q = last ? -1 : 1, M = last ? [1612, 440] : [440, 430], t = last ? o : m, dy = [-60, 40, -8, 74, -96, 0][i], T = [t.x - q * t.d * .62, cy + dy], turn = Math.atan2(T[1] - M[1], T[0] - M[0]) * 57.3, d = X.part("dart", 0, 0, 200), flip = "scaleX(-1)"; cue("dart"); // the picture points left
      await run(d, [{ transform: `translate(${M[0]}px, ${M[1]}px) rotate(${turn}deg) ${flip}` }, { transform: `translate(${T[0]}px, ${T[1]}px) rotate(${turn}deg) ${flip}` }], 140); d.remove(); if (X.over) break;
      const s = d.cloneNode(), z = D / t.d; Object.assign(s.style, { left: D * .72 - 100 + "px", top: D * 1.33 - 18 + "px", transform: `translate(${(T[0] - t.x) * z}px, ${(T[1] - t.y) * z}px) rotate(${turn}deg) scale(${z}) ${flip}` }); t.body.append(s); t.face("shock"); void run(t.chip, [{ transform: `translateX(${q * 20}px) rotate(${q * 8}deg)` }, { transform: "none" }], 160, { fill: "none" }); if (i === 1) X.tell(); await wait(last ? 200 : 120); if (i === 4) await wait(500);
    }
    cue("squash"); await m.go(560, (u) => [m.home[0] - 60 * u, m.home[1] - 125 * u, m.d, u < .25 ? -40 * u : -10 + 92 * ((u - .25) / .75) ** 2]); X.bits(m.x + 60, m.y, "dust", 10); o.face("chip"); await X.second();
  },
  async sand(X, m, o) {
    const { run, cue } = X, wells = [m, o].map((c, i) => { const [x, y, d] = c.home, w = X.el("ji-well"), ring = h("i", { class: "ji-ring", style: { left: x - d * .7 + "px", top: y - 46 + "px", width: d * 1.4 + "px", height: "80px" } }); X.set.append(ring, w); Object.assign(w.style, { left: x - 300 + "px", top: y - 700 + "px" }); w.append(c.el); c.shade.hidden = true; const at = (k) => `translate(300px, ${700 + k * d}px) scale(${d / D})`; c.el.style.transform = at(.09); w.at = at; void i; return w; });
    void run(o.el, [{ transform: wells[1].at(.09) }, { transform: wells[1].at(.16) }], 6500); cue("sink"); X.bits(m.x, m.y - 20, "sand", 12); await X.first(); m.face("shock"); X.tell(); cue("sink"); void m.shiver(1500, 7); await run(m.el, [{ transform: wells[0].at(.09) }, { transform: wells[0].at(.62) }], 1700, { easing: "cubic-bezier(.3,.2,.6,1)" }); X.bits(m.x + 60, m.y - 10, "sand", 6, 90); cue("sink");
    void run(m.el, [{ transform: wells[0].at(.62) }, { transform: wells[0].at(.56) }], 700, { iterations: 6, direction: "alternate", easing: "ease-in-out" }); await X.second();
  },
  async web(X, m, o) {
    const { wait, run, cue } = X, C = [1032, 640], line = h("i", { class: "ji-line", style: { left: C[0] - 2 + "px" } }), sp = X.part("spider", C[0], 0, 430); X.set.insertBefore(line, o.el); X.set.append(sp); const hang = (y) => ({ transform: `translateY(${y}px)`, opacity: y < -400 ? 0 : 1 }), thread = (y) => ({ transform: `scaleY(${Math.max(0, y - 90) / 1000})` }); Object.assign(sp.style, hang(-420)); Object.assign(line.style, thread(0));
    await wait(200); cue("swing"); m.shade.hidden = true; await m.go(560, (u) => [mix(500, C[0], u), mix(868, C[1], u) - 420 * u * (1 - u), 285, 330 * u]); cue("web"); void X.shake(240, 7); X.bits(C[0], C[1] - 150, "silk", 12, 260); X.tell(); m.face("shock"); await m.go(700, (u) => [C[0], C[1] + 34 * Math.sin(u * 19) * (1 - u), 285, 330 + 24 * Math.min(1, u * 4)]);
    void m.shiver(520, 7); await X.first(); cue("hiss"); const drop = [[-420, 0], [60, .55], [150, .75], [110, 1]]; void run(line, drop.map(([y, offset]) => ({ ...thread(y), offset })), 950); await run(sp, drop.map(([y, offset]) => ({ ...hang(y), offset })), 950); void m.shiver(1600, 4); void run(sp, wave(14, (u) => ({ transform: `translateY(${110 + 24 * Math.sin(u * 12.6)}px) rotate(${5 * Math.sin(u * 6.28)}deg)` })), 4200); await X.second();
  },
  async axes(X, m, o) {
    const { wait, run, cue } = X, H = [542, 1024, 1505], T = 1500, W = 287; X.set.append(m.el, o.el); const blades = H.map((x, i) => { const a = X.part("win/axe", x, 0, W, [.505, .037]); a.style.top = 385 - 16 + "px"; void run(a, wave(24, (u) => ({ transform: `rotate(${57 * Math.cos(u * 6.283 + i * 2.1)}deg)` })), T, { iterations: 14 }); return a; }); void blades; X.set.append(o.el); const born = performance.now();
    await X.first(); m.face("shock"); X.tell(); const stops = [300, 783, 1264, 1640]; // the blade at i hangs straight down when cos is 0; they run when it has just gone by
    for (let i = 0; i < 3; i++) { const now = (performance.now() - born) / T * 6.283 + i * 2.1, next = Math.PI / 2 - .1, left = (((next + .55 - now) % Math.PI) + Math.PI) % Math.PI; await wait(left / 6.283 * T); cue("wall"); if (i === 2 && !X.over) X.set.append(m.el); await m.go(330, (u) => [mix(stops[i], stops[i + 1], u), 856 - 60 * Math.sin(u * 3.14), 195, 14 * Math.sin(u * 3.14)]); cue("hop"); if (i < 2) void m.shiver(300, 4); await wait(120); }
    m.face("chip"); cue("shield"); X.bits(1640, 700, "gold", 12, 160); await run(m.body, [{ translate: "0 0" }, { translate: "0 -50px" }, { translate: "0 0" }], 320, { iterations: 2, fill: "none" }); void o; await X.second();
  },
  async room(X, m, o) {
    const { wait, run, cue } = X, room = X.el("ji-room"), W = 334, make = (q) => { const g = X.el("ji-press"); for (const k of [0, 1, 2]) { const i = X.part("spikes", 0, 0, W, [.5, .5], g); i.style.left = 1000 - W + 6 - k * 262 + "px"; i.style.top = 318 + "px"; } g.style.transformOrigin = "1000px 0"; g.dataset.q = q; room.append(g); return g; }, L = make(1), Rr = make(-1);
    X.set.insertBefore(room, m.el); const far = -760, both = (a, b, ms, easing = "linear") => { void run(Rr, [{ transform: `scaleX(-1) translateX(${a}px)` }, { transform: `scaleX(-1) translateX(${b}px)` }], ms, { easing }); return run(L, [{ transform: `translateX(${a}px)` }, { transform: `translateX(${b}px)` }], ms, { easing }); };
    L.style.transform = `translateX(${far}px)`; Rr.style.transform = `scaleX(-1) translateX(${far}px)`; await X.first(); cue("wall"); cue("rock"); X.tell(); m.face("shock"); o.face("shock"); void X.shake(2100, 6); void both(far, -150, 2000); void m.shiver(500); await o.shiver(500);
    const dash = (c, ms) => { const a = [c.x, c.y, c.d]; return c.go(ms, (u) => [mix(a[0], 1000, Math.min(1, u * 1.25)), mix(a[1], 782, u) - 40 * Math.abs(Math.sin(u * 15.7)), mix(a[2], 128, u), 10 * Math.sin(u * 15.7)], 32); }; void dash(m, 1100).then(() => run(m.el, [{ opacity: 1 }, { opacity: 0 }], 160)); await wait(230); await dash(o, 1000); if (!X.over) X.set.insertBefore(o.el, room); void run(o.el, [{ opacity: 1 }, { opacity: 0 }], 160);
    await both(-150, 0, 260, "ease-in"); cue("squash"); void X.shake(420, 20); X.bits(1000, 640, "dust", 20, 420); await wait(300); await X.second();
  },
  async wall(X, m, o) {
    const { wait, run, cue } = X, g = X.part("slab", 1037, 534, 352); X.set.append(m.el, o.el); await m.hop(1037, 872, 250); void X.first(); await run(m.chip, [{ transform: "none" }, { transform: "rotate(-9deg)" }], 300); await wait(1500);
    cue("wall"); void X.shake(500, 6); X.tell(); void run(m.el, wave(8, (u) => ({ transform: `translate(${1037 + 60 * Math.sin(u * 3.1)}px, ${872 - 50 * u}px) scale(${Math.max(.02, Math.cos(u * 1.55)) * 250 / D}, ${mix(250, 200, u) / D})` })), 420); await run(g, [{ transform: "scaleX(1)" }, { transform: "scaleX(.03) skewY(5deg)" }], 420);
    if (!X.over) { X.set.insertBefore(m.el, g); m.show(true); m.el.getAnimations().forEach((a) => a.cancel()); m.shade.hidden = true; } o.face("shock"); m.put(1037, 800, 190); cue("relic"); void run(g, [{ transform: "scaleX(.03) skewY(5deg)" }, { transform: "scaleX(.03) skewY(5deg)" }], 900); for (const [x, y, d] of [[1010, 768, 150], [1055, 735, 115], [1030, 705, 85]]) await m.hop(x, y, d, 260, 40);
    cue("wall"); await run(g, [{ transform: "scaleX(.03) skewY(-5deg)" }, { transform: "scaleX(-1)" }], 0); await run(g, [{ transform: "scaleX(.03) skewY(-5deg)" }, { transform: "scaleX(1)" }], 380); void X.shake(260, 10); X.bits(1037, 800, "dust", 14, 300); m.show(false); await o.hop(1290, 895, 280); await X.second();
  },
  async skull(X, m, o) {
    const { wait, run, cue } = X, halo = h("i", { class: "ji-halo hex", style: { left: "1024px", top: "330px" } }), s = X.part("skull", 1024, 400, 262); X.set.insertBefore(halo, s); X.set.append(m.el, o.el); await m.hop(690, 850); cue("curse"); void run(halo, [{ transform: "scale(.3)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], 700); await run(s, [{ transform: "none" }, { transform: "translateY(-90px) scale(1.18)" }], 700, { easing: "ease-out" });
    X.tell(); void run(s, wave(20, (u) => ({ transform: `translate(${Math.sin(u * 12.6) * 14}px, ${-90 + Math.sin(u * 25) * 9}px) scale(1.18) rotate(${Math.sin(u * 12.6) * 4}deg)` })), 1900, { iterations: 6 }); m.face("shock"); void m.shiver(500, 4); await X.first(); cue("hiss"); cue("curse"); void X.shake(400, 11); X.bits(1024, 320, "hex", 20, 480); const b = h("i", { class: "ji-burst hex", style: { left: "1024px", top: "330px" } }); X.set.append(b); void run(b, [{ transform: "scale(.1)", opacity: 1 }, { transform: "scale(7)", opacity: 0 }], 800, { easing: "ease-out" }).then(() => b.remove()); void o.shiver(600, 5); await m.hop(560, 862, 290, 380); await wait(150); await X.second();
  },
  async mask(X, m, o) {
    const { wait, run, cue } = X, halo = h("i", { class: "ji-halo charm", style: { left: "1028px", top: "205px" } }), k = X.part("mask", 1028, 215, 290); X.set.insertBefore(halo, k); X.set.append(m.el, o.el); await m.hop(690, 800); cue("relic"); void run(halo, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.05)", opacity: 1 }], 800); await run(k, wave(14, (u) => ({ transform: `translateY(${-24 * Math.sin(u * 9)}px) rotate(${Math.sin(u * 9) * 4}deg)` })), 900);
    if (!X.over) X.set.append(k); const f = [m.x - 1028, m.y - m.d * .56 - 215], on = `translate(${f[0]}px, ${f[1]}px) scale(.78)`; await run(k, [{ transform: "none" }, { transform: on }], 460, { easing: "ease-in" }); cue("shield"); X.tell(); X.bits(m.x, m.y - 160, "charm", 20, 380); const b = h("i", { class: "ji-burst charm", style: { left: m.x + "px", top: m.y - 150 + "px" } }); X.set.append(b); void run(b, [{ transform: "scale(.1)", opacity: 1 }, { transform: "scale(5)", opacity: 0 }], 900, { easing: "ease-out" }).then(() => b.remove());
    for (let i = 0; i < 2; i++) { void run(k, wave(12, (u) => ({ transform: `translate(${f[0]}px, ${f[1] - 120 * 4 * u * (1 - u)}px) scale(.78) rotate(${8 * Math.sin(u * 6.28)}deg)` })), 360); await m.hop(m.x, m.y); } await wait(60); await X.first(); await X.second();
  },
  async idol(X, m, o) {
    const { wait, run, cue } = X, rays = h("i", { class: "ji-rays", style: { left: "1022px", top: "540px" } }), g = X.part("idol", 1022, 542, 196); X.set.insertBefore(rays, g); X.set.append(m.el, o.el); void run(rays, [{ transform: "rotate(0deg)" }, { transform: "rotate(90deg)" }], 9000); await m.hop(760, 900); await m.hop(850, 780, 250); void m.shiver(300, 3); await wait(320);
    cue("relic"); if (!X.over) X.set.append(g); const to = [700, 900], up = [to[0] - 1022, to[1] - 290 * 1.36 - 542], tr = (y) => `translate(${up[0]}px, ${up[1] - y}px) scale(.94)`; void run(rays, [{ opacity: 1 }, { opacity: 0 }], 500); void m.hop(to[0], to[1], 290, 600, 160); await run(g, [{ transform: "none" }, { transform: `translate(${up[0] * .45}px, ${up[1] - 130}px) scale(1.05)`, offset: .55 }, { transform: tr(0) }], 600); cue("gold"); X.tell(); X.bits(to[0], up[1] + 542, "gold", 22, 380);
    for (let i = 0; i < 2; i++) { void run(g, wave(10, (u) => ({ transform: tr(120 * 4 * u * (1 - u)) })), 360); await m.hop(to[0], to[1]); } await X.first(); cue("rumble"); void X.shake(1400, 13); m.face("shock"); void m.shiver(900); void o.shiver(900); for (const x of [420, 900, 1500]) X.bits(x, 330, "dust", 6, 160); await wait(350); await X.second();
  },
  async cart(X, m, o) {
    const { run, cue } = X; cue("cart"); void run(X.isle, wave(30, (u) => ({ translate: `${(4 * Math.sin(u * 40)).toFixed(1)}px ${(5 * Math.sin(u * 75)).toFixed(1)}px`, rotate: `${(.7 * Math.sin(u * 12.6)).toFixed(2)}deg` })), 1500, { iterations: 8 }); for (const c of [m, o]) void run(c.chip, wave(20, (u) => ({ transform: `translateY(${-Math.abs(Math.sin(u * 25)) * 16}px) rotate(${6 * Math.sin(u * 12.6)}deg)` })), 1100, { iterations: 10 });
    X.tell(); await X.first(); m.face("shock"); cue("cart"); X.bits(1500, 905, "spark", 16, 300); cue("rock"); await X.wait(300); await X.second(); X.bits(640, 880, "spark", 14, 260); cue("swing"); for (const c of [m, o]) void run(c.body, [{ translate: "0 0" }, { translate: "0 -110px" }, { translate: "0 0" }], 620, { easing: "ease-in-out", fill: "none" }); await X.wait(600);
  },
  async swing(X, m) { // the monkey butts the swing across the river with the player on it
    const { wait, run, cue } = X, P = [1060, 178], g = X.el("ji-turn"), A = 38; g.style.transformOrigin = `${P[0]}px ${P[1]}px`; g.style.transform = `rotate(${A}deg)`; const v = X.part("swing", P[0], P[1] + 283, 345, [.5, 0], g); v.style.top = P[1] + "px"; g.append(m.el); m.shade.hidden = true; m.put(P[0], P[1] + 527, 240); X.set.append(g);
    const mk = X.el("ji-turn"), mad = X.part("monkey", 330, 610, 330, [.5, 1], mk), ha = X.part("laugh", 330, 610, 330, [.5, 1], mk); mk.style.transformOrigin = "330px 760px"; ha.style.visibility = "hidden"; X.set.append(mk); const an = (f, ms) => run(g, wave(24, (u) => ({ transform: `rotate(${f(u)}deg)` })), ms), hop = (a, b, high, ms, turn = 0) => run(mk, wave(12, (u) => ({ transform: `translate(${mix(a, b, u)}px, ${-high * 4 * u * (1 - u)}px) rotate(${turn * u}deg)` })), ms);
    void an((u) => A + 1.5 * Math.sin(u * 18.8), 2800); void (async () => { for (let i = 0; i < 4; i++) { await hop(0, 0, 60, 330); await wait(140); } })(); await X.first(); await hop(0, -70, 20, 260, -14); m.face("shock"); cue("hop"); await wait(120); await hop(-70, 70, 30, 170, 14); cue("squash"); void X.shake(240, 10); X.tell(); void hop(70, 10, 40, 340); cue("swing"); await an((u) => A * Math.cos(u * 3.1416) * (1 + .12 * u), 900);
    if (!X.over) { const a = -1.12 * A * Math.PI / 180, x = P[0] - 527 * Math.sin(a), y = P[1] + 527 * Math.cos(a); X.set.append(m.el); m.put(x, y, 240); m.shade.hidden = false; mad.style.visibility = "hidden"; ha.style.visibility = ""; void an((u) => -1.12 * A * Math.cos(u * 6.28) * (1 - .5 * u), 2400); cue("relic"); await m.go(560, (u) => [mix(x, 1600, u), mix(y, 742, u) - 260 * 4 * u * (1 - u), mix(240, 270, u), 360 * u]); }
    cue("hop"); X.bits(1600, 740, "leaf", 10, 180); m.face("chip"); void run(mk, wave(20, (u) => ({ transform: `translate(10px, ${-Math.abs(Math.sin(u * 18.8)) * 50}px) rotate(${Math.sin(u * 18.8) * 8}deg)` })), 1700, { iterations: 3 }); await X.second();
  },
};
