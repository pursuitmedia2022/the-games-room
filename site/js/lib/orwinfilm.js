// Outrank's winner's film, "The Dungeon Party" (Kevin's pick 2026-12-26): the winner gets the throne, the losers get the dungeon, and the dungeon is a lot more fun.
// It is the second half of the game's own song, The Empty Throne, with no talking (Kevin: "more... music and fun", "Doesnt need much of a premise"). Up in the hall you only hear it
// through the floor. It stars whoever ruled at midnight as their own character; computer players and spare places are the game's courtiers. lib/film.js plays it.
// The sound is tools/sounds/dungeonparty.py, the bucket and the trapdoor are tools/outrank/party.py, everything else is the game's own art.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/outrank/winfilm.mjs).
import { castOf } from "./film.js";
import { COURTIERS } from "../data/courtiers.js";

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const W = 1600, H = 900, B = 60 / 126, LEN = 31, FACE = "Grenze", COL = ["#ff5fa8", "#ffd04a", "#4fc3ff", "#8be05a", "#b57bff", "#ff8a3c"];
const DIR = "/brand/outrank/", FX = "/brand/hubs/games/fx/", P = {}; let loading = null;
const FILES = { ...Object.fromEntries(["hall", "cell", "crown", "bell", ...COURTIERS.map((c) => "c-" + c.id)].map((n) => [n, `${DIR}${n}.webp`])), bucket: DIR + "film/bucket.webp", lid: DIR + "film/lid.webp", logo: FX + "outrank-base.webp", logocrown: FX + "outrank-0.webp" };
const pic = ([k, src]) => new Promise((done) => { const i = new Image(); i.onload = () => { P[k] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const load = () => (loading ||= Promise.all([...Object.entries(FILES).map(pic), document.fonts?.load(`800 100px ${FACE}`).then(() => true, () => true)]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

/** champ = the player who rules; losers = the other people; courtiers = the ids of the characters nobody is playing as. */
export const partyFilm = (champ, losers = [], courtiers = COURTIERS.map((c) => c.id)) => ({ label: "The winner's film", song: "dungeonparty", length: LEN, video: DIR + "film/win.mp4", busy: 16, look: "dungeon", load,
  make: async (ctx) => dungeon(ctx, (await castOf([champ, ...losers])).slice(0, 1 + losers.length), courtiers, champ.name || "You") });

const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 2;
const spring = (t) => { t = clamp(t); return 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; }, noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

/** Where the top of a character's own hat is, right above the face, in chip widths from the middle of the chip (horns and ears don't count). */
function hatOver(chip) {
  const g = Object.assign(document.createElement("canvas"), { width: 72, height: 75 }).getContext("2d"); g.drawImage(chip, 0, 0, 72, 75); const a = g.getImageData(0, 0, 72, 75).data;
  for (let y = 0; y < 60; y++) { let n = 0; for (let x = 31; x < 41; x++) if (a[(y * 72 + x) * 4 + 3] > 90) n++; if (n > 4) return y / 50 - .83; } return -.5;
}

export function dungeon(X, stars, courtiers, name = "") {
  const q = X.canvas.width / W, HAT = [0, hatOver(stars[0].chip)], crew = [...stars.slice(1).map((s) => ({ chip: s.chip })), ...courtiers.map((id) => ({ id }))].slice(0, 7), N = crew.length;
  const hop = (f, high, off = 0) => abs(sin((f + off) * PI)) * high, sway = (f, much, off = 0) => sin((f / 2 + off) * PI * 2) * much;
  const scene = (paint) => { X.save(); paint(); X.restore(); }, plate = (n) => X.drawImage(P[n], 0, 0, W, H);
  const camera = (x, y, zoom, turn = 0) => { const w = W / 2 / zoom, h = H / 2 / zoom; X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-clamp(x, w, W - w), -clamp(y, h, H - h)); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (a, c = "24,6,20") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(-W, -H, W * 3, H * 3); } }, flash = (t, len = .18) => { if (t >= 0 && t < len) veil(.8 * (1 - t / len), "255,244,214"); };
  const thing = (n, x, y, w, turn = 0, sy = 1) => { const i = P[n], h = w * i.height / i.width; X.save(); X.translate(x, y); X.rotate(turn); X.scale(1, sy); X.drawImage(i, -w / 2, -h / 2, w, h); X.restore(); };
  const shade = (x, y, w, a = .4) => { X.fillStyle = `rgba(10,2,8,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .09, 0, 0, 7); X.fill(); };
  /** Somebody. x, foot = where they stand, d = how wide the chip is. */
  function body(c, x, foot, d, { up = 0, turn = 0, sx = 1, sy = 1, mood = 1, ground = true, hat = null, crown = false } = {}) {
    if (ground) shade(x, foot, d * (1 - clamp(up / 700) * .5), .4); X.save(); X.translate(x, foot - up); X.scale(sx, sy); X.translate(0, -d / 2); X.rotate(turn);
    if (c.id) { const k = d / 320; X.drawImage(P["c-" + c.id], mood * 568, 0, 568, 688, -284 * k, -432 * k, 568 * k, 688 * k); } else { const s = d * 1.44; X.drawImage(c.chip, -s / 2, -s * 415 / 720, s, s * 750 / 720); }
    if (crown) thing("crown", HAT[0] * d, (HAT[1] - .06) * d, d * .56, -.05); if (hat) hat(d); X.restore();
  }
  const winner = (x, foot, d, o = {}) => body(stars[0], x, foot, d, { crown: true, ...o }), chat = (T, i = 0) => (sin(T * 22 + i * 2) > -.2 ? 1 : 0);
  function word(text, x, y, size, T, at, { to = 1e9, fill = "#ffe9b0", edge = "#3a0a18", turn = 0, wide = 1440, from = 1.6 } = {}) {
    const t = T - at, gone = clamp((to - T) / .1); if (t < 0 || gone <= 0) return; const k = lerp(from, 1, spring(t / .22)); X.save(); X.globalAlpha = clamp(t / .05) * gone; X.translate(x, y); X.rotate(turn); X.font = `800 ${size}px ${FACE}`; const l = min(1, wide / X.measureText(text).width); X.scale(k * l, k * l);
    X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(10,2,8,.5)"; X.lineWidth = size * .17; X.strokeText(text, 0, size * .07); X.strokeStyle = edge; X.lineWidth = size * .15; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  const dark = (x, y, r, a) => { const g = X.createRadialGradient(x, y, r * .5, x, y, r * 1.6); g.addColorStop(0, "rgba(14,3,14,0)"); g.addColorStop(1, `rgba(14,3,14,${a})`); X.fillStyle = g; X.fillRect(-W, -H, W * 3, H * 3); };
  function beam(from, x, foot, w, c, a = .5) { X.save(); X.globalCompositeOperation = "screen"; X.globalAlpha = a; const g = X.createLinearGradient(0, -20, 0, foot); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,.1)"); X.fillStyle = g; X.beginPath(); X.moveTo(from - 22, -20); X.lineTo(from + 22, -20); X.lineTo(x + w / 2, foot); X.ellipse(x, foot, w / 2, w * .13, 0, 0, PI); X.lineTo(from - 22, -20); X.fill(); X.globalAlpha = a * .8; X.fillStyle = c; X.beginPath(); X.ellipse(x, foot, w / 2, w * .13, 0, 0, 7); X.fill(); X.restore(); }
  function confetti(t, n = 80) { if (t < 0) return; for (let i = 0; i < n; i++) { const y = (t * (260 + noise(i) * 240) + noise(i + 7) * 960) % 960 - 40, x = noise(i + 3) * W + sin(t * 3 + i) * 34; if (t * (260 + noise(i) * 240) < y - 300) continue; X.save(); X.translate(x, y); X.rotate(t * 4 + i); X.scale(1, sin(t * 7 + i)); X.fillStyle = COL[i % 6]; X.fillRect(-10, -7, 20, 14); X.restore(); } }
  function notes(T, x, y, n = 5) { for (let i = 0; i < n; i++) { const p = (T * .55 + i / n) % 1; X.save(); X.globalAlpha = sin(p * PI); X.translate(x + sin(p * 5 + i * 2) * 60 + (i - n / 2) * 46, y - p * 260); X.rotate(sin(T * 4 + i) * .3); X.fillStyle = COL[i % 6]; X.strokeStyle = "#2a0a1a"; X.lineWidth = 7; X.beginPath(); X.ellipse(-12, 22, 15, 11, -.4, 0, 7); X.moveTo(-2, 22); X.lineTo(-2, -34); X.lineTo(26, -24); X.lineTo(26, -10); X.lineTo(5, -18); X.lineTo(5, 22); X.closePath(); X.stroke(); X.fill(); X.restore(); } }
  const dust = (t, x, y, big = 1) => { if (t < 0 || t > .7) return; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2, r = 330 * easeOut(t / .6) * big, k = (1 - t / .7) * .7; X.fillStyle = `rgba(214,196,170,${k})`; X.beginPath(); X.arc(x + cos(a) * r, y + sin(a) * r * .22 - t * 60, (30 + noise(i) * 34) * big, 0, 7); X.fill(); } };

  /* ---------- the hall: the winner's own, and very quiet ---------- */
  const TRAP = [800, 800]; // the trapdoor, in the carpet
  /** open 0 = shut, 1 = open. lift = how much the lid rattles. */
  function trap(f, open = 0, lift = 0) {
    const [x, y] = TRAP, w = 250, h = 96, c = COL[floor(f * 2) % 6];
    if (open || lift) { X.save(); X.globalCompositeOperation = "screen"; const a = max(lift * .8, open), g = X.createLinearGradient(0, y, 0, y - 560); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); X.globalAlpha = a * .75; X.fillStyle = g; X.beginPath(); X.moveTo(x - w * .46, y); X.lineTo(x + w * .46, y); X.lineTo(x + w * (.5 + open * .75), y - 560 * a); X.lineTo(x - w * (.5 + open * .75), y - 560 * a); X.fill(); X.restore(); }
    X.fillStyle = open ? "#2a0a1a" : "#1a0812"; X.beginPath(); X.moveTo(x - w * .46, y - h / 2); X.lineTo(x + w * .46, y - h / 2); X.lineTo(x + w * .53, y + h / 2); X.lineTo(x - w * .53, y + h / 2); X.fill(); if (open || lift) { X.globalAlpha = .85; X.fillStyle = c; X.fill(); X.globalAlpha = 1; }
    const i = P.lid; X.save(); X.translate(x, y - h / 2); const k = lerp(1, -1.5, ease(open)); X.scale(1, abs(k) < .04 ? .04 : k); if (lift && !open) { X.translate(0, h); X.rotate((floor(f) % 2 ? 1 : -1) * lift * .1); X.translate(0, -h - lift * 26); } X.drawImage(i, -w / 2, 0, w, h); X.restore();
  }
  function alone(T, f) { // midnight, and nobody to rule. The floor starts to thump.
    const n = floor(f), p = f - n, bump = exp(-p * 7) * clamp((f + 1) / 4); scene(() => { shake((f % 1) * B, 5 * clamp(f / 5)); camera(800, lerp(400, 500, ease((f - 2) / 5)), lerp(1.55, 1.12, ease((f - 1) / 6))); plate("hall"); trap(f, 0, bump * (f > 1 ? 1 : .4)); winner(800, 478 - 20 * bump, 178, { ground: false, turn: sin(f * .8) * .05 + (f > 4 ? .16 * sin(n * 2) : 0), sy: 1 - .09 * bump, sx: 1 + .06 * bump }); dark(800, 420, 480, .62); });
    if (f > 3) notes(T, 800, 800, 3); const dots = clamp((f - .6) * 2); if (f < 3.4) for (let i = 0; i < 3; i++) if (dots > i / 3) { X.fillStyle = "#fff3d8"; X.strokeStyle = "#3a0a18"; X.lineWidth = 9; X.beginPath(); X.arc(1060 + i * 46, 330 - (floor(f * 3) % 3 === i ? 12 : 0), 14, 0, 7); X.stroke(); X.fill(); }
  }
  function cantStand(T, f) { // cut back upstairs: that does it
    const t = f - 25, bump = exp(-(f % 1) * 7), go = clamp((t - 1.3) / 1), x = 800, jump = clamp((t - 4) / 1), open = clamp((t - 2.6) / .5); scene(() => { shake((f % 1) * B, 6); camera(800, 520, 1.06); plate("hall"); const into = jump > .55; if (!into) trap(f, open, open ? 0 : bump);
      const foot = go < 1 ? lerp(478, 740, ease(go)) - sin(go * PI) * 150 : 740, y = foot + (jump ? -sin(jump * PI) * 330 + jump * 200 : 0);
      if (into) trap(f, 1); X.save(); if (into) { X.beginPath(); X.rect(-W, -H, W * 3, H + 820); X.clip(); } winner(x, y - (go >= 1 && !jump ? hop(f, 14) : 0), lerp(178, 230, ease(go)) * (1 - .15 * clamp((jump - .6) / .4)), { ground: go >= 1 && !jump, turn: t < 1.2 ? sin(t * 9) * .14 : jump ? jump * PI * 2 : 0, sy: t > 3.6 && !jump ? .82 : 1 }); X.restore(); dark(800, 560, 620, .5 * (1 - open)); });
    if (t > 2.7) notes(T, 800, 760, 6);
  }
  function vacant(T, f) { // "Now there's an empty throne"
    scene(() => { camera(800, 400, lerp(1.25, 2.0, easeOut((f - 32) / 2.6))); plate("hall"); X.save(); X.translate(800, 438); X.rotate(-.05 + .02 * sin(T * 5)); X.shadowColor = "rgba(20,4,10,.6)"; X.shadowBlur = 14 * q; X.fillStyle = "#fff3d2"; X.fillRect(-92, -46, 184, 98); X.shadowBlur = 0; X.fillStyle = "#7a1226"; X.font = `800 38px ${FACE}`; X.textAlign = "center"; X.fillText("Gone", 0, -4); X.fillText("downstairs", 0, 34); X.restore(); dark(800, 400, 340, .6); });
    word("There’s an empty throne", 800, 800, 130, T, 15.2, { from: 1.3 }); flash(T - 32 * B, .12);
  }
  function whose(T, f) { // "Who's on the throne? Who's on the throne?"
    const t = f - 55.8, seen = f - 57.6, z = seen < 0 ? lerp(1.25, 1.55, ease(t / 1.8)) : 1.75 + .08 * exp(-seen * 5) + seen * .05; scene(() => { shake(seen * B, 14); camera(800, 390, z); plate("hall"); const y = 398 - (seen > 0 ? hop(f, 10) : 0);
      if (seen >= 0) { X.save(); X.translate(800, 390); X.rotate(T * .5); X.globalCompositeOperation = "screen"; for (let i = 0; i < 14; i++) { X.rotate(PI / 7); X.fillStyle = "rgba(255,214,110,.3)"; X.beginPath(); X.moveTo(0, 0); X.lineTo(900, -90); X.lineTo(900, 90); X.fill(); } X.restore(); }
      if (seen < 0) X.filter = "brightness(0)"; thing("bucket", 800, y, 176, sway(f, .06)); thing("crown", 800, y - 112, 124, -.08); X.filter = "none"; if (seen < 0) dark(800, 390, 330, .85); });
    word("Who’s on the throne?", 800, 790, 140, T, 26.62, { to: 57.55 * B, from: 1.3 }); word("The bucket!", 800, 790, 190, T, 57.6 * B, { fill: "#ffd257" }); flash(seen * B, .2);
  }

  /* ---------- the dungeon ---------- */
  const lights = (f, a = .5) => { for (let i = 0; i < 4; i++) beam(200 + i * 400, 220 + i * 390 + sin(f * PI / 2 + i * 1.6) * 190, 820, 380, COL[(i + floor(f / 2)) % 6], a); };
  const cell = (f, a) => { plate("cell"); veil(.12 + .1 * hop(f, 1, .5), "90,20,90"); lights(f, a); };
  const SPOTS = [[200, 760], [430, 705], [1170, 705], [1400, 760], [640, 690], [960, 690], [800, 672]]; // who dances where, with the middle left free
  const crowd = (T, f, high = 60, o = () => ({})) => SPOTS.map((s, i) => [s, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(([[x, y], i]) => { if (i >= N) return; body(crew[i], x, y, 205, { up: hop(f, high, i * .5), turn: sway(f, .2, i * .25), mood: chat(T, i), ...o(i, x) }); });
  function downstairs(T, f) { // it is a party
    const t = f - 8; scene(() => { shake(t * B, 14); camera(800, 520, lerp(1.32, 1.02, easeOut(t / 5)), sway(f, .012)); cell(f, .55); crowd(T, f, 90); }); confetti(t * B, 60); notes(T, 260, 420, 4); notes(T + 1, 1340, 420, 4); word("Meanwhile, downstairs", 800, 120, 120, T, 8.4 * B, { from: 1.3 }); flash(t * B, .25);
  }
  function drum(T, f) { // out of the toilet bucket, one a beat
    const n = floor(f), p = f - n, i = (n - 14) % N, x = 420, foot = 850, w = 330, rise = sin(clamp(p / .92) * PI) ** .6; scene(() => { camera(520, 600, 1.55); cell(f, .5); [2, 3, 5].forEach((k, j) => k < N && k !== i && body(crew[k], 760 + j * 155, 800 - (j % 2) * 50, 185, { up: hop(f, 50, j * .5), turn: sway(f, .2, j * .3), mood: chat(T, k) }));
      shade(x, foot, w * .9, .5); thing("bucket", x, foot - w * .5, w); X.save(); X.beginPath(); X.rect(-400, -900, 2400, 900 + foot - w * .8); X.clip(); body(crew[i], x + sin(n * 2.3) * 14, foot - w * .72 + 200, 215, { up: 250 * rise, turn: sin(p * 6 + n) * .2, ground: false }); X.restore(); bucketFront(x, foot, w, .08 * exp(-p * 6)); }); word("Pop!", 1120, 190, 170, T, n * B + .05, { to: (n + .9) * B, turn: n % 2 ? .08 : -.08, fill: COL[n % 6] }); flash((f - 14) * B, .12);
  }
  /** The front of the bucket again, over whoever is in it. The front of its rim is a quarter of a circle down the picture. */
  function bucketFront(x, foot, w, squash = 0) { const h = w * P.bucket.height / P.bucket.width, top = foot - w * .5 - h / 2; X.save(); X.translate(x, foot); X.scale(1 + squash, 1 - squash); X.translate(-x, -foot); X.beginPath(); X.moveTo(x - w * .56, top + h * .1); X.lineTo(x - w * .425, top + h * .1); X.ellipse(x, top + h * .1, w * .425, h * .098, 0, PI, 0, true); X.lineTo(x + w * .56, top + h * .1); X.lineTo(x + w * .56, foot + 40); X.lineTo(x - w * .56, foot + 40); X.closePath(); X.clip(); thing("bucket", x, foot - w * .5, w); X.restore(); }
  function conga(T, f) { // "Twelve bells till midnight": they put them on
    const t = f - 19; scene(() => { camera(800, 560, 1.12, sway(f, .015)); cell(f, .5); crew.forEach((c, i) => { const x = 1500 - i * 205 + t * 62 - 190, on = T - (9.06 + i * .19), u = clamp((on + .3) / .3), k = on > 0 ? .3 * exp(-on * 6) : 0; body(c, x, 800, 215, { up: hop(f, 56, i * .25), turn: .14 + sway(f, .1, i * .12), mood: on > 0 && on < .3 ? 3 : chat(T, i), sy: 1 - k, sx: 1 + k * .6, hat: u > 0 ? (d) => { X.translate(0, -d * .5 - (1 - easeIn(u)) * 700); X.rotate(sin(T * 14 + i) * .16); thing("bell", 0, -d * .18, d * .72); } : null }); }); });
    word("Twelve bells till midnight", 800, 130, 124, T, 9.04, { from: 1.3 }); flash(t * B, .12);
  }
  function hooray(T, f) { // the winner comes through the ceiling, crown and all
    const t = f - 30, land = (t - .75) * B, y = 815; scene(() => { shake(land, 26); camera(800, 520, 1.08); cell(f, .3); beam(800, 800, 860, 460, "#ffe9a8", .8); crowd(T, f, 0, (i, x) => (land < 0 ? { mood: 3, turn: x < 800 ? .16 : -.16 } : { up: 230 * sin(clamp(land / .55) * PI) * (.7 + noise(i) * .6), turn: (x < 800 ? -1 : 1) * land * 1.1, mood: 1 })); const k = land > 0 ? .3 * exp(-land * 9) * cos(land * 26) : 0; winner(800, land < 0 ? lerp(-60, y, easeIn(t / .75)) : y, 270, { turn: land < 0 ? (1 - t / .75) * -5 : 0, sy: 1 - k, sx: 1 + k * .7, ground: land > -.1 }); dust(land, 800, y, 1.3); });
    word("Hooray!", 800, 190, 250, T, 14.22, { fill: "#ffd257" }); confetti(land); flash(land, .16);
  }
  function toss(T, f) { // up, and up again
    const u = ((f - 35.2) % 2) / 2, up = sin(u * PI) * 430, turn = u * PI * 2 * (floor((f - 35.2) / 2) % 2 ? 1 : -1); scene(() => { camera(800, 560 - up * .22, 1.16); cell(f, .5); const l = crew.slice(0, 7); l.forEach((c, i) => { const x = 800 + (i - (l.length - 1) / 2) * 172, down = abs(i - (l.length - 1) / 2); body(c, x, 850 - (i % 2) * 34, 200, { up: hop(f / 2 + .1, 46, 0), turn: (800 - x) / 2600, mood: chat(T, i), sy: 1 - .14 * exp(-min(u, 1 - u) * 12) / (1 + down) }); }); winner(800, 655 - up, 240, { turn, ground: false }); }); confetti(T - 10, 70); word("and it’s mine!", 800, 130, 130, T, 16.9, { to: 18.5, from: 1.3 }); flash((f - 35.2) * B, .12);
  }
  function faces(T, f) { // everybody's best move, two at a time
    const n = floor(f), p = f - n; for (let s = 0; s < 2; s++) { scene(() => { X.beginPath(); X.rect(s * 800, 0, 800, H); X.clip(); X.translate(s * 800, 0); const c = COL[(n + s * 2) % 6]; X.fillStyle = c; X.fillRect(0, 0, 800, H); X.save(); X.translate(400, 480); X.rotate(T * (s ? -.8 : .8)); X.fillStyle = "rgba(255,255,255,.24)"; for (let i = 0; i < 9; i++) { X.rotate(PI / 4.5); X.beginPath(); X.moveTo(0, 0); X.lineTo(1000, -170); X.lineTo(1000, 170); X.fill(); } X.restore();
      const me = (n + s) % 2 === 0, o = { ground: false, turn: [sin(f * PI) * .4, p * PI * 2, 0, sin(f * PI * 2) * .3][(n + s) % 4] * (s ? -1 : 1), sx: (n + s) % 4 === 2 ? cos(p * PI * 2) : 1, up: hop(f, 60) }; if (me) winner(400, 710, 390, o); else body(crew[(n * 3 + s) % N], 400, 710, 390, o); }); }
    X.fillStyle = "#fff3d8"; X.fillRect(793, 0, 14, H); flash(p * B, .07);
  }
  function bells(T, f) { // twelve of them, and the winner rings every one
    const h = clamp((f - 43) * 2, 0, 11.999), n = floor(h), p = h - n, X0 = (i) => 230 + (i % 6) * 228, dir = n < 6, at = (i) => (i < 6 ? X0(i) : X0(11 - i)), x0 = at(n), x1 = at(min(11, n + 1)), x = lerp(x0, x1, p), y = 520 + 4 * 300 * p * (1 - p); scene(() => { camera(800, 480, 1.03, sway(f, .012)); cell(f, .4); crew.forEach((c, i) => body(c, 800 + (i - (N - 1) / 2) * 215, 862, 180, { up: hop(f, 30, i * .5), turn: sway(f, .12, i * .3), mood: chat(T, i) }));
      for (let i = 0; i < 6; i++) { const hits = [i, 11 - i].filter((k) => k <= n), last = hits.length ? (h - max(...hits)) / 2 * B : 9, a = last < 2 ? sin(last * 22) * .5 * exp(-last * 2.6) : 0; X.save(); X.translate(X0(i), -20); X.rotate(a); X.strokeStyle = "#5a3a1a"; X.lineWidth = 10; X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 150); X.stroke(); thing("bell", 0, 220, 160); if (last < .16) { X.globalAlpha = 1 - last / .16; X.strokeStyle = "#fff3c8"; X.lineWidth = 12; X.beginPath(); X.arc(0, 220, 90 + last * 600, 0, 7); X.stroke(); } X.restore(); }
      winner(x, y + 60, 190, { ground: false, turn: (dir ? 1 : -1) * p * PI * 2, sy: 1 - .2 * exp(-p * 9) }); });
    word(String(n + 1), 800, 470, 270, T, (43 + n / 2) * B, { fill: COL[n % 6], from: 1.35 }); flash((f - 43) * B, .12);
  }
  function rules(T, f) { // "One of us rules forever": the crown goes round
    const line = [...crew.slice(0, 3), stars[0], ...crew.slice(3, 6)], M = line.length, me = line.indexOf(stars[0]), px = (i) => 800 + (i - (M - 1) / 2) * 212, ORDER = [me, 0, 4, 1, 5, 2, 6, 1, 4, 0, 5, me].map((i) => min(i, M - 1)), h = clamp((f - 49.4) * 2, 0, 10.999), n = floor(h), p = h - n, a = ORDER[n], b = ORDER[n + 1], done = h > 10.99 || f > 54.9, top = (i) => (line[i] === stars[0] ? HAT[1] : -.92);
    scene(() => { camera(800, 560, 1); cell(f, .5); line.forEach((c, i) => { const on = done ? i === me : (i === a && p < .35) || (i === b && p > .8), k = on ? 1.16 : 1; body(c, px(i), 810, 205 * k, { up: on ? 30 : hop(f, 22, i * .5), turn: on ? 0 : clamp((lerp(px(a), px(b), p) - px(i)) / 2600, -.2, .2), mood: on ? 1 : 2 }); });
      const u = done ? 1 : ease((p - .3) / .55), y = (i) => 810 - 30 - 238 * .5 + top(i) * 238; thing("crown", lerp(px(a), px(b), u) + (done ? HAT[0] * 238 : 0), lerp(y(a), y(b), u) - sin(u * PI) * 170 - 12, 140, u * PI * 2 * (b > a ? 1 : -1)); });
    word("One of us rules forever", 800, 130, 124, T, 23.66, { from: 1.3 }); flash((f - 49) * B, .12);
  }
  const tag = name === "You" || !name ? "You rule the dungeon!" : `${name} rules the dungeon!`;
  function finish(T, f) {
    const t = T - 59.4 * B, k = spring((T - 28.92) / .3); scene(() => { shake(T - 28.92, 18); camera(800, 520, 1.02); cell(f, .55); crowd(T, f, 70); winner(800, 850, 300, { up: hop(f, 46), turn: sway(f, .1) }); }); confetti(t + 1, 110);
    if (T > 28.9) { const w = 640 * k; X.save(); X.shadowColor = "rgba(20,4,14,.9)"; X.shadowBlur = 30 * q; X.drawImage(P.logo, 800 - w / 2, 175 - w * .225, w, w * .45); X.restore(); const c = spring((T - 29.1) / .35); if (T > 29.1) X.drawImage(P.logocrown, 800 - w / 2, 175 - w * .225 - (1 - c) * 260, w, w * .45); }
    word(tag, 800, 372, 104, T, 29.4, { from: 1.3, fill: "#ffd257", wide: 1300 }); flash(t, .16); flash(T - 28.92, .12);
  }

  const SCENES = [[0, alone], [8, downstairs], [14, drum], [19, conga], [25, cantStand], [30, hooray], [32, vacant], [35.2, toss], [39.2, faces], [43, bells], [49, rules], [55.6, whose], [59.4, finish]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; const f = T / B; let s = alone; for (const [from, go] of SCENES) if (f >= from - 1e-6) s = go; s(T, f); };
}
