// The cut scenes of Uphill Battle (Kevin 2026-12-29: "more artistic style ones like the welcome to greedwich scenes with the scene sort of in the middle of the screen", "a more daytime up in the
// mountains background", "i want each character to have a different" signature). Between questions a painted scene comes up with some of the climbers in it: they look at each other, one turns to us,
// their comment comes up beside the scene and they sign it. About 8 seconds; any press skips. What is in each, and the comments: data/slopelines.js. The pictures (brand/slope/scenes/) are made by
// tools/slope/scenes_pack.py. The characters are pictures turned 7 degrees at a time, lit to match on a canvas. What moves uses opacity and transform only. Greedwich's version: lib/capcuts.js.
import { h, sleep, shuffle } from "./util.js";
import { iconFor, ICONS } from "./players.js";
import { AVATAR_BY_ID, AVATARS } from "../data/avatars.js";
import { SCENE, OWN } from "../data/slopelines.js";
import { play as sound } from "./fx.js";
import { preload } from "./samples.js";

const DIR = "/brand/slope/scenes/", PW = 2048, PH = 1360, FW = 600, FH = 686, calm = matchMedia("(prefers-reduced-motion: reduce)");
export const SCENES = Object.keys(SCENE);
const ease = (a, b, t) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const rnd = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); };
const image = (src) => { const i = new Image(); i.src = src; return i; };
const turns = (a) => { const n = []; for (let v = Math.abs(a); v >= 0; v -= 7) n.push(v && v * Math.sign(a)); return n; };
const frame = (pic, face, a) => `${DIR}chips/${pic}${face && pic !== "tony" ? "-" + face : ""}${a < 0 ? "-l" : "-"}${Math.abs(a)}.webp`; // Bony Tony's jaw is always shut, he has one face

let deck = [], spoke = []; const told = new Set(); // no scene twice until all have been seen, no comment twice until they have all been told, and everybody gets a turn at speaking
/** Who is in it, the one who speaks first. Empty places are filled with other characters. */
function castFor(people, seats) {
  const seen = new Set(), all = []; for (const p of shuffle(people)) { const icon = AVATAR_BY_ID[p.icon] ? p.icon : iconFor(p); if (AVATAR_BY_ID[icon] && !seen.has(icon)) { seen.add(icon); all.push(icon); } }
  if (all.length && all.every((i) => spoke.includes(i))) spoke = spoke.filter((i) => !all.includes(i));
  all.sort((a, b) => spoke.includes(a) - spoke.includes(b)); if (all[0]) spoke.push(all[0]);
  for (const { id } of shuffle(ICONS)) { if (all.length >= seats) break; if (!seen.has(id) && AVATAR_BY_ID[id]) all.push(id); }
  return all.slice(0, seats);
}
function lineFor(name, icon) {
  if (OWN[icon] && !told.has(icon) && Math.random() < .3) { told.add(icon); return OWN[icon]; }
  const l = SCENE[name].lines; if (l.every((_, i) => told.has(name + i))) l.forEach((_, i) => told.delete(name + i));
  const at = shuffle(l.map((_, i) => i)).find((i) => !told.has(name + i)); told.add(name + at); return l[at];
}

/** One character in the light of the place, with whatever is under water faded away. */
function lit(img, S, [, , y, w]) {
  const c = document.createElement("canvas"); c.width = FW; c.height = FH; const x = c.getContext("2d"); if (S.lift) x.filter = "brightness(1.2) saturate(1.06)"; x.drawImage(img, 0, 0, FW, FH); x.filter = "none";
  x.globalCompositeOperation = "multiply"; const g = x.createLinearGradient(0, 0, 0, FH); S.tint.forEach(([at, col]) => g.addColorStop(at, col)); x.fillStyle = g; x.fillRect(0, 0, FW, FH);
  x.globalCompositeOperation = "destination-in"; x.drawImage(img, 0, 0, FW, FH);
  if (S.water) { // the front of the chip is round, so it goes a little deeper in the middle
    const k = FW / w, line = (S.water - (y - w * 823 / 720 * .857)) * k, m = document.createElement("canvas"); m.width = FW; m.height = FH; const q = m.getContext("2d"), f = q.createLinearGradient(0, line - 30 * k, 0, line - 4 * k);
    f.addColorStop(0, "#000"); f.addColorStop(1, "rgba(0,0,0,0)"); q.fillStyle = f; q.fillRect(0, 0, FW, FH); q.fillStyle = "#000"; q.beginPath(); q.ellipse(FW / 2, line - 6 * k, FW * .2, 18 * k, 0, 0, 7); q.fill(); x.drawImage(m, 0, 0); m.width = 0;
  }
  return c;
}

/** Gets the next scene ready for these players: { play(mountain), drop() }. name, cast (character ids) and line: to choose it yourself. */
export function sceneFor(people, name = "", cast = null, line = "") {
  if (!name) { if (!deck.length) deck = shuffle(SCENES); name = deck.pop(); }
  const S = SCENE[name]; cast ||= castFor(people, S.cast.length); line ||= lineFor(name, cast[0]);
  const pics = cast.map((id) => AVATAR_BY_ID[id].pic), got = { bg: image(`${DIR}bg-${S.bg}.webp`), paint: image(`${DIR}${name}.webp`), sign: image(`/brand/signatures/${pics[0]}.svg`), chips: S.cast.map(([a], i) => (i ? [a] : turns(a)).map((v) => image(frame(pics[i], S.face, v)))) };
  void preload([`ub-${name}`]);
  const list = [got.bg, got.paint, got.sign, ...got.chips.flat()], all = Promise.all([...list.map((i) => i.decode()), document.fonts.load('50px "Alfa Slab One"')]).then(() => true, () => false);
  const drop = () => list.forEach((i) => { i.src = ""; });
  return { name, cast, line, drop, async play(mountain) {
    const host = h("div", { class: "uc-host" }); host.style.left = getComputedStyle(document.body).paddingLeft; mountain.after(host); // the whole screen, whatever its shape
    try { return await Promise.race([all, sleep(2500).then(() => false)]) && host.isConnected ? await show(host, S, name, got, line, AVATAR_BY_ID[cast[0]].n) : false; } finally { host.remove(); drop(); }
  } };
}

async function show(host, S, name, got, line, who) {
  // the stage: 1920 x 1080 with the comment beside the scene, or 1080 x 1500 with it underneath on an upright screen. The mountains behind fill whatever shape the screen is
  const tall = host.clientWidth < host.clientHeight * .95, SW = tall ? 1080 : 1920, SH = tall ? 1500 : 1080, W = 960, Z = W / PW, H = PH * Z, L = tall ? 60 : S.side > 0 ? 190 : SW - 190 - W, T = tall ? 230 : 205, cx = tall ? 540 : S.side > 0 ? (L + W + 1880) / 2 : (40 + L) / 2;
  const px = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v + "px"])), el = (cls, style, ...kids) => h("div", { class: cls, style }, ...kids);
  got.bg.className = "uc-bg"; got.paint.className = "uc-paint"; got.bg.alt = got.paint.alt = ""; got.sign.className = "uc-sign"; got.sign.alt = who;
  const set = el("uc-sc", px({ left: L, top: T, width: PW, height: PH }), got.paint), men = [];
  S.cast.map((c, i) => [c, i]).reverse().forEach(([c, i]) => {
    const [, x, y, w] = c, hh = w * 823 / 720, looks = got.chips[i].map((p) => lit(p, S, c)), chip = el("uc-chip", px({ left: x - w / 2, top: y - hh * .857, width: w, height: hh }), ...looks);
    if (S.shadow) set.append(h("i", { class: "uc-shade", style: px({ left: x - w * .25, top: y - w * .045, width: w * .5, height: w * .09 }) })); set.append(chip);
    if (S.water) set.append(h("i", { class: "uc-foam", style: px({ left: x - w * .46, top: S.water - 20, width: w * .92, height: 46 }) })); men.push({ chip, looks, talks: !i, i });
  });
  if (S.front) { const f = h("img", { class: "uc-paint", src: got.paint.src, alt: "", decoding: "sync" }); f.style.clipPath = `polygon(${S.front})`; set.append(f); }
  const words = [], say = h("p"); line.split(" ").forEach((w) => { if (w === "|") return say.append(h("br")); const q = h("span", { "data-t": w }, w); words.push(q); say.append(q, " "); });
  const note = el("uc-say", px({ left: cx - 320, top: 0 }), say, got.sign), title = el("uc-ti", px({ left: L + W / 2 - 540, top: T + H + 57 }), h("span", { "data-t": S.title }, S.title)); note.setAttribute("role", "status");
  const stage = el("uc-st", px({ width: SW, height: SH }), ...(S.bg === "valley" ? [] : [el("uc-mist", px({ left: L + W / 2 - 760, top: T + H / 2 - 520 })), el("uc-dusk", px({ left: cx - 500, top: (tall ? 1110 : 500) - 360 }))]), set, title, note);
  const air = h("canvas", { class: "uc-air" }), box = el("uc", {}, got.bg, stage, air), a = air.getContext("2d"); box.dataset.scene = name; let k = 1, ox = 0, oy = 0, aw = 0, ah = 0;
  const fit = () => { const w = host.clientWidth, hh = host.clientHeight; k = Math.min(w / SW, hh / SH); ox = (w - SW * k) / 2; oy = (hh - SH * k) / 2; stage.style.transform = `translate(${ox}px, ${oy}px) scale(${k})`; aw = air.width = Math.round(w / 1.5); ah = air.height = Math.round(hh / 1.5); };
  host.append(box); fit(); note.style.top = (tall ? 1110 : T + H / 2) - note.offsetHeight / 2 + "px"; window.addEventListener("resize", fit);

  const LONG = 8 + Math.max(0, words.length - 9) * .16, moving = !calm.matches; let wet = -1;
  function weather(t, o) { // snow over everything, steam and glints on the scene: 30 times a second
    if (!moving || t - wet < 1 / 32) return; wet = t; a.setTransform(1, 0, 0, 1, 0, 0); a.clearRect(0, 0, aw, ah); a.fillStyle = "#fff"; const u = ah / 1080;
    for (let i = 0; i < 70; i++) { const z = .4 + rnd(i + 7) * .9; a.globalAlpha = .5 * z; a.beginPath(); a.arc((rnd(i + 50) * 1.02 * aw + Math.sin(t * .8 + i) * 22 * z * u), ((rnd(i) * 1100 + t * 70 * z) % 1100 - 10) * u, (1.2 + 2.6 * z) * u, 0, 7); a.fill(); }
    const q = k / 1.5; a.setTransform(q * Z, 0, 0, q * Z, (ox + L * k) / 1.5, (oy + T * k) / 1.5);
    if (S.fx === "steam") for (let i = 0; i < 16; i++) { const p = (rnd(i) + t * .16) % 1, x = 640 + rnd(i + 9) * 840, y = 690 - p * 230, r = 60 + p * 70, g = a.createRadialGradient(x, y, 0, x, y, r); a.globalAlpha = o * Math.sin(p * Math.PI) * .2; g.addColorStop(0, "#eef6ff"); g.addColorStop(1, "rgba(238,246,255,0)"); a.fillStyle = g; a.fillRect(x - r, y - r, 2 * r, 2 * r); }
    a.fillStyle = "#fffbe8"; S.shine.forEach(([x, y], i) => { a.globalAlpha = o * Math.max(0, Math.sin(t * 2.2 + i * 2.3)) ** 6; for (const [rx, ry] of [[28, 2.6], [2.6, 28]]) { a.beginPath(); a.ellipse(x, y, rx, ry, 0, 0, 7); a.fill(); } });
  }
  function draw(t) {
    const inn = ease(0, .5, t), out = 1 - ease(LONG - .4, LONG, t), o = inn * out; box.style.opacity = Math.min(1, t / .3) * (1 - ease(LONG - .3, LONG, t));
    set.style.opacity = o; set.style.transform = `translate(${(1 - inn) * W * .02}px, ${(1 - inn) * 20}px) scale(${Z * (.96 + .04 * inn)})`; title.style.opacity = ease(.3, .8, t) * out; note.style.opacity = out;
    men.forEach(({ chip, looks, talks, i }) => {
      const talk = talks && moving && t > 2.3 && t < 5 ? Math.abs(Math.sin(t * 9)) * .022 : 0, b = moving ? Math.sin(t * 2.1 + i * 1.7) : 0, f = Math.round(ease(1.5, 2.1, t) * (looks.length - 1));
      chip.style.transform = `translateY(${b * 5}px) rotate(${b * 1.1 + (S.lean || 0)}deg) scale(${1 - talk * .5}, ${1 + talk})`; looks.forEach((c, j) => { c.style.visibility = j === f ? "visible" : "hidden"; });
    });
    words.forEach((w, i) => { const v = ease(2.3 + i * .16, 2.55 + i * .16, t); w.style.opacity = v; w.style.transform = `translateY(${(1 - v) * 16}px)`; });
    const w0 = 2.55 + words.length * .16; got.sign.style.clipPath = `inset(-20% ${100 - ease(w0, w0 + .8, t) * 100}% -20% 0)`; weather(t, o);
  }
  draw(0); const hush = sound(`ub-${name}`);
  return new Promise((done) => {
    const t0 = performance.now(); let from = 0, over = false;
    const stop = () => { if (over) return; over = true; window.removeEventListener("resize", fit); window.removeEventListener("keydown", key, true); window.removeEventListener("gamesroom:leave", stop); hush?.(); box.remove(); box.querySelectorAll("canvas").forEach((c) => { c.width = 0; }); done(true); };
    const now = () => (performance.now() - t0) / 1000 + from, skip = () => { if (now() > .6 && now() < LONG - .4) { from += LONG - .4 - now(); hush?.(); } };
    const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); skip(); } };
    box.addEventListener("click", (e) => { e.stopPropagation(); skip(); }); window.addEventListener("keydown", key, true); window.addEventListener("gamesroom:leave", stop);
    const step = () => { if (over) return; const t = Math.max(0, now()); if (t >= LONG || !box.isConnected) return stop(); draw(t); requestAnimationFrame(step); };
    setTimeout(stop, LONG * 1000 + 900); step();
  });
}
/** Everybody who can turn up in a scene (tests/slope.mjs). */
export const CAST = AVATARS.map((a) => a.id);
