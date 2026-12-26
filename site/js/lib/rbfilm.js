// Ride the Bus's intro film, "Shotgun!" (Kevin's pick 2026-12-26; then "just get into the song", no talking). It is a music video for Next Stop, Down: everybody wants the front
// seat of the scenic bus, so they squash the driver out of his own window. The bus rolls off without him, through ROAD CLOSED and half off a cliff, and there they dance.
// It stars the chips of whoever is playing. lib/film.js plays it; the song and a few effects are one soundtrack (tools/sounds/shotgunfilm.py), and the pictures
// come from tools/ride-the-bus/filmpack.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/ride-the-bus/film.mjs).
// The winner's film, "Parachute" (his pick the same day, "music and fun"), is further down: the bus drops off the cliff, a parachute opens, the winner dances on top of it and last
// place hangs on behind. It is the song from "nobody move" to the end.
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 30.4; // the scenes land on the words being sung
const FONT = '"Bowlby One"', DIR = "/brand/ride-the-bus/", LOGO = "/brand/hubs/games/fx/ride-the-bus-", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(), key = n.split("/").pop().replace("ride-the-bus-", ""); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = ["bus", "cliff", "luggage", "film/stop", "film/driver", "film/driver1", "film/driver2", "film/chute", `${LOGO}road`, `${LOGO}s`, `${LOGO}stones0`, `${LOGO}stones1`, `${LOGO}stones2`];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

const FROM = 10.86; // the winner's film starts this far into the song, and its scenes are timed by the song too
/** winners and last are players; last is null when everybody won. */
export const parachuteFilm = (winners, last) => ({ label: "The winner's film", song: "parachute", length: 30.3 - FROM, video: DIR + "film/win.mp4", busy: 3.4, load,
  make: async (ctx, players) => win(ctx, await castOf(players), winners.map((p) => players.indexOf(p)), last ? players.indexOf(last) : -1, winners.length > 1 ? "WINNERS!" : winners[0].name === "You" || !winners[0].name ? "YOU WIN!" : `${winners[0].name.toUpperCase()} WINS!`) });
export const SHOTGUN_FILM = { label: "Ride the Bus intro film", song: "shotgun", length: LEN, video: DIR + "film/intro.mp4", busy: 2.8, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const BEAT = 60 / 116.5;

export const intro = (X, stars) => film(X, stars);
/** up = the stars who won, last = the one who came last (-1 for nobody), cheer = what it says about the winner. */
export const win = (X, stars, up, last, cheer) => film(X, stars, { up, last, cheer });

function film(X, stars, won) {
  const all = [...stars.keys()], SEATS = [260, 381, 498, 615, 725, 838, 954, 1071], GOLD = "#ffd98a";
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  /** The same, kept inside the painting. */
  const within = (x, y, zoom) => camera(clamp(x, 800 / zoom + 12, W - 800 / zoom - 12), clamp(y, 450 / zoom + 8, H - 450 / zoom - 8), zoom);
  const shake = (t, much = 16) => { if (t >= 0 && t < .5) { const k = much * (1 - t / .5); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .4) => { X.fillStyle = `rgba(20,6,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .13, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** The driver (0 calm, 1 shouting, 2 watching his bus go), measured the same way. */
  const driver = (mood, x, y, d, o) => at(x, y, () => { const k = d / 440; X.drawImage(PICS[`driver${mood || ""}`], -312 * k, -401 * k, 624 * k, 704 * k); }, o);
  /** Words somebody shouts or the song sings, in big letters with a dark edge. They stay put while the camera moves. */
  function say(text, x, y, size, T, from, to, { turn = 0, fill = "#fff4dc" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.6, 1, spring(t / .2)), q = X.canvas.width / W;
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / .05) * clamp((to - T) / .08); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.12; X.strokeStyle = "rgba(30,8,2,.35)"; X.lineWidth = size * .3; X.strokeText(s, 0, v + 6); X.strokeStyle = "#4a1606"; X.lineWidth = size * .2; X.strokeText(s, 0, v); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  const dust = (x, y, r, a) => { X.fillStyle = `rgba(233,178,122,${a})`; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); };
  /** A cloud of dust, u from 0 to 1. */
  const cloud = (x, y, u, w, seed = 0, n = 16) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = noise(i + seed) * PI, v = easeOut(u) * w * (.35 + noise(i * 3 + seed)); dust(x + cos(a) * v, y - sin(a) * v * .55, w * (.1 + .16 * noise(i * 7 + seed)) * (.4 + u), .5 * (1 - u)); } };

  /* ---------- the bus ---------- */
  const wheel = (cx, cy, spin) => { X.save(); X.beginPath(); X.arc(cx, cy, 58, 0, 7); X.clip(); X.translate(cx, cy); X.rotate(spin); X.translate(-cx, -cy); X.drawImage(PICS.bus, 0, 0, 1335, 364); X.restore(); };
  const teal = (x, y, w, turn = 0) => at(x, y, () => X.drawImage(PICS.luggage, 22, 7, 384, 290, -w / 2, -w * .755, w, w * .755), { turn });
  const tan = (x, y, w, turn = 0) => at(x, y, () => X.drawImage(PICS.luggage, 1560, 56, 342, 240, -w / 2, -w * .7, w, w * .7), { turn });
  /** The bus, 1335 x 364, with its top left corner at x, y and tipping about the wheel nearest the edge. inside() draws the people, in the bus's own measurements. */
  function bus(x, y, { k = 1, tip = 0, roll = 0, bags = 2, cab } = {}, inside) {
    at(x + 773 * k, y + 313 * k, () => { X.translate(-773, -313); if (bags) tan(980, 18, 150, -.03); if (bags > 1) teal(1110, 16, 160, .03);
      if (cab) { X.save(); X.beginPath(); X.rect(1166, 66, 60, 90); X.clip(); cab(); X.restore(); }
      X.drawImage(PICS.bus, 0, 0, 1335, 364); if (roll) { wheel(219.5, 300, roll); wheel(1175.5, 303, roll); } inside?.(); }, { turn: tip * PI / 180, sx: k, sy: k });
  }
  /** Everybody heaped on the front seat, all hats. */
  const HEAP = [[1068, 196, .05], [1004, 212, -.3], [1118, 208, .3], [1036, 142, -.24], [1102, 134, .26], [956, 222, -.5], [1072, 88, .08], [990, 158, -.55]];
  const heap = (T, wild = 1, d = 92) => [5, 7, 6, 3, 4, 1, 2, 0].forEach((i) => { const [x, y, a] = HEAP[i]; chip(i, x + sin(T * 13 + i * 2) * 5 * wild, y + cos(T * 11 + i * 3) * 5 * wild, d, { turn: a + sin(T * 9 + i) * .16 * wild }); });
  const sat = (i, seat, T, { d = 92, hop = 0, turn = 0 } = {}) => chip(i, SEATS[seat], 190 - hop, d, { turn });

  /* ---------- the places ---------- */
  const stop = () => { X.drawImage(PICS.stop, -60, -34, W + 120, H + 68); X.drawImage(PICS.stop, 0, 0, W, H); X.save(); X.translate(62, 286); X.fillStyle = "#7a2a10"; X.font = `400 23px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("BUS", 0, 0); X.restore(); };
  /** The cliff, with the lip of the road where it is in the game: 848, 575. */
  const cliff = () => X.drawImage(PICS.cliff, 848 - 848 * 1.28, 575 - 640 * 1.28, 1600 * 1.28, 900 * 1.28);
  /** The road going by: far things slowly, the road fast. dist = how far the bus has gone. */
  function roadBy(dist) {
    const P = PICS.stop, cut = 560, band = (sy, sh, go) => { const w = 1125, y = sy * 1.25, n = floor(go / w); for (let i = n; i < n + 4; i++) { const x = i * w - go; if (x > 1900 || x < -w - 300) continue; at(x + (i % 2 ? w : 0), y, () => X.drawImage(P, 380, sy, 900, sh, 0, 0, w + 1, sh * 1.25 + 1), { sx: i % 2 ? -1 : 1 }); } };
    band(0, cut / 1.25, dist * .16 + 400); band(cut / 1.25, 720 - cut / 1.25, dist + 400);
    X.fillStyle = "rgba(255,225,170,.16)"; for (let i = 0; i < 12; i++) { const w = 160 + noise(i) * 340, x = ((noise(i * 5) * 2400 - dist * (1.1 + noise(i * 3) * .5)) % 2400 + 2400) % 2400 - 400; X.fillRect(x, 600 + noise(i * 9) * 200, w, 3); }
  }
  const barrier = (x, y, k = 1) => at(x, y, () => { X.fillStyle = "#4b3322"; for (const v of [-170, 150]) X.fillRect(v, -250, 20, 260); for (const v of [-150, -70]) { X.save(); X.beginPath(); X.rect(-215, v, 430, 48); X.clip(); X.fillStyle = "#fff1d8"; X.fillRect(-215, v, 430, 48); X.fillStyle = "#cf2a1c"; for (let i = -6; i < 7; i++) { X.beginPath(); X.moveTo(i * 76, v + 48); X.lineTo(i * 76 + 38, v + 48); X.lineTo(i * 76 + 76, v); X.lineTo(i * 76 + 38, v); X.fill(); } X.restore(); }
    X.fillStyle = "#f6c623"; X.strokeStyle = "#23140a"; X.lineWidth = 9; X.beginPath(); X.roundRect(-190, -330, 380, 160, 16); X.fill(); X.stroke(); X.fillStyle = "#23140a"; X.font = `400 62px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("ROAD", 0, -288); X.fillText("CLOSED", 0, -218); }, { sx: k, sy: k });
  const planks = (x, y, t, n = 16) => { if (t < 0 || t > 1.4) return; for (let i = 0; i < n; i++) { const a = -PI * (.1 + noise(i) * .8), v = 500 + noise(i * 3) * 900; at(x + cos(a) * v * t, y + sin(a) * v * t + 1100 * t * t, () => { X.fillStyle = ["#cf2a1c", "#fff1d8", "#f6c623", "#4b3322"][i % 4]; X.fillRect(-45, -11, 90, 22); }, { turn: noise(i * 5) * 6 + t * (8 + noise(i) * 10) }); } };
  const pebbles = (T, n = 5, x = 850) => { X.fillStyle = "#7a3a1e"; for (let i = 0; i < n; i++) { const u = (T * .55 + i / n) % 1; X.globalAlpha = 1 - easeIn(u); X.beginPath(); X.arc(x + i * 7 + u * 40, 600 + 420 * u * u, 4 + noise(i) * 6, 0, 7); X.fill(); } X.globalAlpha = 1; };

  /* ---------- how they got there: "Well I missed the turn and I lost the brake" ---------- */
  function rush(T) { // SHOTGUN! Everybody into the one seat
    const t = T - .5, close = ease((T - 1.05) / .45), rock = T > .75 ? sin(T * 24) * 1.1 : 0; within(lerp(800, 1150, close), lerp(450, 520, close), lerp(1.02, 1.5, close)); stop(); shadow(825, 742, 640, .5);
    bus(215, 390, { tip: rock }, () => { all.forEach((i) => { const a = t - .3 - i * .07; if (a > 0) { const [hx, hy, ha] = HEAP[i], e = easeOut(a / .22); chip(i, lerp(700, hx, e) + sin(T * 17 + i * 2) * 6, lerp(130, hy, e) + cos(T * 15 + i) * 6, 92, { turn: ha + sin(T * 14 + i) * .2 }); } }); });
    const sq = clamp((T - 1.1) / .7); driver(sq > 0 ? 1 : 0, 1421 + sq * 16 + sin(T * 30) * sq * 5, 494, 84 + sq * 8, { turn: .1 + sin(T * 22) * .12 * sq, sx: 1 - sq * .14, sy: 1 + sq * .1 });
    all.forEach((i) => { const px = 180 + i * 172, a = t - i * .07; if (a > .3) return; const e = clamp(a / .3), jump = T < .5 ? abs(sin(T * 12 + i)) * 46 : 0; chip(i, lerp(px, 915, e), lerp(800, 520, e) - jump - sin(e * PI) * 150, lerp(128, 92, e), { turn: a > 0 ? e * 2 * PI * (i % 2 ? 1 : -1) : sin(T * 20 + i) * .15 }); });
    for (let i = 0; i < 5; i++) cloud(400 + i * 220, 850, (t - i * .08) / .9, 330, i * 20);
    say("SHOTGUN!", 800, 180, 200, T, .05, 1.3, { fill: GOLD, turn: sin(T * 40) * .012 });
  }
  function pop(T) { // out he comes, and the bus rolls off without him
    const t = T - 1.8, e = clamp(t / .5), go = 420 * easeIn((t - .3) / .8); within(1150, 540, 1.4); shake(t - .5, 20); stop(); shadow(825 + go, 742, 640, .5); bus(215 + go, 390, { tip: sin(T * 24) * 1.1, roll: go / 58 }, () => heap(T));
    const x = lerp(1440, 1290, e), y = lerp(494, 742, e) - sin(e * PI) * 330, land = exp(-(t - .5) * 9) * .3; shadow(1290, 812, 70 * e); if (e < 1) driver(1, x, y, lerp(92, 165, e), { turn: e * 4 * PI }); else driver(t > .7 ? 2 : 1, 1290, 748, 165, { sx: 1 + land, sy: 1 - land }); cloud(1290, 800, (t - .5) / .7, 200, 3);
  }
  function rolling(T) { // nobody is driving
    const t = T - 2.65, go = 1500 + t * 1500, bump = abs(sin(T * 9)) * 7; camera(850, 450, 1); roadBy(go); shadow(825, 742, 640, .5); bus(60, 390 - bump, { tip: sin(T * 13) * .8, roll: go / 58 }, () => heap(T, 1.5)); barrier(1450 + (3.42 - T) * 700, 800, 1.05);
  }
  function skid(T) { // "oh no!": through the sign, and very nearly off the end
    const t = T - 3.4, u = easeOut(t / 1.1), x = lerp(-900, 75, u), tip = t < .85 ? lerp(-3, 0, u) : 11 * spring((t - .85) / .4); camera(800, 450, 1.03); shake(t, 30); shake(t - .85, 14); cliff();
    bus(x, 262, { tip, roll: -u * 9 }, () => heap(T, 1.8)); for (let i = 0; i < 6; i++) cloud(x + 200 + i * 60, 590, (t - i * .13) / .8, 230, i * 11); planks(lerp(420, 900, clamp(t)), 420, t); if (t > .8) pebbles(T); say("OH NO!", 800, 160, 180, T, 3.42, 4.5, { fill: GOLD, turn: .04 });
  }

  /* ---------- stuck on the edge ---------- */
  /** The whole mob in a line, sliding from one end of the bus to the other. p: 0 all at the back, 1 all at the front. */
  const mob = (T, p, spread = 86, wild = 1) => all.forEach((i) => { const x = lerp(248, 1078 - 7 * spread, p) + ((i * 5) % 8) * spread; chip(i, x, 190 - abs(sin(T * 9 + i * 1.7)) * 20 * wild, 92, { turn: sin(T * 7 + i * 2) * .14 * wild }); });
  function seesaw(T) { // "But I sure do love the view we take, oh no!"
    const p = T < 6.4 ? 1 - ease((T - 4.7) / 1.3) : T < 7.7 ? 0 : ease((T - 7.75) / .6), tip = lerp(-6, 12, p) + sin(T * 3) * .8;
    camera(800, 450, 1.04); cliff(); bus(75, 262, { tip }, () => mob(T, p, 74)); if (p > .4) pebbles(T); say("LOVE THE VIEW!", 800, 160, 140, T, 5.3, 6.9); say("OH NO!", 800, 160, 180, T, 7.75, 8.5, { fill: GOLD, turn: -.04 });
  }
  function wheels(T) { // "Two wheels on and there's two wheels free"
    const free = T > 9.75, tip = 7 + sin(T * 3) * .8; if (free) camera(1230, 640, 2.5); else camera(315, 520, 2.5); cliff(); bus(75, 262, { tip, roll: 0 }, () => mob(T, .5, 74, .2)); if (free) { at(848, 575, () => { X.translate(-773, -313); wheel(1175.5, 303, T * 9); }, { turn: tip * PI / 180 }); }
    say("TWO WHEELS ON", 800, 790, 116, T, 8.62, 9.72); say("TWO WHEELS FREE", 800, 790, 116, T, 9.8, 10.85);
  }
  function freeze(T) { // "And nobody move, 'cause it's one, two, three"
    camera(820, 430, 1.26); cliff(); bus(75, 262, { tip: 4 }, () => all.forEach((i) => sat(i, i, T, { turn: T > 11.8 ? sin(T * 40 + i) * .03 : 0 }))); say("NOBODY MOVE!", 800, 780, 130, T, 10.95, 11.8);
    [["1", 11.87, 420], ["2", 12.13, 800], ["3", 12.4, 1180]].forEach(([n, a, x]) => say(n, x, 770, 220, T, a, 12.92, { fill: GOLD }));
  }
  function chorus(T) { // "Ride the bus! Ride the bus! Hang on tight and don't you fuss"
    const b = T / BEAT, tip = 3 + sin(b * PI) * 7, low = T > 16.6; if (low) { camera(820, 460, 1.3); X.rotate(0); } else camera(800, 450, 1.03); cliff(); bus(75, 262, { tip }, () => all.forEach((i) => sat(i, i, T, { hop: abs(sin(b * PI + i * .4)) * 44, turn: sin(b * PI) * .22 }))); pebbles(T, 6);
    say("RIDE THE BUS!", 800, 160, 165, T, 12.95, 14.5, { fill: GOLD }); say("RIDE THE BUS!", 800, 160, 165, T, 14.7, 16.5, { fill: GOLD, turn: -.03 }); say("HANG ON TIGHT", 800, 790, 120, T, 16.7, 17.85); say("AND DON’T YOU FUSS!", 800, 790, 110, T, 17.95, 19.05);
  }
  function faces(T) { // "Ride the bus! Ride the bus!": the riders, close up
    const n = clamp(floor((T - 19.1) / .45), 0, 3), i = (n * 2) % stars.length, j = (n * 2 + 1) % stars.length, b = T / BEAT; camera(800, 450, 1.2 + ((T - 19.1) % .45) * .1); X.rotate(sin(b * PI) * .05); cliff(); at(800, 470, () => X.drawImage(PICS.bus, 830, 60, 420, 330, -900, -640, 1800, 1414)); chip(i, 520, 500 - abs(sin(b * PI)) * 50, 380, { turn: sin(b * PI) * .15 }); chip(j, 1080, 500 - abs(cos(b * PI)) * 50, 380, { turn: -sin(b * PI) * .15 });
    say("RIDE THE BUS!", 800, 800, 150, T, 19.15, 20.85, { fill: GOLD });
  }
  function longWay(T) { // "It's a mighty long way down"
    const t = T - 20.9, off = t - .25; camera(lerp(1050, 1230, ease(t)), lerp(430, 632, ease((t - .3) / .9)), lerp(1.2, 1.7, ease(t))); cliff();
    bus(75, 262, { tip: 6 + sin(T * 5), bags: off > 0 ? 1 : 2 }, () => all.forEach((i) => sat(i, i, T, { turn: .12 + sin(T * 8 + i) * .05 }))); if (off > 0) { const u = clamp(off / 1.5), k = lerp(170, 14, u); teal(1185 + off * 45, 290 + 590 * easeOut(u) * u + 60, k, off * 7); cloud(1255, 905, (off - 1.42) / .5, 60, 4, 9); } say("A MIGHTY LONG WAY DOWN", 800, 130, 96, T, 21.0, 22.75);
  }
  function oneOfUs(T) { // "for one of us": they all look at whoever is at the front
    const t = T - 22.8, last = stars.length - 1; camera(lerp(850, 1000, ease(t)), 440, lerp(1.35, 1.7, ease(t / 1.2))); cliff(); bus(75, 262, { tip: 5 + sin(T * 5), bags: 1 }, () => all.forEach((i) => sat(i, i, T, { hop: 0, turn: i === last ? sin(T * 34) * .06 : .3 * spring((t - .1 - i * .03) / .25) })));
    const u = (T * 1.3) % 1; at(75 + 1071 + 64, 415 + u * 60, () => { X.fillStyle = "#9fdcff"; X.globalAlpha = 1 - u; X.beginPath(); X.arc(0, 0, 9, 0, 7); X.fill(); }); say("FOR ONE OF US!", 800, 790, 120, T, 22.85, 24.2);
  }
  /** The logo in its pieces, w wide with its middle at x, y. fall: seconds since the S let go. */
  function logo(x, y, w, T, slip, fall) {
    const k = w / 937; at(x, y, () => { X.translate(-468, -332); X.drawImage(PICS.road, 0, 0, 864, 645); [["stones0", 779, 364], ["stones1", 744, 391], ["stones2", 755, 392]].forEach(([n, a, b], i) => { const u = (T * .5 + i / 3) % 1; X.globalAlpha = u < .4 ? min(1, u * 9) : 1 - (u - .4) / .6; X.drawImage(PICS[n], a, b + (u < .4 ? 0 : 200 * ((u - .4) / .6) ** 2)); }); X.globalAlpha = 1;
      if (fall < 0) at(804, 465, () => X.drawImage(PICS.s, -179, -268), { turn: slip }); }, { sx: k, sy: k });
  }
  function ending(T) { // "Next stop... down", and then the driver catches up
    const t = T - 24.2, DROP = 26.7, HIT = 27.35, fall = T - DROP, hit = T - HIT, walk = T - 27.9, tip = hit < 0 ? 4 + sin(T * 4) : 4 + 10 * spring(hit / .4) - 6 * ease((hit - .4) / 1.2) + sin(T * 4) * .7; camera(800, 450, 1.02); shake(hit, 26); cliff(); bus(75, 262, { tip, bags: 1 }, () => all.forEach((i) => sat(i, i, T, { hop: hit > 0 ? exp(-hit * 5) * 70 * abs(sin(hit * 14 + i)) : 0, turn: sin(T * 4 + i) * .06 })));
    const drop = lerp(-420, 0, spring(t / .4)), w = 480, lx = 690, ly = 198 + drop, slip = .09 * ease((T - 25.2) / .3) + .13 * ease((T - 25.9) / .3) + sin(T * 20) * .008; logo(lx, ly, w, T, slip, fall);
    if (fall >= 0) { const k = w / 937, e = clamp(fall / (HIT - DROP)), sx = lx + (804 - 468) * k, sy = ly + (465 - 332) * k, a = tip * PI / 180; // it lands on the bonnet, and rides there
      const bx = 848 + cos(a) * 520 - sin(a) * -205, by = 575 + sin(a) * 520 + cos(a) * -205; at(lerp(sx, bx, e), hit < 0 ? lerp(sy, by, e * e) : by, () => X.drawImage(PICS.s, -179 * k, -268 * k, 275 * k, 290 * k), { turn: hit < 0 ? slip + e * .5 : a + .3 }); if (hit > 0) cloud(bx, by, hit / .7, 170, 6, 12); }
    if (walk > 0) { const e = easeOut(walk / .8), dx = lerp(-160, 250, e); shadow(dx, 826, 100); driver(2, dx, 705 - (walk < .8 ? abs(sin(walk * 12)) * 30 : 0), 205, { turn: .08 + (walk > 1.1 ? sin(walk * 9) * .1 : 0) }); }
    say("NEXT STOP...", 1130, 800, 110, T, 25.65, 26.6); say("DOWN!", 1130, 800, 160, T, 26.75, 28.2, { fill: GOLD });
  }

  /* ---------- the winner's film ---------- */
  const puff = won && (() => { const c = document.createElement("canvas"); c.width = 640; c.height = 300; const g = c.getContext("2d"); for (let i = 0; i < 26; i++) { const x = 110 + noise(i) * 420, r = 45 + noise(i * 3) * 65, y = 190 - noise(i * 7) * 70 * (1 - abs(x - 320) / 330), f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, "rgba(255,226,190,.5)"); f.addColorStop(1, "rgba(255,196,150,0)"); g.fillStyle = f; g.fillRect(0, 0, 640, 300); } return c; })();
  /** High over the canyon. deep: 0 up in the sky to 1 far down; rise: how far the clouds have gone up past us. */
  function sky(deep, rise, seed = 0) { X.drawImage(PICS.cliff, 1120, deep * 560, 928, 522, -40, -23, W + 80, H + 46); clouds(rise, seed, 0, 6); }
  const clouds = (rise, seed, a, b) => { for (let i = a; i < b; i++) { const k = .7 + noise(i + seed) * 1.5, y = ((noise(i * 3 + seed) * 1500 - rise * k) % 1500 + 1500) % 1500 - 380; X.drawImage(puff, noise(i * 5 + seed) * 1700 - 380, y, 640 * k, 300 * k); } };
  const riders = won ? all.filter((i) => !won.up.includes(i) && i !== won.last) : [], beat = (T) => (T - 12.95) / BEAT;
  const party = (T, wild = 1) => riders.forEach((i, n) => sat(i, riders.length > 5 ? n : n + 1, T, { hop: abs(sin(beat(T) * PI + n * .5)) * 40 * wild, turn: sin(beat(T) * PI + n) * .22 * wild }));
  const TOP = -816; // the top of the parachute, over the middle of the bus's roof
  /** Whoever won, side by side on top. */
  const heroes = (T, y, d = 236, wild = 1) => { const n = won.up.length, k = n < 2 ? d : d * max(.42, 1.25 / n ** .62), gap = k * .92; won.up.forEach((i, j) => { const x = (j - (n - 1) / 2) * gap; chip(i, x, y - k * .42 + (x / 640) ** 2 * 300 - abs(sin(beat(T) * PI + j * .7)) * 60 * wild, k, { turn: sin(beat(T) * PI + j) * .2 * wild }); }); };
  /** Last place on a suitcase, on a rope from the bumper at x, y. */
  const towed = (T, x, y, swing, rope = 1) => { if (won.last < 0) return; const a = swing + sin(T * 2.3) * .16, L = 250, hx = x + sin(a + .5) * L, hy = y + cos(a + .5) * L; if (rope) { X.strokeStyle = "#e9c48c"; X.lineWidth = 9; X.lineCap = "round"; X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + 14, (y + hy) / 2 + 20, hx, hy); X.stroke(); } at(hx, hy, () => { teal(0, 66, 190); chip(won.last, 0, -58, 150, { turn: sin(T * 9) * .1 }); }, { turn: -a * .7 }); };
  /** The bus under its parachute; x, y = the middle of the roof. open: 0 shut to 1 full; sag: 0 pulling to 1 fallen over the roof. */
  function rig(T, x, y, k, { turn = 0, open = 1, sag = 0, wild = 1, tow = 1, top = 1 } = {}) {
    at(x, y, () => { const cw = 1330 * open * (1 + sin(T * 5) * .012), ch = 1330 * PICS.chute.height / PICS.chute.width * open * lerp(1 + sin(T * 5) * .02, .62, sag), foot = lerp(-300, 118, sag);
      if (sag < 1) { X.strokeStyle = "#5a2a14"; X.lineWidth = 6; for (let i = 0; i < 9; i++) { const u = i / 4 - 1; X.beginPath(); X.moveTo(u * cw * .47, foot - 14 - (1 - abs(u)) * 12); X.lineTo(u * 590, 26); X.stroke(); } }
      if (tow) towed(T, 655, 290, -turn * 2); bus(-667, 0, { bags: 0 }, () => party(T, wild)); X.drawImage(PICS.chute, -cw / 2, foot - ch, cw, ch); if (top) heroes(T, foot - ch + 14, 236, wild);
    }, { turn, sx: k, sy: k });
  }
  function teeter(T) { // "And nobody move, 'cause it's one, two, three"
    const t = max(0, T - 12.38), u = t / .57, tip = 6 + sin(T * 3) * 2 + 46 * easeIn(u ** .6); camera(820, 440, 1.16); shake(t - .02, 14); cliff(); bus(75 + 330 * u * u, 262 + 620 * u * u, { tip, bags: 0 }, () => all.forEach((i) => sat(i, i, T, { turn: sin(T * 40 + i) * .04, hop: t ? 40 * u : 0 }))); pebbles(T, 6);
    say("NOBODY MOVE!", 800, 150, 140, T, 10.95, 11.8); [["1", 11.87, 420], ["2", 12.13, 800], ["3", 12.4, 1180]].forEach(([n, a, x]) => say(n, x, 160, 220, T, a, 12.92, { fill: GOLD }));
  }
  function pops(T) { // "Ride the bus! Ride the bus!": the parachute opens, and up goes the winner
    const t = T - 12.95, open = spring(t / .42), fly = clamp((t - .12) / .75), rise = 900 * easeOut(t / .7) + t * 260, turn = sin(beat(T) * PI / 2) * .09 * clamp(t), y = lerp(660, 510, spring((t - .1) / .5)); camera(800, 450, 1); shake(t, 18); sky(.05, rise, 3);
    rig(T, 780, y, .42, { turn, open: max(.05, open), wild: clamp(t), top: fly >= 1 }); if (fly < 1) at(780, y, () => heroes(T, lerp(120, TOP, easeOut(fly)) - sin(fly * PI) * 260, 236, 0), { turn, sx: .42, sy: .42 }); clouds(rise * 1.6, 40, 0, 2);
    say("RIDE THE BUS!", 800, 805, 150, T, 12.97, 14.5, { fill: GOLD }); say("RIDE THE BUS!", 800, 805, 150, T, 14.7, 16.5, { fill: GOLD, turn: -.02 });
  }
  function hangOn(T) { // "Hang on tight and don't you fuss": last place, behind on a rope
    const t = T - 16.6; sky(.3, 700 + t * 420, 11); X.save(); camera(won.last < 0 ? 640 : 1010 + t * 12, won.last < 0 ? 560 : 640, 1.25); rig(T, 520, 340, .86, { turn: sin(beat(T) * PI / 2) * .07 }); X.restore(); clouds(1200 + t * 800, 60, 0, 2); say("HANG ON TIGHT", 800, 120, 120, T, 16.7, 17.85); say("AND DON’T YOU FUSS!", 800, 120, 110, T, 17.95, 19.05);
  }
  function onTop(T) { // "Ride the bus! Ride the bus!": the winner, close up
    const t = T - 19.1; sky(.12, 300 + t * 380, 23); camera(800, 450, 1.02 + t * .05); at(800, 640, () => { const w = 2300, h = w * PICS.chute.height / PICS.chute.width; X.drawImage(PICS.chute, -w / 2, -24, w, h); heroes(T, 0, 400, .9); }, { turn: sin(beat(T) * PI / 2) * .05 }); say(won.cheer, 800, 800, min(150, 1900 / won.cheer.length), T, 19.15, 20.85, { fill: GOLD });
  }
  function farDown(T) { // "It's a mighty long way down"
    const t = T - 20.9; sky(lerp(.15, .75, ease(t / 1.9)), 200 + t * 300, 31); rig(T, lerp(700, 860, t / 1.9), lerp(150, 520, t / 1.9), lerp(.34, .2, t / 1.9), { turn: sin(T * 2.4) * .12 }); clouds(500 + t * 700, 70, 0, 3); say("A MIGHTY LONG WAY DOWN", 800, 800, 96, T, 21.0, 22.75);
  }
  function snapped(T) { // "for one of us"
    const t = T - 22.8, cut = t - .5, u = max(0, cut - .25); sky(.8, 900 + t * 420, 47); X.save(); camera(1010, 620, 1.25); rig(T, 520, 340, .86, { turn: .03, tow: cut < 0, wild: cut > 0 ? .15 : 1 }); if (cut >= 0) at(520, 340, () => towed(T, 655, 290 + 2600 * u * u, 0, 0), { turn: .03, sx: .86, sy: .86 }); X.restore(); if (won.last >= 0) say("FOR ONE OF US!", 800, 120, 120, T, 22.85, 24.15);
  }
  function lands(T) { // "Next stop... down": back where they started
    const HIT = 26.75, t = T - 24.2, hit = T - HIT, u = clamp(t / (HIT - 24.2)), k = .6, thud = hit > 0 ? exp(-hit * 6) * sin(hit * 26) : 0, y = lerp(-230, 518, u ** 1.15) + thud * 22, sag = ease((hit - .1) / .8), plop = T - 27.75; camera(800, 450, 1.02); shake(hit, 24); shake(plop, 16); stop(); shadow(820, 742, lerp(200, 420, u), .15 + .35 * u);
    rig(T, 820, y, k, { turn: hit < 0 ? sin(T * 2.2) * .07 * (1 - u) : 0, sag, tow: 0, wild: hit > .5 ? 1 : .4 }); for (let i = 0; i < 4; i++) cloud(520 + i * 200, 745, (hit - i * .04) / .9, 260, i * 13);
    const hop = hit > 0 ? abs(sin(beat(T) * PI)) * 34 : 0; shadow(235, 838, 92); driver(hit > 0 && hit < .7 ? 1 : hit < 0 ? 2 : 0, 235, 716 - hop, 190, { turn: hit > 0 ? sin(beat(T) * PI) * .14 : .06 });
    if (won.last >= 0) { const e = clamp(1 + plop / .32), land = plop > 0 ? exp(-plop * 7) * .3 : 0; if (e > 0) { shadow(1400, 850, 90 * e); at(1400, lerp(-200, 790, e * e), () => { teal(0, 20, 150, .06); chip(won.last, 0, -72, 122, { turn: plop > 0 ? sin(T * 5) * .1 : .3 }); }, { sx: 1 + land, sy: 1 - land }); cloud(1400, 840, plop / .8, 190, 9); } }
    say("NEXT STOP...", 800, 120, 120, T, 25.65, 26.6); say("DOWN!", 800, 130, 180, T, 26.76, 27.9, { fill: GOLD }); say(won.cheer, 800, 120, min(140, 1900 / won.cheer.length), T, 28.0, 31, { fill: GOLD });
  }

  const SCENES = won ? [[FROM, teeter], [12.95, pops], [16.6, hangOn], [19.1, onTop], [20.9, farDown], [22.8, snapped], [24.2, lands]] : [[0, rush], [1.8, pop], [2.65, rolling], [3.4, skid], [4.7, seesaw], [8.55, wheels], [10.9, freeze], [12.93, chorus], [19.1, faces], [20.9, longWay], [22.8, oneOfUs], [24.2, ending]];
  const len = won ? 30.3 - FROM : LEN;
  return (now) => { const T = won ? now + FROM : now;
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#7a2f14"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    const fade = max(1 - now / .35, (now - len + .45) / .4); if (fade > 0) { X.fillStyle = `rgba(58,20,8,${clamp(fade)})`; X.fillRect(0, 0, W, H); }
  };
}
