// Kings Cup's winner film, "Bubble Disco" (Kevin's pick 2026-12-26): the King throws the winner his shower cap and crown, the lights go down and his bathroom is a foam party.
// It is one disco song from start to finish, with no talking and no words on the screen (Kevin: "more... music and fun", "Doesnt need much of a premise").
// It stars whoever is playing; everybody with the top score gets a crown. lib/film.js plays it, lib/kbfilm.js has the intro film and what both draw with. The song with its few
// effects is tools/sounds/bubbledisco.py; the pictures come from tools/kings-cup/filmpack.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/kings-cup/film.mjs, "win").
import { castOf } from "./film.js";
import { PUNCH_FILM, PICS, pic, kit, W, H, clamp, lerp, easeOut, easeIn, ease, spring, noise, sheet } from "./kbfilm.js";

const LEN = 26.8, B = 60 / 122, bar = (n) => n * 4 * B; // the song: 122 beats a minute, from 0. It is sung from bar 2 to bar 10, and the last hit is on bar 13
let loading = null;
const load = () => (loading ||= Promise.all([PUNCH_FILM.load(), ...["king3", "bathcap", "showercap", "discoduck"].map((n) => pic(`film/${n}`))]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));
/** best = everybody with the top score. */
export const discoFilm = (best) => ({ label: "The winner's film", song: "bubbledisco", length: LEN, video: "/brand/kings-cup/film/win.mp4", busy: 24.4, look: "disco", load,
  make: async (ctx, players) => disco(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), Math.min(8, best.length)) });

const { sin, cos, abs, PI, floor, min, max } = Math;
const LIGHTS = ["255,70,170", "60,200,255", "255,200,60", "150,90,255", "70,255,170"];

export function disco(X, stars, champs = 1) {
  const { at, look, shake, shadow, chip, butler, put, glow, flat, flash, blob, spray, bubble, confetti } = kit(X, stars);
  const all = [...stars.keys()], winners = all.slice(0, champs), gang = all.slice(champs), some = (k) => (gang.length ? gang[k % gang.length] : k % champs); // some(k): one of the guests
  const hop = (T, i, much) => abs(sin(PI * (T / B + i * .5))) * much, sway = (T, i = 0) => sin(PI * (T / B + i)), step = (T) => floor(T / B);

  /* ---------- hats ---------- */
  // where the top of everybody's own hat is, in chip widths from the middle of the chip
  const tops = stars.map(({ chip: c }) => { const [k, g] = sheet(72, 75); g.drawImage(c, 0, 0, 72, 75); const a = g.getImageData(0, 0, 72, 75).data; for (let y = 0; y < 60; y++) { let n = 0, sum = 0; for (let x = 0; x < 72; x++) if (a[(min(y + 4, 74) * 72 + x) * 4 + 3] > 90) { n++; sum += x; } if (n > 5) return [(sum / n / 72 - .5) * 1.44, (y / 75) * 1.5 - .83]; } return [0, -.5]; });
  const hat = (n, x, y, w) => X.drawImage(PICS[n], x - w / 2, y - w * .716, w, w * .907); // y = the frill
  /** A dancer. cap: "bathcap" (the crown), "showercap" or nothing. drop: how far above their head it still is. */
  const star = (i, x, y, d, { turn = 0, sy = 1, cap = i < champs ? "bathcap" : null, drop = 0 } = {}) => at(x, y, () => { chip(i, 0, 0, d); if (cap) hat(cap, tops[i][0] * d, (tops[i][1] + .13) * d - drop, d * .74); }, { turn, sy });
  const king = (face, x, y, w, turn = 0) => at(x, y, () => X.drawImage(PICS[face], -w / 2, -w * 1.357, w, w * 1.357), { turn }); // x, y = under his beard

  /* ---------- the bathroom, by day and with the lights down. In the room picture's own pixels, 3302 x 1958, drawn at two thirds ---------- */
  const dark = (n, w, tint, over) => { const p = PICS[n], [c, g] = sheet(w, round(w * p.height / p.width)); g.drawImage(p, 0, 0, c.width, c.height); g.globalCompositeOperation = "multiply"; g.fillStyle = tint; g.fillRect(0, 0, c.width, c.height); if (over) { g.globalCompositeOperation = "destination-in"; g.drawImage(p, 0, 0, c.width, c.height); } return c; }, round = Math.round;
  const night = dark("bath-room", 2202, "#5b3a9c"), nightTub = dark("bath-tub", 710, "#dcc0f2", true);
  const BX = 1500, RIM = 800;
  const tiles = []; for (let r = 0; r < 6; r++) for (let c = -7; c < 7; c++) { const y = (k) => 1010 + 950 * (k / 6) ** 1.5, x = (k, q) => BX + q * lerp(190, 420, (k / 6) ** 1.5); tiles.push([r, c, [x(r, c), y(r)], [x(r, c + 1), y(r)], [x(r + 1, c + 1), y(r + 1)], [x(r + 1, c), y(r + 1)]]); }
  function floorLights(T) { X.save(); X.globalCompositeOperation = "lighter"; for (const [r, c, ...q] of tiles) { const v = noise(r * 17 + c * 5 + step(T) * 3); if (v < .45) continue; X.fillStyle = `rgba(${LIGHTS[floor(v * 97) % 5]},${.42 * (1 - (T / B % 1) * .55)})`; X.beginPath(); q.forEach(([x, y]) => X.lineTo(x, y)); X.fill(); } X.restore(); }
  /** Coloured beams out of the mirror ball, and its spots going round the walls. */
  function beams(T, x, y, a = 1) {
    X.save(); X.globalCompositeOperation = "lighter";
    for (let i = 0; i < 8; i++) { const r = PI * (.06 + .88 * ((i / 8 + T * .035) % 1)) + sin(T * .9 + i) * .08, l = 2100, g = X.createLinearGradient(x, y, x + cos(r) * l, y + sin(r) * l), c = LIGHTS[(i + step(T / 2)) % 5]; g.addColorStop(0, `rgba(${c},${.5 * a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(r - .07) * l, y + sin(r - .07) * l); X.lineTo(x + cos(r + .07) * l, y + sin(r + .07) * l); X.fill(); }
    for (let i = 0; i < 60; i++) { const u = (noise(i) + T * .05) % 1, px = lerp(-100, 3400, u), py = noise(i * 3) * 1500, s = 16 + noise(i * 7) * 16; X.fillStyle = `rgba(${LIGHTS[i % 5]},${(.35 + .3 * sin(T * 5 + i)) * a})`; X.beginPath(); X.ellipse(px, py, s * 1.3, s, .3, 0, 7); X.fill(); } X.restore();
  }
  /** The mirror ball, turning. */
  function ball(T, x, y, r) {
    X.strokeStyle = "#d9b45a"; X.lineWidth = 7; X.beginPath(); X.moveTo(x, y - r); X.lineTo(x, y - 1500); X.stroke(); glow(x, y, r * 2.6, "255,235,255", .55); X.fillStyle = "#3b2a5c"; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill();
    const N = 12, spin = T * .9; for (let j = 0; j < N; j++) { const a0 = -PI / 2 + PI * j / N, a1 = a0 + PI / N * .9, n = max(6, round(26 * cos((a0 + a1) / 2))); for (let i = 0; i < n; i++) { const b0 = (i / n * 2 * PI + spin) % (2 * PI) - PI; if (abs(b0 + .1) > PI / 2) continue; const b1 = min(PI / 2, b0 + 2 * PI / n * .88), lit = noise(i * 13 + j * 7 + floor(T * 5 + noise(i + j) * 5)), up = .5 - .5 * sin(a0);
      X.fillStyle = lit > .84 ? "#ffffff" : lit > .6 ? `rgb(${LIGHTS[(i + j) % 5]})` : `hsl(${262 + 40 * lit},${30 + 20 * lit}%,${28 + 42 * up * cos(b0) + 14 * lit}%)`; X.beginPath(); X.moveTo(x + r * cos(a0) * sin(b0), y + r * sin(a0)); X.lineTo(x + r * cos(a0) * sin(b1), y + r * sin(a0)); X.lineTo(x + r * cos(a1) * sin(b1), y + r * sin(a1)); X.lineTo(x + r * cos(a1) * sin(b0), y + r * sin(a1)); X.fill(); } }
    for (let i = 0; i < 4; i++) { const u = (T * 1.3 + i * .25) % 1, k = sin(u * PI) * r * .5, a = noise(i + floor(T * 1.3 + i * .25) * 5) * 6.3, px = x + cos(a) * r * .65, py = y + sin(a) * r * .65; X.fillStyle = "#fff"; X.beginPath(); for (let q = 0; q < 8; q++) { const l = q % 2 ? k * .1 : k; X.lineTo(px + cos(q * PI / 4) * l, py + sin(q * PI / 4) * l); } X.fill(); }
  }
  const suds = (k, x, y, w, turn = 0) => put(`bath-foam${abs(k) % 3}`, x, y, w, { turn });
  /** A heap of foam with its top at y and its foot on the bath. */
  function heap(T, x, y, foot, w) { const n = max(1, Math.ceil((foot - y) / 62)); for (let j = 0; j <= n; j++) { const u = j / n, half = w * lerp(.3, .62, u); for (let i = -1; i <= 1; i++) suds(i + j + 3, x + i * half + sin(T * 2 + j + i) * 5, lerp(y, foot, u) + abs(i) * 24, w * .72); } }
  /** The disco. mound: how high the foam in the bath stands. */
  function room(T, { back, bath, mid, front, mound = 30, by = 262, br = 112, champ = true } = {}) {
    X.drawImage(night, 0, 0, 3302, 1958); floorLights(T); beams(T, BX, by); ball(T, BX, by, br); back?.(); X.drawImage(nightTub, 988, 681, 1064, 665); bath?.();
    if (champ) { const d = champs === 1 ? 235 : champs === 2 ? 205 : champs < 6 ? 160 : 130, gap = min(d * 1.15, 720 / champs); heap(T, BX, RIM - mound, RIM + 10, 250 + min(230, (champs - 1) * 115)); winners.forEach((i, k) => star(i, BX + (k - (champs - 1) / 2) * gap, RIM - mound - d * .42 - hop(T, k, 26), d, { turn: sway(T, k) * .13 })); }
    mid?.(); for (let i = 0; i < 9; i++) suds(i, 1105 + i * 98, 842 + noise(i * 3) * 34 + sin(T * 3 + i) * 5, 190 + noise(i) * 70, (noise(i * 5) - .5) * .3); front?.();
  }
  // round the bath: four behind it, the rest on the floor
  const ROUND = [[1880, 620, 175], [1120, 610, 170], [900, 690, 185], [2110, 690, 185], [700, 960, 215], [2300, 960, 215], [1040, 1120, 225], [1960, 1120, 225]];
  const crowd = (T, row, much = 46, o = () => ({})) => gang.forEach((i, k) => { if ((k < 4) !== (row === "back")) return; const [x, y, d] = ROUND[k]; if (k >= 4) shadow(x, y + d * .54, d * .44, .45); star(i, x + sway(T / 2, k) * 24, y - hop(T, k % 2, much), d, { turn: sway(T, k) * .17, ...o(i, k) }); });
  const rise = (T, n, a = .8) => { for (let i = 0; i < n; i++) { const u = (T * (.14 + noise(i) * .16) + noise(i * 7)) % 1; X.globalAlpha = a * (1 - easeIn(u)); bubble(noise(i * 3) * W + sin(T * 2 + i) * 30, H + 60 - u * (H + 160), 14 + noise(i * 5) * 34); } X.globalAlpha = 1; };

  /* ---------- the scenes ---------- */
  const THROW = 1.0, LAND = 3 * 2 * B; // the cap leaves the King's head, and lands on the third bar line of the drums
  function toss(T) { // everybody is waiting. The King has had enough of being King
    const u = ease(T / 1.8), t = T - THROW; look(BX, lerp(830, 720, u), lerp(1760, 1250, u)); shake(T - .1, 12); X.drawImage(PICS["bath-room"], 0, 0, 3302, 1958);
    gang.forEach((i, k) => { if (k > 3) return; const [x, y, d] = ROUND[k]; star(i, x, y - hop(T, k, 30), d, { turn: sway(T, k) * .1 }); }); X.drawImage(PICS["bath-tub"], 988, 681, 1064, 665);
    const duck = easeIn(clamp((T - .7) / .28)) * (t < 0), up = spring(T / .35); X.save(); X.beginPath(); X.rect(1100, -400, 800, 1262); X.clip(); king(t < 0 ? "king1" : "king3", BX, lerp(1150, 895, up) + duck * 44 - (t > 0 ? sin(clamp(t / .4) * PI) * 50 : 0), 250, sway(T) * .08); X.restore();
    for (let i = 0; i < 6; i++) suds(i, 1240 + i * 104, 846 + noise(i * 3) * 30, 190 + noise(i) * 60, (noise(i * 5) - .5) * .3); spray(BX, 800, T - .08, 50, "#fff4fb", { speed: 1000, size: 11 });
    if (t > 0) { hat("bathcap", BX + t * 30, 640 - t * 1150 + t * t * 240, 235 + t * 90); spray(BX, 640, t, 26, "#ffd98a", { speed: 700, size: 9, seed: 9 }); }
    gang.forEach((i, k) => { if (k < 4) return; const [x, y, d] = ROUND[k]; shadow(x, y + d * .54, d * .44); star(i, x, y - hop(T, k, 34), d, { turn: sway(T, k) * .1 }); });
  }
  function crowned(T) { // it comes down on the winner
    const t = T - LAND, n = champs, d = n === 1 ? 380 : n === 2 ? 340 : n < 5 ? 270 : 178, gap = min(d * 1.5, 1480 / n); look(1700, 690, 1700 - max(0, t) * 90); shake(t, 14); X.drawImage(PICS["bath-room"], 100, -500, 3302, 1958); const sq = t > 0 ? 1 - .24 * Math.exp(-t * 7) * cos(t * 26) : 1;
    X.save(); X.globalCompositeOperation = "lighter"; if (t > 0) for (let i = 0; i < 14; i++) { const r = i * PI / 7 + t * .4; X.fillStyle = `rgba(255,220,140,${.2 * clamp(t * 6)})`; X.beginPath(); X.moveTo(1700, 800); X.lineTo(1700 + cos(r - .1) * 1500, 800 + sin(r - .1) * 1500); X.lineTo(1700 + cos(r + .1) * 1500, 800 + sin(r + .1) * 1500); X.fill(); } X.restore();
    winners.forEach((i, k) => { const x = 1700 + (k - (n - 1) / 2) * gap; star(i, x, 880 + d * .5 * (1 - sq) + (t < 0 ? 0 : -hop(T, 0, 26)), d, { sy: sq, turn: t < 0 ? sin(T * 30) * .02 : sway(T) * .08, drop: t < 0 ? 900 * (1 - easeIn(1 + t / .75)) : 0 }); if (t > 0) spray(x, 880 + tops[i][1] * d, t, 24, "#ffd98a", { speed: 760, size: 10, seed: i * 9 }); }); flash(t, .7);
  }
  function lights(T) { // "Somebody's wearing the crown tonight!" Lights down, ball down
    const t = T - bar(2); look(BX, lerp(600, 722, ease(t / 1.3)), lerp(1250, 2050, ease(t / 1.4))); const down = spring(t / .5);
    room(T, { by: lerp(-300, 262, down), back: () => crowd(T, "back"), bath: () => king("king3", 1790, 890 - hop(T, 1, 26), 190, sway(T) * .14), front: () => crowd(T, "front") }); flash(t, 1, "255,120,210"); flat(() => rise(T, 12));
  }
  /** "Pop! Pop! Bubble disco!" Three big bubbles with somebody in each of them. who: what to draw in each, on a chip d wide. */
  function pops(T, at0, who) {
    const t = T - at0; look(1650, 640, 1700 - t * 60); X.drawImage(night, 0, 0, 3302, 1958); beams(T, 1650, -40); X.restore(); X.save(); // the rest is in the screen's own units
    flat(() => { rise(T, 16, .6); [[0, 300], [.5, 1300], [1.26, 800]].forEach(([a, x], k) => { const v = t - a, c = [450, 430, 480][k], r = [225, 230, 245][k] * spring((t + .25) / .35), y = c + sin(T * 3 + k * 2) * 14;
      if (v < 0) { who[k](x, y + r * .16, r * .92, { turn: sin(T * 5 + k) * .16 }); bubble(x, y, r * (1 + .05 * clamp((v + .15) / .15))); } else { const f = clamp(v / .3), dy = f < 1 ? easeIn(f) * 130 : 130 - hop(T, 0, 70); who[k](x, y + r * .16 + dy, r * .92 * (1 + .12 * Math.exp(-v * 8)), { turn: sway(T, k) * .2 }); if (v < .35) { X.strokeStyle = `rgba(255,220,250,${1 - v / .35})`; X.lineWidth = 16 * (1 - v / .35); X.beginPath(); X.arc(x, y, r * (1 + v * 1.4), 0, 7); X.stroke(); } for (const s of [0, 40]) spray(x, y, v, 26, s ? "#ff9ad5" : "#e6f7ff", { speed: 900, size: 10, seed: k * 11 + s, life: .8 }); } }); for (let i = 0; i < 10; i++) suds(i, i * 180 - 10, 885 + sin(T * 4 + i) * 10, 380); });
  }
  const guest = (k, cap) => (x, y, d, o) => star(some(k), x, y, d, cap ? { ...o, cap } : o);
  const first = (T) => pops(T, 5.66, [guest(0), guest(1), guest(2)]);
  const second = (T) => pops(T, 9.6, [guest(6, "showercap"), (x, y, d, o) => butler(T > 9.6 + .5 && T < 10.6, x, y, d, o), (x, y, d, o) => at(x, y, () => king("king3", 0, d * .62, d * .98), o)]);
  function caps(T) { // "Shower cap on and it fits just right!": one each
    const t = T - bar(4); look(1650, 640, 1700); X.drawImage(night, 0, 0, 3302, 1958); beams(T, 1650, -40); X.restore(); X.save();
    flat(() => { rise(T, 14, .6); [8.14, 8.62, 9.04, 9.3].forEach((a, k) => { const v = T - a, x = 235 + k * 377, sq = v > 0 ? 1 - .2 * Math.exp(-v * 8) * cos(v * 28) : 1, i = some(k + 3); star(i, x, 560 + 130 * (1 - sq) - hop(T, 0, v > 0 ? 44 : 14), 262, { cap: "showercap", sy: sq, drop: v < 0 ? 760 * (1 - easeIn(1 + v / .32)) : 0, turn: sway(T, k) * (v > 0 ? .14 : .05) }); spray(x, 560 + tops[i][1] * 262, v, 16, "#ffd0ea", { speed: 520, size: 9, seed: k * 5 }); }); for (let i = 0; i < 10; i++) suds(i, i * 180 - 10, 865 + sin(T * 4 + i) * 10, 400); });
  }
  const capped = () => ({ cap: "showercap" });
  function foam(T) { // "Foam on the floor, and foam on the ceiling"
    const t = T - bar(6), a = ease(t / 1), b = ease((T - 12.75) / .8); look(BX + sin(t * 1.5) * 50, 715, 2060 - t * 40); room(T, { mound: 40, back: () => crowd(T, "back", 60, capped), bath: () => king("king3", 1790, 890 - hop(T, 1, 26), 190, sway(T) * .14), front: () => crowd(T, "front", 70, capped) });
    flat(() => { for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) suds(i + j, i * 205 - 20 + j * 70, 1010 + j * 95 - a * 235 + sin(T * 4 + i * 1.3 + j) * 13, 420); // the floor
      for (let j = 2; j >= 0; j--) for (let i = 0; i < 9; i++) at(i * 205 - 20 + j * 70, -120 - j * 80 + b * 165 + sin(T * 3 + i + j) * 9, () => suds(i + j, 0, 0, 420), { sy: -1 }); if (b > .5) for (let i = 0; i < 12; i++) { const u = (T * 1.1 + noise(i)) % 1; suds(i, noise(i * 3 + floor(T * 1.1 + noise(i))) * W, 60 + u * u * 760, 70); } rise(T, 14); });
  }
  function duck(T) { // "Rubber duck's got that disco feeling!"
    const t = T - bar(7); look(1650, 640, 1700 - t * 50); X.drawImage(night, 0, 0, 3302, 1958); beams(T, 1650, -40, 1.2); X.restore(); X.save();
    flat(() => { rise(T, 14, .7); const f = step(T) % 2 ? -1 : 1; for (let i = 0; i < 6; i++) { const u = spring((t - .1 - i * .07) / .3); put("discoduck", 130 + i * 268, lerp(1100, 560, u) - hop(T, i, 50), 190, { sx: -f, turn: sway(T, i) * .16 }); }
      const u = spring(t / .4), h = hop(T, 0, 50); put("discoduck", 800 + sway(T / 2) * 90, lerp(1500, 560, u) - h, 640, { sx: f * (1 + .05 * cos(2 * PI * T / B)), sy: 1 - .05 * cos(2 * PI * T / B), turn: sway(T) * .13 }); for (let i = 0; i < 10; i++) suds(i, i * 180 - 10, 870 + sin(T * 4 + i) * 10, 420); });
  }
  const SEAT = [[1240, 140], [1760, 140], [1085, 135], [1915, 135], [1165, 115], [1840, 115], [1320, 110]]; // where they come up in the bath
  const swim = (T, k) => { const [x, d] = SEAT[k], i = gang[k]; star(i, x, 775 - (k > 3 ? 95 : 0) - hop(T, k, 26), d, { cap: "showercap", turn: sway(T, k) * .2 }); };
  function jump(T) { // "Everybody in! Everybody in!"
    const t = T - bar(8); look(BX, 705, 2040 - t * 50); const when = (k) => 15.84 + k * .23, FLY = .5;
    room(T, { mound: 40 + 20 * t, back: () => gang.forEach((i, k) => { if (k < 4 && T < when(k)) { const [x, y, d] = ROUND[k]; star(i, x, y - hop(T, k, 20), d, capped()); } }), bath: () => gang.forEach((i, k) => { if (T > when(k) + FLY) swim(T, k); }),
      front: () => gang.forEach((i, k) => { const [x, y, d] = ROUND[k], [sx, sd] = SEAT[k], v = (T - when(k)) / FLY; if (v < 0) { if (k > 3) { shadow(x, y + d * .54, d * .44, .45); star(i, x, y - hop(T, k, 26), d, capped()); } } else if (v < 1) star(i, lerp(x, sx, v), lerp(y, 780, v) - sin(v * PI) * 420, lerp(d, sd, v), { cap: "showercap", turn: v * 2 * PI * (x < BX ? 1 : -1) }); else for (const c of [0, 1]) spray(sx, 790, T - when(k) - FLY, 24, c ? "#bfe6ff" : "#fff4fb", { speed: 900, size: 11, seed: k * 7 + c * 90 }); }) }); flat(() => rise(T, 10));
  }
  function line(T) { // the dance break. Everybody in a line: left, right, and all the way round
    const t = T - bar(9), n = 8, pass = floor(t / (2 * B)) % 2; look(BX, 860, 1800 - t * 60); room(T, { champ: false, bath: () => { for (const [k, x] of [[0, 1260], [1, 1420], [2, 1580], [3, 1740]]) put("discoduck", x, 760 - hop(T, k, 34), 150, { sx: k % 2 ? -1 : 1, turn: sway(T, k) * .16 }); } });
    const order = [...gang]; order.splice(floor(gang.length / 2), 0, ...winners); const gap = 1560 / n; order.forEach((i, k) => { const x = BX + (k - (n - 1) / 2) * gap + sway(T / 2) * 60, big = i < champs ? 215 : 180, wave = max(0, sin(PI * clamp((t - 2 * B * 2 - k * .07) / .5))), y = 1110 - hop(T, 0, 40) - wave * 150; shadow(x, 1110 + big * .56, big * .44, .5); star(i, x, y, big, { cap: i < champs ? "bathcap" : "showercap", turn: wave ? clamp((t - 2 * B * 2 - k * .07) / .5) * 2 * PI : (pass ? 1 : -1) * .16 * abs(sway(T)) }); }); flat(() => rise(T, 12));
  }
  function conga(T) { // out of the bath and round the palace
    const t = T - bar(11); look(1650, 640, 1700); at(-t * 90, 0, () => X.drawImage(night, 0, 0, 3302, 1958)); beams(T, 1650, -40); X.restore(); X.save();
    const troop = [...winners.map((i) => [i]), ["king"], ...gang.slice(0, 2).map((i) => [i]), ["duck"], ...gang.slice(2, 4).map((i) => [i]), ["butler"], ...gang.slice(4).map((i) => [i])];
    flat(() => { rise(T, 14, .6); troop.map((v, k) => [v[0], k]).reverse().forEach(([v, k]) => { const x = 420 + t * 640 - k * 225, y = 520 - hop(T, k, 74), turn = .1 + sway(T, k) * .13, d = 225; if (x < -200 || x > W + 200) return; if (v === "king") king("king3", x, y + 140, 220, turn); else if (v === "duck") put("discoduck", x, y + 20, 260, { sx: -1, turn }); else if (v === "butler") butler(false, x, y, d, { turn }); else star(v, x, y, v < champs ? 260 : d, { turn, cap: v < champs ? "bathcap" : "showercap" }); }); for (let j = 0; j < 4; j++) for (let i = 0; i < 11; i++) suds(i + j, i * 185 - (t * (240 + j * 90)) % 185 + (j % 2) * 60, 740 + j * 62 + sin(T * 4 + i) * 10, 400); });
  }
  function finale(T) { // up on the foam, under the ball, and everybody goes mad
    const t = T - bar(12), hit = T - bar(13), up = ease(t / 1.1); look(BX, lerp(700, 640, up), 1980 - t * 60); shake(hit, 18);
    room(T, { mound: lerp(40, 130, up), by: 222, br: 128, bath: () => gang.forEach((i, k) => k < 4 && swim(T, k)), mid: () => king("king3", BX, 930 - hop(T, 1, 30), 175, sway(T) * .18), front: () => { gang.forEach((i, k) => { if (k < 4) return; const [x, y, d] = ROUND[k]; shadow(x, y + d * .54, d * .44, .45); star(i, x, y - hop(T, k, 90), d, { cap: "showercap", turn: sway(T, k) * .24 }); }); if (gang.length < 8) { shadow(2070, 1181, 100, .45); butler(false, 2070, 1060 - hop(T, 0, 60), 215, { turn: sway(T) * .2 }); } } });
    if (hit > 0) { for (const [x, s] of [[BX, 0], [1150, 60], [1850, 120]]) { spray(x, 760, hit, 40, "#fff4fb", { speed: 1500, size: 15, seed: s, life: 1.4 }); spray(x, 760, hit, 24, "#ff9ad5", { speed: 1300, size: 12, seed: s + 30, life: 1.4 }); } for (const k of [0, 1, 2, 6, 7, 8]) { const a = -PI * (.08 + .84 * k / 8), v = 900 + noise(k) * 500; X.globalAlpha = 1 - easeIn(hit / 1.3); suds(k, BX + cos(a) * v * hit, 760 + sin(a) * v * hit + 700 * hit * hit, 240 + noise(k * 3) * 120, sin(hit * 5 + k) * .35); X.globalAlpha = 1; } }
    flash(hit, .8); flat(() => { confetti(T, 46); rise(T, 16); });
  }

  const SCENES = [[0, toss], [bar(1) + .06, crowned], [bar(2), lights], [5.5, first], [bar(4), caps], [9.42, second], [bar(6), foam], [bar(7), duck], [bar(8), jump], [bar(9), line], [bar(11), conga], [bar(12), finale]];
  return (T) => {
    const q = X.canvas.width / W, [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#3a1650"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
    const out = max(clamp((T - LEN + .45) / .4), clamp(1 - T / .2)); if (out) { X.setTransform(q, 0, 0, q, 0, 0); X.fillStyle = `rgba(107,31,72,${out})`; X.fillRect(0, 0, W, H); } // to and from the game's own felt
  };
}
