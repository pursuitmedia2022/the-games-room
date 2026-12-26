// Doghouse Poker's two films. The intro: 14 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). Five little angels wave their owner off.
// The door shuts, the halos come off, the poker club opens. Then the owner walks back in, everybody freezes... and the owner pulls up a chair. The winner's film is "Walkies!".
// The owners are the chips of whoever is playing. lib/film.js plays them; the sound is tools/sounds/shortintros.py goodboys and tools/sounds/doghousefilm.py (the winner's),
// and the pictures come from tools/holdem/filmpack.py. TO CHANGE ONE: edit the scenes, then film the TVs' copy again (tools/holdem/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 3.7, BACK = 6.93, SEAT_AT = 10.1, LEN = 14.1, C = 14.6, WLEN = 26.8; // S: the song starts in the intro, BACK: the owner is back and it stops, SEAT_AT: it starts again. C: when it starts in the winner's film, as in doghousefilm.py
const FACE = "Abril Fatface", DIR = "/brand/doghouse/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop().split(".")[0]] = i; done(true); }; i.onerror = () => done(false); i.src = n.startsWith("/") ? n : `${DIR}${n}.webp`; });
const DOGS = { brutus: [104, 161, 213, 289], lucky: [87, 189, 246, 259], duchess: [67, 134, 282, 316], pudge: [89, 153, 241, 284], baron: [76, 150, 267, 283] }; // where each dog's picture was cut from its chip, whose middle is 210, 311 and which is 193 wide
const FILES = ["club", ...["hall", "door", "shoes", "keys", "house", "kennel", "garden", "cobbles", "moon", ...Object.keys(DOGS).map((n) => `f-${n}`)].map((n) => `film/${n}`), "/brand/hubs/games/holdem.webp"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const GOOD_FILM = { label: "The Doghouse Poker intro film", song: "goodboys", length: LEN, video: DIR + "film/intro.mp4", busy: S + 1, load,
  make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat", "sly"]), Math.max(1, Math.min(8, players.length))) };

/** The winner's film, "Walkies!" (Kevin's pick of three). best = the players who won. */
export const walkFilm = (best) => ({ label: "The winner's film", song: "walkies", length: WLEN, video: DIR + "film/win.mp4", busy: 16, load,
  make: async (ctx, players) => { const rest = players.filter((p) => !best.includes(p)); return walkies(ctx, await castOf([...best, ...rest]), Math.min(8, best.length) || 1, Math.min(7, rest.length)); } });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp } = Math;
const RED = "#d3203a", INK = "#1b1418", GOLD = "#ffd05c", CREAM = "#fff3da";
// how the owners stand together, whether one is playing or eight: [across, down, size]
const GROUP = { 1: [[0, 0, 1]], 2: [[-.4, 0, .78], [.4, 0, .78]], 3: [[0, -.34, .62], [-.42, .2, .66], [.42, .2, .66]], 4: [[-.34, -.34, .58], [.34, -.34, .58], [-.42, .26, .62], [.42, .26, .62]] };
GROUP[5] = [[-.34, -.36, .52], [.34, -.36, .52], [-.54, .24, .54], [0, .24, .54], [.54, .24, .54]]; GROUP[6] = [[-.54, -.36, .5], [0, -.36, .5], [.54, -.36, .5], [-.54, .24, .54], [0, .24, .54], [.54, .24, .54]];
GROUP[7] = [[-.5, -.36, .46], [0, -.36, .46], [.5, -.36, .46], [-.72, .2, .48], [-.24, .2, .48], [.24, .2, .48], [.72, .2, .48]]; GROUP[8] = [[-.72, -.36, .46], [-.24, -.36, .46], [.24, -.36, .46], [.72, -.36, .46], [-.72, .2, .48], [-.24, .2, .48], [.24, .2, .48], [.72, .2, .48]];
/** The same for narrow places, the front door and the kennel: four or more of them stack up instead. */
const tall = (n) => { if (n < 4) return GROUP[n]; const c = n > 6 ? 3 : 2, k = c > 2 ? 0.47 : 0.6, rows = Math.ceil(n / c), first = n - c * (rows - 1); return Array.from({ length: n }, (_, i) => { const r = i < first ? 0 : 1 + Math.floor((i - first) / c), m = r ? c : first; return [((r ? (i - first) % c : i) - (m - 1) / 2) * k, (r - (rows - 1) / 2) * k * 1.05, k]; }); };
const SEAT = { baron: [250, 420], pudge: [430, 385], brutus: [800, 330], duchess: [1165, 385], lucky: [1350, 420] }, PACK = Object.keys(SEAT);

/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (c) => { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.fillStyle = c; X.fillRect(0, 0, W, H); X.restore(); };
  const shadow = (x, y, w, a = 0.4) => { X.fillStyle = `rgba(14,4,4,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.13, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  /** One of the players, by the middle of the chip, d wide. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i][o?.mood] || stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** Several players, standing together in about the space of one big chip. who: their places in the cast. */
  const crowd = (who, x, y, d, T, o = {}) => at(x, y, () => (o.tall ? tall(who.length) : GROUP[who.length]).forEach(([a, b, k], i) => chip(who[i], a * d, b * d - (who.length > 1 ? abs(sin(T * 6 + i * 1.7)) * d * 0.03 : 0), d * k, { mood: o.mood, turn: who.length > 1 ? sin(T * 4 + i) * 0.04 : 0 })), o);
  /** One of the dogs, by the middle of its chip. */
  const dog = (n, x, y, d, o) => at(x, y, () => { const [l, t, w, h] = DOGS[n], k = d / 193; X.drawImage(PICS[`f-${n}`], (l - 210) * k, (t - 311) * k, w * k, h * k); }, o);
  const top = (n, d) => (DOGS[n][1] - 311) * d / 193;
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.fillStyle = `rgba(255,226,150,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  /** What somebody says, in big letters with a dark edge. It stays put while the camera moves. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = CREAM } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22)), q = X.canvas.width / W;
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px "${FACE}", serif`; X.letterSpacing = `${size * 0.01}px`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(20,5,6,.4)"; X.lineWidth = size * 0.28; X.strokeText(text, 0, 4); X.strokeStyle = "rgba(24,8,9,.96)"; X.lineWidth = size * 0.17; X.strokeText(text, 0, 1); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  /** A playing card by its middle, w wide. s: "♠♥♦♣", or "" for its back. */
  function card(r, s, x, y, w, o) {
    at(x, y, () => { const h = w * 1.42, box = (a, c) => { X.fillStyle = c; X.beginPath(); X.roundRect(-w / 2 + a, -h / 2 + a, w - a * 2, h - a * 2, w * 0.08); X.fill(); }; X.fillStyle = "rgba(0,0,0,.35)"; X.beginPath(); X.roundRect(-w / 2 + w * 0.03, -h / 2 + w * 0.06, w, h, w * 0.09); X.fill(); box(0, "#fffaf0");
      if (!s) { box(w * 0.07, "#8f1730"); X.fillStyle = "#f3d9a4"; for (const [a, b, c] of [[-.17, -.06, .07], [-.07, -.17, .075], [.07, -.17, .075], [.17, -.06, .07], [0, .09, .13]]) { X.beginPath(); X.ellipse(a * w, b * w, c * w, c * w * 1.15, 0, 0, 7); X.fill(); } return; }
      X.fillStyle = "♥♦".includes(s) ? RED : INK; X.textAlign = "center"; X.textBaseline = "middle"; X.letterSpacing = "0px"; X.font = `400 ${w * 0.38}px "${FACE}", serif`; X.fillText(r, -w * 0.27, -h * 0.34); X.font = `${w * 0.25}px "Segoe UI Symbol", "DejaVu Sans", sans-serif`; X.fillText(s + "\uFE0E", -w * 0.27, -h * 0.14); X.font = `${w * 0.74}px "Segoe UI Symbol", "DejaVu Sans", sans-serif`; X.fillText(s + "\uFE0E", w * 0.1, h * 0.17); }, o);
  }
  const fan = (cards, x, y, w, spread = 0.16, o = {}) => at(x, y, () => cards.forEach(([r, s], i) => { const a = (i - (cards.length - 1) / 2) * spread; card(r, s, sin(a) * w * 3.2, (1 - cos(a)) * w * 3.2, w, { turn: a }); }), o);
  const halo = (x, y, w, o = {}) => at(x, y, () => { glow(0, 0, w * 0.75, "255,226,130", 0.4); X.lineWidth = w * 0.13; X.strokeStyle = "#b97f1d"; X.beginPath(); X.ellipse(0, w * 0.03, w / 2, w * 0.16, 0, 0, 7); X.stroke(); X.lineWidth = w * 0.08; X.strokeStyle = "#ffe48a"; X.beginPath(); X.ellipse(0, 0, w / 2, w * 0.16, 0, 0, 7); X.stroke(); }, o);
  const club = () => X.drawImage(PICS.club, -215, -180, 2030, 1260);
  /** The near half of the table again, to stand in front of whoever sits at it. */
  const felt = () => { X.save(); X.beginPath(); X.ellipse(800, 650, 640, 212, 0, 0, 7); X.clip(); club(); X.restore(); };
  /** Front door: shut 0 (wide open) to 1. */
  const hall = (shut) => { X.drawImage(PICS.hall, 0, 0, W, H); if (shut > 0) { const a = (1 - shut) * PI / 2; at(1202, 331, () => { X.drawImage(PICS.door, 0, -263, 298, 526); X.fillStyle = `rgba(8,2,2,${0.55 * (1 - shut)})`; X.fillRect(0, -263, 298, 526); }, { sx: cos(a), sy: 1 + sin(a) * 0.1 }); } };
  /** The club with everyone in their chairs. how(n, i) may give each dog a hop, a turn, a size or nothing at all. */
  function game(T, how = () => ({})) { club(); PACK.forEach((n, i) => { const [x, y] = SEAT[n], o = how(n, i) || {}; if (o.off) return; dog(n, x + (o.x || 0), y - (o.up || 0), 178 * (o.k || 1), { turn: o.turn || 0, sy: o.sy || 1 }); }); felt(); }
  const stack = (x, y, n, c) => { for (let i = 0; i < n; i++) { X.fillStyle = "rgba(0,0,0,.35)"; X.beginPath(); X.ellipse(x, y - i * 9 + 4, 34, 13, 0, 0, 7); X.fill(); X.fillStyle = c[i % c.length]; X.beginPath(); X.ellipse(x, y - i * 9, 34, 13, 0, 0, 7); X.fill(); X.strokeStyle = "rgba(255,255,255,.75)"; X.lineWidth = 4; X.setLineDash([10, 12]); X.beginPath(); X.ellipse(x, y - i * 9, 30, 10.5, 0, 0, 7); X.stroke(); X.setLineDash([]); } };
  const bank = () => { stack(470, 625, 5, ["#2c63c9"]); stack(545, 650, 3, [RED]); stack(1130, 625, 6, ["#1f8a4d"]); stack(1052, 655, 4, ["#6b2b86"]); stack(800, 565, 4, [INK]); };
  /** Chips and cards in the air. t = where they are in their fall; give it a steady number and they hang there. */
  function rain(t, n = 34) { for (let i = 0; i < n; i++) { const x = noise(i * 3) * 1700 - 50, y = ((noise(i * 7) * 1300 + t * (420 + noise(i) * 380)) % 1300) - 180; if (i % 3) at(x, y, () => { const c = [RED, "#2c63c9", "#1f8a4d", INK][i % 4]; X.fillStyle = c; X.beginPath(); X.arc(0, 0, 30, 0, 7); X.fill(); X.strokeStyle = "#fff"; X.lineWidth = 8; X.setLineDash([11, 12.5]); X.beginPath(); X.arc(0, 0, 25, 0, 7); X.stroke(); X.setLineDash([]); X.fillStyle = "rgba(255,255,255,.9)"; X.beginPath(); X.arc(0, 0, 13, 0, 7); X.fill(); }, { turn: t * 3 + i, sy: 0.35 + abs(sin(t * 5 + i)) * 0.65 }); else card("", "", x, y, 62, { turn: t * 2.4 + i }); } }
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#160608"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
    const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { at, camera, shake, veil, shadow, put, chip, crowd, dog, top, glow, rays, say, card, fan, halo, club, hall, game, stack, bank, rain, reel };
}

/* ---------- before the first hand: be good! ---------- */
export function intro(X, stars, many = 1) {
  const { at, camera, shake, veil, shadow, put, crowd, dog, top, glow, rays, card, fan, halo, club, hall, game, bank, rain, reel } = kit(X, stars);
  const owners = (...a) => crowd([...Array(many).keys()], ...a);
  const LINE = [["pudge", 170, 640], ["duchess", 400, 640], ["brutus", 640, 660], ["lucky", 865, 645], ["baron", 1095, 640]];

  const HIT = 2.2, DROP = 3.02;
  function goodnight(T) { // five little angels
    const shut = easeIn((T - 1.75) / 0.45), hit = T - HIT, look = T > 2.36 ? (T > 2.5 ? -1 : 1) : 0; camera(lerp(815, 800, ease(T / 2)), 470, lerp(1.09, 1.02, ease(T / 2))); shake(hit, 8);
    X.drawImage(PICS.hall, 0, 0, W, H); if (shut < 1) { X.save(); X.beginPath(); X.rect(1202, 70, 296, 524); X.clip(); owners(1350, 400 - abs(sin(T * 9)) * 12, lerp(196, 176, shut), T, { tall: true, turn: sin(T * 6) * 0.1 }); X.restore(); } if (shut > 0) hall(shut);
    LINE.forEach(([n, x, y], i) => { const wag = hit < 0 ? sin(T * 10 + i * 1.3) * 0.07 : 0, bob = hit < 0 ? abs(sin(T * 5 + i)) * 10 : 0, d = 178, tilt = look * 0.13; shadow(x, y + 98, 92); dog(n, x + look * 7, y - bob, d, { turn: wag + tilt, sx: look ? 0.95 : 1 }); halo(x + look * 24, y - bob + top(n, d) - 26 + sin(T * 3 + i) * 4, 108, { turn: tilt + wag }); });
  }
  const fall = (x, y, w, t, side) => { const u = Math.max(0, t); halo(x + side * u * 330, y - 140 * sin(clamp(u / 0.35) * PI) * (u < 0.35 ? 1 : 0) + Math.max(0, u - 0.2) ** 2 * 2600, w, { turn: side * u * 6 }); };
  function gone(T) { // the halos come off
    const t = T - 2.62, drop = T - DROP, bad = drop > 0; camera(800, 450, bad ? lerp(1.12, 1.3, easeOut(drop / 0.18)) : 1.02 + t * 0.1); shake(drop, 22); at(0, 0, () => { X.translate(-560, -500); X.scale(1.9, 1.9); hall(1); }); veil(bad ? "rgba(70,4,10,.55)" : "rgba(20,4,6,.3)");
    for (const [n, x] of [["duchess", 270], ["lucky", 1330]]) { dog(n, x, 560, 300, { turn: (x < 800 ? 0.1 : -0.1) + (bad ? sin(T * 14) * 0.04 : 0) }); fall(x, 560 + top(n, 300) - 34, 180, drop - 0.08, x < 800 ? -1 : 1); }
    const nod = bad ? abs(sin(drop * 9)) * 22 : 0; dog("brutus", 800, (bad ? 470 : 500) + nod, bad ? 430 : 440, { turn: bad ? 0 : sin(T * 2) * 0.02 }); fall(800, (bad ? 470 : 500) + top("brutus", 440) - 30, 270, drop, 1);
  }
  const jump = (T, i, much = 46) => abs(sin((T - S) * 6.17 + i * 0.5)) * much; // up and down on every beat
  function party(T) { // "Call me a bad dog": the club is open
    const t = T - S; camera(800, lerp(560, 470, easeOut(t / 1.9)), lerp(1.7, 1.06, easeOut(t / 0.9))); shake(t, 26); X.save(); game(T, (n, i) => ({ up: jump(T, i), turn: sin(T * 6.17 + i) * 0.14 })); bank(); glow(800, 200, 700, "255,190,90", 0.25 + sin(T * 12) * 0.08); fan([["A", "♠"], ["A", "♥"], ["A", "♣"], ["A", "♦"]], 1350, 520 - jump(T, 4, 20), 70, 0.28); rain(t); X.restore();
  }
  const beam = (a) => { X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(1700, 0, 300, 0); g.addColorStop(0, `rgba(255,236,190,${0.75 * a})`); g.addColorStop(1, "rgba(255,236,190,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(1800, 60); X.lineTo(-100, 330); X.lineTo(-100, 1000); X.lineTo(1800, 1000); X.fill(); X.restore(); };
  function freeze(T) { // the door. Nobody moves, and the Duchess plays dead
    const t = T - BACK, flop = t - 0.62, u = clamp(flop / 0.36), inn = spring((t - 0.05) / 0.3); camera(830, 460, 1.04 + t * 0.02); shake(t, 14);
    game(T, (n) => (n === "duchess" && flop > 0 ? { off: true } : { up: n === "brutus" ? 0 : 22, turn: n === "pudge" ? -0.12 : n === "lucky" ? 0.1 : 0.05 })); bank(); if (flop > 0) dog("duchess", 1165 - easeIn(u) * 25, 385 + easeIn(u) * 215 - (flop > 0.36 ? exp(-(flop - 0.36) * 9) * abs(sin((flop - 0.36) * 20)) * 40 : 0), 178, { turn: -easeIn(u) * 1.75 });
    rain(BACK - S, 26); beam(0.7); owners(lerp(1950, 1480, inn), 470, 330, T, { mood: "shock", tall: true, turn: -0.08 });
  }
  function peek(T) { // the owner looks at the cards. And at Brutus. And at the cards
    const t = T - 8.45, sly = t > 1.05, eyes = t < 0.2 ? 0 : t < 0.62 ? -1 : 0.4; camera(800, 450, 1.04 + t * 0.03); at(0, 0, () => { X.translate(-720, -420); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.35)"); beam(0.45); const melt = sly ? abs(sin((t - 1.05) * 8)) * 16 : 0;
    dog("brutus", 480, 430, 420, { turn: t > 0.7 && !sly ? -0.1 * ease((t - 0.7) / 0.2) : 0 }); halo(480, 430 + top("brutus", 420) - 26 - (1 - spring((t - 0.72) / 0.22)) * 420, 250, {}); owners(1130, 420 - melt, 400, T, { mood: sly ? "sly" : "flat", turn: eyes * 0.14 }); card("A", "♠", 690, 700, 215, { turn: -0.13 }); card("A", "♦", 900, 700, 215, { turn: 0.1 });
  }
  function seat(T) { // "Bad, bad dog": one more chair
    const t = T - SEAT_AT; camera(800, lerp(520, 480, easeOut(t / 0.6)), lerp(1.4, 1.05, easeOut(t / 0.6))); shake(t, 22); game(T, (n, i) => ({ up: jump(T, i), turn: sin(T * 6.17 + i) * 0.14 })); bank(); glow(800, 560, 620, "255,200,100", 0.4); rain(t + 2, 26); const j = jump(T, 0, 30);
    owners(800, lerp(1200, 640, spring(t / 0.35)) - j, 330, T, { mood: "sly", turn: sin(T * 3.08) * 0.09 }); fan([["A", "♠"], ["A", "♦"]], 1050, lerp(1300, 700, spring((t - 0.1) / 0.35)) - j, 170, 0.3, { turn: 0.12 + sin(T * 3.08) * 0.09 });
  }
  function title(T) {
    const t = T - 11.75, g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, "#1f7a4b"); g.addColorStop(1, "#08291c"); X.fillStyle = g; X.fillRect(0, 0, W, H); rays(800, 420, T, 0.07); shake(t - 0.13, 16); const z = t < 0.14 ? lerp(2.2, 1, easeIn(t / 0.14)) : 1 + exp(-(t - 0.14) * 7) * sin((t - 0.14) * 30) * 0.05; put("holdem", 800, 330, 640, { sx: z, sy: z });
    const up = (i) => (1 - spring((t - 0.25 - i * 0.05) / 0.3)) * 400 - jump(T, i, 24); PACK.forEach((n, i) => { const x = 210 + i * 236 + (i > 1 ? 236 : 0); dog(n, x, 770 + up(i), 170, { turn: sin(T * 6.17 + i) * 0.08 }); }); owners(682, 770 + up(2), 178, T, { mood: "sly", turn: sin(T * 6.17) * 0.08 });
  }

  return reel([[0, goodnight], [2.62, gone], [S, party], [BACK, freeze], [8.45, peek], [SEAT_AT, seat], [11.75, title]], LEN);
}

/* ---------- for the winner: walkies! ---------- */
export function walkies(X, stars, winners = 1, losers = 0) {
  const { at, camera, shake, veil, shadow, put, crowd, dog, top, glow, rays, say, club, hall, game, rain, reel } = kit(X, stars);
  const best = [...Array(winners).keys()], rest = [...Array(losers).keys()].map((i) => i + winners), champ = (...a) => crowd(best, ...a), lost = (...a) => rest.length && crowd(rest, ...a);
  const thump = [11.15, 11.6, 11.95, 12.2, 12.4, 12.55, 12.68, 12.79, 12.89], beat = (T) => { const l = thump.findLast((a) => T >= a); return l ? exp(-(T - l) * 11) : 0; };
  const TEAM = [["pudge", 700, 0], ["duchess", 880, 34], ["baron", 1055, 0], ["lucky", 1225, 34], ["brutus", 1410, 6]];
  const lead = (x1, y1, x2, y2, pull = 0) => { X.strokeStyle = "rgba(20,4,6,.6)"; X.lineWidth = 11; for (let i = 0; i < 2; i++) { X.beginPath(); X.moveTo(x1, y1); X.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 30 * (1 - pull), x2, y2); X.stroke(); X.strokeStyle = RED; X.lineWidth = 6; } };

  function won(T) { // 0 to 3.4: they cleaned the dogs out
    const sad = ease((T - 1.75) / 0.5); camera(800, 465, 1.03 + T * 0.012); game(T, (n, i) => ({ up: -14 * sad + sin(T * 2 + i) * 3, turn: (i % 2 ? 0.12 : -0.12) * sad })); X.save(); X.globalAlpha = 0.9; rays(800, 600, T, 0.12); X.restore(); glow(800, 620, 460, "255,214,120", 0.5); rain(T + 3, 26);
    champ(800, lerp(1200, 610, spring(T / 0.45)) - abs(sin(T * 9)) * 26, 330, T, { turn: sin(T * 5) * 0.08 }); say("CLEANED THEM OUT!", 800, 105, 124, T, 0.35, 1e9, { fill: GOLD }); }
  function payback(T) { // 3.2 to 4.95: the car and the house come home
    const n = T < 4.05 ? 0 : 1, t = T - (n ? 4.05 : 3.2), k = easeOut(t / 0.45); camera(800, 470, 1.06); game(T, () => ({ up: -14, turn: sin(T * 3) * 0.04 })); if (n) put("keys", 560, 650, 160); put(n ? "house" : "keys", lerp(800, n ? 1040 : 560, k), lerp(470, 640, k), n ? 230 : 160, { turn: sin(t * 22) * 0.06 * (1 - k) }); champ(800, 775 - exp(-t * 7) * 40, 250, T, { turn: sin(T * 8) * 0.06 }); say(n ? "MY HOUSE!" : "MY CAR!", 800, 105, 140, T, n ? 4.05 : 3.2); }
  function shoes(T) { // 4.95 to 8.3: and the shoes
    const off = clamp((T - 7.6) / 0.4), ask = T > 5.1 && T < 6.95; camera(800, 450, 1.03); at(0, 0, () => { X.translate(-720, -420); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.35)"); dog("brutus", 500, 545 + (T > 7 ? 14 * ease((T - 7) / 0.3) : 0), 360, { turn: T > 6.7 && T < 7 ? 0.05 : 0 }); champ(1150, 520 - (ask ? abs(sin(T * 9)) * 14 : 0), 330, T, { turn: -0.08 + (ask ? sin(T * 4) * 0.05 : 0) });
    put("shoes", lerp(500, 830, off), lerp(545 + top("brutus", 360) - 34 + (T > 7 ? 14 : 0), 760, off) - sin(off * PI) * 130, 250, { turn: off * 6.283 }); say("Can I have my shoes back?", 800, 80, 92, T, 5.1, 7.05); say("…Woof.", 500, 835, 120, T, 7.1); }
  function word(T) { // 8.3 to 10.6: one word too many
    const said = T > 9.5; camera(800, 450, said ? 1.22 : 1.02 + (T - 8.3) * 0.05); shake(T - 9.5, 12); at(0, 0, () => { X.translate(-720, -420); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.5)"); glow(800, 440, 560, "255,206,120", 0.35); champ(800, 455, 390, T, { turn: said ? 0.1 * ease((T - 9.5) / 0.12) : -0.03 }); say("Right.", 800, 815, 110, T, 8.6, 9.4); say("Walkies?", 800, 800, 190, T, 9.5, 1e9, { fill: GOLD }); }
  function tails(T) { // 10.6 to 13: total silence, then thump, thump, thump
    const hop = exp(-(T - 10.62) * 6) * abs(sin((T - 10.62) * 16)) * 60, b = beat(T), mad = clamp((T - 11.8) / 1.1), near = ease((T - 10.6) / 2.4); camera(800, 460, lerp(1.0, 1.16, near)); shake(T % 0.45, 5 * mad); at(0, 0, () => { X.translate(-720, -420); X.scale(1.9, 1.9); club(); }); veil(`rgba(60,4,10,${lerp(0.3, 0.55, near)})`);
    [["baron", 190, 470], ["pudge", 470, 520], ["duchess", 1130, 520], ["lucky", 1410, 470], ["brutus", 800, 470]].forEach(([n, x, y], i) => dog(n, x, y - hop - b * 24, n === "brutus" ? 330 : 250, { turn: sin(T * 60 + i * 2) * 0.05 * mad + (i % 2 ? 1 : -1) * b * 0.06, sy: 1 + b * 0.03 })); thump.forEach((a, i) => say("thump", [330, 1270, 560, 1080, 250, 1350, 700, 960, 500][i], [800, 130, 110, 800, 170, 790, 830, 90, 140][i], 60 + i * 9, T, a, a + 0.5, { turn: (noise(i) - 0.5) * 0.3 })); }
  function door(T) { // 13 to the song: gone
    const t = T - 13, u = clamp(t / 1.5); camera(lerp(800, 1000, ease(u)), 455, lerp(1.02, 1.3, ease(u))); shake(t, 24); shake(t - 0.55, 14); hall(t < 0.12 ? 1 - t / 0.12 : 0); const x = lerp(-250, 1500, easeIn(u) * 0.5 + u * 0.5); X.save(); if (x > 900) { X.beginPath(); X.rect(-200, -200, 1698, 1400); X.clip(); }
    TEAM.forEach(([n], i) => { const dx = x + 330 + i * 120; if (dx < 1560) dog(n, dx, lerp(640, 420, clamp((dx - 900) / 450)) - abs(sin(T * 16 + i)) * 40, lerp(200, 150, clamp((dx - 900) / 450)), { turn: 0.2 }); }); lead(x + 130, lerp(600, 430, clamp((x - 700) / 700)), x + 420, lerp(620, 420, clamp((x - 600) / 700)), 1); champ(x, lerp(560, 410, clamp((x - 700) / 700)) + sin(T * 22) * 14, 230, T, { turn: -1.25 + sin(T * 18) * 0.1 }); X.restore();
    say("WAIT! WAIT! WAIT!", 800, 810, 135, T, 13.25); }
  /** The garden going by. far = how far they have run. */
  const garden = (far) => { const w = 1010, h = w * 958 / 1392, x0 = -((far * 0.55) % w), c = 1500, x1 = -(far % c); for (let x = x0 - w; x < W + w; x += w) X.drawImage(PICS.garden, x, -60, w + 1, h + 40); put("moon", 1330, 110, 120); X.save(); X.globalCompositeOperation = "screen"; glow(1330, 110, 260, "120,160,255", 0.45); X.restore(); for (let x = x1 - c; x < W + c; x += c) X.drawImage(PICS.cobbles, x, 612, c + 1, 400); };
  const wind = (T) => { X.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 14; i++) { const v = 1900 + noise(i) * 900, x = ((noise(i * 3) * 2400 - T * v) % 2400 + 2400) % 2400 - 400; X.fillRect(x, 120 + noise(i * 7) * 700, 120 + noise(i) * 200, 4); } };
  const dust = (x, y, T) => { for (let i = 0; i < 7; i++) glow(x - i * 46, y - noise(i + Math.floor(T * 12)) * 26, 34 + i * 9, "190,200,235", 0.4 - i * 0.05); };
  /** The kennel, with whoever lost looking out of the door (or the house, if there was nobody but dogs to beat) and the winner on the roof. */
  const sleigh = (T, x, y, w, o = {}) => at(x, y, () => { const k = w / 1218; put("kennel", 0, -w * 0.52, w); X.save(); X.beginPath(); const a = 256 * k, m = -w * 0.52 + 40 * k; X.moveTo(-a, m + 480 * k); X.lineTo(-a, m); X.arc(0, m, a, PI, 0); X.lineTo(a, m + 480 * k); X.clip(); glow(0, m + 160 * k, a * 1.6, "255,170,80", 0.4); if (rest.length) lost(0, m + 190 * k + sin(T * 21) * 7, w * 0.3, T * 2, { tall: true, turn: sin(T * 17) * 0.08 }); else put("house", 0, m + 250 * k + sin(T * 21) * 5, a * 1.6); X.restore();
    if (!o.empty) champ(0, -w * 1.02 - w * (winners === 1 ? 0.2 : 0.16) - abs(sin(T * 11)) * 14, w * 0.44, T, { turn: sin(T * 8) * 0.12 }); }, o);
  const team = (T, x, y, d, o = {}) => TEAM.forEach(([n, dx, dy], i) => { const b = abs(sin(T * 11 + i * 0.8)) * 44, px = x + (dx - 700) * d / 185, py = y + dy + (o.at?.(i, n)?.y || 0); shadow(px, y + dy + d * 0.62, d * 0.45, 0.45); dog(n, px + (o.at?.(i, n)?.x || 0), py - b * (o.still ? 0 : 1), d, { turn: o.still ? (o.at?.(i, n)?.turn || 0) : 0.16 + sin(T * 11 + i) * 0.08 }); });
  function ride(T) { // "Oh, call me a bad dog"
    const t = T - C, x = lerp(-420, 330, easeOut(t / 0.8)) + sin(t * 1.6) * 26, y = 830, hop = abs(sin(T * 9)) * 16; X.save(); shake(T % 0.45, 3); garden(T * 1500); dust(x - 90, y + 8, T); shadow(x, y + 4, 210, 0.5); lead(x + 150, y - 130 - hop, x + 1100, 690, 0.7); sleigh(T, x, y - hop, 380, { turn: -0.05 + sin(T * 9) * 0.03 }); team(T, x + 390, 690, 185); wind(T); X.restore(); say("WHO’S THE CHAMP?", 890, 140, 112, T, 15.05, 17.1, { turn: sin(T * 24) * 0.008, fill: GOLD }); say("SLOW DOWN!", 940, 140, 140, T, 17.25, 18.72, { turn: sin(T * 40) * 0.012 }); }
  function inside(T) { // "Bad, bad dog": how the others are getting on
    X.save(); shake(T % 0.45, 12); at(0, 0, () => { X.translate(-300, -330); X.scale(1.4, 1.4); garden(T * 1500); }); if (rest.length) sleigh(T, 800, 1130, 980, { turn: sin(T * 13) * 0.04, empty: true }); else { dust(700, 860, T); TEAM.slice(2).forEach(([n], i) => dog(n, 360 + i * 440, 480 - abs(sin(T * 11 + i)) * 70, 340, { turn: 0.14 + sin(T * 11 + i) * 0.1 })); } wind(T); X.restore(); say("Are we there yet?", 800, 105, 130, T, 18.8); }
  function cat(T) { // "I shoulda fold-old-old": something in the hedge
    const t = T - 20.55, seen = T > 21.2; camera(800, 450, 1 + t * 0.02); garden(4210); const blink = t > 0.35 && t < 0.43 ? 0.1 : 1; X.fillStyle = "#04060c"; X.beginPath(); X.ellipse(1330, 612, 108, 54, 0, 0, 7); X.fill(); for (const s of [-1, 1]) at(1330 + s * 42, 604, () => { glow(0, 0, 70, "190,255,90", 0.6); X.fillStyle = "#d9ff5c"; X.beginPath(); X.ellipse(0, 0, 25, 22, 0, 0, 7); X.fill(); X.fillStyle = "#0b1206"; X.beginPath(); X.ellipse(0, 0, 6, 19, 0, 0, 7); X.fill(); }, { sy: blink }); say("meow.", 1330, 470, 84, T, 20.75);
    const slide = 1 - easeOut(t / 0.35); team(T, 230 - slide * 700, 700, 180, { still: true, at: (i) => ({ x: 0, y: seen ? -exp(-(T - 21.2) * 6) * 46 : 0, turn: seen ? 0.26 * ease((T - 21.2 - i * 0.04) / 0.1) : -0.05 }) }); if (seen) at(0, 0, () => say("!", 560, 440, 190, T, 21.22, 1e9, { fill: GOLD })); }
  function swerve(T) { // "I'll roll": they turn left
    const t = T - 21.75, u = clamp(t / 1.15), hit = t - 1.15; shake(hit, 34); garden(4210 + T * 900); wind(T); const x = lerp(-150, 1560, u), y = 820 - sin(clamp((u - 0.35) / 0.65) * PI * 0.8) * 420; if (hit < 0) { dust(x - 90, 830, T); team(T, x + 260, lerp(690, 600, u), 180); lead(x + 130, y - 130, x + 500, lerp(690, 600, u), 1); sleigh(T, x, y, 380, { turn: -u * u * 3.2 }); } else { for (let i = 0; i < 16; i++) { const a = noise(i) * 6.3, r = 900 * easeOut(hit / 0.7) * (0.4 + noise(i * 3)); at(1500 + cos(a) * r, 600 - abs(sin(a)) * r * 0.7 + hit * hit * 700, () => { X.fillStyle = i % 2 ? "#2d5a34" : "#1d3f26"; X.beginPath(); X.ellipse(0, 0, 26, 12, 0, 0, 7); X.fill(); }, { turn: a + hit * 8 }); } dust(1480, 700, T); }
    say("LEFT! LEFT!", 800, 130, 130, T, 21.8, 22.95, { turn: sin(T * 40) * 0.012 }); say("CRASH!", 800, 440, 230, T, 22.92, 1e9, { fill: GOLD, turn: -0.05 }); }
  function heap(T) { // 23.5 to the end
    const t = T - 23.5; camera(800, 480, 1.04 + t * 0.012); garden(4210); shadow(800, 838, 520, 0.5); at(760, 700, () => put("kennel", 0, 0, 430), { turn: 2.75 }); [["pudge", 400, 745, 1.5], ["baron", 1010, 760, -0.4], ["duchess", 545, 770, -2.4], ["brutus", 1215, 755, 0.25]].forEach(([n, x, y, a], i) => dog(n, x, y, 185, { turn: a + sin(T * 3 + i) * 0.03 })); if (rest.length) lost(800, 735, 210, T, { turn: 0.3 }); else put("house", 800, 740, 190, { turn: 0.3 });
    champ(790, 420 + sin(T * 2.4) * 5, 220, T, { turn: 0.14 }); put("keys", 1140, 560, 90, { turn: 0.5 }); const land = easeIn(clamp((T - 23.75) / 0.3)); put("shoes", 1215, lerp(-150, 755 + top("brutus", 185) - 22, land), 145, { turn: 0.25 + (1 - land) * 6 }); const up = spring((T - 24.45) / 0.25); if (T > 24.45) dog("lucky", 235, lerp(1100, 640, up), 250, { turn: 0.2 * ease((T - 24.6) / 0.2) }); say("Is that good?", 800, 120, 140, T, 24.6, 1e9, { fill: GOLD }); }
  return reel([[0, won], [3.2, payback], [4.95, shoes], [8.3, word], [10.6, tails], [13, door], [C, ride], [18.75, inside], [20.55, cat], [21.75, swerve], [23.5, heap]], WLEN);
}
