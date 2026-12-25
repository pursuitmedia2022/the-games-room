// Five Dice's two films (Kevin 2026-12-26: "Lets get an intro video setting the scene of someone wanted... you create the story" and "2. The getaway" for the win).
// TACHE_FILM, before the first game: somebody steals the Sheriff's moustache in the night, so he puts up everybody's face for two dollars each. They are insulted.
// Two dollars?! So they roll for who gets the biggest bounty. The horse at the door has a new moustache. rideFilm(best, top), for the winner: they ride that horse
// into the sunset with the whole town falling out of the saloon behind them. Both star the chips of whoever is playing. lib/film.js plays them; the voices, the
// effects and the song are one soundtrack each (tools/sounds/fivedicefilm.py), and the pictures come from tools/five-dice/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/five-dice/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 24.3, C = 19; // S, C: when the song starts in the intro, and its last chorus in the ride. The scenes after it land on the word being sung.
const FACE = "Smokum", SANS = '"Open Sans"', DIR = "/brand/five-dice/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...["bed", "mirror", "street", "desert", "wall", "doorl", "doorr", "sheriff0", "sheriff1", "sheriff2", "sheriff3", "horse", "tache", "run0", "run1"].map((n) => `film/${n}`), "saloon", "poster", "in6", "in5", "up6-rest"];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const TACHE_FILM = { label: "The Five Dice intro film", song: "stolentache", length: S + 25.3, video: DIR + "film/intro.mp4", busy: S + 11.5, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };
/** The winner's film. best = the players who won, top = their bounty (0 = say no names or money, for the slow TVs' copy, which is the same whoever wins). */
export const rideFilm = (best, top) => ({ label: "The winner's film", song: "getawayride", length: C + 12.6, video: DIR + "film/win.mp4", busy: 12, load,
  make: async (ctx, players) => ride(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), Math.min(8, best.length), top) });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI, exp } = Math;
const dollars = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = 0.35) => { X.fillStyle = `rgba(20,8,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.13, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** A picture by its middle, w wide. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  const wall = (n) => X.drawImage(PICS[n], 0, 0, W, H);
  const saloon = () => X.drawImage(PICS.saloon, -215, -180, 2030, 1260);
  /** The Sheriff: 0 smug, 1 screaming, 2 furious, 3 overjoyed. x, y = the middle of the chip. tache: he has his moustache on. */
  const sheriff = (mood, x, y, d, o = {}) => at(x, y, () => { const k = d / 418; X.drawImage(PICS[`sheriff${mood}`], -245 * k, -386 * k, 490 * k, 605 * k); if (o.tache) put("tache", 0, -14 * k, 400 * k); }, o);
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.fillStyle = `rgba(255,226,150,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  // Smokum has no readable digits, so anything with a number in it is Open Sans
  const letters = (g, size, text = "") => { g.font = /\d/.test(text) ? `800 ${size * 0.8}px ${SANS}` : `400 ${size}px ${FACE}, serif`; g.letterSpacing = `${size * 0.03}px`; g.textAlign = "center"; g.textBaseline = "middle"; };
  /** The biggest size up to `size` at which the words are no wider than w. */
  const fits = (text, size, w) => { letters(X, size, text); const m = Math.max(...text.split("\n").map((s) => X.measureText(s).width)); return m > w ? size * w / m : size; };
  /** What somebody says or the song sings, in big letters with a dark edge. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = "#fff3da" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22));
    X.save(); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(X, size, text); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.02; X.strokeStyle = "rgba(24,8,2,.4)"; X.lineWidth = size * 0.28; X.strokeText(s, 0, v + 4); X.strokeStyle = "rgba(34,12,4,.96)"; X.lineWidth = size * 0.16; X.strokeText(s, 0, v + 1); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  /** The same, but it stays put while the camera moves. */
  const flat = (...a) => { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); say(...a); X.restore(); };
  const sheets = {}; // the posters, without the money
  /** A wanted poster by its middle, w wide. who: a player, or a picture's name. tache: somebody has drawn a moustache on it. */
  const poster = (who, x, y, w, { sum = null, word = "WANTED", red = false, tache = false, ...o } = {}) => {
    const key = `${who}${word}${red}${tache}`, c = (sheets[key] ||= (() => { const [c, g] = sheet(480, 580); g.drawImage(PICS.poster, 0, 0, 480, 580); const s = word.length > 7 ? 70 : 92; letters(g, s, word); g.fillStyle = red ? "#b3261a" : "#3a1c0b"; g.fillText(word, 240, 122); g.fillRect(70, 166, 340, 5);
      if (who === "horse") { const p = PICS.horse; g.drawImage(p, 80, 176, 320, 320 * p.height / p.width); g.fillRect(150, 444, 180, 4); } else { g.drawImage(stars[who].chip, 240 - 176 * 0.72, 322 - 176 * 0.83, 176 * 1.44, 176 * 1.5); if (tache) { const p = PICS.tache; g.drawImage(p, 148, 316, 184, 184 * p.height / p.width); } } return c; })());
    at(x, y, () => { const h = w * 580 / 480; X.fillStyle = "rgba(14,4,0,.4)"; X.fillRect(-w * 0.45 + w * 0.02, -h * 0.45 + w * 0.05, w * 0.92, h * 0.92); X.drawImage(c, -w / 2, -h / 2, w, h); if (sum != null) { X.font = `800 ${w * 0.17}px ${SANS}`; X.letterSpacing = "0px"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = red ? "#b3261a" : "#3a1c0b"; X.fillText(typeof sum === "number" ? dollars(sum) : sum, 0, h * 0.325); } }, o);
  };
  /** A rolling die: u = 0 to 1 through its roll, landing on n. */
  const die = (n, u, x, y, w) => { const f = clamp(Math.floor(u * 24), 0, 23); X.drawImage(PICS[`in${n}`], (f % 6) * 236, Math.floor(f / 6) * 236, 236, 236, x - w / 2, y - w / 2, w, w); };
  const dust = (x, y, r, a, seed = 0, n = 7) => { for (let i = 0; i < n; i++) { glow(x + (noise(i * 3 + seed) - 0.5) * r * 2.4, y - noise(i * 7 + seed) * r * 0.8, r * (0.55 + noise(i * 5 + seed) * 0.6), "240,204,150", clamp(a * (0.6 + noise(i + seed) * 0.5))); } };
  /** The horse at full gallop to the right, with everyone in `riders` on its back. x, y = its middle, w = how long it is. */
  const gallop = (T, x, y, w, riders, o = {}) => { const k = w / 1010, step = T * 3.4, bob = abs(sin(step * PI)) * 26 * k; at(x, y - bob, () => { put(`run${Math.floor(step) & 1}`, 0, 0, w, { sx: -1 }); const n = riders.length, d = 290 * k * (n > 1 ? 0.8 : 1); riders.forEach((i, r) => { const row = Math.floor(r / 2), side = n > 1 && !(n % 2 && r === n - 1) ? (r % 2 ? 0.46 : -0.46) : 0; chip(i, -40 * k + side * d, -(82 + 118) * k - row * d * 0.86 - abs(sin(step * PI + 0.5)) * 22 * k, d, { turn: sin(step * PI) * 0.07 }); }); }, { turn: sin(step * PI * 1.0) * 0.035, ...o }); };
  /** The saloon doorway from inside, looking out at the sunset. behind() draws what is standing outside. open: each door, -1 to 1. */
  const doorway = (T, behind, open = [0, 0]) => { X.save(); X.beginPath(); X.rect(455, 20, 690, 750); X.clip(); X.drawImage(PICS.desert, 560, 60, 1120, 900, 400, -80, 800, 860); behind?.(); X.restore(); wall("wall");
    const leaf = (n, hinge, x, a) => { const c = cos(a * 1.35), grow = 1 + sin(a * 1.35) * 0.12; at(hinge, 523, () => X.drawImage(PICS[n], x - hinge, -227, 346, 454), { sx: Math.max(0.12, c), sy: grow }); }; leaf("doorl", 456, 450, open[0]); leaf("doorr", 1138, 797, open[1]); };
  const flap = (t) => (t < 0 ? 0 : exp(-t * 1.7) * cos(t * 7)); // a swing door let go
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1c0e07"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { X, at, camera, shake, shadow, chip, put, wall, saloon, sheriff, glow, rays, letters, fits, say, flat, poster, die, dust, gallop, doorway, flap, reel };
}

/* ---------- before the game: who stole the Sheriff's moustache? ---------- */
export function intro(X, stars) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, wall, saloon, sheriff, glow, rays, say, flat, poster, die, dust, doorway, flap } = k;
  const all = [...stars.keys()], TILT = [-0.03, 0.02, -0.015, 0.035, 0.025, -0.03, 0.015, -0.02];
  const thief = (() => { const p = PICS.horse, [c, g] = sheet(p.width, p.height); g.filter = "blur(5px)"; g.beginPath(); g.rect(116, 0, 278, 480); g.clip(); g.drawImage(p, 0, 0); g.filter = "none"; g.globalCompositeOperation = "source-in"; g.fillStyle = "#05070f"; g.fillRect(0, 0, 600, 480); return c; })();

  function night(T) { // 0 to 8.6: somebody is in the room
    const pull = clamp((T - 7.0) / 0.55), gone = T - 7.55, near = ease((T - 3.8) / 3); camera(lerp(800, 640, near), lerp(450, 440, near), lerp(1.02, 1.2, near)); wall("bed");
    const up = ease((T - 4.3) / 1.5), lean = ease((T - 6.2) / 0.7), off = easeIn((T - 7.7) / 0.7); X.save(); X.globalCompositeOperation = "screen"; glow(930, 300, 420, "88,128,214", 0.6 * up * (1 - off)); X.restore(); X.save(); X.beginPath(); X.moveTo(610, -100); X.lineTo(1190, -100); X.lineTo(1190, 610); X.lineTo(880, 590); X.lineTo(690, 520); X.lineTo(610, 380); X.clip(); X.globalAlpha = 0.8; at(lerp(1010, 830, lean) + off * 700, lerp(760, 330, up), () => X.drawImage(thief, -330, -280, 660, 558), { turn: -0.12 * lean + sin(T * 3) * 0.015 }); X.restore();
    if (T > 7.72 && T < 8.5) dust(1000 + (T - 7.7) * 400, 560, 60, 0.35, 4);
    const snore = sin(T * 2.6), x = 487, y = 478; if (gone < 0) at(x + pull * 46, y - snore * 3 - pull * 10, () => put("tache", 0, 0, 236 * (1 + pull * 0.55), { sy: 1 + snore * 0.07 - pull * 0.2 }), { turn: -0.3 + sin(T * 40) * 0.03 * pull });
    else at(lerp(533, 1250, easeOut(gone / 0.55)), lerp(468, 330, easeOut(gone / 0.4)), () => put("tache", 0, 0, 260), { turn: -0.3 + gone * 9 });
    for (let i = 0; i < 3; i++) { const u = (T * 0.32 + i / 3) % 1; X.globalAlpha = sin(u * PI) * 0.85; k.letters(X, 40 + u * 46); X.fillStyle = "#cfe0ff"; X.fillText("Z", 590 + u * 150 + sin(u * 9 + i) * 14, 330 - u * 190); } X.globalAlpha = 1;
    flat("Midnight, in the town of Dusty Gulch", 800, 820, 72, T, 0.5, 3.75); flat("Somebody stole the finest thing\nin the whole West", 800, 790, 72, T, 4.0, 7.45);
  }
  function mirror(T) { // 8.6 to 11.5: good morning, Sheriff
    const s = T - 9.75, cry = s > 0; camera(800, lerp(420, 380, easeOut(s / 0.2)), cry ? 1.22 : 1.03 + (T - 8.6) * 0.02); if (cry) shake(s % 0.44, 13); wall("mirror"); X.save(); X.beginPath(); X.ellipse(796, 328, 291, 291, 0, 0, 7); X.clip();
    if (cry) sheriff(1, 796, 400, 440 + sin(s * 46) * 9, { sy: 1.03 + sin(s * 38) * 0.03 }); else sheriff(0, 796, lerp(760, 405, easeOut((T - 8.6) / 0.35)), 400, { turn: sin(T * 4.4) * 0.09 }); X.fillStyle = "rgba(255,240,214,.07)"; X.beginPath(); X.moveTo(560, 0); X.lineTo(690, 0); X.lineTo(560, 700); X.lineTo(430, 700); X.fill();
    const c = s - 0.75; if (c > 0) { X.strokeStyle = "rgba(255,250,240,.9)"; X.lineWidth = 3; for (let i = 0; i < 9; i++) { const a = i * 0.7 + noise(i), l = 300 * easeOut(c / 0.12); let x = 930, y = 190; X.beginPath(); X.moveTo(x, y); for (let j = 1; j < 5; j++) X.lineTo(x + cos(a + (noise(i * 5 + j) - 0.5) * 0.5) * l * j / 4, y + sin(a + (noise(i * 5 + j) - 0.5) * 0.5) * l * j / 4); X.stroke(); } } X.restore();
    flat("MY MOUSTACHE!", 800, 780, 170, T, 9.8, 11.5, { turn: sin(T * 50) * 0.01 });
  }
  function street(T) { // 11.5 to 16.5: everybody's face goes up
    const yell = T - 14.2, push = ease((T - 14.1) / 0.4); camera(lerp(722, 800, push), lerp(458, 450, push), lerp(1.12, 1, push)); wall("street"); let last = 9;
    all.forEach((i, n) => { const t = T - 11.75 - n * 0.27; if (t < 0) return; last = Math.min(last, t); const z = lerp(2.4, 1, easeIn(t / 0.12)); X.globalAlpha = clamp(t / 0.06); poster(i, 212 + (n % 4) * 160, 170 + (n > 3) * 186, 146, { sum: 2, turn: TILT[n] + exp(-t * 7) * sin(t * 34) * 0.06, sx: z, sy: z }); X.globalAlpha = 1; });
    all.forEach((i, n) => { const x = 150 + n * 118, hop = yell > 0 ? exp(-((yell * 1.2) % 1.3) * 4) * 46 : abs(sin(T * 5 + n)) * 6; shadow(x, 838, 50); chip(i, x, 775 - hop, 116, { turn: yell > 0 ? 0.13 : (n % 2 ? 0.1 : -0.1) + sin(T * 3 + n) * 0.03 }); });
    if (yell > 0) { shake(yell, 14); shadow(1330, 836, 150 * clamp(yell * 5)); const talk = (yell > 0.1 && yell < 1.25) || (yell > 1.4 && yell < 2.2); sheriff(2, 1330, lerp(1300, 660, spring(yell / 0.3)) - (talk ? abs(sin(T * 11)) * 24 : 0), 330, { turn: sin(T * 7) * 0.04 }); }
    flat("By noon, everybody was a suspect", 800, 640, 74, T, 11.65, 14.1); flat("YOU’RE ALL WANTED!", 800, 600, 130, T, 14.3, 15.5); flat("$2 EACH!", 800, 600, 170, T, 15.6, 16.5, { fill: "#ffcf5a" });
  }
  function insulted(T) { // 16.5 to the song: two dollars?!
    const line = T < 18.15 ? 0 : T < 19.9 ? 1 : T < 22.6 ? 2 : 3, t = T - [16.5, 18.15, 19.9, 22.6][line]; X.save();
    if (line === 0) { camera(800, 480, 1.04 + t * 0.02); saloon(); X.fillStyle = "rgba(24,9,2,.3)"; X.fillRect(-300, -300, 2300, 1600); all.forEach((i, n) => { const back = n % 2, x = 170 + n * 180, y = back ? 480 : 640; chip(i, x, y - abs(sin(T * 9 + n * 1.7)) * 30 + (1 - spring((t - n * 0.03) / 0.25)) * 300, back ? 190 : 220, { turn: sin(T * 13 + n) * 0.09 }); }); }
    else if (line === 3) { camera(800, 450, 1.05); shake(t, 22); saloon(); X.fillStyle = "rgba(90,14,4,.4)"; X.fillRect(-300, -300, 2300, 1600); rays(800, 430, T, 0.1); sheriff(2, 800, 480, lerp(300, 520, spring(t / 0.25)) + (t < 1.45 ? abs(sin(T * 12)) * 26 : 0), { turn: sin(T * 9) * 0.03 }); }
    else { camera(800, 450, 1.35); saloon(); X.fillStyle = "rgba(24,9,2,.42)"; X.fillRect(-300, -300, 2300, 1600); const who = all[line % all.length], others = all.filter((i) => i !== who);
      if (line === 2) others.slice(0, 6).forEach((i, n) => { const u = T - 20.9 - n * 0.16, left = n % 2 === 0; if (u > 0) chip(i, 800 + (left ? -1 : 1) * (230 + Math.floor(n / 2) * 105), 640 + (1 - spring(u / 0.25)) * 260 - abs(sin(T * 9 + n)) * 26, 130, { turn: (left ? 1 : -1) * 0.12 }); });
      chip(who, 800, 470 - abs(sin(T * (line === 2 ? 10 : 7))) * 24, lerp(180, 330, spring(t / 0.25)), { turn: sin(T * 6) * 0.08 }); }
    X.restore(); say("TWO DOLLARS?!", 800, 190, 170, T, 16.6, 18.1, { turn: sin(T * 40) * 0.008 }); say("I’m worth at least a hundred!", 800, 800, 96, T, 18.25, 19.85);
    say("IT WAS ME!", 800, 800, 120, T, 19.95, 20.85); say("No, it was me!", 330, 250, 78, T, 21.1, 22.55, { turn: -0.08, fill: "#ffcf5a" }); say("I did it twice!", 1270, 300, 78, T, 21.55, 22.55, { turn: 0.07, fill: "#ffcf5a" }); say("I STOLE IT!", 800, 800, 120, T, 20.9, 22.55); say("FINE! ROLL FOR IT!", 800, 810, 140, T, 22.65, S, { fill: "#ffcf5a" });
  }
  /* ---------- the song: s = seconds into it ---------- */
  function standoff(T, s) { // nobody blinks
    const cut = [0, 0.75, 1.45, 2.05, 2.6].findLastIndex((a) => s >= a), t = s - [0, 0.75, 1.45, 2.05, 2.6][cut]; X.drawImage(PICS.desert, 0, 0, 2240, 960, -500 - s * 30, -150, 2800, 1200); X.fillStyle = "rgba(120,40,8,.25)"; X.fillRect(0, 0, W, H); const z = 1 + t * 0.05, tw = t > 0.35 && t < 0.42 ? 0.985 : 1;
    if (cut === 1) sheriff(2, 800, 560, 1330 * z, { sy: tw }); else if (cut === 4) at(800, 640, () => put("horse", 0, 0, 2450 * z), { turn: sin(T * 9) * 0.012 }); else chip(all[[0, 0, 1, 2][cut]], 800, 520, 1180 * z, { sy: tw, turn: cut === 2 ? -0.05 : 0.03 });
    X.fillStyle = "#1c0e07"; X.fillRect(0, 0, W, 190); X.fillRect(0, 710, W, 190);
  }
  const ROW = (n) => [212 + (n % 4) * 160, 170 + (n > 3) * 186];
  function wallShot(T, s) { // "poster on the wall"
    const u = ease((s - 3.4) / 2.2); camera(lerp(330, 540, u), lerp(240, 290, u), lerp(2.5, 1.7, u)); wall("street"); all.forEach((i, n) => poster(i, ...ROW(n), 146, { sum: 2, turn: TILT[n] + sin(T * 3 + n) * 0.015 })); }
  function twins(T, s) { // "looks a lot like me"
    const t = s - 5.78, who = all[0]; X.save(); camera(470, 300, 1.75); wall("street"); X.restore(); X.fillStyle = "rgba(30,12,3,.35)"; X.fillRect(0, 0, W, H); poster(who, 480, 440, 560, { sum: 2, tache: true, turn: -0.03, sx: lerp(1.3, 1, spring(t / 0.25)), sy: lerp(1.3, 1, spring(t / 0.25)) });
    const nod = sin(T * PI * 2) * 0.07; shadow(1150, 760, 190); chip(who, 1150, lerp(1200, 560, spring(t / 0.35)), 400, { turn: nod }); if (s > 6.9) at(1150 + sin(nod) * 60, 590, () => put("tache", 0, 0, 380 * spring((s - 6.9) / 0.25)), { turn: nod }); say("NOTHING LIKE ME.", 1150, 830, 86, T, S + 7.1, S + 8.15);
  }
  const SPOT = [[352, 700], [500, 690], [648, 702], [796, 690], [944, 700]];
  function table(T, s, from, n) { // the dice come out of the cup
    const t = s - from; SPOT.forEach(([x, y], i) => { const u = clamp((t - (4 - i) * 0.09) / 1.15); if (t < (4 - i) * 0.09) return; const e = 1 - (1 - u) ** 2.3, up = abs(sin(e * PI * 2.4)) * (1 - e) * 130; shadow(lerp(300, x, e), lerp(650, y, e) + 44, 52, 0.3); die(n, u, lerp(300, x, e), lerp(650, y, e) - up, 170); }); }
  function tabletop(T, s) { // "Five little dice on a table top"
    const t = s - 8.1; camera(660, 560, lerp(1.75, 1.5, ease(t / 1.9))); saloon(); all.slice(0, 5).forEach((i, n) => chip(i, 300 + n * 180, 520 + (1 - spring((t - n * 0.06) / 0.3)) * 170 - (t > 1.3 ? abs(sin(s * PI * 2 + n)) * 30 : 0), 130, { turn: sin(T * 5 + n) * 0.08 })); X.save(); X.beginPath(); X.ellipse(430, 830, 690, 250, 0, 0, 7); X.clip(); saloon(); X.restore(); table(T, s, 8.15, 5); }
  function climbing(T, s) { // "ain't leaving 'til I'm wanted": the bounties go up
    const t = Math.max(0, s - 10); camera(505, 306, lerp(1.62, 1.72, t / 5)); saloon(); all.forEach((i, n) => { const x = 236 + (n % 4) * 179, y = 208 + (n > 3) * 196, tick = Math.floor(t * (3 + noise(n) * 2) + n * 0.4), v = 2 + [...Array(tick)].reduce((a, _, j) => a + 6 + Math.floor(noise(n * 13 + j) * 26), 0), u = (t * (3 + noise(n) * 2) + n * 0.4) % 1, hop = exp(-u * 6); poster(i, x, y, 160, { sum: v, turn: TILT[n] + hop * 0.05 * (n % 2 ? 1 : -1), sx: 1 + hop * 0.08, sy: 1 + hop * 0.08 }); });
    flat("NOW WE’RE TALKING!", 800, 838, 88, T, S + 13.1, S + 14.95, { fill: "#ffcf5a" }); }
  function slam(T, s, from, who, two) { // "Wanted! Wanted!"
    const t = s - from; X.save(); camera(800, 450, 1.1); wall("street"); X.restore(); X.fillStyle = "rgba(70,18,4,.55)"; X.fillRect(0, 0, W, H); rays(800, 450, T, 0.13); shake(t, 20); const z = lerp(2.2, 1, easeIn(t / 0.13));
    if (who === "sheriff") sheriff(2, 800, 420, 440, { sx: z, sy: z, turn: sin(T * 10) * 0.05 }); else poster(who, 800, 390, 500, { sum: two ? 212 : 97, turn: two ? 0.06 : -0.06, sx: z, sy: z }); flat("WANTED!", 800, 790, 190, T, S + from + 0.05, S + from + 1.4, { fill: two ? "#ffcf5a" : "#fff3da", turn: two ? 0.02 : -0.02 }); }
  function hail(T, s) { // "let the five dice roll"
    const t = s - 17.15; camera(660, 480, 1.18); saloon(); all.forEach((i, n) => { const x = 130 + n * 152; chip(i, x, 560 - abs(sin(s * PI * 2 + n * 0.8)) * 60, 140, { turn: sin(T * 6 + n) * 0.12 }); }); X.save(); X.beginPath(); X.ellipse(430, 830, 690, 250, 0, 0, 7); X.clip(); saloon(); X.restore(); table(T, s, 17.15, 6); flat("FIVE SIXES!", 800, 130, 150, T, S + 18.35, S + 19.05, { fill: "#ffcf5a" }); }
  function culprit(T, s) { // "there's a price upon my soul"
    const t = s - 20.7, up = spring((s - 21.1) / 0.5), look = s > 22.1 && s < 22.6 ? -20 : s >= 22.6 && s < 23 ? 20 : 0; camera(800, lerp(450, 345, ease((s - 21.6) / 1.2)), lerp(1.02, 1.34, ease((s - 21.6) / 1.2))); const f = flap(t - 0.1) * 0.35; doorway(T, () => put("horse", 800 + look, lerp(700, 222, up) + sin(T * 5) * 4, 430, { turn: sin(T * 3) * 0.025 }), [f, f]);
    if (s < 21.9) all.slice(0, 4).forEach((i, n) => chip(i, [150, 330, 1270, 1450][n], 720 - (s > 21.2 ? exp(-(s - 21.2) * 5) * 70 : 0), 170, { turn: n < 2 ? 0.16 : -0.16 })); }
  function title(T, s) { // the last chord
    const t = s - 23.2; X.drawImage(PICS.desert, 0, 0, 2240, 960, -250, 0, 2100, 900); X.fillStyle = "rgba(60,18,4,.35)"; X.fillRect(0, 0, W, H); rays(800, 438, T, 0.13); poster("horse", 1180, 450, 500, { turn: 0.06 + sin(T * 2) * 0.01, sx: lerp(1.8, 1, spring(t / 0.3)), sy: lerp(1.8, 1, spring(t / 0.3)) }); say("FIVE DICE", 520, 330, 170, T, S + 23.25); say("WANTED!", 520, 520, 230, T, S + 23.6, 1e9, { fill: "#ffcf5a", turn: -0.03 }); }
  const at0 = (fn) => (T) => fn(T, Math.max(0, T - S));
  return k.reel([[0, night], [8.6, mirror], [11.5, street], [16.5, insulted], [S, at0(standoff)], [S + 3.4, at0(wallShot)], [S + 5.78, at0(twins)], [S + 8.1, at0(tabletop)], [S + 10, at0(climbing)], [S + 15.1, at0((T, s) => slam(T, s, 15.1, all[1]))], [S + 16.15, at0((T, s) => slam(T, s, 16.15, all[2], true))], [S + 17.15, at0(hail)],
    [S + 19.1, at0((T, s) => slam(T, s, 19.1, "sheriff"))], [S + 20.1, at0((T, s) => slam(T, s, 20.1, all[0], true))], [S + 20.7, at0(culprit)], [S + 23.2, at0(title)]], S + 25.3);
}

/* ---------- for the winner: the getaway ---------- */
export function ride(X, stars, winners, top) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, wall, saloon, sheriff, glow, rays, say, flat, poster, dust, gallop, doorway, flap } = k;
  const best = [...stars.keys()].slice(0, winners), rest = [...stars.keys()].slice(winners), town = rest.length ? rest : [];
  const names = best.map((i) => stars[i].name.toUpperCase()).join(", ").replace(/, ([^,]*)$/, " AND $1"), you = names === "YOU";

  function mostWanted(T) { // 0 to 4.25: the winner's poster
    camera(800, 450, 1.03 + T * 0.012); saloon(); X.fillStyle = "rgba(28,10,2,.45)"; X.fillRect(-300, -300, 2300, 1600); rays(800, 420, T, 0.12); const n = Math.min(4, winners), w = n === 1 ? 480 : n === 2 ? 420 : 1300 / n, hit = T - 1.95; shake(hit, 18);
    best.slice(0, 4).forEach((i, j) => { const z = lerp(1.9, 1, easeIn((T - 0.1) / 0.16)); poster(i, 800 + (j - (n - 1) / 2) * (w + 24), 400, w, { sum: top ? lerp(0, top, ease((T - 0.5) / 1.3)) : null, word: hit > 0 ? "MOST WANTED" : "WANTED", red: hit > 0, turn: (j % 2 ? 1 : -1) * 0.025 + sin(T * 2 + j) * 0.01, sx: z, sy: z }); }); const line = !top ? "MOST WANTED!" : you ? "YOU’RE MOST WANTED!" : `${names} ${winners > 1 ? "ARE" : "IS"} MOST WANTED!`; flat(line, 800, 800, k.fits(line, 120, 1400), T, 2.05, 1e9, { fill: "#ffcf5a" }); }
  function atTheDoor(T) { // 4.25 to 7.7: time to go
    const out = clamp((T - 4.35) / 1.0), hop = abs(sin(out * PI * 3)) * 60, horse = T - 6.05, s = 330 * Math.min(1, 1.9 / winners); camera(800, lerp(450, 360, ease(horse / 1)), lerp(1.02, 1.2, ease(horse / 1))); const f = T > 4.9 ? flap(T - 4.9) * 0.9 : ease((T - 4.6) / 0.3) * 0.9;
    const them = (y) => best.forEach((i, n) => chip(i, 800 + (n - (winners - 1) / 2) * s * 0.9, y, s * lerp(1, 0.8, out), { turn: sin(T * 8 + n) * 0.08 })); const up = spring(horse / 0.45);
    doorway(T, () => { if (T >= 4.9) { if (horse > 0) put("horse", 800, lerp(760, 246, up) + sin(T * 5) * 4, 380, { turn: sin(T * 4) * 0.03 }); if (horse > 0) best.slice(0, 3).forEach((i, n) => chip(i, 800 + (n - (Math.min(3, winners) - 1) / 2) * 84, lerp(630, 112, up) + sin(T * 5) * 4, winners > 1 ? 88 : 112, { turn: sin(T * 4 + n) * 0.05 })); else them(430 - hop * 0.3); } }, [-f, -f]); if (T < 4.9) them(lerp(690, 520, out) - hop); 
    flat("On the horse that did it", 800, 820, 84, T, 6.4, 7.65); }
  function outrage(T) { // 7.7 to 10.4: the Sheriff works it out
    const t = T - 7.7, big = T > 9.0; camera(800, 450, big ? 1.12 : 1); shake(T - 9.05, 20); saloon(); X.fillStyle = "rgba(60,16,4,.38)"; X.fillRect(-300, -300, 2300, 1600); town.slice(0, 7).forEach((i, n, l) => { const left = n < l.length / 2, x = left ? 190 + n * 128 : 1410 - (l.length - 1 - n) * 128; chip(i, x, 690 - abs(sin(T * 7 + n)) * 24, 140, { turn: left ? 0.16 : -0.16 }); });
    sheriff(1, 800, 500, (big ? 480 : 400) + sin(T * 40) * 6, { turn: sin(T * 9) * 0.05 }); flat("THE HORSE!", 800, 120, 150, T, 7.8, 8.95); flat("IT WAS THE HORSE!", 800, 120, 170, T, 9.05, 10.38, { fill: "#ffcf5a" }); }
  /** The desert going by. */
  const desert = (t, sky = 60, y = -60) => { const w = 2380, h = 1020, x = -((t * sky) % 700); X.drawImage(PICS.desert, x - 40, y, w, h); X.fillStyle = "rgba(255,206,130,.4)"; for (let i = 0; i < 16; i++) { const v = 1500 + noise(i) * 900, px = ((noise(i * 3) * 2200 - t * v) % 2200 + 2200) % 2200 - 300; X.fillRect(px, 690 + noise(i * 7) * 200, 90 + noise(i) * 190, 4); } };
  function flight(T) { // 10.4 to 14.2: hooves
    const t = T - 10.4, x = lerp(-500, 830, easeOut(t / 0.9)) + sin(t * 1.4) * 60; desert(t); for (let i = 0; i < 9; i++) dust(x - 330 - i * 105, 800 - noise(i + Math.floor(T * 7)) * 20, 40 + i * 9, 0.75 - i * 0.07, i + Math.floor(T * 12) * 3, 4); shadow(x, 810, 330, 0.35); gallop(T, x, 590, 860, best); flat("YEE-HAW!", 1240, 150, 150, T, 11.2, 12.6, { turn: 0.06, fill: "#ffcf5a" }); }
  function heap(T) { // 14.2 to 17.3: everybody after them, at once
    const t = T - 14.2, hit = t - 0.35; camera(lerp(930, 860, ease(t)), 500, 1.28); wall("street"); shake(hit, 20); X.fillStyle = "#1c0e07"; X.fillRect(836, 334, 232, 226); for (const s of [-1, 1]) at(952 + s * 116, 440, () => X.drawImage(PICS.street, s < 0 ? 836 : 952, 334, 116, 192, s < 0 ? 0 : -116, -106, 116, 192), { sx: hit < 0 ? 1 : Math.max(0.2, abs(cos(flap(hit) * 1.4))) });
    if (hit > 0) dust(900, 800, 150 * easeOut(hit / 0.6), clamp(1.6 - hit * 0.7), 3, 12); const pile = [[620, 770], [770, 785], [930, 780], [1085, 770], [700, 670], [860, 665], [1010, 670]];
    town.slice(0, 7).forEach((i, n) => { const u = clamp((hit - n * 0.13) / 0.5); if (hit < n * 0.13) return; const [x, y] = pile[n], land = hit - n * 0.13 - 0.5; shadow(x, 842, 60 * u); chip(i, lerp(952, x, u), lerp(470, y, u) - sin(u * PI) * 130 - (land > 0 ? exp(-land * 6) * abs(sin(land * 14)) * 34 : 0), 156, { turn: (1 - u) * -8 + [2.6, -0.5, 1.5, 0.6, -1.7, 3.0, -0.3][n] }); });
    const v = clamp((hit - 1.05) / 0.45); if (hit > 1.05) sheriff(2, lerp(952, 856, v), lerp(470, 560, v) - sin(v * PI) * 170, 190, { turn: (1 - v) * -6 + sin(T * 8) * 0.05 }); flat("GET ’EM!", 380, 170, 140, T, 14.75, 15.75, { turn: -0.06 }); flat("AFTER THAT HORSE!", 800, 120, 130, T, 15.8, 17.28, { fill: "#ffcf5a" }); }
  function chase(T) { // 17.3 to 19: they don't get far
    const t = T - 17.3; desert(t + 5); const x = 1010 + t * 420; for (let i = 0; i < 6; i++) dust(x - 230 - i * 90, 690, 36 + i * 8, 0.6 - i * 0.08, i + Math.floor(T * 12) * 3, 4); shadow(x, 700, 210); gallop(T, x, 560, 560, best); town.slice(0, 6).forEach((i, n) => { const px = 560 - n * 118 - t * 90, py = 740 + (n % 2) * 60; dust(px - 50, py + 60, 30, 0.6, n + Math.floor(T * 10) * 3, 4); chip(i, px, py - abs(sin(T * 12 + n)) * 34, 130, { turn: T * 9 + n }); }); sheriff(1, 640 - t * 50, 640 - abs(sin(T * 12)) * 34, 230, { turn: 0.14 + sin(T * 14) * 0.05 }); flat("COME BACK WITH\nMY MOUSTACHE!", 480, 190, 120, T, 17.4, C); }
  const dark = (() => { const [c, g] = sheet(1010, 1100); return (T) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 1010, 1100); const d = kit(g, stars); d.gallop(T, 505, 800, 900, best); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(58,20,10,.78)"; g.fillRect(0, 0, 1010, 1100); return c; }; })();
  const LOOSE = C + 5.75, LAND = C + 8.0;
  function sunset(T) { // the last chorus: gone
    const t = T - C, u = t / 7, x = lerp(560, 860, u), w = lerp(560, 250, ease(u)), y = lerp(560, 520, u); X.save(); camera(800, 450, 1 + t * 0.012); X.drawImage(PICS.desert, 0, 0, 2240, 960, -250, 0, 2100, 900); X.globalCompositeOperation = "screen"; glow(800, 438, 560, "255,200,100", 0.35 + 0.1 * sin(T * 3)); X.globalCompositeOperation = "source-over"; shadow(x, y + w * 0.27, w * 0.36, 0.3); X.drawImage(dark(T), x - w / 2, y - w * 0.79, w, w * 1.089); X.restore();
    const line = !top ? "OFF INTO THE SUNSET!" : `${names} ${winners > 1 || you ? "RIDE" : "RIDES"} OFF!`; flat(line, 800, 110, k.fits(line, 130, 1400), T, C + 0.15); if (top) flat(winners > 1 ? `${dollars(top)} each` : `${dollars(top)} bounty`, 800, 235, 110, T, C + 1.2, 1e9, { fill: "#ffcf5a" });
    if (T > LOOSE) { const v = clamp((T - LOOSE) / 1.45), e = v * v; at(lerp(x + w * 0.33, 800, e), lerp(y - w * 0.12, 470, e) - sin(v * PI) * 190, () => put("tache", 0, 0, lerp(w * 0.3, 1500, e * e)), { turn: v * 13 }); } }
  function reunion(T) { // the moustache comes home by itself
    const t = T - C - 7.2, on = T > LAND, l = T - LAND; X.save(); camera(800, 470, lerp(1.03, 1.1, ease(l / 2))); if (on) shake(l, 10); wall("street"); X.fillStyle = "rgba(255,120,30,.2)"; X.fillRect(0, 0, W, H); if (on) { rays(800, 520, T, 0.16); }
    town.slice(0, 7).forEach((i, n, a) => { const left = n < a.length / 2, x = left ? 190 + n * 122 : 1410 - (a.length - 1 - n) * 122; shadow(x, 800, 56); chip(i, x, 735 - (on ? abs(sin(T * 8 + n)) * 56 : 0), 136, { turn: on ? sin(T * 8 + n) * 0.12 : left ? 0.1 : -0.1 }); }); shadow(800, 806, 190); const hop = on ? abs(sin(l * 6)) * 22 : 0, bump = on ? exp(-l * 7) * 0.16 : 0;
    if (on) sheriff(3, 800, 590 - hop, 410, { tache: true, turn: sin(l * 4.5) * 0.07, sy: 1 - bump, sx: 1 + bump }); else { sheriff(2, 800, 590, 410, { turn: sin(T * 5) * 0.03 }); const v = clamp(t / 0.78); at(lerp(1500, 800, v), lerp(-160, 576, v * v) - sin(v * PI) * 60, () => put("tache", 0, 0, 392), { turn: (1 - v) * 9 }); } X.restore();
    say("Oh, moustache!", 800, 150, 130, T, LAND + 0.4, LAND + 1.75); say("I missed you so much!", 800, 150, 130, T, LAND + 1.85, 1e9, { fill: "#ffcf5a" }); }
  return k.reel([[0, mostWanted], [4.25, atTheDoor], [7.7, outrage], [10.4, flight], [14.2, heap], [17.3, chase], [C, sunset], [C + 7.2, reunion]], C + 12.6);
}
