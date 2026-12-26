// Blackjack's two films, both music videos for "Hit Me!" with no talking (Kevin's picks 2026-12-26). They star the chips of whoever is playing.
//  - the intro, "One More Card": on every "Hit me!" a giant card slams down on the dance floor, the pile gets silly, it topples, and an Ace and a Jack make 21
//  - the winner's film, "The Champagne Tower": the losers plop into giant glasses, the winner gets the one on top, and a giant bottle fills the lot.
//    It is the song from "Everybody's..." to the end.
// lib/film.js plays them; each song with its few effects is one soundtrack (tools/sounds/club21film.py), and the pictures come from tools/blackjack/filmpack.py.
// TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/blackjack/film.mjs).
import { castOf } from "./film.js";
import { LOGOFX } from "./logofx-data.js";

const W = 1600, H = 900, DIR = "/brand/club21/", LOGO = "/brand/hubs/games/fx/", FONT = "Limelight", PICS = {}; let loading = null;
const LINKS = LOGOFX.blackjack.parts.filter((p) => /tail/.test(p.anim)); // the panther's tail, link by link
const pic = (src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[src.split("/").pop().replace(/\.webp$/, "")] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const FILES = [...["room", "dj", "film/club", "film/roof", "film/glass", "film/bottle"].map((n) => `${DIR}${n}.webp`), ...["body", "eyes"].map((n) => `${LOGO}blackjack-${n}.webp`), ...LINKS.map((p) => LOGO + p.src)];
/** Fetch everything the films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

const LEN = 30.6, FROM = 10.35; // the winner's film starts this far into the song, and its scenes are timed by the song too
export const CARD_FILM = { label: "Blackjack intro film", song: "onemorecard", length: LEN, video: DIR + "film/intro.mp4", busy: 8.9, look: "club", load, make: async (ctx, players) => intro(ctx, await castOf(players)) };
/** winners are players. */
export const towerFilm = (winners) => ({ label: "The winner's film", song: "champagnetower", length: LEN - FROM, video: DIR + "film/win.mp4", busy: 12.4, look: "club", load,
  make: async (ctx, players) => win(ctx, await castOf(players), winners.map((p) => players.indexOf(p)).filter((i) => i >= 0 && i < 8), winners.length > 1 ? "WINNERS!" : winners[0].name === "You" || !winners[0].name ? "YOU WIN!" : `${winners[0].name.toUpperCase()} WINS!`) });

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const BEAT = 60 / 122, on = (n) => .02 + n * BEAT, beat = (T) => (T - .02) / BEAT; // 122 beats a minute, the first at .02
const hop = (T, i = 0) => abs(sin(beat(T) * PI + i * .35)); // everybody jumps on the beat
const GOLD = "#ffd27a", CREAM = "#fff4dc", RED = "#ff3b4e";

/** The cards, painted once: 500 x 700. The Jack is the DJ. */
function paintCards() {
  const make = (draw) => { const c = document.createElement("canvas"); c.width = 500; c.height = 700; const g = c.getContext("2d"); g.textAlign = "center"; g.textBaseline = "middle"; draw(g); return c; };
  const paper = (g, fill) => { g.fillStyle = fill; g.beginPath(); g.roundRect(3, 3, 494, 694, 38); g.fill(); g.strokeStyle = "#c79a45"; g.lineWidth = 6; g.stroke(); };
  const SPOTS = { 5: [[165, 190], [335, 190], [250, 350], [165, 510], [335, 510]], 6: [[165, 190], [335, 190], [165, 350], [335, 350], [165, 510], [335, 510]], 10: [[180, 150], [320, 150], [250, 216], [180, 283], [320, 283], [180, 417], [320, 417], [250, 484], [180, 550], [320, 550]] };
  const face = (r, s) => make((g) => {
    const red = "♥♦".includes(s); paper(g, "#fff8ea"); g.fillStyle = red ? "#d3222f" : "#17131a";
    for (const up of [1, 0]) { g.save(); if (!up) { g.translate(500, 700); g.rotate(PI); } g.font = `700 ${r === "10" ? 84 : 100}px "Open Sans", sans-serif`; g.fillText(r, 66, 72); g.font = "78px serif"; g.fillText(s, 66, 156); g.restore(); }
    if (SPOTS[r]) for (const [x, y] of SPOTS[r]) { g.save(); g.translate(x, y); if (y > 350) g.rotate(PI); g.font = "118px serif"; g.fillText(s, 0, 6); g.restore(); }
    else if (r === "A") { g.font = "440px serif"; g.fillText(s, 250, 366); g.fillStyle = GOLD; g.font = `400 92px ${FONT}`; g.fillText("21", 250, 388); }
    else { g.save(); g.beginPath(); g.roundRect(118, 118, 264, 464, 16); g.clip(); const f = g.createLinearGradient(0, 118, 0, 582); f.addColorStop(0, "#8d1023"); f.addColorStop(1, "#2a0610"); g.fillStyle = f; g.fillRect(118, 118, 264, 464); g.strokeStyle = "rgba(255,210,122,.35)"; g.lineWidth = 5; for (let i = 0; i < 18; i++) { g.beginPath(); g.moveTo(250, 350); g.lineTo(250 + cos(i * PI / 9) * 500, 350 + sin(i * PI / 9) * 500); g.stroke(); }
      g.drawImage(PICS.dj, 250 - 210, 350 - 262, 420, 480); g.restore(); g.strokeStyle = "#c79a45"; g.lineWidth = 8; g.beginPath(); g.roundRect(118, 118, 264, 464, 16); g.stroke(); }
  });
  const back = make((g) => { paper(g, "#fff8ea"); g.save(); g.beginPath(); g.roundRect(28, 28, 444, 644, 24); g.clip(); g.fillStyle = "#170c12"; g.fillRect(0, 0, 500, 700); g.strokeStyle = "#8d1023"; g.lineWidth = 26; for (let i = -14; i < 14; i++) { g.beginPath(); g.moveTo(i * 74, 0); g.lineTo(i * 74 + 700, 700); g.stroke(); }
    g.restore(); g.strokeStyle = "#d9ab55"; g.lineWidth = 8; g.beginPath(); g.roundRect(28, 28, 444, 644, 24); g.stroke(); g.fillStyle = "#170c12"; g.beginPath(); g.arc(250, 350, 108, 0, 7); g.fill(); g.stroke(); g.fillStyle = GOLD; g.font = `400 124px ${FONT}`; g.fillText("21", 250, 358); });
  return { back, ace: face("A", "♠"), jack: face("J", "♥"), ten: face("10", "♣"), six: face("6", "♦"), five: face("5", "♠"), four: face("5", "♥") };
}

export const intro = (X, stars) => film(X, stars);
/** up = the stars who won, cheer = what it says about them. */
export const win = (X, stars, up, cheer) => film(X, stars, { up, cheer });

function film(X, stars, won) {
  const all = [...stars.keys()], CARDS = paintCards();
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom, turn = 0) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .45) => { X.fillStyle = `rgba(8,2,6,${a})`; X.beginPath(); X.ellipse(x, y, max(0, w), max(0, w * .2), 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  const dj = (x, y, d, o) => at(x, y, () => { const k = d / 250; X.drawImage(PICS.dj, -210 * k, -262 * k, 420 * k, 480 * k); }, o);
  /** Words the song sings, in big gold letters. They stay put while the camera moves. */
  function say(text, x, y, size, T, from, to, { turn = 0, fill = GOLD } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.55, 1, spring(t / .2)), q = X.canvas.width / W;
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / .05) * clamp((to - T) / .08); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(10,2,6,.4)"; X.lineWidth = size * .27; X.strokeText(text, 0, 7); X.strokeStyle = "#2a0710"; X.lineWidth = size * .19; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  const glow = (x, y, r, c, a = 1) => { if (a <= 0 || r <= 0) return; X.save(); X.globalCompositeOperation = "lighter"; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); };
  /** Club lights swinging with the music. */
  function lasers(T, strong = .3, cols = ["255,60,90", "255,200,110", "255,60,90", "255,200,110", "255,90,200", "255,200,110"]) {
    X.save(); X.globalCompositeOperation = "lighter"; const b = beat(T); cols.forEach((c, i) => { const x = 130 + i * 268, a = sin(b * PI / 4 + i * 1.3) * .5, p = strong * (.55 + .45 * exp(-(b - floor(b)) * 3)); X.save(); X.translate(x, -40); X.rotate(a); const g = X.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, `rgba(${c},${p})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(-5, 0); X.lineTo(5, 0); X.lineTo(70, 1050); X.lineTo(-70, 1050); X.fill(); X.restore(); }); X.restore();
  }
  /** Gold and red paper coming down. */
  function paper(T, n = 60, fall = 260) { for (let i = 0; i < n; i++) { const y = ((noise(i * 3) * 1000 + T * fall * (.6 + noise(i) * .8)) % 1000) - 50, x = noise(i * 7) * W + sin(T * 2 + i) * 40; at(x, y, () => { X.fillStyle = [GOLD, CREAM, RED, "#d9a441"][i % 4]; X.fillRect(-9, -5, 18, 10); }, { turn: T * 3 + i, sy: cos(T * 6 + i) }); } }
  /** Sparks thrown out in a ring. t = seconds since the bang. */
  function sparks(x, y, t, far = 420, n = 44, life = .9) { if (t < 0 || t > life) return; const u = t / life; X.save(); X.globalCompositeOperation = "lighter"; X.lineCap = "round"; for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + noise(i), v = far * (.4 + noise(i * 3) * .6) * easeOut(u), px = x + cos(a) * v, py = y + sin(a) * v * .8 + 130 * u * u, l = 26 * (1 - u); X.strokeStyle = `rgba(255,${190 + noise(i * 5) * 60 | 0},${110 + noise(i * 9) * 90 | 0},${1 - u})`; X.lineWidth = 5 * (1 - u) + 1; X.beginPath(); X.moveTo(px, py); X.lineTo(px - cos(a) * l, py - sin(a) * l); X.stroke(); } X.restore(); }
  /** The puff when something heavy lands flat. */
  const thud = (x, y, t, w) => { if (t < 0 || t > .5) return; const u = t / .5; X.strokeStyle = `rgba(255,226,170,${.8 * (1 - u)})`; X.lineWidth = 16 * (1 - u) + 1; X.beginPath(); X.ellipse(x, y, w * (.7 + easeOut(u) * .7), w * (.7 + easeOut(u) * .7) * .3, 0, 0, 7); X.stroke(); };

  /* ---------- the places ---------- */
  const club = (dark = 0) => { X.drawImage(PICS.club, -40, -22, W + 80, H + 45); if (dark) { X.fillStyle = `rgba(12,3,12,${dark})`; X.fillRect(-400, -400, W + 800, H + 800); } };
  const room = (dark = 0) => { X.drawImage(PICS.room, -320, -160, 2240, 1220); if (dark) { X.fillStyle = `rgba(12,4,6,${dark})`; X.fillRect(-400, -400, W + 800, H + 800); } };
  /** Turning rays, for a close-up. */
  const rays = (T, a, b) => { X.fillStyle = a; X.fillRect(-300, -300, 2200, 1500); X.fillStyle = b; for (let i = 0; i < 14; i++) { const v = i * PI / 7 + T * .5; X.beginPath(); X.moveTo(800, 470); X.lineTo(800 + cos(v) * 1500, 470 + sin(v) * 1500); X.lineTo(800 + cos(v + .22) * 1500, 470 + sin(v + .22) * 1500); X.fill(); } };

  /* ---------- cards ---------- */
  /** A card standing up. x, y = its middle, w = how wide. */
  const card = (c, x, y, w, o) => at(x, y, () => { X.fillStyle = "rgba(0,0,0,.35)"; X.beginPath(); X.roundRect(-w / 2 + w * .02, -w * .7 + w * .035, w, w * 1.4, w * .08); X.fill(); X.drawImage(c, -w / 2, -w * .7, w, w * 1.4); }, o);
  /** A card lying down (or on its way), seen from a little above. lie: 1 flat on the floor, 0 standing. */
  const flat = (c, x, y, w, turn, { lie = 1, tip = 0 } = {}) => { const sq = lerp(1, .36, lie); for (const d of [15, 10, 5, 0]) at(x, y + d * lie, () => { X.scale(1, sq); X.rotate(turn); if (d) { X.fillStyle = d === 15 ? "#8f7a55" : "#e6d6b4"; X.beginPath(); X.roundRect(-w / 2, -w * .7, w, w * 1.4, w * .08); X.fill(); } else X.drawImage(c, -w / 2, -w * .7, w, w * 1.4); }, { turn: tip }); };
  const FACES = ["back", "six", "back", "four", "back", "ten", "back", "five"], THICK = 24;
  /** The pile: slams = when each card lands. Returns how high its top is. x, y = the middle of the bottom card. */
  function pile(T, slams, x, y, w = 560, from = 0) {
    let n = 0; slams.forEach((a, i) => { const t = T - a, k = i + from, wob = (noise(k * 5) - .5) * 46, turn = 1.25 + (noise(k * 3) - .5) * .9, card = CARDS[FACES[k % 8]];
      if (t >= 0) { const sq = exp(-t * 11) * sin(t * 40) * 6; flat(card, x + wob, y - n * THICK + sq, w, turn); n++; }
      else if (t > -.42) { const u = 1 + t / .42; flat(card, x + wob, lerp(-420, y - n * THICK, u * u), w, turn + (1 - u) * 2.2, { lie: ease(u * 1.15 - .15) }); } });
    return n * THICK;
  }
  /** Where the eight of them stand on top of the pile, the back ones first. */
  const SPOT = [[-150, -52], [0, -66], [150, -50], [-205, 2], [205, 4], [-105, 46], [105, 48], [0, 60]];
  const since = (T, slams) => { const a = slams.findLast((v) => T >= v); return a === undefined ? 9 : T - a; };
  /** Bounced up by each card, then dancing. */
  const bounce = (T, slams, i, high = 190) => { const t = since(T, slams), L = .44 + noise(i) * .1; return t < L ? sin(t / L * PI) * high * (.7 + noise(i * 3) * .5) : hop(T, i) * 26; };
  function crowd(T, x, y, slams, { d = 118, wide = 1, high = 190 } = {}) { SPOT.forEach(([sx, sy], k) => { const i = k % stars.length, up = bounce(T, slams, i, high), t = since(T, slams); shadow(x + sx * wide, y + sy + 4, d * .42 * (1 - up / 700), .35); chip(i, x + sx * wide, y + sy - d * .5 - up, d, { turn: sin(beat(T) * PI / 2 + i) * .16 + (t < .5 ? sin(t * 2 * PI / .5) * .25 * (i % 2 ? 1 : -1) : 0) }); }); }

  /* ---------- the logo, with his tail going ---------- */
  function logo(x, y, w, T, eyes = 0) {
    const L = LOGOFX.blackjack, k = w / L.w, q = (p) => [p.x / 100 * L.w, p.y / 100 * L.h, p.w / 100 * L.w, p.h / 100 * L.h];
    at(x - w / 2, y - L.h * k / 2, () => { X.scale(k, k); const [bx, by, bw, bh] = q(L.parts[0]); X.drawImage(PICS["blackjack-body"], bx, by, bw, bh);
      if (eyes > 0) { const [ex, ey, ew, eh] = q(L.parts.find((p) => /eyes/.test(p.anim))); X.save(); X.globalAlpha *= clamp(eyes); X.drawImage(PICS["blackjack-eyes"], ex, ey, ew, eh); X.restore(); }
      X.save(); LINKS.forEach((p, i) => { const [px, py, pw, ph] = q(p), [ox, oy] = p.o.split(" ").map(parseFloat), jx = px + ox / 100 * pw, jy = py + oy / 100 * ph; X.translate(jx, jy); X.rotate((-.6 + (.6 + .1 * i) * 3.4 * sin(beat(T) * PI / 2 - i * .28)) * PI / 180); X.translate(-jx, -jy); X.drawImage(PICS[p.src.replace(".webp", "")], px, py, pw, ph); }); X.restore(); });
  }

  /* ================= One More Card ================= */
  const S1 = [on(1), on(2), on(4), on(6)];
  function first(T) { // "Hit me! Hit me! One more time"
    const z = 1.06 + ease(T / 3.4) * .1; camera(800, 500, z); shake(since(T, S1), 22); club(.12); lasers(T, .3); const n = S1.filter((a) => T >= a).length, y = 735; shadow(800, y + 18, n ? 420 : 0, .5);
    if (!n) all.forEach((i) => { const x = 170 + i * 180; shadow(x, 762, 50, .4); chip(i, x, 700 - hop(T, i) * 30, 122, { turn: sin(T * 12 + i) * .12 }); });
    const top = pile(T, S1, 800, y); if (n) { const e = easeOut((T - S1[0]) / .42); if (e < 1) all.forEach((i) => { const [sx, sy] = SPOT[i], x = lerp(170 + i * 180, 800 + sx * 1.3, e), u = clamp((T - S1[0]) / .42); chip(i, x, lerp(700, y - top + sy - 59, u) - sin(u * PI) * 250, 118, { turn: u * 2 * PI * (i % 2 ? 1 : -1) }); }); else crowd(T, 800, y - top, S1.slice(1), { wide: 1.3 }); }
    S1.forEach((a, i) => thud(800, y - i * THICK, T - a, 430)); say("HIT ME!", 800, 130, 170, T, .06, .92, { turn: -.03 }); say("HIT ME!", 800, 130, 190, T, 1.0, 1.75, { turn: .03, fill: CREAM }); say("ONE MORE TIME!", 800, 130, 140, T, 1.8, 3.35);
  }
  function ten(T) { // "Got a ten and a six and a five"
    camera(800, 450, 1.02 + (T - on(7)) * .012); const HITS = [on(8), on(10), on(12)]; shake(since(T, HITS), 18); club(.45); lasers(T, .25);
    [["ten", 370, -.06], ["six", 800, .02], ["five", 1230, .07]].forEach(([c, x, turn], i) => { const t = T - HITS[i], u = clamp(1 + t / .3); if (u <= 0) return; const sq = t > 0 ? exp(-t * 9) * .12 * cos(t * 30) : 0, y = lerp(-400, 560, u * u); shadow(x, 832, 200 * u, .5); card(CARDS[c], x, y, 350, { turn: turn + (1 - u) * .5, sx: 1 + sq, sy: 1 - sq }); thud(x, 830, t, 230);
      if (t > 0) [[i * 2, -75], [i * 2 + 1, 75]].forEach(([k, dx]) => { const p = clamp(t / .34), py = lerp(700, 282, p) - sin(p * PI) * 190; chip(k, x + dx, py - (p === 1 ? hop(T, k) * 34 : 0), 118, { turn: p < 1 ? p * 2 * PI : sin(beat(T) * PI / 2 + k) * .18 }); }); });
    const late = T - HITS[2]; [6, 7].forEach((k, i) => chip(k, i ? 1440 : 160, 740 - hop(T, k) * 40, 130, { turn: sin(T * 8 + k) * .15 })); say("TEN", 370, 100, 110, T, HITS[0], HITS[1] - .02); say("SIXTEEN", 800, 100, 110, T, HITS[1], HITS[2] - .02); say("TWENTY-ONE!", 800, 100, 130, T, HITS[2], on(14) - .02); if (late > 0) sparks(800, 330, late, 760, 60);
  }
  const S3 = [on(17), on(18), on(20), ...Array.from({ length: 6 }, (_, i) => on(20.5 + i * .25))];
  function higher(T) { // "Hit me! Hit me!", and now they don't stop
    const base = 6, y = 760, n = S3.filter((a) => T >= a).length, rise = ease((T - on(19)) / 1.2); camera(800, lerp(480, 400, rise), lerp(1.08, .98, rise)); shake(since(T, S3), 16); club(.12); lasers(T, .34); shadow(800, y + 18, 420, .5);
    const old = pile(99, Array(base).fill(0), 800, y), top = old + pile(T, S3, 800, y - old, 560, base); crowd(T, 800, y - top, S3, { wide: 1.3, high: n > 3 ? 70 : 200 }); S3.slice(0, 3).forEach((a, i) => thud(800, y - old - i * THICK, T - a, 430)); dj(1440, 700 - hop(T) * 26, 190, { turn: sin(beat(T) * PI / 2) * .12 });
    say("HIT ME!", 800, 116, 170, T, on(16), on(17) - .03, { turn: -.03 }); say("HIT ME!", 800, 116, 190, T, on(17), on(18.6), { turn: .03, fill: CREAM }); say("ONE MORE TIME!", 800, 116, 130, T, on(18.7), on(21.6));
  }
  function faces(T) { // "Everybody's...": one of them on every beat
    const k = clamp(floor(beat(T) - 22 + .001), 0, 5), u = beat(T) - 22 - k, C = [["#a3122b", "#c4213a"], ["#c98a1f", "#e0a53a"], ["#5b1a7a", "#7a2a9c"], ["#a3122b", "#c4213a"], ["#c98a1f", "#e0a53a"], ["#1b1018", "#35202c"]][k]; rays(T, ...C); camera(800, 450, 1.12 - easeOut(u) * .12); const y = 480 - abs(sin(u * PI)) * 60, o = { turn: (k % 2 ? 1 : -1) * lerp(.35, -.12, easeOut(u)) };
    flat(CARDS[["back", "ten", "back", "six", "back", "jack"][k]], 800, 760, 760, 1.35 + k * .1); if (k === 5) dj(800, y, 440, o); else { chip(k, 800, y, 430, o); [[(k + 5) % 8, 250], [(k + 6) % 8, 1350]].forEach(([i, x]) => { shadow(x, 800, 100, .3); chip(i, x, 680 - hop(T, i) * 70, 210, { turn: sin(beat(T) * PI / 2 + i) * .25 }); }); } if (u < .3) glow(800, 450, 900, "255,240,210", .3 * (1 - u / .3));
  }
  /** The pile once it has got silly: 26 cards, leaning by lean (radians a card), standing on x, y. */
  function stack(T, n, x, y, lean, w = 400, extra = 0) { let px = x, a = 0; const H1 = 23; for (let i = 0; i < n; i++) { a += lean; px += sin(a) * H1 * 1.4; flat(CARDS[FACES[i % 8]], px + (noise(i * 5) - .5) * 30, y - i * H1 * max(.25, cos(a)), w, 1.25 + (noise(i * 3) - .5) * .9, { tip: a * .55 }); } return [px, y - n * H1 * max(.3, cos(a)) - extra, a]; }
  const topple = on(32);
  function wobble(T) { // higher than the mirror ball, and not very straight
    const t = T - on(28), late = T - topple, one = T >= topple ? 21 : 20; camera(800, 450, 1.03 + (late > 0 ? late * .05 : 0)); shake(late, 26); club(.16); lasers(T, .34); shadow(800, 850, 330, .55);
    const lean = late > .25 ? .0016 + easeIn((late - .25) / .8) * .055 : sin(t * 3.1) * .0011 * (1 + t); const [x, y, a] = stack(T, one, 800, 832, lean);
    if (late < 0) { const u = clamp(1 + late / .4); if (u > 0) flat(CARDS.jack, x, lerp(-420, y, u * u), 400, 1.3 + (1 - u) * 2, { lie: ease(u) }); }
    at(x, y, () => SPOT.forEach(([sx, sy], k) => { const slip = late > .45 ? easeIn((late - .45) / .7) * 700 : 0; chip(k, sx * .82 + slip * .5, sy * .7 - 44 - (late >= 0 && late < .4 ? sin(late / .4 * PI) * 80 : hop(T, k) * 16) + slip * .15, 88, { turn: sin(T * 5 + k) * .16 + slip * .006 }); }), { turn: a * .6 });
    dj(300, 720 - hop(T) * 20, 190, { turn: .16 + sin(T * 4) * .05 }); say("TWENTY-TWO!", 800, 800, 150, T, on(31), on(34) - .02, { fill: RED, turn: -.03 });
  }
  function out(T) { // "You're out the door!": across the whole of Las Vegas
    const t = T - on(34), D = on(37.2) - on(34); X.drawImage(PICS.roof, 0, 0, PICS.roof.width, PICS.roof.height * .56, -120 - t * 60, -60, 1920, 1080 * .56 * 1920 / 1920 * 1.75); lasers(T, .12);
    for (let i = 0; i < 11; i++) { const u = (t / D) * 1.5 - noise(i) * .5; at(-250 + u * 2150, 640 - sin(clamp(u) * PI) * 380 + noise(i * 3) * 220, () => X.drawImage(CARDS[FACES[i % 8]], -65, -91, 130, 182), { turn: t * 5 + i, sx: cos(t * 7 + i) }); }
    all.forEach((i) => { const u = t / D * 1.75 - i * .1; at(-160 + u * 1950, 690 - sin(clamp(u, 0, 1.2) * PI * .86) * (420 + (i % 3) * 60) + (i % 2) * 110, () => { X.strokeStyle = "rgba(255,244,214,.35)"; X.lineWidth = 9; X.lineCap = "round"; for (const v of [-34, 0, 34]) { X.beginPath(); X.moveTo(-90, v); X.lineTo(-230, v); X.stroke(); } chip(i, 0, 0, 165 + (i % 3) * 22, { turn: t * (5 + i % 3) * (i % 2 ? 1 : -1) }); }, { turn: lerp(-.5, .5, u) }); });
    say("YOU’RE OUT THE DOOR!", 800, 790, 122, T, on(34) + .02, on(37.2), { turn: -.02 });
  }
  const LAND = on(38), ROW = (i) => 190 + i * 174;
  function back(T) { // "Twenty-one! We own the floor!"
    const A = on(40), J = on(41), up = ease((T - on(41.6)) / .5); camera(800, 450, 1.02 + sin(beat(T) * PI / 4) * .008); shake(T - A, 20); shake(T - J, 20); room(.12); lasers(T, .22);
    [["ace", 430, -.1, A], ["jack", 1170, .1, J]].forEach(([c, x, turn, a]) => { const t = T - a, u = clamp(1 + t / .28); if (u > 0) { const sq = t > 0 ? exp(-t * 9) * .1 * cos(t * 30) : 0; card(CARDS[c], x, lerp(-420, 430, u * u) - up * hop(T) * 14, 335, { turn: turn + (1 - u) * .6, sx: 1 + sq, sy: 1 - sq }); sparks(x, 430, t, 480, 40); } });
    if (T > J) paper(T, 46); all.forEach((i) => { const t = T - LAND - i * .05, x = ROW(i), u = clamp(1 + t / .35); if (u <= 0) return; const sq = t > 0 ? exp(-t * 9) * .28 * cos(t * 28) : 0, wave = max(0, sin(beat(T) * PI - i * .55)) * 90 * up; shadow(x, 830, 64 * u, .5); chip(i, x, lerp(-150, 762, u * u) - (t > .3 ? wave || hop(T, i) * 18 : 0), 140, { turn: sin(beat(T) * PI / 2 + i * .4) * .14, sx: 1 + sq, sy: 1 - sq }); thud(x, 832, t, 80); });
    say("TWENTY-ONE!", 800, 128, 170, T, A, on(42) - .04); say("WE OWN THE FLOOR!", 800, 128, 128, T, on(42), on(45) - .04, { fill: CREAM });
  }
  function carpets(T) { // "Hit me! Hit me!": round the room on flying cards
    const t = T - on(45), b = beat(T); camera(800, 450, 1.05, sin(b * PI / 4) * .02); room(.18); lasers(T, .3); paper(T, 40);
    all.map((i) => { const a = i * PI / 4 + t * 1.55, z = (sin(a) + 1) / 2; return { i, a, z, x: 800 + cos(a) * 640, y: 470 + sin(a) * 190 + sin(t * 3 + i * 2) * 34, k: .55 + z * .75 }; }).sort((p, q) => p.z - q.z).forEach(({ i, a, x, y, k, z }) => { const tip = -cos(a) * -.12 + sin(t * 3 + i) * .08; flat(CARDS[["ace", "back", "jack", "ten", "back", "six", "five", "back"][i]], x, y, 250 * k, 1.57 + sin(a) * .5, { tip }); chip(i, x, y - 62 * k - hop(T, i) * 20 * k, 132 * k, { turn: tip + sin(b * PI / 2 + i) * .1 }); if (z > .93) glow(x, y, 160, "255,220,150", .12); });
    at(800, 440, () => dj(0, -hop(T) * 22, 190, { turn: sin(b * PI / 2) * .14 })); say("HIT ME!", 800, 118, 170, T, on(46), on(47) - .03, { turn: -.03 }); say("HIT ME!", 800, 118, 190, T, on(47), on(48.4), { turn: .03, fill: CREAM }); say("ONE MORE TIME!", 800, 118, 130, T, on(48.5), on(51.6));
  }
  const BANG = on(53);
  function ending(T) { // "Twenty-one!"
    const t = T - BANG, last = T - on(60), pop = spring(t / .35), spread = ease((t + .2) / .5); camera(800, 450, 1.02 + .02 * clamp(t / 3)); shake(t, 26); shake(last, 14); room(.2); lasers(T, .24); glow(800, 380, 760, "255,205,120", .38 * clamp(t + .1) + .25 * exp(-max(0, t) * 4) * (t > 0)); if (t > 0) paper(T, 54);
    [["ace", -1], ["jack", 1]].forEach(([c, s]) => card(CARDS[c], 800 + s * lerp(120, 500, spread), 385 - hop(T) * 8, 320, { turn: s * lerp(.02, .16, spread) }));
    if (t > 0) { logo(800, 378, 560 * lerp(.3, 1, pop), T, t < .9 ? 1 - t : last > 0 ? 1 : .15); sparks(800, 380, t, 820, 70, 1.1); sparks(800, 380, last, 760, 60, 1); }
    all.forEach((i) => { const big = last > 0 && last < .7 ? sin(last / .7 * PI) * 120 : t > 0 && t < .5 ? sin(t / .5 * PI) * 90 : 0, up = big || (last > 0 ? 0 : hop(T, i) * 22); shadow(ROW(i), 842, 58 * (1 - up / 400), .5); chip(i, ROW(i), 782 - up, 128, { turn: last > .7 ? 0 : sin(beat(T) * PI / 2 + i * .5) * .14 }); });
  }

  /* ================= The Champagne Tower ================= */
  const heroes = won?.up.length ? won.up : [0], rest = all.filter((i) => !heroes.includes(i));
  const G = 208, TIER = 158; // how wide a glass is at the rim, and one storey of the tower
  /** The ten glasses, from the top one down: x and the height of the rim. */
  const TOWER = [[0, 0], [-.5, 1], [.5, 1], [-1, 2], [0, 2], [1, 2], [-1.5, 3], [-.5, 3], [.5, 3], [1.5, 3]].map(([x, r]) => [800 + x * (G + 6), 250 + r * TIER, r]);
  const seat = TOWER.map(() => -1); heroes.forEach((i, k) => (seat[k] = i)); rest.slice().reverse().forEach((i, k) => (seat[9 - k] = i));
  /** A glass with somebody in it. x, y = the middle of the rim, w = how wide. dip: 0 up in the air above it, 1 in the bubbly. */
  function glass(x, y, w, T, who = -1, { dip = 1, turn = 0, d = .62, full = 1 } = {}) {
    const P = PICS.glass, k = w / GLASS.rim, x0 = -GLASS.cx * k, y0 = -GLASS.cy * k, w0 = P.width * k, h0 = P.height * k;
    at(x, y, () => { X.globalAlpha = full; X.drawImage(P, x0, y0, w0, h0);
      if (who >= 0) { const i = who, bob = dip >= 1 ? sin(T * 3 + i) * w * .015 + hop(T, i) * w * .09 : 0; chip(i, 0, -w * (d > .5 ? .13 : .1) - bob - (1 - dip) * w * 3, w * d, { turn: sin(beat(T) * PI / 2 + i) * .15 });
        // the front of the glass again, over the bottom of the chip
        X.save(); X.beginPath(); X.moveTo(-w, 0); X.lineTo(-w * .5, 0); X.ellipse(0, 0, w * .5, w * .5 * GLASS.tilt, 0, PI, 0, true); X.lineTo(w, 0); X.lineTo(w, w * 2); X.lineTo(-w, w * 2); X.clip(); X.drawImage(P, x0, y0, w0, h0); X.restore(); }
      fizz(T, w, who + 3); }, { turn });
  }
  const fizz = (T, w, seed) => { X.fillStyle = "rgba(255,248,220,.75)"; for (let i = 0; i < 9; i++) { const u = (T * (.5 + noise(i + seed) * .5) + noise(i * 3 + seed)) % 1, y = lerp(.42, .05, u); X.beginPath(); X.arc((noise(i * 7 + seed) - .5) * w * lerp(.35, .8, u), y * w, w * .011 * (1 + noise(i)), 0, 7); X.fill(); } };
  /** Bubbly thrown up by a splash. */
  const splash = (x, y, t, size = 1, n = 26) => { if (t < 0 || t > .8) return; for (let i = 0; i < n; i++) { const a = -PI * (.12 + noise(i + x) * .76), v = (380 + noise(i * 3) * 520) * size, px = x + cos(a) * v * t, py = y + sin(a) * v * t + 1100 * size * t * t, r = (5 + noise(i * 5) * 11) * size * (1 - t * .8); X.fillStyle = i % 3 ? "rgba(255,221,140,.92)" : "rgba(255,250,228,.95)"; X.beginPath(); X.arc(px, py, r, 0, 7); X.fill(); } };
  /** A stream falling from x, y down to y2, thickness w. go: how far it has got (0 to 1). */
  function stream(x, y, y2, w, T, go = 1, lean = 0) { if (go <= 0) return; const e = lerp(y, y2, clamp(go)); const g = X.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, "rgba(255,196,84,.55)"); g.addColorStop(.35, "rgba(255,240,190,.92)"); g.addColorStop(1, "rgba(240,170,60,.6)"); X.fillStyle = g; X.beginPath(); X.moveTo(x - w / 2, y); for (let i = 0; i <= 8; i++) X.lineTo(x - w / 2 + lean * i / 8 + sin(i * 1.7 + T * 14) * w * .1, lerp(y, e, i / 8)); for (let i = 8; i >= 0; i--) X.lineTo(x + w / 2 + lean * i / 8 + sin(i * 1.9 + T * 13) * w * .1, lerp(y, e, i / 8)); X.fill(); X.fillStyle = "rgba(255,253,240,.8)"; for (let i = 0; i < 5; i++) { const u = (T * 2.2 + i / 5) % 1; if (u < go) { X.beginPath(); X.ellipse(x + lean * u + (noise(i) - .5) * w * .5, lerp(y, y2, u), w * .09, w * .3, 0, 0, 7); X.fill(); } } if (go >= 1) for (let i = 0; i < 4; i++) { X.beginPath(); X.arc(x + lean + (noise(i + floor(T * 12)) - .5) * w * 2.4, y2 - noise(i * 3 + floor(T * 12)) * w, w * .14, 0, 7); X.fill(); } }
  function plops(T) { // "Everybody's...": in they go, one on every beat
    const who = rest.slice(0, 7), LANDS = who.map((_, k) => on(22 + k)), z = lerp(1.1, 1, ease((T - FROM) / 1)); camera(800, 470, z); shake(since(T, LANDS), 9); room(.16); lasers(T, .24);
    const places = [[260, 430, 225], [800, 420, 225], [1340, 430, 225], [530, 430, 225], [1070, 430, 225], [440, 640, 265], [1160, 640, 265]].map((p, k) => [...p, k]).sort((a, b) => a[1] - b[1]);
    for (const [x, y, w, k] of places) { shadow(x, y + w * GLASS.foot, w * .34, .5); const i = who[k], t = i === undefined ? -9 : T - LANDS[k]; glass(x, y, w, T, t >= 0 ? i : -1, { turn: t > 0 ? exp(-t * 5) * sin(t * 24) * .07 : 0 });
      if (i !== undefined && t < 0) { const u = clamp(1 + t / .6); if (u > 0) chip(i, lerp(x < 800 ? x - 260 : x + 260, x, u), lerp(-160, y - w * .13, u * u), w * .62, { turn: (1 - u) * 5 * (x < 800 ? -1 : 1) }); } splash(x, y - 6, t, w / 250); }
    heroes.forEach((i, k) => { const x = 800 + (k - (heroes.length - 1) / 2) * 190; shadow(x, 850, 78, .5); chip(i, x, 770 - hop(T, i) * 46, 175, { turn: sin(beat(T) * PI / 2) * .16 }); });
    const n = LANDS.filter((a) => T >= a).length; if (n) say("PLOP!", ...[[260, 200], [800, 170], [1340, 200], [530, 200], [1070, 200], [440, 400], [1160, 400]][n - 1], 92, T, LANDS[n - 1], LANDS[n - 1] + .4, { fill: CREAM, turn: n % 2 ? -.06 : .06 });
  }
  /** The whole tower. up(r): how far a row still is from its place; pour: seconds since the bottle started. */
  function tower(T, { up = () => 0, pour = -1 } = {}) {
    shadow(800, 250 + 3 * TIER + G * GLASS.foot + 4, 460, .55);
    for (let r = 3; r >= -1; r--) { // from the bottom up; what falls into a row is drawn behind the people in it
      const go = clamp((pour - .25 - r * .38) / .36); if (r >= 0 && pour > 0 && r === 3) TOWER.filter((g) => g[2] === 3).forEach(([x, y], n) => { for (const s of [-1, 1]) stream(x + s * G * .5, y + 6, y + G * GLASS.foot, 15, T + n, go, s * 9); });
      const over = clamp((pour - .25 - (r - 1) * .38) / .36); if (pour > 0 && r > 0) TOWER.filter((g) => g[2] === r - 1).forEach(([x, y], n) => { for (const s of [-1, 1]) stream(x + s * G * .5, y + 6, y + TIER - 6, 23 - r * 2, T + n, over, s * 9); });
      TOWER.forEach(([x, y, row], k) => { if (row !== r) return; const off = up(r); if (off < 900) glass(x, y - off, G, T, seat[k], { turn: off ? sin(off * .01) * .1 : 0 }); });
    }
  }
  const build = (T) => (r) => { const t = T - on(28.6 + (3 - r) * .8); return t >= 0 ? exp(-t * 9) * abs(sin(t * 16)) * 26 : t > -.4 ? (1 - (1 + t / .4) ** 2) * 850 : 999; };
  function stacks(T) { // the glasses pile themselves up, and the winner lands in the top one on "Twenty-one"
    const HOP = on(40), b = floor(beat(T) + .001), u1 = beat(T) - b;
    // three quick looks at the losers, one at the winner getting ready, then back for the jump
    if (b >= 31 && b < 34) { const [x, y] = TOWER[[7, 5, 9][b - 31]]; camera(x, y - 26, 2.3 - easeOut(u1) * .15, (b % 2 ? 1 : -1) * .04); } else if (b >= 34 && b < 37) camera(330, 700, 1.75 + (beat(T) - 34) * .04); else camera(800, 510, .92, sin((T - on(31)) * 2.4) * (T > on(31) ? .012 : 0)); for (let r = 0; r < 4; r++) shake(T - on(28.6 + r * .8), 12); shake(T - HOP, 18); room(.32); lasers(T, .24);
    const save = seat.slice(); heroes.forEach((_, k) => (seat[k] = T >= HOP ? heroes[k] : -1)); tower(T, { up: build(T) }); save.forEach((v, k) => (seat[k] = v));
    heroes.forEach((i, k) => { if (T >= HOP) { splash(TOWER[k][0], TOWER[k][1], T - HOP, .9, 34); return; } const [tx, ty] = TOWER[k], sx = 190 + k * 130, u = clamp(1 + (T - HOP) / .95), wind = clamp((T - on(37)) / .45) * (u > 0 ? 0 : 1); if (u <= 0) shadow(sx, 842, 74, .5); chip(i, lerp(sx, tx, ease(u)), lerp(772, ty - G * .13, u) - sin(u * PI) * 330 * (1 - u * .3) - (u > 0 ? 0 : hop(T, i) * 44 * (1 - wind)), lerp(165, G * .62, u), { turn: u * 4 * PI, sx: 1 + wind * .2, sy: 1 - wind * .24 }); });
    say("TWENTY-TWO!", 800, 100, 120, T, on(31), on(33.7), { fill: RED }); say("WHO’S ON TOP?", 800, 100, 120, T, on(34), on(37.6), { fill: CREAM }); say("TWENTY-ONE!", 800, 838, 118, T, HOP, on(42) - .02);
  }
  /** The giant bottle, held by nobody, mouth at x, y. */
  const bottle = (x, y, h, turn) => at(x, y, () => { const P = PICS.bottle, w = h * P.width / P.height; X.drawImage(P, -w / 2, 0, w, h); }, { turn });
  const POP = on(42.5);
  function pours(T) { // "We own the floor!": pop, and down it all comes
    const t = T - POP, inn = easeOut((T - on(41.9)) / .3); camera(800, 470, .95); shake(t, 26); room(.32); lasers(T, .28); const mx = 1010, my = 112; tower(T, { pour: t - .2 });
    if (t > .08) { X.save(); X.lineCap = "round"; X.lineJoin = "round"; const e = clamp((t - .08) / .2); for (const [w, c] of [[44, "rgba(244,176,66,.75)"], [26, "rgba(255,232,170,.95)"], [9, "rgba(255,253,240,.95)"]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(mx, my); X.quadraticCurveTo(lerp(mx, 905, e), lerp(my, 84, e) + sin(T * 20) * 3, lerp(mx, 862, e), lerp(my, 236, e)); X.stroke(); } X.restore(); splash(862, 240, (T * 1.8) % .5, .45, 14); }
    bottle(lerp(1700, mx, inn), lerp(-160, my, inn), 620, -1.74 + sin(T * 9) * .012); if (t > 0) { const u = t / 1.1; if (u < 1) at(mx - 780 * u, my - 230 * sin(u * PI) + 300 * u * u, () => { X.fillStyle = "#c98f55"; X.beginPath(); X.roundRect(-22, -30, 44, 60, 10); X.fill(); X.fillStyle = "#e7b984"; X.beginPath(); X.ellipse(0, -28, 27, 14, 0, 0, 7); X.fill(); }, { turn: t * 14 }); sparks(mx, my, t, 420, 40); }
    say("POP!", 420, 170, 170, T, POP, POP + .8, { fill: CREAM, turn: -.08 }); say("WE OWN THE FLOOR!", 800, 840, 104, T, POP + .85, on(46) - .03);
  }
  function slides(T) { // "Hit me! Hit me!": the losers come down the waterfall, and bob about in the bubbles
    const t = T - on(46), top = 300, R = 400, tall = R * GLASS.tilt, pool = 772; room(.4); lasers(T, .2); glow(800, 250, 620, "255,205,120", .3);
    glass(800, top, R * 2, T, heroes[0], { d: .34 }); heroes.slice(1, 3).forEach((i, k) => chip(i, 800 + (k ? 200 : -200), top - 90 - hop(T, i) * 40, 200, { turn: sin(beat(T) * PI / 2) * .15 }));
    X.save(); X.beginPath(); X.moveTo(800 - R, top); X.ellipse(800, top, R, tall, 0, PI, 0, true); X.lineTo(800 + R + 50, pool + 40); X.lineTo(800 - R - 50, pool + 40); X.closePath(); X.clip();
    const g = X.createLinearGradient(800 - R - 50, 0, 800 + R + 50, 0); [[0, "#c47a1e"], [.12, "#f0b550"], [.3, "#d98f2c"], [.5, "#ffe09a"], [.7, "#dc9430"], [.88, "#f3bd5c"], [1, "#b86f1a"]].forEach(([a, c]) => g.addColorStop(a, c)); X.fillStyle = g; X.globalAlpha = .93; X.fillRect(0, 200, W, 700); X.globalAlpha = 1; X.lineCap = "round";
    for (let i = 0; i < 90; i++) { const x = 800 + (noise(i) - .5) * 2 * R, v = 620 + noise(i * 3) * 620, y = ((noise(i * 7) * 900 + t * v) % 900) + 180, out = (x - 800) / R * 40; X.strokeStyle = ["rgba(255,250,226,.75)", "rgba(255,226,150,.6)", "rgba(150,84,14,.38)"][i % 3]; X.lineWidth = 3 + noise(i * 5) * 9; X.beginPath(); X.moveTo(x + out * (y - 200) / 600, y); X.lineTo(x + out * (y - 80) / 600, y + 90 + noise(i) * 130); X.stroke(); } X.restore();
    X.strokeStyle = "rgba(255,250,228,.95)"; X.lineWidth = 15; X.lineCap = "round"; X.beginPath(); X.ellipse(800, top + 4, R, tall, 0, PI, 0, true); X.stroke();
    const wait = [], fall = 1.05; rest.forEach((i, k) => { const s = k * BEAT - .5, u = (t - s) / fall, x0 = 800 + (k % 2 ? 1 : -1) * (265 + (k * 37) % 90), x1 = 800 + (k - (rest.length - 1) / 2) * min(212, 1400 / rest.length); if (u < 0) return; if (u < 1) chip(i, lerp(x0, x1, u * u), lerp(top - 130, pool - 10, u * u) - sin(min(1, u * 3) * PI) * 60, 170, { turn: (k % 2 ? 1 : -1) * u * 2 * PI }); else wait.push([i, x1, t - s - fall]); });
    wait.forEach(([i, x, a]) => { const up = exp(-a * 3) * cos(a * 9) * 70; chip(i, x, pool - 46 + up - hop(T, i) * 26, 165, { turn: sin(T * 4 + i) * .18 }); });
    X.fillStyle = "#eeb24a"; X.beginPath(); X.moveTo(-60, 960); X.lineTo(-60, pool + 18); for (let i = 0; i <= 28; i++) X.lineTo(-60 + i * 62, pool + 20 + sin(i * 1.2 + T * 6) * 11); X.lineTo(1700, 960); X.fill();
    for (let j = 0; j < 2; j++) { X.fillStyle = j ? "#fffaea" : "#f3dcaa"; for (let i = 0; i < 74; i++) { const x = -40 + i * 23, r = (15 + noise(i + j * 9) * 20) * (abs(x - 800) < R + 60 ? 1.25 : .85); X.beginPath(); X.arc(x, pool + 26 + j * 13 + sin(i * .5 + T * 6 + j) * 10, r, 0, 7); X.fill(); } }
    wait.forEach(([, x, a]) => splash(x, pool, a, .8, 22));
    say("HIT ME!", 330, 120, 128, T, on(46) + .05, on(47) - .02, { turn: -.06 }); say("HIT ME!", 1270, 120, 140, T, on(47), on(48.4), { turn: .06, fill: CREAM }); say("ONE MORE TIME!", 800, 842, 84, T, on(48.5), on(51.7));
  }
  function finale(T) { // "Twenty-one!"
    const t = T - on(52), last = T - on(60); camera(800, lerp(300, 518, ease(t / 1.7)), lerp(1.75, .9, ease(t / 1.7))); shake(last, 16); room(.32); lasers(T, .3); glow(800, 240, 520, "255,205,120", .34); paper(T, 60); sparks(800, 230, T - on(53), 620, 60, 1); tower(T, { pour: 9 });
    for (const [x, s] of [[130, 1], [1470, -1]]) { const y = 530; bottle(x, y, 360, s * .06); X.save(); X.globalCompositeOperation = "lighter"; X.lineCap = "round"; for (let i = 0; i < 26; i++) { const u = (T * 1.6 + noise(i)) % 1, a = -PI / 2 + (noise(i * 3) - .5) * 1.2, v = u * 230; X.strokeStyle = `rgba(255,${200 + noise(i) * 50 | 0},130,${1 - u})`; X.lineWidth = 5 * (1 - u) + 1; X.beginPath(); X.moveTo(x + cos(a) * v, y + sin(a) * v + 60 * u * u); X.lineTo(x + cos(a) * (v + 22), y + sin(a) * (v + 22) + 60 * u * u); X.stroke(); } X.restore(); glow(x, y - 40, 150, "255,220,150", .5); }
    sparks(420, 230, T - on(56), 380, 40); sparks(1180, 230, T - on(57), 380, 40); sparks(800, 230, last, 800, 70, 1); say(won.cheer, 800, 838, min(122, 1900 / won.cheer.length), T, on(54), 99);
  }

  const SCENES = won ? [[0, plops], [on(28.25), stacks], [on(42) - .01, pours], [on(46), slides], [on(52), finale]]
    : [[0, first], [on(7), ten], [on(14), higher], [on(22), faces], [on(28), wobble], [on(34), out], [on(37.2), back], [on(45), carpets], [on(52), ending]];
  const len = won ? LEN - FROM : LEN;
  return (now) => { const T = won ? now + FROM : now;
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#22070f"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    const fade = max(1 - now / .3, (now - len + .45) / .4); if (fade > 0) { X.fillStyle = `rgba(42,10,18,${clamp(fade)})`; X.fillRect(0, 0, W, H); }
  };
}
/** Where things are in the picture of the glass (tools/blackjack/filmpack.py prints these): the rim's width and middle, how round the rim looks, and how far below it the foot is (in rims). */
const GLASS = { rim: 557, cx: 319, cy: 71, tilt: .21, foot: .7 };
