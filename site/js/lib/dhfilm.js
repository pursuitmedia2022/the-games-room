// Doghouse Poker's intro film, "Be good!" (Kevin 2026-12-26: "we need a short intro to set the scene. Make it funny as hell", and his pick of three stories).
// The dogs' owner says goodnight to five little angels and goes out. "They're gone." The halos come off and the poker club opens. Then the owner is back for the keys,
// everybody freezes, and it turns out they'd raise with that hand. Song: they lose the car, the house and the shoes, and spend the night in the kennel.
// The owners are the chips of whoever is playing. lib/film.js plays it; the voices, the effects and the song are one soundtrack (tools/sounds/doghousefilm.py),
// and the pictures come from tools/holdem/filmpack.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/holdem/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 24.9, LEN = 46.3, C = 14.6, WLEN = 26.8; // S, C: when the song starts in the intro and in the winner's film, as in doghousefilm.py
const FACE = "Abril Fatface", DIR = "/brand/doghouse/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop().split(".")[0]] = i; done(true); }; i.onerror = () => done(false); i.src = n.startsWith("/") ? n : `${DIR}${n}.webp`; });
const DOGS = { brutus: [104, 161, 213, 289], lucky: [87, 189, 246, 259], duchess: [67, 134, 282, 316], pudge: [89, 153, 241, 284], baron: [76, 150, 267, 283] }; // where each dog's picture was cut from its chip, whose middle is 210, 311 and which is 193 wide
const FILES = ["club", ...["hall", "door", "shoes", "keys", "house", "kennel", "garden", "cobbles", "moon", ...Object.keys(DOGS).map((n) => `f-${n}`)].map((n) => `film/${n}`), "/brand/hubs/games/holdem.webp"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const GOOD_FILM = { label: "The Doghouse Poker intro film", song: "begood", length: LEN, video: DIR + "film/intro.mp4", busy: 9.6, load,
  make: async (ctx, players) => intro(ctx, await castOf(players), Math.max(1, Math.min(8, players.length))) };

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
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** Several players, standing together in about the space of one big chip. who: their places in the cast. */
  const crowd = (who, x, y, d, T, o = {}) => at(x, y, () => (o.tall ? tall(who.length) : GROUP[who.length]).forEach(([a, b, k], i) => chip(who[i], a * d, b * d - (who.length > 1 ? abs(sin(T * 6 + i * 1.7)) * d * 0.03 : 0), d * k, { turn: who.length > 1 ? sin(T * 4 + i) * 0.04 : 0 })), o);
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
  const { at, camera, shake, veil, shadow, put, crowd, dog, top, glow, rays, say, card, fan, halo, club, hall, game, stack, bank, rain, reel } = kit(X, stars);
  const owners = (...a) => crowd([...Array(many).keys()], ...a);
  const LINE = [["pudge", 170, 640], ["duchess", 400, 640], ["brutus", 640, 660], ["lucky", 865, 645], ["baron", 1095, 640]];

  function goodnight(T) { // 0 to 6.3: five little angels
    const shut = easeIn((T - 4.15) / 0.52), hit = T - 4.62, look = T > 5.65 ? -1 : T > 5.05 ? 1 : 0; camera(lerp(815, 800, ease(T / 5)), 470, lerp(1.09, 1.02, ease(T / 4.6))); shake(hit, 8);
    X.drawImage(PICS.hall, 0, 0, W, H); if (shut < 1) { X.save(); X.beginPath(); X.rect(1202, 70, 296, 524); X.clip(); owners(1350, 400 - (T > 0.9 && T < 3.9 ? abs(sin(T * 9)) * 12 : 0), lerp(196, 176, shut), T, { tall: true, turn: sin(T * 3.4) * 0.07 }); X.restore(); } if (shut > 0) hall(shut);
    LINE.forEach(([n, x, y], i) => { const wag = hit < 0 ? sin(T * 10 + i * 1.3) * 0.07 : 0, bob = hit < 0 ? abs(sin(T * 5 + i)) * 10 : 0, d = 178, tilt = look * 0.13; shadow(x, y + 98, 92); dog(n, x + look * 7, y - bob, d, { turn: wag + tilt, sx: look ? 0.95 : 1 }); halo(x + look * 24, y - bob + top(n, d) - 26 + sin(T * 3 + i) * 4, 108, { turn: tilt + wag }); });
    say("Night-night, my babies!", 800, 810, 92, T, 0.9, 2.95); say("Be good!", 800, 810, 120, T, 3.0, 4.6);
  }
  function gone(T) { // 6.3 to 8.7: the halos come off
    const drop = T - 7.45, bad = drop > 0; camera(800, 450, bad ? lerp(1.12, 1.3, easeOut(drop / 0.18)) : 1.02 + (T - 6.3) * 0.05); shake(drop, 22); at(0, 0, () => { X.translate(-560, -500); X.scale(1.9, 1.9); hall(1); }); veil(bad ? "rgba(70,4,10,.55)" : "rgba(20,4,6,.3)");
    for (const [n, x] of [["duchess", 270], ["lucky", 1330]]) { dog(n, x, 560, 300, { turn: (x < 800 ? 0.1 : -0.1) + (bad ? sin(T * 14) * 0.04 : 0) }); fall(x, 560 + top(n, 300) - 34, 180, drop - 0.08, x < 800 ? -1 : 1); }
    const nod = T > 6.45 && T < 7.2 ? sin((T - 6.45) * 17) * 9 : T > 8.15 ? -abs(sin((T - 8.15) * 9)) * 22 : 0; dog("brutus", 800, (bad ? 470 : 500) + nod, bad ? 430 : 440, { turn: bad ? 0 : sin(T * 2) * 0.02 }); fall(800, (bad ? 470 : 500) + top("brutus", 440) - 30, 270, drop, 1);
    say("They’re gone.", 800, 825, 110, T, 6.45, 7.45); say("DEAL.", 800, 822, 150, T, 8.15, 1e9, { fill: GOLD });
  }
  const fall = (x, y, w, t, side) => { const u = Math.max(0, t); halo(x + side * u * 330, y - 140 * sin(clamp(u / 0.35) * PI) * (u < 0.35 ? 1 : 0) + Math.max(0, u - 0.2) ** 2 * 2600, w, { turn: side * u * 6 }); };
  function party(T) { // 8.7 to 10.65: the club is open
    const t = T - 8.7; camera(800, lerp(560, 470, easeOut(t / 1.9)), lerp(1.7, 1.06, easeOut(t / 0.9))); shake(t, 26); game(T, (n, i) => ({ up: abs(sin(T * 8.5 + i * 0.9)) * 46, turn: sin(T * 8.5 + i) * 0.14 })); bank(); glow(800, 200, 700, "255,190,90", 0.25 + sin(T * 12) * 0.08); rain(t); }
  function aces(T) { // 10.65 to 12.4: Lucky has a secret
    const t = T - 10.65; camera(800, 450, 1.03 + t * 0.03); at(0, 0, () => { X.translate(-1680, -520); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.35)"); const j = abs(sin(T * 11)) * 34; dog("lucky", 800, 455 - j, 390, { turn: sin(T * 11) * 0.07 }); fan([["A", "♠"], ["A", "♥"], ["A", "♣"], ["A", "♦"]], 800, lerp(1150, 740, spring(t / 0.3)) - j * 0.4, 190, 0.28, { turn: sin(T * 9) * 0.03 }); say("I got four aces!", 800, 85, 120, T, 10.75, 12.4, { fill: GOLD }); }
  function folds(T) { // 12.4 to 13.8: everybody else is out
    const order = ["baron", "pudge", "duchess", "brutus"], t = T - 12.45; camera(800, 480, 1.1); game(T, (n) => { const i = order.indexOf(n), u = t - i * 0.17; return n === "lucky" ? { up: abs(sin(T * 11)) * 20, turn: sin(T * 11) * 0.08 } : { up: u > 0 ? exp(-u * 6) * 30 : 0, turn: u > 0.1 ? (n === "duchess" ? 0.2 : -0.16) * ease((u - 0.1) / 0.25) : 0 }; }); bank();
    order.forEach((n, i) => { const u = clamp((t - i * 0.17) / 0.28), [x, y] = SEAT[n]; if (u > 0) for (const s of [0, 1]) card("", "", lerp(x, 690 + i * 70 + s * 26, easeOut(u)), lerp(y + 60, 690 + (i % 2) * 34 + s * 14, u) - sin(u * PI) * 130, 82, { turn: u * 7 + i * 1.3 + s }); if (t > i * 0.17) say("FOLD", x, y - 190, 64, T, 12.45 + i * 0.17, 13.7, { turn: (i % 2 ? 1 : -1) * 0.06 }); }); fan([["A", "♠"], ["A", "♥"], ["A", "♣"], ["A", "♦"]], 1350, 520, 62, 0.28); }
  function question(T) { // 13.8 to 15.2
    camera(800, 450, 1.02 + (T - 13.8) * 0.03); at(0, 0, () => { X.translate(-1680, -520); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.35)"); dog("lucky", 800, 455, 390, { turn: 0.22 * ease((T - 13.85) / 0.3) }); fan([["A", "♠"], ["A", "♥"], ["A", "♣"], ["A", "♦"]], 800, 740, 190, 0.28); say("Is that good?", 800, 85, 120, T, 13.95); }
  const beam = (a) => { X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(1700, 0, 300, 0); g.addColorStop(0, `rgba(255,236,190,${0.75 * a})`); g.addColorStop(1, "rgba(255,236,190,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(1800, 60); X.lineTo(-100, 330); X.lineTo(-100, 1000); X.lineTo(1800, 1000); X.fill(); X.restore(); };
  function keys(T) { // 15.2 to 16.25: what was that?
    const t = T - 15.25; camera(800, lerp(470, 420, ease(t / 0.9)), lerp(1.06, 1.3, ease(t / 0.9))); game(T, (n, i) => ({ up: t < 0.3 ? exp(-t * 9) * 26 : 0, turn: 0.17 * ease((t - i * 0.03) / 0.12) })); bank(); veil(`rgba(6,2,14,${0.35 * ease(t / 0.4)})`); say("jingle", 1330, 170, 74, T, 15.4, 16.25, { turn: 0.1 + sin(T * 30) * 0.03, fill: GOLD }); say("jingle", 1130, 100, 56, T, 15.75, 16.25, { turn: -0.08 + sin(T * 30) * 0.03, fill: GOLD }); }
  function back(T) { // 16.25 to 18: the owner
    const t = T - 16.3; camera(1030, 390, 1.42 + clamp(t) * 0.05); shake(t, 20); hall(0); if (t < 0.25) hall(1 - easeOut(t / 0.2)); X.save(); X.globalCompositeOperation = "screen"; glow(1350, 330, 620, "150,180,255", 0.4 * clamp(t * 5)); X.restore(); const up = spring((t - 0.05) / 0.3), j = T < 17.75 ? abs(sin(T * 10)) * 16 : 0; if (t > 0.05) owners(1350, lerp(700, 400, up) - j, many > 3 ? 215 : 250, T, { tall: true, turn: sin(T * 7) * 0.06 }); say("Forgot my keys!", 620, 800, 120, T, 16.5); }
  function freeze(T) { // 18 to 20.2: nobody moves
    const near = ease((T - 18.95) / 0.35), flop = T - 18.1; camera(lerp(800, 800, near), lerp(470, 420, near), lerp(1.05, 1.95, near)); const u = clamp(flop / 0.36);
    game(T, (n) => (n === "duchess" ? { off: true } : n === "lucky" ? { up: 36, turn: 0.1 } : { up: n === "brutus" ? 0 : 22, turn: n === "pudge" ? -0.12 : 0.05 })); stack(470, 625, 5, ["#2c63c9"]); stack(545, 650, 3, [RED]); dog("duchess", 1165 - easeIn(u) * 25, 385 + easeIn(u) * 215 - (flop > 0.36 ? exp(-(flop - 0.36) * 9) * abs(sin((flop - 0.36) * 20)) * 40 : 0), 178, { turn: -easeIn(u) * 1.75 }); rain(1.2, 22); beam(0.6);
    card("A", "♠", 745, 500, 96, { turn: -0.13 }); card("A", "♦", 850, 500, 96, { turn: 0.11 }); if (flop > 0.6) say("(plays dead)", 1200, 770, 64, T, 18.55, 19.0, { turn: 0.04 }); say("…Woof.", 800, 800, 140, T, 19.35); }
  function peek(T) { // 20.2 to 22.3: hang on
    const lean = spring((T - 20.25) / 0.45), nod = T > 21.5 ? abs(sin((T - 21.5) * 8)) * 20 : 0; camera(800, 450, 1.04 + (T - 20.2) * 0.025); at(0, 0, () => { X.translate(-720, -420); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.35)"); beam(0.45); dog("brutus", 500, 430, 420, { turn: T > 21.6 ? 0.1 * ease((T - 21.7) / 0.3) : 0 }); owners(lerp(1900, 1150, lean), 420 - nod, 400, T, { turn: lerp(0.3, -0.16, lean) + sin(T * 4) * 0.015 });
    card("A", "♠", 690, 690, 215, { turn: -0.13 }); card("A", "♦", 900, 690, 215, { turn: 0.1 }); say("Ooh.", 800, 90, 110, T, 20.45, 21.4); say("I’d raise.", 800, 90, 120, T, 21.5, 1e9, { fill: GOLD }); }
  function seat(T) { // 22.3 to the song: Brutus sees an opportunity
    const t = T - 22.3, near = ease((t - 0.75) / 1.6); camera(800, lerp(450, 420, near), lerp(1.02, 1.28, near)); at(0, 0, () => { X.translate(-720, -420); X.scale(1.9, 1.9); club(); }); veil(`rgba(60,4,10,${lerp(0.35, 0.62, near)})`);
    const flick = T < 22.55 ? 0 : T < 22.95 ? 1 : 0; [["baron", 170, 470], ["pudge", 430, 510], ["duchess", 1170, 510], ["lucky", 1430, 470]].forEach(([n, x, y], i) => dog(n, x, y - (T > 23 ? abs(sin(T * 9 + i)) * 8 : 0), 260, { turn: (x < 800 ? 1 : -1) * (flick ? 0.16 : 0.07) })); const talk = T > 23.2 && T < 24.7; glow(800, 440, 420, "255,120,60", 0.35 * near); dog("brutus", 800, 450 - (talk ? abs(sin(T * 9)) * 14 : 0), 400, { turn: talk ? sin(T * 4) * 0.03 : 0 }); say("Take a seat.", 800, 790, 150, T, 23.2, 1e9, { fill: GOLD }); }

  /* ---------- the song ---------- */
  function proud(T) { // "Had two aces, felt so proud"
    const t = T - S; camera(800, lerp(480, 450, ease(t / 3)), 1.02 + t * 0.012); game(T, (n, i) => ({ up: sin(T * 6.17 + i) * 6, turn: (SEAT[n][0] < 700 ? 0.12 : SEAT[n][0] > 900 ? -0.12 : 0) })); veil("rgba(30,6,8,.25)"); X.save(); X.beginPath(); X.rect(-200, -200, 2000, 1300); X.clip(); rays(800, 620, T, 0.13 * ease(t / 0.8)); X.restore(); glow(800, 600, 470, "255,214,120", 0.5);
    const j = abs(sin(T * 6.17)) * 18; owners(800, lerp(1200, 600, spring(t / 0.45)) - j, 330, T, { turn: sin(T * 3.08) * 0.07 }); card("A", "♠", 480, lerp(1300, 700, spring((t - 0.25) / 0.4)), 190, { turn: -0.16 + sin(T * 3) * 0.03 }); card("A", "♦", 1120, lerp(1300, 700, spring((t - 0.55) / 0.4)), 190, { turn: 0.16 - sin(T * 3) * 0.03 });
    say("I am SO good at this.", 800, 110, 104, T, S + 1.9, S + 4.25, { fill: GOLD }); }
  const BOARD = [["10", "♥"], ["J", "♥"], ["4", "♣"], ["Q", "♥"], ["K", "♥"]];
  function river(T) { // "Then the river laughed out loud"
    const t = T - (S + 4.3), u = clamp((T - 29.75) / 0.3), laugh = T > 30.05; camera(800, 450, laugh ? 1.06 + (T - 30.05) * 0.02 : lerp(1, 1.12, ease(t / 0.7))); shake(T - 30.05, 12); const g = X.createRadialGradient(800, 560, 60, 800, 560, 1100); g.addColorStop(0, "#1f7a4b"); g.addColorStop(1, "#093020"); X.fillStyle = g; X.fillRect(-200, -200, 2000, 1300);
    PACK.forEach((n, i) => dog(n, 170 + i * 315, 250 + (laugh ? -abs(sin(T * 13 + i)) * 40 : 0), 200, { turn: laugh ? sin(T * 13 + i) * 0.14 : 0.03 * (i - 2) * -1 })); BOARD.forEach(([r, s], i) => { const x = 330 + i * 235; if (i < 4) card(r, s, x, 650, 200); else card(u > 0.5 ? r : "", u > 0.5 ? s : "", x, 650 - sin(u * PI) * 70, 200, { sx: Math.max(0.03, abs(cos(u * PI))), turn: laugh ? sin(T * 13) * 0.05 : 0 }); });
    say("HA HA HA!", 800, 450, 130, T, 30.1, 31.5, { turn: sin(T * 26) * 0.02, fill: GOLD }); }
  function royal(T) { // Lucky doesn't know what he's got
    const t = T - 31.55; camera(800, 450, 1.03 + t * 0.02); at(0, 0, () => { X.translate(-1680, -520); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.35)"); rays(800, 430, T, 0.12); dog("lucky", 800, 455, 380, { turn: T > 32.4 ? 0.22 * ease((T - 32.45) / 0.2) : sin(T * 9) * 0.05 }); fan([["10", "♥"], ["J", "♥"], ["Q", "♥"], ["K", "♥"], ["A", "♥"]], 800, lerp(1150, 745, spring(t / 0.3)), 190, 0.27); say("Is that good?", 800, 85, 120, T, 32.5, 1e9, { fill: GOLD }); }
  const LOST = [["keys", "THE CAR!", 250], ["house", "THE HOUSE!", 330], ["shoes", "THE SHOES!", 330]];
  function lose(T) { // "Oh, call me a bad dog"
    const t = T - 33.25, n = clamp(Math.floor(t / 0.97), 0, 2), u = t - n * 0.97; camera(800, 470, 1.06); game(T, (d, i) => ({ up: abs(sin(T * 6.17 + i)) * 24, turn: sin(T * 6.17 + i) * 0.1 })); [[520, 650], [1080, 650]].forEach(([x, y], i) => { if (i < n) put(LOST[i][0], x, y - 30, 150); });
    const [p, , w] = LOST[n], k = easeOut(u / 0.55); shadow(lerp(800, 800, k), lerp(800, 640, k), 120 * (1 - k * 0.3)); put(p, 800, lerp(760, 560, k), w * lerp(1.1, 0.75, k), { turn: sin(u * 20) * 0.05 * (1 - k) }); owners(800, 775 + n * 14 + (u < 0.3 ? -exp(-u * 8) * 40 : 0), 250 - n * 24, T, { turn: sin(T * (10 + n * 8)) * 0.05 }); say(LOST[n][1], 800, 115, 150, T, 33.25 + n * 0.97, 1e9, { fill: n === 2 ? GOLD : CREAM }); }
  const yard = (dim) => { X.save(); X.translate(-150, -640); X.scale(1.75, 1.75); club(); X.restore(); veil(`rgba(16,4,8,${dim})`); };
  const inside = (x, y, w, fn) => { put("kennel", x, y, w); X.save(); X.beginPath(); const k = w / 1218, a = x - 256 * k, b = x + 256 * k, m = y + 40 * k; X.moveTo(a, y + 520 * k); X.lineTo(a, m); X.arc(x, m, 256 * k, PI, 0); X.lineTo(b, y + 520 * k); X.clip(); fn(); X.restore(); };
  function fling(T) { // 36.3 to 38.3, "Bad, bad dog"
    const t = T - 36.3, u = clamp(t / 1.0), hit = t - 1.0; camera(lerp(1000, 640, ease(u)), 470, lerp(1.0, 1.25, ease(u))); shake(hit, 30); yard(0.4); const sq = hit > 0 ? exp(-hit * 6) * sin(hit * 26) * 0.09 : 0; at(560, 850, () => inside(0, -360, 690, () => { if (hit > 0) { glow(0, -240, 230, "255,170,80", 0.3); owners(0, -205 + exp(-hit * 5) * 30, 215, T, { tall: true, turn: exp(-hit * 4) * sin(hit * 20) * 0.5 }); } }), { sx: 1 + sq, sy: 1 - sq });
    if (hit < 0) owners(lerp(1750, 560, u), 380 - sin(u * PI) * 260 + u * 260, lerp(330, 170, u), T, { tall: true, turn: -u * 15 }); say("BAD HUMAN!", 1195, 165, 120, T, 37.35, 1e9, { turn: 0.04 + sin(T * 30) * 0.006, fill: GOLD }); }
  function smug(T) { // 38.3 to 40.5, "I shoulda fold-old-old"
    const t = T - 38.3; camera(800, 450, 1.02 + t * 0.012); yard(0.4); at(420, 850, () => inside(0, -330, 640, () => { glow(0, -220, 220, "255,170,80", 0.3); owners(0, -190, 200, T, { tall: true, turn: sin(T * 2.6) * 0.09 }); }));
    const N = [["pudge", 900, 610, "keys"], ["duchess", 1160, 590, "house"], ["brutus", 1420, 610, "shoes"]]; N.forEach(([n, x, y, p], i) => { const b = abs(sin(T * 6.17 + i * 0.6)) * 30, up = (1 - spring((t - i * 0.14) / 0.35)) * 500; shadow(x, 760, 110); dog(n, x, y - b + up, 215, { turn: sin(T * 6.17 + i) * 0.1 }); if (p !== "shoes") put(p, x, 775 - b * 0.5 + up, p === "keys" ? 120 : 165, { turn: sin(T * 6.17 + i) * 0.08 }); else put(p, x, y - b + up + top(n, 215) - 24, 160, { turn: sin(T * 6.17 + i) * 0.1 }); }); say("Every. Single. Night.", 1080, 140, 92, T, 38.75, 40.5); }
  function title(T) { // "I'll roll"
    const t = T - 40.5; const g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, "#1f7a4b"); g.addColorStop(1, "#08291c"); X.fillStyle = g; X.fillRect(0, 0, W, H); rays(800, 420, T, 0.07); shake(t - 0.13, 16); const z = t < 0.14 ? lerp(2.2, 1, easeIn(t / 0.14)) : 1 + exp(-(t - 0.14) * 7) * sin((t - 0.14) * 30) * 0.05; put("holdem", 800, 455, 800, { sx: z, sy: z }); }
  function sorry(T) { // 42 to the end: the morning after
    const t = T - 42; camera(lerp(720, 800, ease((T - 44) / 0.3)), 450, 1.06); yard(0.62); X.save(); X.globalCompositeOperation = "screen"; glow(560, 200, 900, "90,120,220", 0.22); X.restore(); at(500, 870, () => inside(0, -345, 660, () => { glow(0, -230, 240, "255,170,80", 0.25); owners(0, -200 - (T > 42.25 && T < 44.1 ? abs(sin(T * 9)) * 10 : 0), 210, T, { tall: true, turn: sin(T * 3) * 0.06 }); }));
    const up = spring((T - 44.05) / 0.3); if (T > 44.05) at(1220, lerp(1300, 560, up), () => { dog("brutus", 0, 0, 370); put("shoes", 0, top("brutus", 370) - 42, 270); }, { turn: T > 44.45 && T < 44.85 ? sin((T - 44.45) * 22) * 0.07 : 0 });
    say("Can I have my shoes back?", 800, 95, 100, T, 42.25, 44.4); say("No.", 1220, 830, 150, T, 44.45, 1e9, { fill: GOLD }); }

  return reel([[0, goodnight], [6.3, gone], [8.7, party], [10.65, aces], [12.4, folds], [13.8, question], [15.2, keys], [16.25, back], [18, freeze], [20.2, peek], [22.3, seat], [S, proud], [S + 4.3, river], [31.55, royal], [33.25, lose], [36.3, fling], [38.3, smug], [40.5, title], [42, sorry]], LEN);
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
    champ(800, lerp(1200, 610, spring(T / 0.45)) - abs(sin(T * 9)) * 26, 330, T, { turn: sin(T * 5) * 0.08 }); say(winners > 1 ? "WE CLEANED THEM OUT!" : "I CLEANED THEM OUT!", 800, 105, 118, T, 0.3, 1e9, { fill: GOLD }); }
  function payback(T) { // 3.4 to 4.75: the car and the house come home
    const n = T < 4.05 ? 0 : 1, t = T - (n ? 4.05 : 3.4), k = easeOut(t / 0.45); camera(800, 470, 1.06); game(T, () => ({ up: -14, turn: sin(T * 3) * 0.04 })); if (n) put("keys", 560, 650, 160); put(n ? "house" : "keys", lerp(800, n ? 1040 : 560, k), lerp(470, 640, k), n ? 230 : 160, { turn: sin(t * 22) * 0.06 * (1 - k) }); champ(800, 775 - exp(-t * 7) * 40, 250, T, { turn: sin(T * 8) * 0.06 }); say(n ? "MY HOUSE!" : "MY CAR!", 800, 105, 140, T, n ? 4.05 : 3.4); }
  function shoes(T) { // 4.75 to 8.3: and the shoes
    const off = clamp((T - 7.6) / 0.4), ask = T > 4.8 && T < 6.6; camera(800, 450, 1.03); at(0, 0, () => { X.translate(-720, -420); X.scale(1.9, 1.9); club(); }); veil("rgba(20,4,6,.35)"); dog("brutus", 500, 545 + (T > 7 ? 14 * ease((T - 7) / 0.3) : 0), 360, { turn: T > 6.7 && T < 7 ? 0.05 : 0 }); champ(1150, 520 - (ask ? abs(sin(T * 9)) * 14 : 0), 330, T, { turn: -0.08 + (ask ? sin(T * 4) * 0.05 : 0) });
    put("shoes", lerp(500, 830, off), lerp(545 + top("brutus", 360) - 34 + (T > 7 ? 14 : 0), 760, off) - sin(off * PI) * 130, 250, { turn: off * 6.283 }); say("Can I have my shoes back?", 800, 80, 92, T, 4.8, 6.75); say("…Woof.", 500, 835, 120, T, 7.0); }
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
    const t = T - C, x = lerp(-420, 330, easeOut(t / 0.8)) + sin(t * 1.6) * 26, y = 830, hop = abs(sin(T * 9)) * 16; X.save(); shake(T % 0.45, 3); garden(T * 1500); dust(x - 90, y + 8, T); shadow(x, y + 4, 210, 0.5); lead(x + 150, y - 130 - hop, x + 1100, 690, 0.7); sleigh(T, x, y - hop, 380, { turn: -0.05 + sin(T * 9) * 0.03 }); team(T, x + 390, 690, 185); wind(T); X.restore(); say(winners > 1 ? "WE’RE THE CHAMPIONS!" : "I’M THE CHAMPION!", 910, 140, winners > 1 ? 108 : 124, T, 15.0, 17.1, { turn: sin(T * 24) * 0.008, fill: GOLD }); say("SLOW DOWN!", 940, 140, 140, T, 17.25, 18.72, { turn: sin(T * 40) * 0.012 }); }
  function inside(T) { // "Bad, bad dog": how the others are getting on
    const t = T - 18.75; X.save(); shake(T % 0.45, 12); at(0, 0, () => { X.translate(-300, -330); X.scale(1.4, 1.4); garden(T * 1500); }); if (rest.length) sleigh(T, 800, 1130, 980, { turn: sin(T * 13) * 0.04, empty: true }); else { dust(700, 860, T); TEAM.slice(2).forEach(([n], i) => dog(n, 360 + i * 440, 480 - abs(sin(T * 11 + i)) * 70, 340, { turn: 0.14 + sin(T * 11 + i) * 0.1 })); } wind(T); X.restore(); say(rest.length ? "Are we there yet?" : "FASTER!", 800, 105, 130, T, 18.85 + t * 0, 1e9, { fill: rest.length ? CREAM : GOLD }); }
  function cat(T) { // "I shoulda fold-old-old": something in the hedge
    const t = T - 20.25, seen = T > 20.95; camera(800, 450, 1 + t * 0.02); garden(4210); const blink = t > 0.5 && t < 0.58 ? 0.1 : 1; X.fillStyle = "#04060c"; X.beginPath(); X.ellipse(1330, 612, 108, 54, 0, 0, 7); X.fill(); for (const s of [-1, 1]) at(1330 + s * 42, 604, () => { glow(0, 0, 70, "190,255,90", 0.6); X.fillStyle = "#d9ff5c"; X.beginPath(); X.ellipse(0, 0, 25, 22, 0, 0, 7); X.fill(); X.fillStyle = "#0b1206"; X.beginPath(); X.ellipse(0, 0, 6, 19, 0, 0, 7); X.fill(); }, { sy: blink }); say("meow.", 1330, 470, 84, T, 20.45);
    const slide = 1 - easeOut(t / 0.35); team(T, 230 - slide * 700, 700, 180, { still: true, at: (i) => ({ x: 0, y: seen ? -exp(-(T - 20.95) * 6) * 46 : 0, turn: seen ? 0.26 * ease((T - 20.95 - i * 0.04) / 0.1) : -0.05 }) }); if (seen) at(0, 0, () => say("!", 560, 440, 190, T, 20.98, 1e9, { fill: GOLD })); }
  function swerve(T) { // "I'll roll": they turn left
    const t = T - 21.75, u = clamp(t / 1.15), hit = t - 1.15; shake(hit, 34); garden(4210 + T * 900); wind(T); const x = lerp(-150, 1560, u), y = 820 - sin(clamp((u - 0.35) / 0.65) * PI * 0.8) * 420; if (hit < 0) { dust(x - 90, 830, T); team(T, x + 260, lerp(690, 600, u), 180); lead(x + 130, y - 130, x + 500, lerp(690, 600, u), 1); sleigh(T, x, y, 380, { turn: -u * u * 3.2 }); } else { for (let i = 0; i < 16; i++) { const a = noise(i) * 6.3, r = 900 * easeOut(hit / 0.7) * (0.4 + noise(i * 3)); at(1500 + cos(a) * r, 600 - abs(sin(a)) * r * 0.7 + hit * hit * 700, () => { X.fillStyle = i % 2 ? "#2d5a34" : "#1d3f26"; X.beginPath(); X.ellipse(0, 0, 26, 12, 0, 0, 7); X.fill(); }, { turn: a + hit * 8 }); } dust(1480, 700, T); }
    say("LEFT! LEFT! LEFT!", 800, 130, 130, T, 21.8, 22.95, { turn: sin(T * 40) * 0.012 }); say("CRASH!", 800, 440, 230, T, 22.92, 1e9, { fill: GOLD, turn: -0.05 }); }
  function heap(T) { // 23.5 to the end
    const t = T - 23.5; camera(800, 480, 1.04 + t * 0.012); garden(4210); shadow(800, 838, 520, 0.5); at(760, 700, () => put("kennel", 0, 0, 430), { turn: 2.75 }); [["pudge", 400, 745, 1.5], ["baron", 1010, 760, -0.4], ["duchess", 545, 770, -2.4], ["brutus", 1215, 755, 0.25]].forEach(([n, x, y, a], i) => dog(n, x, y, 185, { turn: a + sin(T * 3 + i) * 0.03 })); if (rest.length) lost(800, 735, 210, T, { turn: 0.3 }); else put("house", 800, 740, 190, { turn: 0.3 });
    champ(790, 420 + sin(T * 2.4) * 5, 220, T, { turn: 0.14 }); put("keys", 1140, 560, 90, { turn: 0.5 }); const land = easeIn(clamp((T - 23.75) / 0.3)); put("shoes", 1215, lerp(-150, 755 + top("brutus", 185) - 22, land), 145, { turn: 0.25 + (1 - land) * 6 }); const up = spring((T - 24.45) / 0.25); if (T > 24.45) dog("lucky", 235, lerp(1100, 640, up), 250, { turn: 0.2 * ease((T - 24.6) / 0.2) }); say("Is that good?", 800, 120, 140, T, 24.6, 1e9, { fill: GOLD }); }
  return reel([[0, won], [3.4, payback], [4.75, shoes], [8.3, word], [10.6, tails], [13, door], [C, ride], [18.75, inside], [20.25, cat], [21.75, swerve], [23.5, heap]], WLEN);
}
