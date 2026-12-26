// Ride the Bus's intro film, "Shotgun!" (Kevin's pick 2026-12-26). The scenic tour bus pulls up, the best view is up the front, and everybody wants that seat. They squash the
// driver out of his own window, the bus rolls off without him, through ROAD CLOSED and half off a cliff. Now nobody wants the front seat, which is what the game is about.
// It stars the chips of whoever is playing. lib/film.js plays it; the voices, the effects and the song are one soundtrack (tools/sounds/shotgunfilm.py), and the pictures
// come from tools/ride-the-bus/filmpack.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/ride-the-bus/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 34.2, LEN = 66; // S: when the song starts. The scenes after it land on the words being sung.
const FONT = '"Bowlby One"', DIR = "/brand/ride-the-bus/", LOGO = "/brand/hubs/games/fx/ride-the-bus-", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(), key = n.split("/").pop().replace("ride-the-bus-", ""); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = ["bus", "cliff", "luggage", "film/stop", "film/driver", "film/driver1", "film/driver2", `${LOGO}road`, `${LOGO}s`, `${LOGO}stones0`, `${LOGO}stones1`, `${LOGO}stones2`];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const SHOTGUN_FILM = { label: "Ride the Bus intro film", song: "shotgun", length: LEN, video: DIR + "film/intro.mp4", busy: 23, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const during = (T, ...spans) => spans.some(([a, b]) => T > a && T < b);
const BEAT = 60 / 116.5;

export function intro(X, stars) {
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

  /* ---------- before the song ---------- */
  function arrive(T) { // 0 to 6.35: the scenic tour
    const near = ease((T - 3.35) / .6), x = lerp(-1300, 215, easeOut(T / 3.05)), stopT = T - 3.05, sway = stopT > 0 ? exp(-stopT * 4) * sin(stopT * 16) * 1.6 : -.7 * (1 - T / 3.05), talk = during(T, [3.6, 4.55], [4.7, 6.2]);
    within(lerp(800, 1210, near), lerp(450, 455, near), lerp(1.02 + T * .01, 1.95, near)); stop(); shadow(x + 610, 742, 640, .5);
    bus(x, 390, { tip: sway, roll: (x + 1300) / 58 }); const wx = x + 1200, wy = 494; driver(0, wx + 6, wy - (talk ? abs(sin(T * 11)) * 5 : 0), lerp(54, 84, near), { turn: near * .08 + (talk ? sin(T * 7) * .04 : 0) });
    all.forEach((i) => { const px = 180 + i * 172, up = T < 3.1 ? abs(sin(T * 6 + i * 1.3)) * 14 : 0; shadow(px, 868, 62); chip(i, px, 800 - up, 128, { turn: sin(T * 2 + i) * .05 }); });
    say("SCENIC TOUR!", 800, 95, 104, T, 3.6, 4.62, { fill: GOLD }); say("BEST VIEW’S RIGHT UP FRONT!", 800, 95, 76, T, 4.75, 6.35);
  }
  function standoff(T) { // 6.35 to 8.45: nobody moves. Then, very quietly...
    const n = T < 7.05 ? floor((T - 6.35) / .24) % 3 : -1;
    if (n >= 0) { const i = [1, 2, 3][n] % stars.length, side = n % 2 ? -1 : 1; camera(800 + side * 40, 450, 1.7 + (T % .24) * .3); X.drawImage(PICS.stop, 0, 0, W, H); chip(i, 800, 500, 360, { turn: side * .1 }); return; }
    const u = ease((T - 7.05) / 1.3); camera(800, 450, 1.5 + u * .2); X.drawImage(PICS.stop, 0, 0, W, H); chip(0, 800, 468 - (during(T, [7.15, 7.9]) ? abs(sin(T * 10)) * 8 : 0), 320, { turn: -.06 }); say("Shotgun.", 800, 826, 84, T, 7.15, 8.4);
  }
  function rush(T) { // 8.45 to 12.6: SHOTGUN!
    const t = T - 9.35, close = ease((T - 9.75) / .6), rock = T > 9.6 ? sin(T * 24) * 1.1 : 0; within(lerp(800, 1150, close), lerp(450, 520, close), lerp(1.02, 1.62, close)); shake(T - 8.45, 20); stop(); shadow(825, 742, 640, .5);
    const yell = T > 9.95; bus(215, 390, { tip: rock }, () => { all.forEach((i) => { const a = t - .5 - i * .13; if (a > 0) { const [hx, hy, ha] = HEAP[i], e = easeOut(a / .3); chip(i, lerp(700, hx, e) + sin(T * 17 + i * 2) * 6, lerp(130, hy, e) + cos(T * 15 + i) * 6, 92, { turn: ha + sin(T * 14 + i) * .2 }); } }); });
    const sq = yell ? min(1, (T - 9.95) / 2.6) : 0; driver(yell ? 1 : 0, 1421 + sq * 16 + sin(T * 30) * sq * 5, 494, 84 + sq * 8, { turn: .1 + sin(T * 22) * .12 * sq, sx: 1 - sq * .14, sy: 1 + sq * .1 });
    all.forEach((i) => { const px = 180 + i * 172, a = t - i * .13; if (a > .5) return; const e = clamp(a / .5), jump = T < 9.35 ? abs(sin(T * 12 + i)) * 46 : 0; chip(i, lerp(px, 915, e), lerp(800, 520, e) - jump - sin(e * PI) * 150, lerp(128, 92, e), { turn: a > 0 ? e * 2 * PI * (i % 2 ? 1 : -1) : sin(T * 20 + i) * .15 }); });
    for (let i = 0; i < 5; i++) cloud(400 + i * 220, 850, (t - i * .1) / 1.1, 330, i * 20);
    say("SHOTGUN!", 800, 200, 210, T, 8.5, 9.75, { fill: GOLD, turn: sin(T * 40) * .012 }); say("ONE AT A TIME, FOLKS!", 800, 815, 96, T, 10.75, 12.55);
  }
  function pop(T) { // 12.6 to 13.5: out he comes
    const t = T - 12.6, e = clamp(t / .72); within(1150, 540, 1.5); shake(T - 13.3, 22); stop(); shadow(825, 742, 640, .5); bus(215, 390, { tip: sin(T * 24) * 1.1 }, () => heap(T));
    const x = lerp(1440, 1330, e), y = lerp(494, 742, e) - sin(e * PI) * 330; shadow(1330, 812, 70 * e); if (t < .74) driver(1, x, y, lerp(92, 165, e), { turn: e * 4 * PI }); else driver(1, 1330, 748, 165, { sx: 1 + exp(-(t - .74) * 9) * .3, sy: 1 - exp(-(t - .74) * 9) * .3 }); cloud(1330, 800, (T - 13.3) / .8, 200, 3); say("WAAAH!", 760, 190, 150, T, 12.62, 13.3);
  }
  function squash(T) { // 13.5 to 16.75: the best seat on the bus
    const go = easeIn((T - 13.6) / 5) * 1700; camera(1240, 505, 2.05 + sin(T * 2) * .02); roadBy(go); bus(215, 390, { tip: sin(T * 17) * .5, roll: go / 58 }, () => heap(T, 1.1));
    say("I CALLED IT FIRST!", 800, 800, 108, T, 13.58, 14.9); say("YOU’RE SITTING ON MY FACE!", 800, 800, 84, T, 15.0, 16.7);
  }
  function left(T) { // 16.75 to 19.3: that's his bus
    const t = T - 16.75, x = 420 + t * 230 + t * t * 260; camera(800, 470, 1.06); stop(); shadow(x + 610, 742, 640, .45); bus(x, 390, { tip: sin(T * 17) * .5, roll: x / 58 }, () => heap(T)); cloud(x + 30, 735, (T * 1.3) % 1, 170, floor(T * 1.3) * 9, 10);
    shadow(480, 868, 105); const talk = during(T, [17.2, 17.6], [18.05, 19.05]); driver(2, 480, 752 - (talk ? abs(sin(T * 9)) * 7 : 0), 210, { turn: .1 * ease(t / .8) }); say("Huh. That’s my bus.", 1040, 815, 78, T, 17.2, 19.25);
  }
  function rolling(T) { // 19.3 to 24.15: who's driving?
    const t = T - 19.3, go = 1500 + t * 1150 + t * t * 130, near = T < 23.3 ? 1 : 1 - ease((T - 23.3) / .35), qx = 1150, bump = abs(sin(T * 9)) * 7; camera(lerp(850, qx, near), lerp(450, 505, near), lerp(1, 1.62, near)); roadBy(go); shadow(825, 742, 640, .5);
    bus(near > .98 ? 215 : lerp(60, 215, near), 390 - bump, { tip: sin(T * 13) * .8, roll: go / 58 }, () => { const calm = T < 21 ? .25 : T < 23.4 ? .5 : 1.8; heap(T, calm); });
    const bx = 1500 + (24.12 - T) * 420; if (T > 23) barrier(bx + 30, 800, 1.05);
    say("Wait. Who’s driving?", 800, 805, 90, T, 19.55, 21.1); say("NOT ME! I’M IN THE FRONT SEAT!", 800, 805, 74, T, 21.25, 23.25); say("AAAAAAAH!", 640, 160, 170, T, 23.7, 24.2, { turn: sin(T * 45) * .015 });
  }
  function skid(T) { // 24.15 to 26: through the sign, and very nearly off the end
    const t = T - 24.15, u = easeOut(t / 1.5), x = lerp(-1050, 75, u), tip = t < 1.35 ? lerp(-3, 0, u) : 9 * spring((t - 1.35) / .5); camera(800, 450, 1.03); shake(t, 30); shake(t - 1.35, 14); cliff();
    bus(x, 262, { tip, roll: -u * 9 }, () => heap(T, 1.8)); for (let i = 0; i < 6; i++) cloud(x + 200 + i * 60, 590, (t - i * .16) / .9, 230, i * 11); planks(lerp(420, 900, clamp(t)), 420, t); if (t > 1.3) pebbles(T); say("AAAAAAAH!", 800, 160, 170, T, 24.15, 25.35, { turn: sin(T * 45) * .015 });
  }
  const rockTip = (T) => 6 + sin(T * 1.7) * 2.2;
  function quiet(T) { // 26 to 29.5: nice view
    const u = ease((T - 26) / 3.4); camera(lerp(800, 980, u), lerp(450, 440, u), lerp(1.03, 1.36, u)); cliff(); bus(75, 262, { tip: rockTip(T) }, () => heap(T, 0)); pebbles(T, 4); say("...nice view.", 800, 800, 84, T, 27.6, 29.0);
  }
  function lookBack(T) { // 29.5 to the song: he doesn't mind sitting at the back
    const t = T - 29.5, tip = rockTip(T); if (T < 33.2) { const back = ease((T - 31.6) / 1.3); camera(lerp(1090, 640, back), lerp(520, 420, back), lerp(2, 1.35, back)); cliff(); const lean = -.28 * ease((T - 30.6) / .6);
      bus(75, 262, { tip }, () => { [5, 7, 6, 3, 4, 1, 2, 0].forEach((i) => { const [x, y, a] = HEAP[i], l = ease((T - 30.9 - i * .11) / .3); chip(i, x - l * 10, y - (!i && during(T, [29.8, 30.5], [30.8, 33.1]) ? abs(sin(T * 10)) * 5 : 0), 92, { turn: a - l * .3 + (i ? 0 : lean * .3) }); }); });
      say(t < 1.75 ? "You know..." : "I don’t mind sitting at the back.", 800, 805, 74, T, t < 1.75 ? 30.75 : 31.25, t < 1.75 ? 31.25 : 33.15); return; }
    camera(800, 450, 1.08); shake(T - 33.25, 18); cliff(); bus(75, 262, { tip: tip + sin(T * 30) * .8 }, () => heap(T, 2)); say("BACK SEAT!", 800, 175, 190, T, 33.28, S + .05, { fill: GOLD, turn: sin(T * 40) * .012 });
  }

  /* ---------- the song: s = seconds into it ---------- */
  /** The whole mob in a line, sliding from one end of the bus to the other. p: 0 all at the back, 1 all at the front. */
  const mob = (T, p, spread = 86, wild = 1) => all.forEach((i) => { const x = lerp(248, 1078 - 7 * spread, p) + ((i * 5) % 8) * spread; chip(i, x, 190 - abs(sin(T * 9 + i * 1.7)) * 20 * wild, 92, { turn: sin(T * 7 + i * 2) * .14 * wild }); });
  function seesaw(T, s) { // "Well I missed the turn and I lost the brake, oh no!"
    const p = s < 1.6 ? 1 - ease((s - .1) / 1.2) : s < 3.2 ? 0 : s < 4.6 ? ease((s - 3.3) / .7) : s < 6.4 ? 1 - ease((s - 4.7) / 1.3) : s < 7.7 ? 0 : ease((s - 7.75) / .6), tip = lerp(-6, 12, p) + sin(T * 3) * .8;
    camera(800, 450, 1.04); cliff(); bus(75, 262, { tip }, () => mob(T, p, 74)); if (p > .4) pebbles(T); say("OH NO!", 800, 160, 180, T, S + 3.3, S + 4.25, { fill: GOLD, turn: .04 }); say("OH NO!", 800, 160, 180, T, S + 7.75, S + 8.5, { fill: GOLD, turn: -.04 });
  }
  function wheels(T, s) { // "Two wheels on and there's two wheels free"
    const free = s > 9.75, tip = 7 + sin(T * 3) * .8; if (free) camera(1230, 640, 2.5); else camera(315, 520, 2.5); cliff(); bus(75, 262, { tip, roll: 0 }, () => mob(T, .5, 74, .2)); if (free) { at(848, 575, () => { X.translate(-773, -313); wheel(1175.5, 303, T * 9); }, { turn: tip * PI / 180 }); }
    say("TWO WHEELS ON", 800, 790, 116, T, S + 8.62, S + 9.72); say("TWO WHEELS FREE", 800, 790, 116, T, S + 9.8, S + 10.85);
  }
  function freeze(T, s) { // "And nobody move, 'cause it's one, two, three"
    camera(820, 430, 1.26); cliff(); bus(75, 262, { tip: 4 }, () => all.forEach((i) => sat(i, i, T, { turn: s > 11.8 ? sin(T * 40 + i) * .03 : 0 }))); say("NOBODY MOVE!", 800, 780, 130, T, S + 10.95, S + 11.8);
    [["1", 11.87, 420], ["2", 12.13, 800], ["3", 12.4, 1180]].forEach(([n, a, x]) => say(n, x, 770, 220, T, S + a, S + 12.92, { fill: GOLD }));
  }
  function chorus(T, s) { // "Ride the bus! Ride the bus! Hang on tight and don't you fuss"
    const b = s / BEAT, tip = 3 + sin(b * PI) * 7, low = s > 16.6; if (low) { camera(820, 460, 1.3); X.rotate(0); } else camera(800, 450, 1.03); cliff(); bus(75, 262, { tip }, () => all.forEach((i) => sat(i, i, T, { hop: abs(sin(b * PI + i * .4)) * 44, turn: sin(b * PI) * .22 }))); pebbles(T, 6);
    say("RIDE THE BUS!", 800, 160, 165, T, S + 12.95, S + 14.5, { fill: GOLD }); say("RIDE THE BUS!", 800, 160, 165, T, S + 14.7, S + 16.5, { fill: GOLD, turn: -.03 }); say("HANG ON TIGHT", 800, 790, 120, T, S + 16.7, S + 17.85); say("AND DON’T YOU FUSS!", 800, 790, 110, T, S + 17.95, S + 19.05);
  }
  function faces(T, s) { // "Ride the bus! Ride the bus!": the riders, close up
    const n = clamp(floor((s - 19.1) / .45), 0, 3), i = (n * 2) % stars.length, j = (n * 2 + 1) % stars.length, b = s / BEAT; camera(800, 450, 1.2 + ((s - 19.1) % .45) * .1); X.rotate(sin(b * PI) * .05); cliff(); at(800, 470, () => X.drawImage(PICS.bus, 830, 60, 420, 330, -900, -640, 1800, 1414)); chip(i, 520, 500 - abs(sin(b * PI)) * 50, 380, { turn: sin(b * PI) * .15 }); chip(j, 1080, 500 - abs(cos(b * PI)) * 50, 380, { turn: -sin(b * PI) * .15 });
    say("RIDE THE BUS!", 800, 800, 150, T, S + 19.15, S + 20.85, { fill: GOLD });
  }
  function longWay(T, s) { // "It's a mighty long way down"
    const t = s - 20.9, off = t - .25; camera(lerp(1050, 1230, ease(t)), lerp(430, 632, ease((t - .3) / .9)), lerp(1.2, 1.7, ease(t))); cliff();
    bus(75, 262, { tip: 6 + sin(T * 5), bags: off > 0 ? 1 : 2 }, () => all.forEach((i) => sat(i, i, T, { turn: .12 + sin(T * 8 + i) * .05 }))); if (off > 0) { const u = clamp(off / 1.5), k = lerp(170, 14, u); teal(1185 + off * 45, 290 + 590 * easeOut(u) * u + 60, k, off * 7); cloud(1255, 905, (off - 1.42) / .5, 60, 4, 9); } say("A MIGHTY LONG WAY DOWN", 800, 130, 96, T, S + 21.0, S + 22.75);
  }
  function oneOfUs(T, s) { // "for one of us": they all look at whoever is at the front
    const t = s - 22.8, last = stars.length - 1; camera(lerp(850, 1000, ease(t)), 440, lerp(1.35, 1.7, ease(t / 1.2))); cliff(); bus(75, 262, { tip: 5 + sin(T * 5), bags: 1 }, () => all.forEach((i) => sat(i, i, T, { hop: 0, turn: i === last ? sin(T * 34) * .06 : .3 * spring((t - .1 - i * .03) / .25) })));
    const u = (T * 1.3) % 1; at(75 + 1071 + 64, 415 + u * 60, () => { X.fillStyle = "#9fdcff"; X.globalAlpha = 1 - u; X.beginPath(); X.arc(0, 0, 9, 0, 7); X.fill(); }); say("FOR ONE OF US!", 800, 790, 120, T, S + 22.85, S + 24.2);
  }
  /** The logo in its pieces, w wide with its middle at x, y. fall: seconds since the S let go. */
  function logo(x, y, w, T, slip, fall) {
    const k = w / 937; at(x, y, () => { X.translate(-468, -332); X.drawImage(PICS.road, 0, 0, 864, 645); [["stones0", 779, 364], ["stones1", 744, 391], ["stones2", 755, 392]].forEach(([n, a, b], i) => { const u = (T * .5 + i / 3) % 1; X.globalAlpha = u < .4 ? min(1, u * 9) : 1 - (u - .4) / .6; X.drawImage(PICS[n], a, b + (u < .4 ? 0 : 200 * ((u - .4) / .6) ** 2)); }); X.globalAlpha = 1;
      if (fall < 0) at(804, 465, () => X.drawImage(PICS.s, -179, -268), { turn: slip }); }, { sx: k, sy: k });
  }
  function ending(T, s) { // "Next stop... down", and then the driver catches up
    const t = s - 24.2, DROP = 26.7, HIT = 27.35, fall = s - DROP, hit = s - HIT, walk = T - (S + 27.9), tip = hit < 0 ? 4 + sin(T * 4) : 4 + 10 * spring(hit / .4) - 6 * ease((hit - .4) / 1.2) + sin(T * 4) * .7; camera(800, 450, 1.02); shake(hit, 26); cliff(); bus(75, 262, { tip, bags: 1 }, () => all.forEach((i) => sat(i, i, T, { hop: hit > 0 ? exp(-hit * 5) * 70 * abs(sin(hit * 14 + i)) : 0, turn: sin(T * 4 + i) * .06 })));
    const drop = lerp(-420, 0, spring(t / .4)), w = 480, lx = 690, ly = 198 + drop, slip = .09 * ease((s - 25.2) / .3) + .13 * ease((s - 25.9) / .3) + sin(T * 20) * .008; logo(lx, ly, w, T, slip, fall);
    if (fall >= 0) { const k = w / 937, e = clamp(fall / (HIT - DROP)), sx = lx + (804 - 468) * k, sy = ly + (465 - 332) * k, a = tip * PI / 180; // it lands on the bonnet, and rides there
      const bx = 848 + cos(a) * 520 - sin(a) * -205, by = 575 + sin(a) * 520 + cos(a) * -205; at(lerp(sx, bx, e), hit < 0 ? lerp(sy, by, e * e) : by, () => X.drawImage(PICS.s, -179 * k, -268 * k, 275 * k, 290 * k), { turn: hit < 0 ? slip + e * .5 : a + .3 }); if (hit > 0) cloud(bx, by, hit / .7, 170, 6, 12); }
    if (walk > 0) { const e = easeOut(walk / .8), talk = during(T, [S + 28.95, S + 29.7], [S + 29.85, S + 31.1]), dx = lerp(-160, 250, e); shadow(dx, 826, 100); driver(talk ? 0 : 2, dx, 705 - (walk < .8 ? abs(sin(walk * 12)) * 30 : 0) - (talk ? abs(sin(T * 9)) * 7 : 0), 205, { turn: .08 }); }
    say("NEXT STOP...", 1130, 800, 110, T, S + 25.65, S + 26.6); say("DOWN!", 1130, 800, 160, T, S + 26.75, S + 28.2, { fill: GOLD }); say("Told ’em. Best view’s up front.", 960, 810, 64, T, S + 28.95, LEN - .3);
  }

  const SCENES = [[0, arrive], [6.35, standoff], [8.45, rush], [12.6, pop], [13.5, squash], [16.75, left], [19.3, rolling], [24.15, skid], [26, quiet], [29.5, lookBack], [S, seesaw], [S + 8.55, wheels], [S + 10.9, freeze], [S + 12.93, chorus], [S + 19.1, faces], [S + 20.9, longWay], [S + 22.8, oneOfUs], [S + 24.2, ending]];
  return (T) => {
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#7a2f14"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T, T - S); X.restore(); X.globalAlpha = 1;
    const fade = max(1 - T / .35, (T - LEN + .45) / .4); if (fade > 0) { X.fillStyle = `rgba(58,20,8,${clamp(fade)})`; X.fillRect(0, 0, W, H); }
  };
}
