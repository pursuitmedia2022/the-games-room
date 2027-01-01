// Five Dice's two films (Kevin's picks 2026-12-29: "yep love all of this"). QUEUE_FILM, before the first game: nobody talks. Everybody is waiting their turn at the bank, very politely. The bell rings, and every
// single one of them pulls up a bandana: they have all come to rob it. Then the last chorus of the song. trainFilm(best, top), for the winner: first class. They leave on the back of a golden train with
// champagne, and the rest of the town hops down the track after them until the corks start flying. Both star the chips of whoever is playing. lib/film.js plays them;
// the sound is one soundtrack each (tools/sounds/fivedicefilm.py), and the pictures come from tools/five-dice/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/five-dice/film.mjs) and its still (tools/films/stills.py).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 4.4, IN = 17.15, LONG = S + 8.18, GO = 3.3, OUT = 15, END = GO + 11.6; // S: when the song starts in the intro, IN seconds into it; GO and OUT: the same for the winner. The scenes after them land on the word being sung.
const FACE = '"Bevan West"', SANS = '"Open Sans"', DIR = "/brand/five-dice/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...["bank", "bars", "gold", "sack", "carriage", "street", "desert", "sheriff0", "sheriff1", "sheriff2"].map((n) => `film/${n}`), "saloon", "poster", "in6", "in5", "up6-rest"];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const QUEUE_FILM = { label: "The Five Dice intro film", song: "thequeue", length: LONG, video: DIR + "film/intro.mp4", busy: 5, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat"])) };
/** The winner's film. best = the players who won, top = their bounty (0 = say no names or money, for the slow TVs' copy, which is the same whoever wins). */
export const trainFilm = (best, top) => ({ label: "The winner's film", song: "firstclass", length: END, video: DIR + "film/win.mp4", busy: 6, load,
  make: async (ctx, players) => train(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))], ["shock"]), Math.min(4, best.length), top) });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI, exp, floor } = Math;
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
  /** The Sheriff: 0 smug, 1 screaming, 2 furious. x, y = the middle of the chip. */
  const sheriff = (mood, x, y, d, o = {}) => at(x, y, () => { const k = d / 550; X.drawImage(PICS[`sheriff${mood}`], -405 * k, -561 * k, 810 * k, 850 * k); }, o);
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.fillStyle = `rgba(255,226,150,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  const letters = (g, size) => { g.font = `400 ${size * .74}px ${FACE}, serif`; g.letterSpacing = "0px"; g.textAlign = "center"; g.textBaseline = "middle"; };
  /** The biggest size up to `size` at which the words are no wider than w. */
  const fits = (text, size, w) => { letters(X, size); const m = Math.max(...text.split("\n").map((s) => X.measureText(s).width)); return m > w ? size * w / m : size; };
  /** What somebody says or the song sings, in big letters with a dark edge. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = "#fff3da" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22));
    X.save(); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(X, size); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.02; X.strokeStyle = "rgba(24,8,2,.4)"; X.lineWidth = size * 0.28; X.strokeText(s, 0, v + 4); X.strokeStyle = "rgba(34,12,4,.96)"; X.lineWidth = size * 0.16; X.strokeText(s, 0, v + 1); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  /** The same, but it stays put while the camera moves. */
  const flat = (...a) => { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); say(...a); X.restore(); };
  const sheets = {}; // the posters, without the money
  /** A bandana over the nose of a chip d wide whose middle is at 0, 0. up: 0 = under the chin, 1 = on. */
  const bandana = (d, up = 1, g = X) => { if (up <= 0) return; g.save(); g.translate(0, d * lerp(.62, .19, spring(up))); g.scale(.93, .8 * clamp(up * 2)); const c = g.createLinearGradient(0, 0, 0, d * .6); c.addColorStop(0, "#d63a26"); c.addColorStop(1, "#8e1c10"); g.fillStyle = c; g.beginPath(); g.moveTo(-d * .41, d * .03); g.quadraticCurveTo(0, d * .15, d * .41, d * .03); g.quadraticCurveTo(d * .36, d * .36, 0, d * .62); g.quadraticCurveTo(-d * .36, d * .36, -d * .41, d * .03); g.fill(); g.strokeStyle = "rgba(60,8,2,.55)"; g.lineWidth = d * .012; g.stroke(); g.fillStyle = "#fff0dc"; for (const [a, b] of [[-.27, .15], [-.09, .19], [.09, .19], [.27, .15], [-.18, .29], [0, .32], [.18, .29], [-.09, .43], [.09, .43]]) { g.beginPath(); g.arc(a * d, b * d, d * .018, 0, 7); g.fill(); } g.restore(); };
  /** One of the players with a bandana on, up as far as `up`. mood: another face, "shock" or "flat". */
  const robber = (i, x, y, d, { up = 1, mood, ...o } = {}) => at(x, y, () => { X.drawImage((mood && stars[i][mood]) || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); bandana(d, up); }, o);
  /** A wanted poster by its middle, w wide. who: a player. mask: with the bandana on. */
  const poster = (who, x, y, w, { sum = null, word = "WANTED", red = false, mask = false, ...o } = {}) => {
    const key = `${who}${word}${red}${mask}`, c = (sheets[key] ||= (() => { const [c, g] = sheet(480, 580); g.drawImage(PICS.poster, 0, 0, 480, 580); g.fillStyle = red ? "#b3261a" : "#3a1c0b"; letters(g, word.length > 7 ? 54 : 92); g.fillText(word, 240, 122); g.fillRect(70, 166, 340, 5); g.drawImage(stars[who].chip, 240 - 176 * 0.72, 322 - 176 * 0.83, 176 * 1.44, 176 * 1.5); if (mask) { g.translate(240, 322); bandana(176, 1, g); } return c; })());
    at(x, y, () => { const h = w * 580 / 480; X.fillStyle = "rgba(14,4,0,.4)"; X.fillRect(-w * 0.45 + w * 0.02, -h * 0.45 + w * 0.05, w * 0.92, h * 0.92); X.drawImage(c, -w / 2, -h / 2, w, h); if (sum != null) { letters(X, w * .19); X.fillStyle = red ? "#b3261a" : "#3a1c0b"; X.fillText(dollars(sum), 0, h * .325); } }, o);
  };
  const coin = (x, y, r, a) => at(x, y, () => { for (const [c, dy, k] of [["#8a5208", r * .14, 1], [cos(a) > 0 ? "#ffd24d" : "#e8a51e", 0, 1], ["#fff0b0", -r * .28, .34]]) { X.fillStyle = c; X.beginPath(); X.arc(k < 1 ? -r * .25 : 0, dy, r * k, 0, 7); X.fill(); } }, { turn: a * .3, sx: Math.max(.14, abs(cos(a))) });
  const note = (x, y, w, a) => at(x, y, () => { X.fillStyle = "#a9b97c"; X.fillRect(-w / 2, -w / 4, w, w / 2); X.strokeStyle = "#44562c"; X.lineWidth = w * .04; X.strokeRect(-w * .44, -w * .19, w * .88, w * .38); X.fillStyle = "#44562c"; X.beginPath(); X.arc(0, 0, w * .13, 0, 7); X.fill(); }, { turn: a * .4, sy: Math.max(.2, abs(cos(a))) });
  /** A rolling die: u = 0 to 1 through its roll, landing on n. */
  const die = (n, u, x, y, w) => { const f = clamp(Math.floor(u * 24), 0, 23); X.drawImage(PICS[`in${n}`], (f % 6) * 236, Math.floor(f / 6) * 236, 236, 236, x - w / 2, y - w / 2, w, w); };
  const dust = (x, y, r, a, seed = 0, n = 7) => { for (let i = 0; i < n; i++) { glow(x + (noise(i * 3 + seed) - 0.5) * r * 2.4, y - noise(i * 7 + seed) * r * 0.8, r * (0.55 + noise(i * 5 + seed) * 0.6), "240,204,150", clamp(a * (0.6 + noise(i + seed) * 0.5))); } };
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, scene] = scenes.slice().reverse().find(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1c0e07"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { X, at, camera, shake, shadow, chip, put, wall, saloon, sheriff, glow, rays, letters, fits, say, flat, robber, poster, coin, note, die, dust, reel };
}

/* ---------- before the game: the queue at the bank ---------- */
export function intro(X, stars) {
  const k = kit(X, stars), { camera, shake, shadow, chip, put, wall, sheriff, glow, rays, say, robber, poster, coin, note, die, dust } = k, all = [...stars.keys()];
  const LINE = [[1170, 706, 208], [968, 666, 192], [775, 620, 177], [600, 575, 163], [433, 533, 150], [275, 500, 138], [140, 470, 126], [28, 446, 116]], BELL = 2.35, UP = 2.75; // the front of the queue first
  /** The bank with everybody in it. up(n): how far up the nth one's bandana is. */
  function queue(T, up, mood, { step = 0, mad = 0, nerves = 0 } = {}) {
    wall("bank"); X.save(); X.beginPath(); X.rect(1288, 190, 292, 164); X.clip(); sheriff(mad ? 1 : 0, 1407 + (mad ? sin(T * 60) * 3 : 0), 322 - (mad ? 8 : 0), 112, { turn: mad ? 0 : sin(T * 1.6) * .05 }); X.restore(); X.drawImage(PICS.bars, 1540 / 1.2, 230 / 1.2, 360 / 1.2, 215 / 1.2);
    [...LINE.keys()].reverse().forEach((n) => { const [x, y, d] = LINE[n], u = clamp(step * 1.7 - n * .1), hop = sin(u * PI) * d * .16, back = (1 - ease(u)) * d * -.34; shadow(x + back, y + d * .52, d * .42); robber(all[n], x + back + sin(T * 50 + n * 2) * nerves, y - hop - abs(sin(T * 2.2 + n)) * 3, d, { up: up(n), mood, turn: sin(T * 1.9 + n * 1.7) * .035 }); }); }
  const none = () => 0;
  function waiting(T) { camera(lerp(620, 800, ease(T / 1.5)), lerp(470, 450, ease(T / 1.5)), lerp(1.3, 1.02, ease(T / 1.5))); queue(T, none, null, { step: clamp((T - .55) / .8) }); } // after you. No, after you
  function bell(T, t) { const z = ease(t / .45); camera(lerp(800, 1096, z), lerp(450, 500, z), lerp(1.02, 1.62, z)); queue(T, none, "flat", { step: 1 }); const g = T - BELL; if (g > 0 && g < .5) for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i - 3) * .38, r = 30 + g * 70; X.strokeStyle = `rgba(255,226,140,${1 - g * 2})`; X.lineWidth = 5; X.beginPath(); X.moveTo(1402 + cos(a) * r, 392 + sin(a) * r); X.lineTo(1402 + cos(a) * (r + 22), 392 + sin(a) * (r + 22)); X.stroke(); } } // ding
  function holdup(T, t) { camera(800, 450, 1.03 + t * .03); shake(t, 18); queue(T, (n) => clamp((t - n * .012) / .2), t > .62 ? "shock" : null, { step: 1, mad: t > .25, nerves: t > .62 ? 2 : 0 }); if (t > .62) LINE.slice(0, 7).forEach(([x, y, d], n) => say("!", x + d * .05, y - d * .98, d * .62, T, UP + .62 + n * .03, S, { fill: "#ffcf5a", turn: (n % 2 ? 1 : -1) * .12 })); }
  /* ---------- the song: s = where it is ---------- */
  function burst(T, s) { // "let the five dice roll"
    const t = s - IN; X.save(); camera(800, 440, lerp(1.32, 1.04, easeOut(t / .5))); shake(t, 26); wall("gold"); glow(760, 260, 620, "255,190,80", .28 + .08 * sin(T * 9));
    const at0 = [[250, 560, 150], [520, 520, 150], [800, 500, 155], [1080, 520, 150], [1350, 560, 150], [390, 700, 175], [800, 690, 185], [1210, 700, 175]]; all.forEach((i, n) => { const [x, y, d] = at0[n], u = clamp((t - .05 - n * .03) / .3); if (t < .05 + n * .03) return; const hop = abs(sin(s * PI * 2 + n * .9)) * 60; shadow(x, y + d * .5, d * .4, .4); robber(i, lerp(800, x, u), lerp(300, y, u) - hop - sin(u * PI) * 160, d * lerp(.5, 1, u), { turn: sin(s * PI * 2 + n) * .12 }); });
    for (let i = 0; i < 46; i++) { const c = (t * .62 + noise(i)) % 1, q = c * 1.7, x = 800 + (noise(i + 4) - .5) * 1500 * q, y = 420 - (560 + noise(i + 7) * 420) * q + 760 * q * q; (i % 4 ? coin : note)(x, y, i % 4 ? 13 + noise(i + 2) * 11 : 74, T * 8 + i); }
    all.slice(0, 5).forEach((_, i) => { const u = clamp((t - .12 - i * .07) / 1.35), e = 1 - (1 - u) ** 2.3, x = lerp(800, 330 + i * 235, e), y = lerp(330, 800, e), w = lerp(80, 250, e); if (t > .12 + i * .07) { shadow(x, y + w * .3, w * .32, .45); die(6, u, x, y - abs(sin(e * PI * 2.4)) * (1 - e) * 230, w); } }); X.restore(); if (t < .4) { X.fillStyle = `rgba(255,236,190,${1 - t / .4})`; X.fillRect(0, 0, W, H); } }
  function slam(T, s, from, who) { // "Wanted! Wanted!"
    const t = s - from, z = lerp(2.2, 1, easeIn(t / .13)); X.save(); camera(800, 450, 1.1); wall("street"); X.restore(); X.fillStyle = "rgba(70,18,4,.55)"; X.fillRect(0, 0, W, H); rays(800, 450, T, .13); shake(t, 20);
    if (who.length === 1) poster(all[0], 800, 450, 640, { mask: true, turn: -.05, sx: z, sy: z }); else who.forEach((i, n) => { const u = clamp((t - n * .035) / .12), q = lerp(2.2, 1, easeIn(u)); if (u > 0) poster(i, 235 + (n % 4) * 377, 240 + floor(n / 4) * 425, 340, { mask: true, turn: (n % 2 ? 1 : -1) * .045, sx: q, sy: q }); }); }
  function away(T, s) { // "there's a price upon my soul"
    const t = s - 20.7; X.drawImage(PICS.desert, -40 - (t * 170) % 700, -60, 2380, 1020); X.fillStyle = "rgba(255,206,130,.4)"; for (let i = 0; i < 14; i++) { const v = 1500 + noise(i) * 900; X.fillRect(((noise(i * 3) * 2200 - t * v) % 2200 + 2200) % 2200 - 300, 690 + noise(i * 7) * 200, 90 + noise(i) * 190, 4); }
    const run = (x, y, d, n, fn) => { const h = abs(sin(t * 10 + n * 1.3)) * d * .5; for (let i = 0; i < 3; i++) dust(x - d * .6 - i * d * .45, y + d * .45, d * .24, .5 - i * .13, n + i + floor(T * 12) * 3, 3); shadow(x, y + d * .52, d * .42); fn(x, y - h, .14 + sin(t * 10 + n) * .06); };
    const lead = lerp(-500, 0, easeOut(t / .9)) + t * 60; [...all.keys()].reverse().forEach((n) => { const back = n % 2, x = 1290 - n * 128 + lead, d = back ? 138 : 168; run(x, back ? 640 : 742, d, n, (px, py, a) => { put("sack", px - d * .52, py + d * .08, d * .72, { turn: -.35 + a }); robber(all[n], px, py, d, { turn: a }); if (noise(n + floor(T * 5)) > .45) note(px - d * (1 + (T * 3 + n) % 1.3), py - d * .3, 54, T * 7 + n); }); });
    const c = lerp(-300, 178, easeOut((t - .5) / .7)); if (t > .5) run(c, 742, 200, 3, (x, y, a) => sheriff(2, x, y, 200, { turn: a })); }
  function title(T, s) { // the last chord
    const t = s - 23.2, z = lerp(1.8, 1, spring(t / .3)); X.drawImage(PICS.desert, -250, 0, 2100, 900); X.fillStyle = "rgba(60,18,4,.35)"; X.fillRect(0, 0, W, H); rays(800, 438, T, .13); poster(all[0], 1190, 450, 500, { mask: true, turn: .06 + sin(T * 2) * .01, sx: z, sy: z }); const at0 = T - t; say("FIVE DICE", 520, 340, 165, T, at0 + .05); say("WANTED!", 520, 520, 215, T, at0 + .35, 1e9, { fill: "#ffcf5a", turn: -.03 }); }
  const sung = (fn) => (T) => fn(T, T - S + IN), when = (s) => S + s - IN;
  return k.reel([[0, waiting], [1.75, bell], [UP, holdup], [S, sung(burst)], [when(19.1), sung((T, s) => slam(T, s, 19.1, [all[0]]))], [when(20.1), sung((T, s) => slam(T, s, 20.1, all))], [when(20.7), sung(away)], [when(23.2), sung(title)]], LONG);
}

/* ---------- for the winner: first class ---------- */
export function train(X, stars, winners, top) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, saloon, sheriff, glow, rays, flat, poster, coin, note, dust } = k;
  const best = [...stars.keys()].slice(0, winners), rest = [...stars.keys()].slice(winners);
  const names = best.map((i) => stars[i].name.toUpperCase()).join(", ").replace(/, ([^,]*)$/, " AND $1"), you = names === "YOU", many = winners > 1;
  function mostWanted(T) { // the winner's poster
    camera(800, 450, 1.03 + T * .012); saloon(); X.fillStyle = "rgba(28,10,2,.45)"; X.fillRect(-300, -300, 2300, 1600); rays(800, 420, T, .12); const w = winners === 1 ? 480 : winners === 2 ? 420 : 1300 / winners, hit = T - 1.55; shake(hit, 18);
    best.forEach((i, j) => { const z = lerp(1.9, 1, easeIn((T - .1) / .16)); poster(i, 800 + (j - (winners - 1) / 2) * (w + 24), 400, w, { sum: top ? lerp(0, top, ease((T - .4) / 1.05)) : null, word: hit > 0 ? "MOST WANTED" : "WANTED", red: hit > 0, turn: (j % 2 ? 1 : -1) * .025 + sin(T * 2 + j) * .01, sx: z, sy: z }); });
    const line = !top ? "MOST WANTED!" : you ? "YOU’RE MOST WANTED!" : `${names} ${many ? "ARE" : "IS"} MOST WANTED!`; flat(line, 800, 800, k.fits(line, 115, 1400), T, 1.65, 1e9, { fill: "#ffcf5a" }); }
  /** The back of the train, going away over the canyon with us right behind it. dance: how lively they are on the balcony. */
  const VX = 905, VY = 640;
  function carriage(T, dance = 1) {
    const rx = sin(T * 23) * 1.6, ry = abs(sin(T * 13)) * 3; X.drawImage(PICS.carriage, rx, ry, W, H); const n = winners, d = n > 2 ? 104 : n > 1 ? 132 : 162; X.save(); X.translate(rx, ry); glow(1096, 330, 210, "255,206,120", .25 + .06 * sin(T * 5)); best.forEach((i, j) => chip(i, 1096 + (j - (n - 1) / 2) * d * .82, 356 + (162 - d) * .5 - abs(sin(T * 6.4 + j)) * 22 * dance, d, { turn: sin(T * 6.4 + j) * .1 * dance })); X.drawImage(PICS.carriage, 842 * 1.2, 434 * 1.2, 560 * 1.2, 100 * 1.2, 842, 434, 560, 100); X.restore();
    for (let i = 0; i < 16; i++) { const c = (T * .7 + i / 16) % 1; glow(800 - c * 330 + sin(i * 3) * 16, 100 - c * 60, 26 + 90 * c, "255,226,206", .3 * (1 - c)); } // steam
    for (let i = 0; i < 40; i++) { const c = ((T * 1.5 + noise(i)) % 1) ** 2, a = lerp(.12, PI * .98, noise(i + 9)), r0 = 60 + c * 900, r1 = r0 + 20 + c * 190, sy = .55; X.strokeStyle = `rgba(255,214,150,${.5 * c})`; X.lineWidth = 1 + c * 5; X.beginPath(); X.moveTo(VX + cos(a) * r0, VY + sin(a) * r0 * sy); X.lineTo(VX + cos(a) * r1, VY + sin(a) * r1 * sy); X.stroke(); } // the ground rushing by
  }
  const loot = (T, n = 26, x0 = 1150, y0 = 560) => { for (let i = 0; i < n; i++) { const c = ((T * .55 + noise(i)) % 1), a = lerp(-.5, 2.7, noise(i + 5)), r = c * c * 1100; (i % 3 ? note : coin)(x0 + cos(a) * r, y0 + sin(a) * r * .6 + sin(T * 5 + i) * 14 - c * 60, i % 3 ? 14 + 92 * c : 5 + 24 * c, T * 7 + i); } };
  const TRACK = [[585, 700, 124], [470, 748, 146], [345, 796, 168], [205, 838, 192], [660, 640, 100], [80, 880, 214], [745, 660, 92]];
  function depart(T, t) { X.save(); camera(lerp(1096, 800, ease(t / 1.9)), lerp(330, 450, ease(t / 1.9)), lerp(2.1, 1, ease(t / 1.9))); shake(t, 8); carriage(T); loot(T, 26); X.restore(); const u = (t - .25) / .7; if (u > 0 && u < 1) { cork(lerp(1235, 520, u), lerp(330, 180, u) - sin(u * PI) * 160, 20 + u * 90, u * 14); } spray(T, t - .25);
    const line = !top ? "FIRST CLASS!" : `${names} ${you || many ? "GO" : "GOES"} FIRST CLASS!`; flat(line, 800, 820, k.fits(line, 118, 1400), T, GO + .75, 1e9, { fill: "#ffcf5a" }); }
  const cork = (x, y, w, a) => at(x, y, () => { X.fillStyle = "#b98a55"; X.beginPath(); X.rect(-w * .3, -w * .1, w * .6, w * .6); X.fill(); X.fillStyle = "#d9b07a"; X.beginPath(); X.ellipse(0, -w * .12, w * .42, w * .26, 0, 0, 7); X.fill(); X.fillStyle = "rgba(90,50,20,.45)"; for (let i = 0; i < 5; i++) X.fillRect((noise(i) - .5) * w * .5, noise(i + 3) * w * .4, w * .05, w * .05); }, { turn: a });
  const spray = (T, t, x = 1240, y = 330) => { if (t < 0 || t > 1.1) return; for (let i = 0; i < 40; i++) { const a = -PI / 2 + (noise(i) - .5) * 1.5, v = 260 + noise(i + 3) * 420; X.fillStyle = `rgba(255,244,206,${clamp(1.1 - t)})`; X.beginPath(); X.arc(x + cos(a) * v * t, y + sin(a) * v * t + 620 * t * t, 4 + noise(i + 5) * 8, 0, 7); X.fill(); } };
  function chase(T, t) { // everybody else, down the track after the money
    camera(lerp(700, 640, t / 2), lerp(520, 545, t / 2), 1.25); carriage(T, .7); [4, 6, 0, 1, 2, 3, 5].forEach((q) => { const i = rest[q]; if (i == null) return; const [x, y, d] = TRACK[q], near = ease(t / 1.9), px = lerp(x - 260, x + 30, near), py = lerp(y + 110, y - 12, near), h = abs(sin(T * 10 + q * 1.3)) * d * .42; for (let j = 0; j < 2; j++) dust(px - d * .4 - j * d * .4, py + d * .5, d * .28, .55 - j * .2, q + j + floor(T * 12) * 3, 3); shadow(px, py + d * .52, d * .4); chip(i, px, py - h, d, { turn: .14 + sin(T * 10 + q) * .1 }); }); loot(T, 30); flat("COME BACK HERE!", 570, 130, 120, T, GO + 2.35, GO + 3.95, { turn: -.03 }); }
  function pop(T, t, second) { // "Wanted! Wanted!": the corks
    X.drawImage(PICS.desert, -260 - t * 60, -60, 2380, 1020); const hit = t - .2, n = Math.min(6, rest.length), cx = hit < 0 ? lerp(1750, 1120, t / .2) : 1120 + hit * 260, cy = hit < 0 ? 560 : 560 - 700 * hit + 900 * hit * hit;
    shake(hit, 14); rest.slice(0, n).map((i, q) => [i, q]).reverse().forEach(([i, q]) => { const x = 1010 - q * 172, u = clamp((hit - q * .055) / .5), d = 205, back = second ? 1 : .8; if (u > 0) dust(x, 800, 90 * u, .5 * (1 - u), q); shadow(x - u * 90 * back, 806, 86); chip(i, x - u * 120 * back, 700 - (u ? sin(u * PI) * 200 : abs(sin(T * 11 + q)) * 50) + u * 30, d, { turn: u ? -u * (second ? PI * 1.5 : PI * .55) : .13 }); });
    if (second) { const u = clamp(hit / .5); if (hit < 1) sheriff(hit > 0 ? 1 : 2, lerp(1290, 1200, u), 660 - sin(u * PI) * 220, 250, { turn: -u * .7 }); } cork(cx, cy, 120, T * 16); if (hit > 0 && hit < .3) { X.fillStyle = `rgba(255,248,220,${.8 * (1 - hit / .3)})`; X.beginPath(); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, r = (i % 2 ? 60 : 150) * (1 + hit * 2); X.lineTo(1110 + cos(a) * r, 600 + sin(a) * r); } X.fill(); } flat("POP!", second ? 330 : 1330, 200, 190, T, T - t + .2, 1e9, { turn: second ? -.1 : .1, fill: "#ffcf5a" }); }
  function balcony(T, t) { // "there's a price upon my soul"
    camera(1096, 345, 2.05 - t * .06); carriage(T, 1.25); X.save(); for (let i = 0; i < 40; i++) { const c = (T * .42 + noise(i)) % 1; (i % 3 ? note : coin)(790 + noise(i + 3) * 620 + sin(T * 2 + i) * 20, 60 + c * 560, i % 3 ? 34 : 9, T * 5 + i); } X.restore(); spray(T, (t * 1 + .1) % 1.25); }
  function gone(T, t) { // and away
    camera(800, 450, lerp(1.35, 1, easeOut(t / 1.6))); carriage(T); [3, 5, 2, 1, 0].forEach((q) => { const i = rest[q]; if (i == null) return; const [x, y, d] = TRACK[q], s = stars[i], was = s.chip; if (s.shock) s.chip = s.shock; shadow(x - 40, y + d * .4, d * .45); chip(i, x - 40, y + 4, d * .92, { turn: (q % 2 ? 1.45 : -1.35) + sin(T * 3 + q) * .05 }); s.chip = was; for (let j = 0; j < 3; j++) { const a = T * 4 + j * 2.1 + q; at(x - 40 + cos(a) * d * .5, y - d * .55 + sin(a) * d * .14, () => { X.fillStyle = "#ffd76a"; X.beginPath(); for (let p = 0; p < 10; p++) { const r = p % 2 ? 5 : 13, b = p / 10 * 2 * PI; X.lineTo(cos(b) * r, sin(b) * r); } X.fill(); }); } }); loot(T, 30);
    const at0 = T - t; flat(!top ? "SO LONG, SUCKERS!" : `${dollars(top)} BOUNTY`, 800, 820, 150, T, at0 + .25, 1e9, { fill: "#ffcf5a" }); if (top) flat(many ? "each, and not one of them is sharing" : "and not a cent of it is yours", 800, 105, 78, T, at0 + .9); }
  const when = (s) => GO + s - OUT, scene = (s, fn) => [when(s), (T) => fn(T, T - when(s))];
  return k.reel([[0, mostWanted], [GO, (T) => depart(T, T - GO)], scene(17.15, chase), scene(19.1, (T, t) => pop(T, t)), scene(20.1, (T, t) => pop(T, t, true)), scene(20.7, balcony), scene(23.2, gone)], END);
}
