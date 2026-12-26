// Ride the Bus's intro film. Short, and nobody talks (Kevin 2026-12-26: "the videos being shorter using the chorus with no words"): the bus hangs off the cliff and nobody dares breathe. A fly lands on the
// front bumper, and the bus tips. All eyes go wide as the chorus of Next Stop, Down starts, and the S falls off the logo.
// It stars the chips of whoever is playing. lib/film.js plays it; the song and a few effects are one soundtrack (tools/sounds/shortintros.py and shotgunfilm.py), and the pictures
// come from tools/ride-the-bus/filmpack.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/ride-the-bus/film.mjs).
// The winner's film, "Parachute" (his pick the same day, "music and fun"), is further down: the bus drops off the cliff, a parachute opens, the winner dances on top of it and last
// place hangs on behind. It is the song from "nobody move" to the end.
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 12;
const FONT = '"Bowlby One"', DIR = "/brand/ride-the-bus/", LOGO = "/brand/hubs/games/fx/ride-the-bus-", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(), key = n.split("/").pop().replace("ride-the-bus-", ""); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = ["bus", "cliff", "luggage", "film/stop", "film/driver", "film/driver1", "film/driver2", "film/chute", `${LOGO}road`, `${LOGO}s`, `${LOGO}stones0`, `${LOGO}stones1`, `${LOGO}stones2`];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

/** FACES_AT: a closer look. LANDS: the fly, on the bumper. GULP: everybody has noticed. SONG: the chorus. NAME: the logo. DROP: the S lets go, and HIT, on "DOWN!", it lands on the bus. */
const FACES_AT = 1.05, LANDS = 2.85, GULP = 3.4, SONG = 4, NAME = 7.7, DROP = 9.58, HIT = 10.18;
/** The faces the riders pull. */
export const FACES = ["flat", "shock"];
const FROM = 10.86; // the winner's film starts this far into the song, and its scenes are timed by the song too
/** winners and last are players; last is null when everybody won. */
export const parachuteFilm = (winners, last) => ({ label: "The winner's film", song: "parachute", length: 30.3 - FROM, video: DIR + "film/win.mp4", busy: 3.4, load,
  make: async (ctx, players) => win(ctx, await castOf(players), winners.map((p) => players.indexOf(p)), last ? players.indexOf(last) : -1, winners.length > 1 ? "WINNERS!" : winners[0].name === "You" || !winners[0].name ? "YOU WIN!" : `${winners[0].name.toUpperCase()} WINS!`) });
export const SHOTGUN_FILM = { label: "Ride the Bus intro film", song: "shotgun", length: LEN, video: DIR + "film/intro.mp4", busy: 4.4, load, make: async (ctx, players) => intro(ctx, await castOf(players, FACES)) };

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
  const shake = (t, much = 16) => { if (t >= 0 && t < .5) { const k = much * (1 - t / .5); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .4) => { X.fillStyle = `rgba(20,6,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .13, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage((o?.mood && stars[i][o.mood]) || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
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
  const sat = (i, seat, T, { d = 92, hop = 0, turn = 0, mood } = {}) => chip(i, SEATS[seat], 190 - hop, d, { turn, mood });

  /* ---------- the places ---------- */
  const stop = () => { X.drawImage(PICS.stop, -60, -34, W + 120, H + 68); X.drawImage(PICS.stop, 0, 0, W, H); X.save(); X.translate(62, 286); X.fillStyle = "#7a2a10"; X.font = `400 23px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("BUS", 0, 0); X.restore(); };
  /** The cliff, with the lip of the road where it is in the game: 848, 575. */
  const cliff = () => X.drawImage(PICS.cliff, 848 - 848 * 1.28, 575 - 640 * 1.28, 1600 * 1.28, 900 * 1.28);
  const pebbles = (T, n = 5, x = 850) => { X.fillStyle = "#7a3a1e"; for (let i = 0; i < n; i++) { const u = (T * .55 + i / n) % 1; X.globalAlpha = 1 - easeIn(u); X.beginPath(); X.arc(x + i * 7 + u * 40, 600 + 420 * u * u, 4 + noise(i) * 6, 0, 7); X.fill(); } X.globalAlpha = 1; };

  /* ---------- the intro: nobody says a word ---------- */
  /** The fly, about as wide as d. still: it has landed. */
  const fly = (x, y, d, T, still, turn = 0) => at(x, y, () => {
    const flap = still ? .25 : abs(sin(T * 90)); X.fillStyle = "rgba(255,255,255,.75)"; for (const v of [-1, 1]) at(-3, -9, () => { X.beginPath(); X.ellipse(-9, 0, 15, 6.5, 0, 0, 7); X.fill(); }, { turn: v * (.35 + flap * .55) + .5 });
    X.strokeStyle = "#1d1512"; X.lineWidth = 2; X.lineCap = "round"; for (const v of [-8, 0, 8]) { X.beginPath(); X.moveTo(v * .6, 4); X.lineTo(v * 1.3, 13); X.stroke(); }
    for (const [c, a, b, w, h] of [["#1d1512", -4, 0, 14, 9], ["#2f5f6a", -8, -2, 8, 5], ["#c4311f", 11, -2, 6.5, 6.5], ["#fff", 13, -4, 1.9, 1.9]]) { X.fillStyle = c; X.beginPath(); X.ellipse(a, b, w, h, .1, 0, 7); X.fill(); }
  }, { turn, sx: d / 34, sy: d / 34 });
  const sweat = (x, y, d, t) => { const u = t % 1; X.globalAlpha = 1 - u; at(x + d * .38, y - d * .28 + u * d * .5, () => { X.fillStyle = "#9fdcff"; X.beginPath(); X.moveTo(0, -d * .1); X.quadraticCurveTo(d * .06, 0, 0, d * .045); X.quadraticCurveTo(-d * .06, 0, 0, -d * .1); X.fill(); }); X.globalAlpha = 1; };
  const BUMPER = [1322, 262]; // where the fly lands, in the bus's own measurements
  const creak = (T) => 3 + sin(T * 2.1) * .9; // how far the bus leans
  const seated = (T, mood, o = () => ({})) => all.forEach((i) => sat(i, i, T, { mood, ...o(i) }));
  function hanging(T) { // half a bus over the edge, and nobody dares breathe
    const u = T / FACES_AT; camera(lerp(790, 830, u), lerp(450, 440, u), lerp(1.03, 1.12, ease(u))); cliff(); bus(75, 262, { tip: creak(T) }, () => seated(T, "flat")); pebbles(T, 4);
  }
  function sweating(T) { // closer: not a twitch. Then something goes bzzz
    const t = T - FACES_AT, u = clamp(t / (LANDS - .85 - FACES_AT)), look = clamp((u - .1) * 1.4); camera(lerp(720, 800, u), 440, 1.62); cliff(); const fx = lerp(120, 1330, u), fy = 70 + sin(T * 9) * 26;
    bus(75, 262, { tip: creak(T) }, () => { seated(T, "flat", (i) => ({ turn: clamp((fx - SEATS[i]) / 1400, -.12, .12) * look })); [1, 4, 6].forEach((i, k) => sweat(SEATS[i], 190, 92, T * .9 + k * .37)); fly(fx, fy, 30, T, false, sin(T * 9) * .2); });
  }
  function landing(T) { // on the front bumper, of all places
    const t = T - (LANDS - .85), u = ease(t / .85), down = T - LANDS, lean = creak(T) + (down > 0 ? 7 * ease(down / .7) : 0), [bx, by] = BUMPER; camera(1330, 560 + clamp(down / .8) * 40, 2.5); cliff();
    bus(75, 262, { tip: lean }, () => { seated(T, "flat"); fly(bx - (1 - u) * 260, by - 8 - (1 - u) * 190 + sin(T * 12) * 16 * (1 - u), 34, T, down > 0, down > 0 ? 0 : .3 * sin(T * 12)); });
  }
  function gulp(T) { // one after another, eyes like dinner plates
    const t = T - GULP; camera(1040, 440, 2 + t * .15); shake(t, 6); cliff(); bus(75, 262, { tip: lerp(creak(T) + 7, 13, ease(t / .6)) }, () => { all.forEach((i) => sat(i, i, T, { mood: t > .04 + (7 - i) * .045 ? "shock" : "flat", turn: .06, hop: t > .04 + (7 - i) * .045 ? exp(-(t - .04 - (7 - i) * .045) * 9) * 14 : 0 })); fly(BUMPER[0], BUMPER[1] - 8, 34, T, true); });
  }
  function ride(T) { // "Ride the bus! Ride the bus!"
    const t = T - SONG, b = t / BEAT, tip = 8 + sin(b * PI) * 9 * spring(t / .4); camera(lerp(960, 830, ease(t / .5)), 450, lerp(1.5, 1.06, ease(t / .5))); shake(t, 22); cliff(); bus(75, 262, { tip }, () => { all.forEach((i) => sat(i, i, T, { mood: "shock", hop: abs(sin(b * PI + i * .4)) * 46, turn: sin(b * PI) * .24 })); fly(BUMPER[0], BUMPER[1] - 8, 34, T, true); }); pebbles(T, 7); for (let i = 0; i < 4; i++) cloud(760 + i * 40, 590, ((t + i * .26) % 1.03) / .9, 170, i * 11, 8);
  }
  /** The logo in its pieces, w wide with its middle at x, y. fall: seconds since the S let go. */
  function logo(x, y, w, T, slip, fall) {
    const k = w / 937; at(x, y, () => { X.translate(-468, -332); X.drawImage(PICS.road, 0, 0, 864, 645); [["stones0", 779, 364], ["stones1", 744, 391], ["stones2", 755, 392]].forEach(([n, a, b], i) => { const u = (T * .5 + i / 3) % 1; X.globalAlpha = u < .4 ? min(1, u * 9) : 1 - (u - .4) / .6; X.drawImage(PICS[n], a, b + (u < .4 ? 0 : 200 * ((u - .4) / .6) ** 2)); }); X.globalAlpha = 1;
      if (fall < 0) at(804, 465, () => X.drawImage(PICS.s, -179, -268), { turn: slip }); }, { sx: k, sy: k });
  }
  function ending(T) { // "Next stop... DOWN!"
    const t = T - NAME, fall = T - DROP, hit = T - HIT, tip = hit < 0 ? 5 + sin(T * 4) : 5 + 11 * spring(hit / .4) - 5 * ease((hit - .4) / 1.2) + sin(T * 4) * .7; camera(800, 450, 1.02); shake(hit, 26); cliff();
    bus(75, 262, { tip }, () => all.forEach((i) => sat(i, i, T, { mood: hit > 0 ? "shock" : "flat", hop: hit > 0 ? exp(-hit * 5) * 70 * abs(sin(hit * 14 + i)) : 0, turn: hit > 0 ? sin(T * 34 + i) * .03 : -.06 })));
    const drop = lerp(-420, 0, spring(t / .4)), w = 520, lx = 690, ly = 212 + drop, slip = .09 * ease((T - NAME - .8) / .3) + .13 * ease((T - DROP + .5) / .3) + sin(T * 20) * .008; logo(lx, ly, w, T, slip, fall);
    if (fall >= 0) { const k = w / 937, e = clamp(fall / (HIT - DROP)), sx = lx + (804 - 468) * k, sy = ly + (465 - 332) * k, a = tip * PI / 180; // it lands on the bonnet, and rides there
      const bx = 848 + cos(a) * 520 - sin(a) * -205, by = 575 + sin(a) * 520 + cos(a) * -205; at(lerp(sx, bx, e), hit < 0 ? lerp(sy, by, e * e) : by, () => X.drawImage(PICS.s, -179 * k, -268 * k, 275 * k, 290 * k), { turn: hit < 0 ? slip + e * .5 : a + .3 }); if (hit > 0) cloud(bx, by, hit / .7, 170, 6, 12); }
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

  const SCENES = won ? [[FROM, teeter], [12.95, pops], [16.6, hangOn], [19.1, onTop], [20.9, farDown], [22.8, snapped], [24.2, lands]] : [[0, hanging], [FACES_AT, sweating], [LANDS - .85, landing], [GULP, gulp], [SONG, ride], [NAME, ending]];
  const len = won ? 30.3 - FROM : LEN;
  return (now) => { const T = won ? now + FROM : now;
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#7a2f14"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    const fade = max(1 - now / .35, (now - len + .45) / .4); if (fade > 0) { X.fillStyle = `rgba(58,20,8,${clamp(fade)})`; X.fillRect(0, 0, W, H); }
  };
}
