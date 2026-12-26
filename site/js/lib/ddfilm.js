// The Daily Disgrace's two films, Kevin's picks 2026-12-26: NEWS_FILM, "Slow news day", before the first game, and bossFilm(best), "Under new management", for whoever won.
// Both are music videos: Kevin, the same day: "Just make the intro and winner videos more... music and fun intro. Doesnt need much of a premise". So a few seconds of
// larking about, then the whole theme song. They star the chips of whoever is playing. lib/film.js plays them; each has one soundtrack (tools/sounds/disgracefilm.py), and
// the pictures come from tools/most-likely-to/filmpack.py. TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/most-likely-to/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 5.6, LEN = S + 30.6, B = 5; // S, B: when the song starts in the intro and in the winner's film. The scenes after it land on the words being sung.
const PRINT = '"Pirata One"', HEAD = "Anton", BODY = '"PT Serif"', DIR = "/brand/disgrace/", INK = "#17130f", RED = "#b3141f", PICS = {}; let loading = null;
const pic = (n, key = n.split("/").pop()) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = [...["office", "house", "scoop", "scoop1", "scoop2", "scoop3", "gary", "garyachoo", "trolley", "goose", "camera", "cake"].map((n) => `film/${n}`), "hall"];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map((n) => pic(n)), pic("/brand/hubs/games/most-likely-to", "logo"), ...[PRINT, HEAD, BODY].map((n) => Promise.resolve(document.fonts?.load(`60px ${n}`)).catch(() => null))])
  .then((l) => { const ok = l.slice(0, FILES.length + 1).every(Boolean); if (!ok) loading = null; return ok; }));

export const NEWS_FILM = { label: "The Daily Disgrace intro film", song: "slownews", length: LEN, video: DIR + "film/intro.mp4", busy: 1, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };

/** The winner's film: they get the editor's chair and print nothing but praise for themselves. best = the players who won (none = say no names, for the slow TVs' copy). */
export const bossFilm = (best) => ({ label: "The winner's film", song: "newboss", length: B + 30.6, video: DIR + "film/win.mp4", busy: B + 12, load,
  make: async (ctx, players) => intro(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), !best.length, Math.min(8, best.length || 1)) });

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const during = (T, ...spans) => spans.some(([a, b]) => T > a && T < b);

/** nameless: leave the players' names off the front pages, for the slow TVs' copy, which is the same whoever plays. */
export function intro(X, stars, nameless = false, won = 0) { // won: it's the winner's film, and the first `won` stars are the winners
  const all = [...stars.keys()];
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .35) => { X.fillStyle = `rgba(6,4,10,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .14, 0, 0, 7); X.fill(); };
  const clip = (x, y, w, h, fn) => { X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); fn(); X.restore(); };
  const tint = (c) => { X.fillStyle = c; X.fillRect(-400, -400, W + 800, H + 800); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** Scoop (0 talking, 1 sobbing, 2 gobsmacked, 3 overjoyed) or Gary, measured the same way. */
  const staff = (n, x, y, d, o) => at(x, y, () => { const k = d / 440; X.drawImage(PICS[n], -312 * k, -401 * k, 624 * k, 632 * k); }, o);
  const scoop = (mood, ...a) => staff(`scoop${mood || ""}`, ...a);
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, -h / 2, w, h), o); };
  const glow = (x, y, r, c, a) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const flash = (t, a = .9) => { if (t >= 0 && t < .3) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = `rgba(255,252,240,${a * (1 - t / .3)})`; X.fillRect(0, 0, X.canvas.width, X.canvas.height); X.restore(); } };
  const hall = (dim = 0) => { X.drawImage(PICS.hall, -250, -190, 2100, 1280); if (dim) tint(`rgba(12,8,6,${dim})`); };
  /** Words somebody shouts or the song sings, in big letters with a dark edge. They stay put while the camera moves. */
  function say(text, x, y, size, T, from, to, { turn = 0, fill = "#fffbea" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.6, 1, spring(t / .2)), q = X.canvas.width / W;
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / .05) * clamp((to - T) / .08); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px ${HEAD}`; X.letterSpacing = `${size * .02}px`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.14; X.strokeStyle = "rgba(10,7,5,.35)"; X.lineWidth = size * .26; X.strokeText(s, 0, v + 5); X.strokeStyle = "#120d0a"; X.lineWidth = size * .15; X.strokeText(s, 0, v); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }

  /* ---------- the front pages, printed once and kept ---------- */
  const PW = 600, PH = 760, pages = {};
  /** A front page. photo(g) draws in a box 520 x 350. */
  function page(key, head, sub, photo) {
    return (pages[key] ||= (() => {
      const [c, g] = sheet(PW, PH), paper = g.createLinearGradient(0, 0, PW, PH); paper.addColorStop(0, "#f7f0dd"); paper.addColorStop(.6, "#efe5cc"); paper.addColorStop(1, "#ded0b0"); g.fillStyle = paper; g.fillRect(0, 0, PW, PH);
      const fit = (text, font, size, w) => { g.font = font(size); const m = g.measureText(text).width; if (m > w) g.font = font(size * w / m); }; g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "middle";
      fit("The Daily Disgrace", (s) => `400 ${s}px ${PRINT}`, 76, 540); g.fillText("The Daily Disgrace", PW / 2, 56); g.fillRect(30, 98, 540, 4); g.fillRect(30, 124, 540, 2); g.font = `700 16px ${BODY}`; g.textAlign = "left"; g.fillText("Late edition", 34, 114); g.textAlign = "right"; g.fillText("Price: your dignity", 566, 114); g.textAlign = "center";
      const lines = head.split("\n"), hh = lines.length > 1 ? 74 : 120; lines.forEach((s, i) => { fit(s, (z) => `400 ${z}px ${HEAD}`, lines.length > 1 ? 76 : 112, 536); g.fillText(s, PW / 2, 134 + hh / 2 + i * hh + (lines.length > 1 ? 4 : 6)); });
      const y = 146 + hh * lines.length, h = 350; g.save(); g.translate(40, y); g.beginPath(); g.rect(0, 0, 520, h); g.clip(); g.fillStyle = "#cfc6b0"; g.fillRect(0, 0, 520, h); photo(g); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "saturation"; g.fillStyle = "rgba(128,128,128,.88)"; g.fillRect(40, y, 520, h); g.globalCompositeOperation = "multiply"; g.fillStyle = "#f3e7cb"; g.fillRect(40, y, 520, h); g.restore();
      g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(40, y, 520, h); fit(sub, (s) => `700 ${s}px ${BODY}`, 25, 520); g.fillText(sub, PW / 2, y + h + 24);
      g.fillStyle = "rgba(23,19,15,.4)"; for (let k = 0; k < 3; k++) for (let v = y + h + 50; v < PH - 18; v += 11) g.fillRect(40 + k * 180, v, 160 - noise(v + k) * 50 * (noise(v * 3 + k) > .7), 4);
      return c;
    })());
  }
  const shot = (g, sx, sy, w) => g.drawImage(PICS.house, sx, sy, w, w * 350 / 520, 0, 0, 520, 350); // a bit of the party for behind them
  const face = (g, i, x, y, d) => g.drawImage(stars[i].chip, x - d * .72, y - d * .83, d * 1.44, d * 1.5);
  const thing = (g, n, x, y, w) => { const p = PICS[n]; g.drawImage(p, x - w / 2, y - w * p.height / p.width / 2, w, w * p.height / p.width); };
  /** What each of the eight did at the party. */
  const DEEDS = [
    ["LOCAL WINDOW\nATTACKED", "“It started it,” says guest", (g) => { shot(g, 480, 420, 520); face(g, 0, 260, 215, 230); }],
    ["TROLLEY LEARNS\nTO FLY", "Supermarket would like it back", (g) => { shot(g, 900, 0, 520); face(g, 1, 265, 150, 170); thing(g, "trolley", 260, 225, 250); }],
    ["MAYOR’S GOOSE\nBORROWED", "Goose did not agree to this", (g) => { shot(g, 100, 400, 700); face(g, 2, 370, 215, 190); thing(g, "goose", 140, 220, 240); }],
    ["SOFA FOUND\nON ROOF", "Occupant “very comfortable”", (g) => { shot(g, 620, 20, 300); face(g, 3, 260, 130, 170); }],
    ["CAKE EATEN\nFROM INSIDE", "Bride says it was her cake", (g) => { shot(g, 900, 400, 520); face(g, 4, 260, 150, 200); thing(g, "cake", 260, 295, 260); }],
    ["PADDLING POOL\nSEIZES BALCONY", "Neighbours below now damp", (g) => { shot(g, 640, 230, 290); face(g, 5, 215, 130, 150); }],
    ["BATH TAKEN,\nLITERALLY", "Plumber in tears", (g) => { shot(g, 1130, 500, 380); face(g, 6, 275, 105, 150); }],
    ["DISCO BALL\n“JUST FELL”", "Fourth ball this week", (g) => { shot(g, 690, 220, 200); face(g, 7, 150, 215, 200); }],
  ];
  const deed = (i) => page(`deed${i}`, ...DEEDS[i]);
  const who = (i) => (nameless ? "THEY" : String(stars[i].name).toUpperCase().slice(0, 16));
  const named = (i) => page(`name${i}`, `${who(i)}\nDID IT`, "“We always knew,” says everyone", (g) => { shot(g, 100 + i * 120, 300, 520); face(g, i, 260, 200, 250); });
  const garyPage = (key, head, sub) => page(key, head, sub, (g) => { g.drawImage(PICS.office, 0, 0, 700, 480, 0, 0, 520, 350); g.drawImage(PICS.garyachoo, 260 - 190, -40, 380, 385); });
  const show = (c, x, y, w, o = {}) => at(x, y, () => { const h = w * PH / PW; X.fillStyle = "rgba(6,4,3,.42)"; X.fillRect(-w / 2 + w * .02, -h / 2 + w * .035, w, h); X.drawImage(c, -w / 2, -h / 2, w, h); }, o);
  /** Loose pages blowing about. wind: how hard to the left. */
  const loose = (T, n, a = 1, seed = 0) => { X.globalAlpha = a; for (let i = 0; i < n; i++) { const u = (T * (.16 + noise(i + seed) * .14) + noise(i * 7 + seed)) % 1, x = noise(i * 3 + seed) * 1700 - 50 + sin(T * 2 + i) * 50, w = 60 + noise(i * 5 + seed) * 60; at(x, u * 1150 - 120, () => { X.fillStyle = "#efe6d0"; X.fillRect(-w / 2, -w * .62, w, w * 1.25); X.fillStyle = "rgba(23,19,15,.55)"; X.fillRect(-w * .4, -w * .5, w * .8, w * .14); X.fillRect(-w * .4, -w * .26, w * .8, w * .4); X.fillStyle = "rgba(23,19,15,.28)"; for (let k = 0; k < 4; k++) X.fillRect(-w * .4, w * (.2 + k * .09), w * .8, w * .035); }, { turn: sin(T * 1.7 + i * 2) * .9, sx: cos(T * 2.6 + i) * .75 + .25 }); } X.globalAlpha = 1; };
  const sweat = (x, y, d, T, i) => { const u = (T * .8 + i * .37) % 1, r = d * .045; X.globalAlpha = 1 - easeIn(u); X.fillStyle = "#8fd0f5"; const px = x + d * (i % 2 ? .43 : -.43), py = y - d * .15 + u * d * .4; X.beginPath(); X.moveTo(px, py - r * 2); X.quadraticCurveTo(px + r * 1.4, py, px, py + r); X.quadraticCurveTo(px - r * 1.4, py, px, py - r * 2); X.fill(); X.globalAlpha = 1; };

  const SKY = (() => { const [c, g] = sheet(24, 2); g.drawImage(PICS.house, 0, 0, PICS.house.width, 6, 0, 0, 24, 2); return c; })();
  /* ---------- the party across the road. The same picture fills Scoop's window and, later, the screen ---------- */
  function party(T) {
    X.save(); X.translate(0, 50); X.drawImage(SKY, 0, -60, W, 62); // a bit more sky, for the one on the roof
    X.drawImage(PICS.house, 0, 0, W, H); const beat = abs(sin(T * PI * 2)); X.save(); X.globalCompositeOperation = "lighter";
    [[545, 295, "255,70,150"], [780, 285, "170,90,255"], [1000, 295, "255,140,60"], [540, 520, "255,120,60"], [1010, 520, "190,80,255"], [768, 540, "255,90,130"]].forEach(([x, y, c], i) => glow(x, y, 130, c, .1 + .32 * abs(sin(T * PI + i * 1.3)))); X.restore();
    const hop = (T * 1.25) % 1; chip(3, 772, 62 - sin(hop * PI) * 62, 78, { turn: sin(T * 4) * .25 }); // on the sofa
    clip(500, 247, 98, 112, () => chip(7, 548 + sin(T * 6) * 16, 330 - beat * 12, 74, { turn: sin(T * 6) * .3 })); // at the window
    clip(690, 180, 190, 172, () => chip(5, 762 + sin(T * 1.6) * 22, 330 - abs(sin(T * 4)) * 26, 76, { turn: sin(T * 3) * .2 })); // in the pool
    chip(0, 768, 588 - beat * 20, 96, { turn: sin(T * PI * 2) * .16 });
    clip(1180, 440, 300, 176, () => chip(6, 1322 + sin(T * 2.2) * 40, 588 - abs(sin(T * 2.2)) * 14, 98, { turn: sin(T * 2.2) * .22 })); // in the bath
    { const u = (T * .3 + .55) % 1, roll = clamp(u / .34), fly = clamp((u - .34) / .3); if (u < .72) { const x = u < .34 ? lerp(880, 1175, easeIn(roll) * .5 + roll * .5) : lerp(1175, 1640, fly), y = u < .34 ? lerp(92, 150, roll) : 150 - 150 * fly * 2 + 900 * fly * fly; at(x, y, () => { chip(1, -6, -34, 74); put("trolley", 0, 0, 118); }, { turn: u < .34 ? .28 : .28 + fly * 1.6 }); } } // off the roof
    { const u = (T * .24) % 2, back = u > 1, v = back ? 2 - u : u, x = lerp(-160, 1760, v), way = back ? -1 : 1, y = 716; const lead = 175 * way; shadow(x + lead, y + 62, 55); chip(2, x + lead, y - abs(sin(T * 11)) * 34, 112, { turn: way * .22 }); shadow(x - 40 * way, y + 74, 80); put("goose", x - 40 * way, y - abs(sin(T * 11 + 1)) * 16, 190, { sx: way, turn: sin(T * 22) * .07 * way }); X.globalAlpha = 1; } // the goose
    { const up = abs(sin(T * 1.9)); shadow(300, 764, 92); chip(4, 300, 644 - up * 50, 96, { turn: sin(T * 5) * .14 }); put("cake", 300, 702, 162); }
    X.restore();
  }

  /* ---------- before the song ---------- */
  function revel(T) { // 0 to 3.6: the party across the road, a cut every bar
    const goose = -160 + 1920 * T * .24 + 90, [x, y, z0, z1, from] = T < 1.3 ? [800, 450, 1, 1.16, 0] : T < 2 ? [1310, 640, 2.3, 2.5, 1.3] : T < 2.7 ? [goose, 710, 2.1, 2.3, 2] : [1240, 235, 1.9, 1.8, 2.7], z = lerp(z0, z1, ease((T - from) / .9));
    camera(clamp(x, 800 / z, W - 800 / z), clamp(y, 450 / z, H - 450 / z), z); party(T); if (from) flash(T - from, .6);
  }
  const GLASS = [428, 36, 750, 456];
  function spy(T) { // 3.6 to the song: Scoop sees all of it from the office
    const joy = T > 4.05, t = T - (joy ? 4.05 : 3.6); camera(794, joy ? 500 : 440, joy ? lerp(1.35, 1.75, spring(t / .35)) : lerp(1, 1.1, ease(t / .45))); if (joy) X.translate(sin(T * 70) * 4, 0);
    X.drawImage(PICS.office, 0, 0, W, H); clip(...GLASS, () => { X.save(); X.translate(398, 36); X.scale(.507, .507); party(T); X.restore(); X.fillStyle = "rgba(14,22,60,.16)"; X.fillRect(...GLASS); }); X.drawImage(PICS.office, 650, 480, 290, 150, 650, 480, 290, 150);
    scoop(joy ? 3 : 2, 794, 552 - (joy ? abs(sin(T * 12)) * 26 : 0), 196, { turn: joy ? sin(T * 9) * .12 : .05 }); X.drawImage(PICS.office, 0, 636, W, 264, 0, 636, W, 264); say("STOP THE PRESSES!", 800, 790, 170, T, 4.05, S - .02, { fill: "#ffe08a" });
  }

  /* ---------- the song: s = seconds into it ---------- */
  function extra(T, s) { // "Extra! Extra! Read all about it!", then the first three scandals
    if (s < 2.98) { camera(800, 450, 1 + s * .03); hall(.12); loose(T, 14); [[.22, 330, 425, -.12, 0], [1.08, 1270, 425, .1, 1], [1.88, 800, 400, -.02, 2]].forEach(([a, x, y, r, i]) => { const t = s - a; if (t < -.1) return; const k = lerp(2.6, 1, easeIn((t + .1) / .12)); X.globalAlpha = clamp((t + .1) / .06); show(deed(i), x, y, 400, { turn: r + exp(-max(0, t) * 8) * sin(t * 40) * .05, sx: k, sy: k }); X.globalAlpha = 1; });
      const y = 720 - abs(sin(s * PI * 2.2)) * 44; scoop(3, 800, y, 300, { turn: sin(s * 7) * .1 }); say("EXTRA!", 330, 790, 150, T, S + .22, S + 1.05, { turn: -.06 }); say("EXTRA!", 1270, 790, 150, T, S + 1.08, S + 1.85, { turn: .06 }); say("READ ALL ABOUT IT!", 800, 72, 112, T, S + 1.88, S + 2.95, { fill: "#ffe08a" }); return; }
    const n = min(2, floor((s - 2.98) / .78)), t = s - 2.98 - n * .78, u = easeOut(t / .32); camera(800, 450, 1.1); hall(.3); if (n) show(deed(2 + n), 800, 450, 640, { turn: .04 }); show(deed(3 + n), 800, 450, 640, { turn: (1 - u) * (n % 2 ? 7 : -7) + (n % 2 ? .04 : -.04), sx: lerp(.1, 1, u), sy: lerp(.1, 1, u) });
  }
  function lineup(T, s) { // "Somebody did it, and nobody doubts it"
    const t = s - 5.3; camera(800, 520, 1.12 + t * .03); X.drawImage(PICS.house, 0, 0, W, H); tint("rgba(8,8,30,.45)"); const spot = s < 6.5 ? 800 + sin(t * 4.2) * 560 : lerp(800 + sin(1.2 * 4.2) * 560, 212, ease((s - 6.5) / .35)); X.save(); X.globalCompositeOperation = "lighter"; const g = X.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, "rgba(255,240,190,.42)"); g.addColorStop(1, "rgba(255,240,190,.1)"); X.fillStyle = g; X.beginPath(); X.moveTo(770, -60); X.lineTo(830, -60); X.lineTo(spot + 125, 770); X.lineTo(spot - 125, 770); X.fill(); glow(spot, 720, 190, "255,236,180", .4); X.restore();
    all.forEach((i) => { const x = 212 + i * 168, blame = s > 6.75 && i > 0; shadow(x, 786, 66, .5); chip(i, x - (blame ? 10 : 0), 712 - abs(sin(T * 7 + i)) * (blame ? 4 : 12), 142, { turn: blame ? -.2 : i ? sin(T * 3 + i) * .07 : sin(T * 26) * (s > 6.75 ? .05 : .01) }); if (s > 6.75 && !i) { sweat(x, 712, 142, T, 0); sweat(x, 712, 142, T + .5, 1); } });
    for (const [a, x] of [[5.6, 420], [6.3, 1180], [7, 800]]) flash(s - a, .55); say("SOMEBODY DID IT", 800, 190, 130, T, S + 5.36, S + 6.45); say("NOBODY DOUBTS IT", 800, 190, 130, T, S + 6.7, S + 8.1);
  }
  const gin = (x, y, k) => at(x, y, () => { X.lineJoin = "round"; X.fillStyle = "rgba(200,236,255,.55)"; X.beginPath(); X.moveTo(-58, -52); X.lineTo(58, -52); X.lineTo(0, 22); X.fill(); X.strokeStyle = "rgba(255,255,255,.92)"; X.lineWidth = 7; X.beginPath(); X.moveTo(-76, -74); X.lineTo(76, -74); X.lineTo(0, 22); X.closePath(); X.moveTo(0, 22); X.lineTo(0, 100); X.moveTo(-42, 102); X.lineTo(42, 102); X.stroke(); X.strokeStyle = "#caa56a"; X.lineWidth = 5; X.beginPath(); X.moveTo(-46, -96); X.lineTo(22, -14); X.stroke(); X.fillStyle = "#7da23a"; X.beginPath(); X.arc(-8, -50, 15, 0, 7); X.fill(); X.fillStyle = "#d8402c"; X.beginPath(); X.arc(-12, -55, 5, 0, 7); X.fill(); }, { sx: k, sy: k });
  const blank = () => page("blank", "IT WAS\n. . . . . . . .", "Name goes here", (g) => { g.fillStyle = "#6a6255"; g.fillRect(0, 0, 520, 350); g.fillStyle = "#efe5cc"; g.font = `400 300px ${HEAD}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 260, 190); });
  function hold(T, s) { // "Hold the front page, hold my gin"
    const gt = s - 9.42, pass = ease(gt / .5); camera(800, 450, 1.08); hall(.3); show(blank(), 420, 450 - spring((s - 8.2) / .3) * 10, 520, { turn: -.05 + sin(T * 3) * .02 }); scoop(gt > 0 ? 3 : 0, 860, 560 - abs(sin(T * 9)) * 16, 300, { turn: sin(T * 5) * .07 });
    if (gt > -.15) staff("gary", lerp(1800, 1290, easeOut((gt + .15) / .35)), 580, 270, { turn: -.06 }); gin(lerp(1010, 1330, pass), lerp(640, 330, pass) - sin(pass * PI) * 130, 1.15); say("HOLD THE FRONT PAGE!", 1130, 815, 104, T, S + 8.38, S + 9.36); say("HOLD MY GIN!", 1130, 815, 124, T, S + 9.42, S + 10.95, { fill: "#ffe08a" });
  }
  function which(T, s) { // "Which one of you did it again?", then nobody owns up
    if (s < 13.62) { const u = ease((s - 11) / 2.5); X.drawImage(PICS.house, 100 - u * 90 < 0 ? 0 : 100 - u * 90, 165, 1300, 731, 0, 0, W, H); tint("rgba(8,8,30,.5)"); all.forEach((i) => { const x = 260 + i * 440 - u * 2560 + 60; if (x < -400 || x > 2000) return; chip(i, x, 500 + sin(T * 5 + i) * 8, 400, { turn: sin(T * 2 + i * 2) * .06 }); sweat(x, 500, 400, T, i); }); say("WHICH ONE OF YOU", 800, 810, 120, T, S + 11.06, S + 12.4); say("DID IT AGAIN?", 800, 810, 140, T, S + 12.7, S + 13.62, { fill: "#ffe08a" }); return; }
    const t = s - 13.62; camera(800, 480, 1.05); shake(t % .4, 9); X.drawImage(PICS.house, 0, 0, W, H); tint("rgba(8,8,30,.4)"); all.forEach((i) => { const back = i % 2, x = 170 + i * 180, y = back ? 470 : 640; chip(i, x, y - abs(sin(T * 10 + i * 1.7)) * 44 + (1 - spring((t - i * .02) / .22)) * 300, back ? 185 : 215, { turn: sin(T * 14 + i) * .12 }); }); say("IT WASN’T ME!", 800, 170, 180, T, S + 13.65, S + 14.92, { turn: sin(T * 40) * .008 });
  }
  function chorus(T, s) { // "It's the Daily Disgrace"
    const t = s - 14.95; camera(800, 450, 1.02 + t * .02); hall(); loose(T, 16); X.save(); X.translate(0, 0); all.forEach((i) => { const x = ((i * 235 + t * 210) % 1880) - 140; chip(i, x, 655 - abs(sin(s * PI * 2.2 + i)) * 20, 150, { turn: sin(s * 6.9 + i) * .1 }); }); X.restore();
    const k = lerp(1.7, 1, spring(t / .3)); at(800, 250, () => { X.fillStyle = "rgba(6,4,3,.4)"; X.fillRect(-590, -122, 1200, 268); X.fillStyle = "#f4ecd8"; X.fillRect(-600, -134, 1200, 268); X.fillStyle = INK; X.fillRect(-575, 74, 1150, 5); X.textAlign = "center"; X.textBaseline = "middle"; X.letterSpacing = "0px"; X.font = `400 150px ${PRINT}`; X.fillText("The Daily Disgrace", 0, -24); X.font = `700 27px ${BODY}`; X.fillText("If you did it, it’s in. If you didn’t, it’s in anyway.", 0, 104); }, { turn: -.03 + sin(s * 6.9) * .008, sx: k, sy: k });
  }
  function faces(T, s) { // "Oh, look at your face"
    const cut = [17.55, 18.08, 18.42, 18.72].findLastIndex((a) => s >= a), t = s - [17.55, 18.08, 18.42, 18.72][cut], i = max(0, cut - 1) % stars.length; hall(.4);
    if (!cut) { put("camera", 800, 480, lerp(300, 760, spring(t / .3))); return; }
    const z = lerp(1.1, .9, easeOut(t / .3)) + t * .02; at(800, 505, () => { X.fillStyle = "rgba(6,4,3,.45)"; X.fillRect(-560, -395, 1140, 830); X.fillStyle = "#f7f3e8"; X.fillRect(-570, -410, 1140, 830); clip(-535, -375, 1070, 690, () => { X.drawImage(PICS.house, 150 + i * 330, 330, 640, 413, -535, -375, 1070, 690); chip(i, 0, 60, 500, { turn: [-.16, .14, -.1][i % 3], sy: cut % 2 ? 1.04 : .97 }); }); X.fillStyle = INK; X.textAlign = "center"; X.textBaseline = "middle"; X.letterSpacing = "0px"; X.font = `400 62px ${HEAD}`; X.fillText(["EXHIBIT A", "EXHIBIT B", "EXHIBIT C"][i % 3], 0, 366); }, { turn: [-.04, .035, -.02][i % 3], sx: z, sy: z }); flash(t, .9); say("LOOK AT YOUR FACE!", 800, 68, 108, T, S + 18.2, S + 20.1, { fill: "#ffe08a" });
  }
  function wall(T, s) { // "Your name's all over the place"
    const t = s - 20.15; camera(800, 450, 1.02 + t * .02); hall(.35); all.forEach((i) => { const a = t - .12 - i * .19; if (a < -.1) return; const k = lerp(2.4, 1, easeIn((a + .1) / .12)); X.globalAlpha = clamp((a + .1) / .05); show(named(i), 245 + (i % 4) * 370, 228 + (i > 3) * 432, 304, { turn: (noise(i * 9) - .5) * .16, sx: k, sy: k }); X.globalAlpha = 1; });
  }
  function finale(T, s) { // "In the Daily Disgrace!", and then Gary's nose
    const t = s - 22.85, ACHOO = 26.7, b = s - ACHOO, blown = clamp(b / .9), build = during(s, [24.5, ACHOO]) ? (s - 24.5) / (ACHOO - 24.5) : 0; camera(800, 450, 1.02); shake(b, 34); hall(.1); if (b < 0) loose(T, 16);
    const L = PICS.logo, lw = 410 * L.width / L.height, k = spring(t / .35) || .01; if (blown < 1) at(800 - easeIn(b / .8) * 1700, 218 - easeIn(b / .8) * 260, () => X.drawImage(L, -lw / 2, -lw * L.height / L.width / 2, lw, lw * L.height / L.width), { turn: b > 0 ? -b * 3 : sin(s * 6.9) * .015, sx: k, sy: k });
    all.forEach((i) => { const n = i < 4 ? i : i + 1.9, x = 105 + n * 140 + (n > 4 ? 60 : 0), gust = b > 0 ? exp(-b * 1.6) : 0; chip(i, x - gust * 60, 655 - (b < 0 ? abs(sin(s * PI * 2.2 + i)) * 24 : 0), 128, { turn: -gust * .5 + (b > .9 ? .13 : sin(s * 6.9 + i) * .08) }); });
    const cross = b > .9; scoop(b < .1 ? 3 : cross ? 0 : 2, 800, 622 - (b < 0 ? abs(sin(T * 9)) * 14 : 0), 206, { turn: b > 0 && b < .9 ? -.35 * exp(-b * 2) : cross ? .12 : sin(s * 6.9) * .06 });
    if (s > 24.35) { const inn = easeOut((s - 24.35) / .35), sneeze = b > -.15 && b < .75, rise = build * 60; staff(b > -.9 && b < .8 ? "garyachoo" : "gary", lerp(1850, 1330, inn) - (sneeze ? 60 : 0), 560 - rise * (b < 0) + (b > .8 ? 24 : 0), 330, { turn: b < 0 ? build * .3 : sneeze ? -.28 : 0, sy: 1 + (b < 0 ? build * .08 + sin(T * 40) * build * .02 : 0) }); }
    if (b > 0 && b < 1.2) { X.save(); X.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const u = clamp(b / 1.1 + noise(i) * .15), y = 620 + (noise(i * 3) - .5) * 900 * u; X.strokeStyle = `rgba(220,240,255,${.5 * (1 - u)})`; X.lineWidth = 5 + noise(i * 5) * 8; X.beginPath(); X.moveTo(1190 - u * 1500, y); X.lineTo(1190 - u * 1500 - 150, y + (noise(i * 3) - .5) * 60); X.stroke(); } X.restore(); for (let i = 0; i < 22; i++) { const w = 60 + noise(i) * 70, u = b * (.9 + noise(i * 3) * .7); at(1500 - u * 1900 + noise(i * 11) * 500, 150 + noise(i * 7) * 700 - u * 120, () => { X.fillStyle = "#efe6d0"; X.fillRect(-w / 2, -w * .6, w, w * 1.2); X.fillStyle = "rgba(23,19,15,.5)"; X.fillRect(-w * .4, -w * .46, w * .8, w * .14); X.fillRect(-w * .4, -w * .2, w * .8, w * .36); }, { turn: u * 9 + i }); } }
    say("Ah... aah...", 1300, 220, 96, T, S + 24.65, S + 26.6); say("ACHOOO!", 800, 200, 230, T, S + ACHOO, S + 27.7, { turn: -.05, fill: "#bfe6ff" });
    const d = s - 28; if (d > 0) { const u = easeOut(d / .4); show(garyPage("third", "MAN SNEEZES\nA THIRD TIME", "This paper will never recover"), 800, lerp(-600, 450, u), 640, { turn: (1 - u) * -.5 - .025 }); }
  }

  /* ---------- the winner's film: s = seconds into the theme song ---------- */
  const best = all.slice(0, won), rest = won < 8 ? all.slice(won) : all, joined = best.map((i) => String(stars[i].name).toUpperCase().slice(0, 22)).join(" & ");
  const BOSS = nameless ? "NEW BOSS" : joined.length < 22 || won === 1 ? joined : "THE WINNERS", IS = won > 1 ? "ARE" : "IS";
  /** Where each winner goes in a space d wide: one, side by side if it was a tie, or in two rows if there are more than three. */
  const seats = (d) => { const back = won > 3 ? won >> 1 : 0, front = won - back, k = d / (1 + (front - 1) * .3); return best.map((i, n) => (n < back ? [i, (n - (back - 1) / 2) * k * 1.05, -k * .8, k] : [i, (n - back - (front - 1) / 2) * k * 1.05, back ? k * .1 : 0, k])); };
  const boss = (x, y, d, o) => seats(d).forEach(([i, a, b, k]) => chip(i, x + a, y + b, k, o));
  const praise = (key, head, sub, n) => page(`boss-${key}`, head, sub, (g) => { if (n % 3 === 0) g.drawImage(PICS.office, 420, 20, 760, 512, 0, 0, 520, 350); else if (n % 3 === 1) shot(g, 80, 60, 620); else g.drawImage(PICS.hall, 0, 0, 520, 350); seats(235).forEach(([i, a, b, k]) => face(g, i, 260 + a, 215 + b, k)); });
  const PRAISE = [["gorgeous", `${BOSS}\n${IS} GORGEOUS`, "Mirrors “honoured”, say mirrors"], ["tall", `${BOSS}\nALSO VERY TALL`, "Doorways to be raised"], ["rain", `RAIN CANCELLED\nBY ${BOSS}`, "Clouds have apologised"], ["none", "NO OTHER NEWS", `See page 2 for more ${nameless ? "boss" : won > 1 ? "of them" : BOSS}`],
    ["humble", `${BOSS}\nSO HUMBLE`, "Says so on all 40 pages"], ["cheese", `${BOSS}\nINVENTED CHEESE`, "Cows “just helped”"], ["moon", `MOON JEALOUS\nOF ${BOSS}`, "Moon goes behind cloud to cry"], ["cat", `CAT PREFERS\n${BOSS}`, "Cat’s owner “gets it”"]].map((a, i) => won && praise(...a, i));
  const sneezed = () => praise("sneezed", `${BOSS}\nSNEEZED ON`, "Still gorgeous", 0);
  /** The office at night with the winner behind the desk. up: 0 hidden behind it, 1 in the chair. front() is on this side of the desk. */
  const newOffice = (T, up, front, talk) => { X.drawImage(PICS.office, 0, 0, W, H); if (up > 0) boss(794, lerp(800, 552, up) - (talk ? abs(sin(T * 9)) * 8 : 0), 200, { turn: sin(T * 2.4) * .05 }); X.drawImage(PICS.office, 0, 636, W, 264, 0, 636, W, 264);
    if (up > .5) { const w = 330; X.fillStyle = "rgba(0,0,0,.4)"; X.fillRect(794 - w / 2 + 4, 706, w, 58); const g = X.createLinearGradient(0, 700, 0, 758); g.addColorStop(0, "#f6d98a"); g.addColorStop(1, "#b98324"); X.fillStyle = g; X.fillRect(794 - w / 2, 700, w, 58); X.fillStyle = "#2a1a08"; X.textAlign = "center"; X.textBaseline = "middle"; X.letterSpacing = "0px"; const text = nameless ? "THE NEW BOSS" : won > 1 ? "THE NEW BOSSES" : `${BOSS}, BOSS`; X.font = `400 38px ${HEAD}`; const m = X.measureText(text).width; if (m > w - 24) X.font = `400 ${38 * (w - 24) / m}px ${HEAD}`; X.fillText(text, 794, 731); } front?.(); };
  function chair(T) { // 0 to 3.1: somebody is sitting in it
    const up = T < 1.15 ? 0 : spring((T - 1.15) / .35), shocked = T > 1.35; camera(lerp(800, 780, ease(T / 3)), lerp(450, 520, ease((T - 1.1) / .4)), lerp(1.04, 1.25, ease((T - 1.1) / .4))); shake(T - 1.2, 8);
    newOffice(T, up, () => { const x = lerp(-140, 400, easeOut(T / 1)); shadow(x, 842, 105, .45); scoop(shocked ? 2 : 3, x, 730 - (T < 1 ? abs(sin(T * 9)) * 34 : 0) - (shocked ? exp(-(T - 1.35) * 5) * 60 : 0), 215, { turn: shocked ? .1 : sin(T * 6) * .06 }); const g = spring((T - 2.05) / .35); if (T > 2.05) { shadow(1200, 842, 95, .45); staff("gary", 1200, lerp(1150, 735, g) - abs(sin(T * 7)) * 14, 200, { turn: sin(T * 7) * .1 }); } }, true);
  }
  const spin = (c, T, from, turn = 0) => { const u = easeOut((T - from) / .55); show(c, 800, 450, 630, { turn: (1 - u) * -12 + turn, sx: lerp(.05, 1, u), sy: lerp(.05, 1, u) }); };
  const newBoss = () => praise("new", nameless ? "WE HAVE A\nNEW BOSS" : `NEW BOSS:\n${BOSS}`, "Old boss “fine about it”, sobs old boss", 0);
  function takeover(T) { camera(800, 450, 1.03 + (T - 3.1) * .03); hall(.3); loose(T, 14, .9); spin(newBoss(), T, 3.1, -.02); flash(T - 3.1, .7); } // 3.1 to the song
  function boast(T, s) { // "Extra! Extra! Read all about it!", all of it about the winner
    if (s < 2.98) { camera(800, 450, 1 + s * .03); hall(.12); loose(T, 14); [[.22, 330, 425, -.12, 0], [1.08, 1270, 425, .1, 1], [1.88, 800, 385, -.02, 2]].forEach(([a, x, y, r, i]) => { const t = s - a; if (t < -.1) return; const k = lerp(2.6, 1, easeIn((t + .1) / .12)); X.globalAlpha = clamp((t + .1) / .06); show(PRAISE[i], x, y, 400, { turn: r, sx: k, sy: k }); X.globalAlpha = 1; });
      boss(800, 715 - abs(sin(s * PI * 2.2)) * 44, 270, { turn: sin(s * 7) * .12 }); say("EXTRA!", 330, 800, 150, T, B + .22, B + 1.05, { turn: -.06 }); say("EXTRA!", 1270, 800, 150, T, B + 1.08, B + 1.85, { turn: .06 }); say("READ ALL ABOUT IT!", 800, 72, 112, T, B + 1.88, B + 2.95, { fill: "#ffe08a" }); return; }
    const n = min(2, floor((s - 2.98) / .78)); camera(800, 450, 1.1); hall(.3); if (n) show(PRAISE[3 + n], 800, 450, 630, { turn: .04 }); spin(PRAISE[4 + n], s, 2.98 + n * .78, n % 2 ? .04 : -.04);
  }
  function star(T, s) { // "Somebody did it, and nobody doubts it": the winner in the spotlight, with a dance troupe
    const t = s - 5.3; camera(800, 520, 1.1 + t * .03); X.drawImage(PICS.house, 0, 0, W, H); tint("rgba(8,8,30,.5)"); const beam = (x0, x1, a) => { const g = X.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, `rgba(255,240,190,${a})`); g.addColorStop(1, `rgba(255,240,190,${a * .2})`); X.fillStyle = g; X.beginPath(); X.moveTo(x0 - 30, -60); X.lineTo(x0 + 30, -60); X.lineTo(x1 + 210, 790); X.lineTo(x1 - 210, 790); X.fill(); };
    X.save(); X.globalCompositeOperation = "lighter"; beam(300 + sin(T * 2) * 60, 800, .34); beam(1300 - sin(T * 2) * 60, 800, .34); glow(800, 640, 330, "255,236,180", .4); X.restore(); const row = rest.slice(0, 7);
    row.forEach((i, n) => { const x = 800 + (n - (row.length - 1) / 2) * 200, step = sin(s * PI * 2.2 / 2) * 46; shadow(x + step, 640, 50, .45); chip(i, x + step, 575 - abs(sin(s * PI * 2.2)) * 26, 118, { turn: sin(s * PI * 2.2 / 2) * .2 }); });
    shadow(800, 812, 150, .5); boss(800, 660 - abs(sin(s * PI * 2.2)) * 40, 270, { turn: sin(s * PI * 2.2 / 2) * .22 }); say("SOMEBODY DID IT", 800, 170, 130, T, B + 5.36, B + 6.45); say("NOBODY DOUBTS IT", 800, 170, 130, T, B + 6.7, B + 8.1);
  }
  function drinks(T, s) { // "Hold the front page, hold my gin": Scoop fetches the drinks now
    const t = s - 8.2; camera(740, 520, 1.15 + t * .04); newOffice(T, 1, () => { const x = lerp(-160, 370, easeOut(t / .7)), y = 735 - abs(sin(s * PI * 2.2)) * 18; staff("gary", 1180, 735 - abs(sin(s * PI * 2.2)) * 24, 200, { turn: sin(s * PI * 2.2 / 2) * .16 }); shadow(x, 846, 105, .45); scoop(1, x, y, 215, { turn: .1 + sin(s * 7) * .06 }); gin(x + 175 + sin(T * 38) * 2.5, y + 10, .95); }, true);
    say("HOLD THE FRONT PAGE!", 800, 110, 120, T, B + 8.38, B + 9.36); say("HOLD MY GIN!", 800, 110, 140, T, B + 9.42, B + 10.95, { fill: "#ffe08a" });
  }
  function rain(T, s) { // "Which one of you did it again?": the others sell the papers, dancing in the rain
    const row = rest.slice(0, 7), n = row.length, gap = 1240 / max(1, n), x0 = 800 - gap * (n - 1) / 2; camera(800, 480, 1.06 + (s - 11) * .025); X.drawImage(PICS.house, 0, 0, W, H); tint("rgba(8,14,38,.5)");
    row.forEach((i, k) => { const x = x0 + k * gap + sin(s * PI * 2.2 / 2) * 26, d = min(175, gap * .8), hop = abs(sin(s * PI * 2.2 + (k % 2) * PI / 2)) * 34, y = 690 - hop, lean = sin(s * PI * 2.2 / 2 + k) * .16; X.fillStyle = "rgba(150,190,235,.3)"; X.beginPath(); X.ellipse(x, 690 + d * .56, d * (.6 + .2 * (1 - hop / 34)), d * .1, 0, 0, 7); X.fill(); chip(i, x, y, d, { turn: lean }); show(PRAISE[2], x + (k % 2 ? 6 : -6), y - d * 1.02 - hop * .5, d * 1.02, { turn: PI / 2 + lean, sx: .42 });
      if (hop < 9) for (const q of [-1, 0, 1]) { X.fillStyle = "rgba(190,222,255,.8)"; X.beginPath(); X.ellipse(x + q * d * .6, 690 + d * .4 - (9 - hop) * 3, 5, 11, q * .6, 0, 7); X.fill(); } });
    X.save(); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); X.strokeStyle = "rgba(190,215,255,.42)"; X.lineWidth = 3; X.beginPath(); for (let i = 0; i < 150; i++) { const u = (T * (1.7 + noise(i) * .8) + noise(i * 3)) % 1, x = noise(i * 7) * 1800 - 40 - u * 130, y = u * 1080 - 90; X.moveTo(x, y); X.lineTo(x - 9, y + 58); } X.stroke(); X.restore();
   
  }
  function parade(T, s) { // "It's the Daily Disgrace"
    const t = s - 14.95, k = lerp(1.7, 1, spring(t / .3)), y = 610 - abs(sin(s * PI * 2.2)) * 22; camera(800, 450, 1.02 + t * .02); hall(); loose(T, 16); rest.forEach((i, n) => { const x = ((n * 235 + t * 210) % 1880) - 140; chip(i, x, 725 - abs(sin(s * PI * 2.2 + i)) * 18, 125, { turn: sin(s * 6.9 + i) * .1 }); });
    boss(800, y, 330, { turn: sin(s * 6.9) * .07 }); at(800, 210, () => { X.fillStyle = "rgba(6,4,3,.4)"; X.fillRect(-590, -122, 1200, 268); X.fillStyle = "#f4ecd8"; X.fillRect(-600, -134, 1200, 268); X.fillStyle = INK; X.fillRect(-575, 74, 1150, 5); X.textAlign = "center"; X.textBaseline = "middle"; X.letterSpacing = "0px"; X.font = `400 150px ${PRINT}`; X.fillText("The Daily Disgrace", 0, -24); X.font = `700 27px ${BODY}`; X.fillText(`Owned by, written by and all about ${nameless ? "the boss" : won > 1 ? "the winners" : stars[0].name}`, 0, 104); }, { turn: -.03 + sin(s * 6.9) * .008, sx: k, sy: k });
  }
  function posing(T, s) { // "Oh, look at your face"
    const cuts = [17.55, 18.3, 18.95, 19.55], n = max(0, cuts.findLastIndex((a) => s >= a)), t = s - cuts[n], z = lerp(1.12, .92, easeOut(t / .3)) + t * .02; hall(.4); at(800, 480, () => { X.fillStyle = "rgba(6,4,3,.45)"; X.fillRect(-590, -395, 1200, 830); X.fillStyle = "#f7f3e8"; X.fillRect(-600, -410, 1200, 830); clip(-565, -375, 1130, 690, () => { X.drawImage(n % 2 ? PICS.house : PICS.office, 200 + n * 120, 30, 900, 550, -565, -375, 1130, 690); boss(0, 20 + (n === 1 ? 30 : 0), n === 1 ? 640 : 460, { turn: [-.16, .06, .16, -.08][n] }); }); X.fillStyle = INK; X.textAlign = "center"; X.textBaseline = "middle"; X.letterSpacing = "0px"; X.font = `400 64px ${HEAD}`; X.fillText(["GOOD SIDE", "CLOSER", "OTHER GOOD SIDE", "ALSO GOOD SIDE"][n], 0, 366); }, { turn: [-.04, .03, -.02, .035][n], sx: z, sy: z }); flash(t, .9);
  }
  function praised(T, s) { const t = s - 20.15; camera(800, 450, 1.02 + t * .02); hall(.35); PRAISE.forEach((c, i) => { const a = t - .12 - i * .19; if (a < -.1) return; const k = lerp(2.4, 1, easeIn((a + .1) / .12)); X.globalAlpha = clamp((a + .1) / .05); show(c, 245 + (i % 4) * 370, 228 + (i > 3) * 432, 304, { turn: (noise(i * 9) - .5) * .16, sx: k, sy: k }); X.globalAlpha = 1; }); } // "Your name's all over the place"
  function sneeze(T, s) { // "In the Daily Disgrace!", and here comes Gary
    const t = s - 22.85, ACHOO = 26.7, b = s - ACHOO, build = during(s, [24.5, ACHOO]) ? (s - 24.5) / (ACHOO - 24.5) : 0, gust = b > 0 ? exp(-b * 1.6) : 0, wet = b > .1; camera(800, 450, 1.02); shake(b, 34); hall(.1);
    if (b < 0) { X.save(); X.globalCompositeOperation = "lighter"; glow(800, 430, 560, "255,220,130", .5); X.restore(); loose(T, 16); } const L = PICS.logo, lh = 270, lw = lh * L.width / L.height, k = spring(t / .35) || .01, off = easeIn(b / .8); if (b < .9) at(800 - off * 1700, 165 - off * 260, () => X.drawImage(L, -lw / 2, -lh / 2, lw, lh), { turn: b > 0 ? -b * 3 : sin(s * 6.9) * .015, sx: k, sy: k });
    rest.slice(0, 7).forEach((i, n, l) => { const x = 800 + (n - (l.length - 1) / 2) * 205; chip(i, x - gust * 70, 775 - (b < 0 ? abs(sin(s * PI * 2.2 + i)) * 20 : 0), 118, { turn: -gust * .5 + (b > .9 ? .13 : sin(s * 6.9 + i) * .08) }); });
    boss(800 - gust * 60, 520 - (b < 0 ? abs(sin(s * PI * 2.2)) * 16 : 0), 300, { turn: b > 0 ? -gust * .4 : sin(s * 6.9) * .05 }); if (wet) for (let i = 0; i < 5; i++) sweat(800 + (i - 2) * 46, 500, 260, T, i);
    scoop(b > 0 && b < 1.2 ? 2 : b > 0 ? 3 : 1, 330 - gust * 60, 540, 200, { turn: -gust * .4 + sin(s * 5) * .05 }); if (b < .05) gin(480, 560, .8);
    if (s > 24.35) { const inn = easeOut((s - 24.35) / .35), now = b > -.15 && b < .75; staff(b > -.9 && b < .8 ? "garyachoo" : "gary", lerp(1850, 1300, inn) - (now ? 60 : 0), 500 - build * 50 + (b > .8 ? 24 : 0), 290, { turn: b < 0 ? build * .3 : now ? -.28 : 0, sy: 1 + (b < 0 ? build * .08 + sin(T * 40) * build * .02 : 0) }); }
    if (b > 0 && b < 1.2) { X.strokeStyle = `rgba(210,236,255,${.7 * (1 - b / 1.2)})`; for (let i = 0; i < 26; i++) { const u = clamp(b / 1.1 + noise(i) * .15), x = 1160 - u * 1500, y = 540 + (noise(i * 3) - .5) * 900 * u; X.lineWidth = 5 + noise(i * 5) * 8; X.beginPath(); X.moveTo(x, y); X.lineTo(x - 150, y + (noise(i * 3) - .5) * 60); X.stroke(); } }
    say("Ah... aah...", 1300, 250, 96, T, B + 24.65, B + 26.6); say("ACHOOO!", 800, 190, 230, T, B + 26.7, B + 27.7, { turn: -.05, fill: "#bfe6ff" });
    const d = s - 28; if (d > 0) { const u = easeOut(d / .4); show(sneezed(), 800, lerp(-600, 450, u), 640, { turn: (1 - u) * -.5 - .025 }); }
  }
  if (won) { newBoss(); sneezed(); return films([[0, chair], [3.1, takeover], [B, boast], [B + 5.3, star], [B + 8.2, drinks], [B + 11, rain], [B + 14.95, parade], [B + 17.55, posing], [B + 20.15, praised], [B + 22.85, sneeze]], B, B + 30.6); }

  const SCENES = [[0, revel], [3.6, spy], [S, extra], [S + 5.3, lineup], [S + 8.2, hold], [S + 11, which], [S + 14.95, chorus], [S + 17.55, faces], [S + 20.15, wall], [S + 22.85, finale]];
  all.forEach((i) => { deed(i); named(i); }); blank(); // print them now, not in the middle of a scene
  return films(SCENES, S, LEN);
  function films(list, song, end) { return (T) => {
    const q = X.canvas.width / W, [, scene] = list.findLast(([a]) => T >= a) || list[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1a110c"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - song); X.restore();
    const out = clamp((T - end + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } // to the felt
  }; }
}
