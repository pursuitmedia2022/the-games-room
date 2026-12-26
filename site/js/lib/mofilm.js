// Motive's intro film (Kevin 2026-12-25: "Motive needs an intro video"): 53 seconds cut to the words of "It Wasn't Me", with the whole cast.
// It's Sir Monty Grand's birthday. The lights go out for a moment, and when they come back every weapon in the hotel is on top of him.
// Everybody has an alibi, nobody has a good one, and the detectives (the chips of whoever is playing) are sent for. lib/film.js plays it.
// The song with its sound effects is one soundtrack (tools/sounds/motivefilm.py). The words land here, in seconds:
//   polishing my trophies 6.5-8.5, powdering my nose 9.7-11.7, nowhere near the body 12.8-14.5, what's that on your clothes 14.6-16,
//   she did it 16.06, he 17.62, they 19.18, you 20.8, it wasn't me 22.24 and 23.84, never hurt a fly 25.44 (fly 26.36), having my tea 26.6-28,
//   you've got a motive 28.62, he's 30.22, she's 31.2 (two 31.64, three 32.28), point your finger 33.58, but it wasn't me 35-36,
//   What? 43.14, All right, it was me 43.62-44.8, silence, WHAT?! 46.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/motive/film.mjs).
import { castOf } from "./film.js";
import { ART } from "../data/motiveart.js";

const W = 1600, H = 900, B = .3947, DOWN = 22.37; // a beat, and one of the strong ones
const DIR = "/brand/motive/", P = {}; let loading = null;
const LOT = ["flambe", "ida", "donna", "fiasco", "quackett", "weeds", "bags", "dottie"], WHO = [...LOT, "hunch", "monty"];
const FILES = [...WHO, ...WHO.map((w) => w + "-t"), ...Object.keys(ART.weapon), "hotel", ...["lobby", "cards", "pent", "cellar", "kitchen", "roof", "bar"].map((r) => "r-" + r), ...["cake", "teacup", "puff", "duster", "bowl"].map((n) => "film/" + n), ...["m", "o", "t", "i", "v", "e", "white", "pupil"].map((n) => "/brand/hubs/games/fx/motive-" + n)];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { P[n.replace("film/", "").replace(/.*\//, "")] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });

export const PARTY_FILM = {
  label: "Motive intro film", song: "motivefilm", length: 53, video: DIR + "film/intro.mp4", busy: 23.2,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...FILES.map(pic), Promise.all(["60px Limelight", '700 40px "Open Sans"'].map((f) => document.fonts?.load(f))).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players)),
};

const { sin, cos, abs, PI, exp, floor } = Math;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

/** The cast, the words and the lights: everything the scenes are made with. The winner's film (lib/mowinfilm.js) uses it too. */
export function moKit(X, stars) {
  const q = X.canvas.width / W;
  const beat = (T) => (T - DOWN) / B, hop = (T, high, off = 0) => abs(sin((beat(T) + off) * PI)) * high, sway = (T, much, off = 0) => sin((beat(T) / 2 + off) * PI * 2) * much;
  /** Look at (x, y). It never looks past the edge of the room. */
  const camera = (x, y, zoom, turn = 0) => { const w = W / 2 / zoom, h = H / 2 / zoom, m = abs(turn) * W / 2 / zoom; x = clamp(x, w, W - w); y = m ? H / 2 : clamp(y, h, H - h); if (m) zoom *= 1.01; X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45) ** 2; X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const fill = (c, a = 1) => { if (a <= 0) return; X.globalAlpha = clamp(a); X.fillStyle = c; X.fillRect(-W, -H, W * 3, H * 3); X.globalAlpha = 1; };
  const flash = (t, len = .25, c = "#fff4dc") => { if (t >= 0 && t < len) fill(c, .9 * (1 - t / len) ** 2); };
  const talks = (T, a, b) => T >= a && T < b && (T - a) % .24 < .15; // is the mouth open?
  const scene = (paint) => { X.save(); paint(); X.restore(); };

  /* ---------- pictures in another colour, made once each ---------- */
  const TINT = {};
  const tinted = (n, c, a) => (TINT[n + c + a] ||= (() => { const i = P[n], [s, g] = sheet(i.width, i.height); g.drawImage(i, 0, 0); g.globalCompositeOperation = "source-atop"; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, s.width, s.height); return s; })());
  const NIGHT = "#0c1030";
  const room = (n, dark = 0) => { X.drawImage(P[n], 0, 0, W, H); if (dark) fill(NIGHT, dark); };

  /* ---------- people and things ---------- */
  const shadow = (x, y, w, a = .42) => { X.save(); X.translate(x, y); X.scale(1, .17); const g = X.createRadialGradient(0, 0, 0, 0, 0, w * .62); g.addColorStop(0, `rgba(10,4,12,${a})`); g.addColorStop(.6, `rgba(10,4,12,${a * .7})`); g.addColorStop(1, "rgba(10,4,12,0)"); X.fillStyle = g; X.beginPath(); X.arc(0, 0, w * .62, 0, 7); X.fill(); X.restore(); };
  /** One of the cast. x = the middle, foot = the floor under the chip, z = how wide the chip is. turn is about the chip's middle, unless low. */
  function man(id, x, foot, z, { up = 0, turn = 0, sx = 1, sy = 1, open = false, tint = null, a = .8, ground = true, flip = false } = {}) {
    const [l, t, w, h] = ART.who[id], n = id + (open ? "-t" : ""), i = tint ? tinted(n, tint, a) : P[n]; if (ground) shadow(x, foot, z * 1.15 * (1 - clamp(up / 400) * .5), .42 * (1 - clamp(up / 500)));
    X.save(); X.translate(x, foot - up); X.scale(sx * (flip ? -1 : 1), sy); X.translate(0, -z / 2); X.rotate(turn); X.drawImage(i, (l - .5) * z, (t - .5) * z, w * z, h * z); X.restore();
  }
  function thing(n, x, y, w, turn = 0, { flip = false, sy = 1 } = {}) { const i = P[n], h = w * i.height / i.width; X.save(); X.translate(x, y); X.rotate(turn); X.scale(flip ? -1 : 1, sy); X.drawImage(i, -w / 2, -h / 2, w, h); X.restore(); }
  /** One of the players: x, foot, d = how wide the chip is. */
  function star(i, x, foot, d, { up = 0, turn = 0, ground = true } = {}) { if (ground) shadow(x, foot, d * 1.1, .4); X.save(); X.translate(x, foot - up - d / 2); X.rotate(turn); X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }

  /* ---------- words ---------- */
  function write(text, x, y, size, T, from, { to = 1e9, by = "", wide = 1480, turn = 0, slam = 1.3, color = "#fff", align = "center", font = "Limelight" } = {}) {
    const t = T - from, gone = clamp((to - T) / .14); if (t < 0 || gone <= 0) return; const k = lerp(slam, 1, easeOut(t / .22)), lines = text.split("\n");
    X.save(); X.globalAlpha = clamp(t / .08) * gone; X.translate(x, y); if (turn) X.rotate(turn); X.scale(k, k); X.font = `${size}px ${font}`; X.textAlign = align; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const len = Math.max(...lines.map((l) => X.measureText(l).width)); if (len > wide) X.scale(wide / len, wide / len);
    lines.forEach((l, i) => { const at = i * size * 1.1; X.strokeStyle = "rgba(24,5,16,.72)"; X.lineWidth = size * .2; X.strokeText(l, 0, at + size * .035); X.fillStyle = "rgba(24,5,16,.9)"; X.fillText(l, 0, at + size * .07); X.fillStyle = color; X.fillText(l, 0, at); });
    if (by) { const at = (lines.length - 1) * size * 1.1 + size * .3 + 34; X.font = '700 30px "Open Sans"'; X.lineWidth = 9; X.strokeStyle = "rgba(24,5,16,.8)"; X.strokeText(by, 0, at); X.fillStyle = "#ffd98c"; X.fillText(by, 0, at); }
    X.restore();
  }
  /** A comic burst with a word in it, for things that go bump in the dark. */
  function bang(text, x, y, r, t, c, turn = 0) {
    if (t < 0 || t > .62) return; const k = spring(t / .16) * (1 + t * .15); X.save(); X.globalAlpha = clamp((.62 - t) / .14); X.translate(x, y); X.rotate(turn); X.scale(k, k);
    for (const [m, f] of [[1.12, "#2a0814"], [1, c], [.78, "#fff3cf"]]) { X.fillStyle = f; X.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, d = r * m * (i % 2 ? .72 : 1 + noise(i + r) * .18); X[i ? "lineTo" : "moveTo"](cos(a) * d * 1.3, sin(a) * d * .82); } X.closePath(); X.fill(); }
    X.font = `${r * .56}px Limelight`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#8e1230"; X.fillText(text, 0, r * .03); X.restore();
  }
  const SOFT = {};
  function soft(x, y, r, c, a) { const s = SOFT[c] ||= (() => { const [e, g] = sheet(128, 128), k = g.createRadialGradient(64, 64, 4, 64, 64, 64); k.addColorStop(0, `rgba(${c},1)`); k.addColorStop(.5, `rgba(${c},.6)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(0, 0, 128, 128); return e; })(); const o = X.globalAlpha; X.globalAlpha = o * clamp(a); X.drawImage(s, x - r, y - r, r * 2, r * 2); X.globalAlpha = o; }
  const puffs = (x, y, r, t, c, n = 10, long = .9) => { if (t < 0 || t > long) return; for (let i = 0; i < n; i++) { const a = noise(i + x) * 6.283, u = easeOut(t / long), d = r * u * (.5 + noise(i + 7)); soft(x + cos(a) * d * 1.4, y + sin(a) * d - u * r * .3, r * (.35 + .45 * u) * (.7 + noise(i + 3) * .6), c, .8 * (1 - t / long)); } };
  /** A cone of light from above. */
  function beam(x, foot, w, a = .5, from = x) { X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, -20, 0, foot); g.addColorStop(0, `rgba(255,236,190,${a})`); g.addColorStop(1, `rgba(255,226,170,${a * .35})`); X.fillStyle = g; X.beginPath(); X.moveTo(from - 26, -20); X.lineTo(from + 26, -20); X.lineTo(x + w / 2, foot); X.ellipse(x, foot, w / 2, w * .1, 0, 0, PI); X.lineTo(from - 26, -20); X.fill(); X.restore(); }
  function rain(T, a = .4) { X.strokeStyle = `rgba(200,220,255,${a})`; X.lineWidth = 2; X.beginPath(); for (let i = 0; i < 90; i++) { const p = (T * (1.5 + noise(i)) + noise(i + 5)) % 1, x = noise(i + 9) * 1800 - p * 160, y = p * 1000 - 60; X.moveTo(x, y); X.lineTo(x - 8, y + 40); } X.stroke(); }
  function bunting() { const C = ["#e0527e", "#f2b632", "#3f8f7a", "#4a6fc0"]; for (const [x0, x1, y] of [[-40, 800, 96], [800, 1640, 96]]) { const at = (u) => [lerp(x0, x1, u), y + sin(u * PI) * 74]; X.strokeStyle = "#fff0d0"; X.lineWidth = 4; X.beginPath(); for (let i = 0; i <= 20; i++) X[i ? "lineTo" : "moveTo"](...at(i / 20)); X.stroke(); for (let i = 0; i < 12; i++) { const [a, b] = at((i + .15) / 12), [c, d] = at((i + .85) / 12); X.fillStyle = C[i % 4]; X.beginPath(); X.moveTo(a, b); X.lineTo(c, d); X.lineTo((a + c) / 2, (b + d) / 2 + 62); X.fill(); } } }

  /** The logo with somebody hiding in it (its pieces and places: tools/motive/logo/pack.py). up = how far down the eyes are, look = to the side, lid = how open. */
  function title(x, y, k, up = 0, look = 0, lid = 1) {
    X.save(); X.translate(x, y); X.scale(k, k); X.translate(-800, -254); for (const [n, x, y] of [["m", 73, 95], ["t", 758, 130], ["i", 984, 133], ["v", 1081, 131], ["e", 1320, 132], ["o", 422, 66]]) X.drawImage(P["motive-" + n], x, y);
    X.beginPath(); X.arc(600, 244.5, 117, 0, 7); X.clip(); for (const s of [-47, 47]) { X.save(); X.translate(600 + s, 244.5 + up); X.scale(1, lid); X.drawImage(P["motive-white"], -47, -54.5); X.drawImage(P["motive-pupil"], -26 + look, -26); X.restore(); } X.restore();
  }
  return { q, beat, hop, sway, camera, shake, fill, flash, talks, scene, NIGHT, room, shadow, man, thing, star, write, bang, soft, puffs, beam, rain, bunting, title };
}

export function director(X, stars) {
  const { q, beat, hop, sway, camera, shake, fill, flash, talks, scene, NIGHT, room, shadow, man, thing, star, write, bang, soft, puffs, beam, rain, bunting, title } = moKit(X, stars);
  /* ---------- the party, and what happened to it ---------- */
  const PARTY = 1.95, DARK = 3.75, LIT = 5.3;
  const SPOT = [150, 292, 434, 576, 1024, 1166, 1308, 1450]; // where the guests stand
  const ORDER = ["flambe", "weeds", "dottie", "donna", "fiasco", "ida", "bags", "quackett"];
  function hotel(T) {
    scene(() => { const k = ease(T / 2.2); camera(lerp(800, 860, k), lerp(450, 500, k), lerp(1, 1.13, k)); X.drawImage(P.hotel, 0, 0, W, H); });
    rain(T); if (T > .25 && T < 1) fill("#cfdcff", (T % .22 < .1 ? .5 : .12) * (1 - (T - .25) / .75));
    write("Sir Monty Grand\nis having a party", 340, 330, 74, T, .2, { wide: 590 });
  }
  /** Everything in the hotel, on top of Sir Monty. d = how it all jumps. */
  function heap(x, y, k = 1, d = 0) {
    X.save(); X.translate(x, y); X.scale(k, k); shadow(0, 0, 620, .55); man("monty", -40, 0, 210, { turn: -PI / 2, ground: false });
    thing("piano", 40, -262 - d * 1.3, 330, .07); thing("swordfish", 235, -70 - d * .4, 330, .5, { flip: true }); thing("salmon", -70, -208 - d * .6, 250, -.1); thing("cigar", -285, -34, 170, PI + .15); thing("trifle", -262, -122 - d, 120, 2.5); thing("chandelier", 60, -455 - d * 1.7, 230, -.16);
    X.restore();
  }
  function party(T) {
    const t = T - PARTY, off = T >= DARK && T < LIT, on = T - LIT;
    scene(() => {
      if (!off) shake(on, 20); camera(800, 470, off ? 1 : on < 0 ? lerp(1.12, 1, ease(t / .8)) : lerp(1.02, 1.12, ease(on / 1.2))); room("r-lobby"); bunting();
      if (off) return;
      ORDER.forEach((id, i) => { const x = SPOT[i], left = i < 4; man(id, x + (on > 0 ? (left ? -14 * i : 14 * (7 - i)) : 0), 742 + (i % 2) * 26, 138, { up: on < 0 ? hop(T, 9, i * .5) : 0, turn: on < 0 ? (left ? .05 : -.05) : (left ? -.1 : .1) + sin(T * 3 + i) * .03, open: on > 0 && on % .6 < .3 && i % 3 === 0 }); });
      if (on < 0) { man("monty", 800, 792, 222, { up: hop(T, 14), open: talks(T, PARTY + .35, DARK - .3), turn: sin(T * 5) * .04 }); thing("cake", 800, 792, 190); }
      else heap(800, 838, .92, 16 * exp(-on * 7) * abs(cos(on * 20)));
    });
    if (on < 0 && !off) write("Everybody here adores me!", 800, 300, 58, T, PARTY + .3, { by: "Sir Monty Grand" });
    if (off) { // nothing but eyes. They go to him, and they come back
      const u = T - DARK; fill("#0a1142", .9); const go = ease((u - .22) / .3) * (1 - ease((u - 1.12) / .3));
      ORDER.forEach((id, i) => { const x0 = SPOT[i], y0 = 742 + (i % 2) * 26 - 78, x = lerp(x0, 800 + (i - 3.5) * 92, go), y = lerp(y0, 640 + sin(i * 2) * 60, go) - abs(sin(u * 26 + i)) * 18 * go; if ((u + i * .13) % .9 < .06) return; for (const s of [-1, 1]) { X.fillStyle = "#fff"; X.beginPath(); X.ellipse(x + s * 19, y, 15, 19, 0, 0, 7); X.fill(); X.fillStyle = "#0c0508"; X.beginPath(); X.arc(x + s * 19 + (i < 4 ? 5 : -5) * (1 - go * .4), y + 2, 7.5, 0, 7); X.fill(); } });
      if (u < .55) { X.fillStyle = "#fff"; for (const s of [-1, 1]) { X.beginPath(); X.ellipse(800 + s * 30, 676, 24, u > .38 ? 32 : 26, 0, 0, 7); X.fill(); } X.fillStyle = "#0c0508"; for (const s of [-1, 1]) { X.beginPath(); X.arc(800 + s * 30 + sin(u * 16) * 10, 678, 11, 0, 7); X.fill(); } }
      bang("Slap!", 560, 430, 120, u - .5, "#7ac0e0", -.14); bang("Splat!", 1050, 400, 130, u - .68, "#ff9ec0", .1); bang("Boom!", 780, 560, 150, u - .86, "#ffb03a", -.05); bang("Clang!", 1120, 610, 125, u - 1.0, "#e8c25a", .14); bang("Plonk!", 480, 620, 130, u - 1.12, "#c3a6ff", -.1);
    }
    flash(on, .3); if (on > .15) write("Nobody saw a thing", 800, 190, 92, T, LIT + .2);
  }

  /* ---------- four very good alibis ---------- */
  function tag(x, y, text, turn, k = 1) { X.save(); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.strokeStyle = "#e8dcc0"; X.lineWidth = 4; X.beginPath(); X.moveTo(-78, 0); X.quadraticCurveTo(-116, -34, -120, -84); X.stroke(); X.fillStyle = "#f6ead0"; X.beginPath(); X.moveTo(-96, 0); X.lineTo(-66, -34); X.lineTo(120, -34); X.lineTo(120, 34); X.lineTo(-66, 34); X.closePath(); X.shadowColor = "rgba(0,0,0,.45)"; X.shadowBlur = 12 * q; X.fill(); X.shadowColor = "transparent"; X.fillStyle = "#8e1230"; X.beginPath(); X.arc(-74, 0, 7, 0, 7); X.fill(); X.font = '800 31px "Open Sans"'; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(text, 30, 2); X.restore(); }
  function trophies(T) {
    const t = T - 6.42, rub = sin(T * 17), z = ease((T - 7.35) / .5);
    scene(() => { camera(lerp(560, 800, z), lerp(560, 480, z), lerp(1.5, 1, z)); room("r-cards");
      man("quackett", 520, 800, 270, { open: talks(T, 6.46, 8.5), turn: -.05 + rub * .03, up: hop(T, 8) });
      shadow(1080, 806, 520, .5); thing("swordfish", 1080, 640, 620, rub * .012); thing("duster", 800 + rub * 46, 560 + cos(T * 17) * 14, 116, .95 + rub * .16);
      tag(1180, 806 - 20 + sin(T * 8) * 4, "EVIDENCE", .08 + sin(T * 8) * .06, 1.25); });
    for (let i = 0; i < 7; i++) { const p = (T * 1.4 + noise(i)) % 1; soft(lerp(900, 800, 1 - z) + noise(i + 4) * 220, 560 - p * 120, 12 + p * 30, "240,226,200", .5 * (1 - p) * z); }
    write("I was polishing my trophies!", 800, 180, 74, T, 6.5); flash(t, .16);
  }
  function tin(x, y, k, turn) { // what she has been powdering it with
    X.save(); X.translate(x, y); X.scale(k, k); shadow(0, 130, 230, .5); const g = X.createLinearGradient(-105, 0, 105, 0); g.addColorStop(0, "#8f1a2c"); g.addColorStop(.35, "#e23a4e"); g.addColorStop(1, "#7a1424"); X.fillStyle = g; X.beginPath(); X.ellipse(0, 128, 105, 24, 0, 0, PI); X.lineTo(-105, -90); X.lineTo(105, -90); X.lineTo(105, 128); X.fill(); X.fillStyle = "#d9b45c"; X.beginPath(); X.ellipse(0, -90, 109, 26, 0, 0, 7); X.fill(); X.fillStyle = "#f8ecee"; X.beginPath(); X.ellipse(0, -92, 92, 20, 0, 0, 7); X.fill();
    X.save(); X.beginPath(); X.rect(-104, -70, 208, 180); X.clip(); X.translate(lerp(-260, 0, turn), 0); X.fillStyle = "#fff6e0"; X.fillRect(-88, -44, 176, 132); X.fillStyle = "#17120f"; X.beginPath(); X.arc(0, -12, 24, 0, 7); X.fill(); X.fillRect(-13, 4, 26, 18); X.fillStyle = "#fff6e0"; X.beginPath(); X.arc(-9, -12, 6.5, 0, 7); X.arc(9, -12, 6.5, 0, 7); X.fill(); X.fillStyle = "#8e1230"; X.font = '800 30px "Open Sans"'; X.textAlign = "center"; X.fillText("RAT", 0, 50); X.fillText("POISON", 0, 79); X.restore(); X.restore();
  }
  function powder(T) {
    const t = T - 9.5, z = ease((T - 10.55) / .55), dab = abs(sin((T - 9.66) * 7.2));
    scene(() => { camera(lerp(610, 800, z), lerp(560, 480, z), lerp(1.5, 1, z)); room("r-pent"); man("donna", 580, 800, 270, { open: talks(T, 9.66, 11.7), up: hop(T, 8), turn: sway(T, .04) });
      const tx = lerp(700, 1010, 1 - dab); thing("puff", tx, lerp(660, 520, sin((1 - dab) * PI)) , 150, .5 - dab * .9);
      for (let i = 0; i < 8; i++) { const p = (T * 1.1 + i / 8) % 1; soft(690 + (noise(i) - .3) * 190 * (1 + p), 650 - p * 210 * noise(i + 5) + 20, 36 + p * 74, "255,214,228", .62 * (1 - p)); }
      tin(1060, 690, 1.1, ease((T - 10.8) / .4)); });
    write("I was powdering my nose!", 800, 180, 74, T, 9.66); flash(t, .16);
  }
  function body(T) {
    const t = T - 12.65, z = ease((T - 14.5) / .5), wob = sin(T * 5) * .02 * z;
    scene(() => { shake(T - 14.95, 12); camera(lerp(700, 800, z), lerp(700, 450, z), lerp(1.95, 1, z)); room("r-lobby");
      man("bags", 700, 846, 250, { open: talks(T, 12.84, 14.52), up: hop(T, 5) * (1 - z), turn: wob });
      X.save(); X.translate(700 + wob * 700, 846 - 250 * 2.13 + 16); X.rotate(-PI / 2 + wob * 3 + sin(T * 9) * .03 * z); man("monty", 0, 88, 176, { ground: false }); X.restore();
      if (T > 14.4) man("dottie", lerp(1800, 1180, easeOut((T - 14.4) / .35)), 846, 230, { open: talks(T, 14.6, 16.04), turn: -.14, up: hop(T, 10) }); });
    write("I was nowhere near the body!", 800, 190, 74, T, 12.84, { to: 14.5 }); write("Then what’s that on your hat?", 1165, 330, 54, T, 14.6, { wide: 740 }); flash(t, .16);
  }

  /* ---------- she did it, he did it, they did it, you did it ---------- */
  function blame(T, from, by, to, text) {
    const t = T - from, lean = spring(t / .25); scene(() => { camera(800, 470, 1.04 + t * .03, by === "fiasco" ? .02 : -.02); room("r-lobby", .72);
      beam(1130, 800, to === "they" ? 780 : 400, .5); man(by, 430, 830, 290, { open: talks(T, from, from + 1), turn: .24 * lean, sx: 1 + .06 * lean });
      if (to === "they") [2, 5, 0, 3, 6, 1].forEach((i, n) => { const x = 850 + (n % 3) * 235 + (n > 2 ? 60 : 0), back = n < 3; star(i, x, back ? 700 : 838, back ? 150 : 172, { up: 70 * abs(sin(clamp((t - .1) / .5) * PI)) + hop(T, 8, n * .5), turn: sin(T * 14 + n) * .08 * exp(-t * 2) }); });
      else man(to, 1130, 830, 280, { up: 90 * sin(clamp((t - .08) / .4) * PI), open: t > .1, turn: -.05 + sin(T * 30) * .03 * exp(-t * 3) }); });
    write(text, 760, 210, 120, T, from); flash(t, .14);
  }
  function you(T) {
    const t = T - 20.72, k = lerp(1, 3.1, easeIn(t / .62)) + clamp((t - .62) / .9) * .16; scene(() => { shake(t - .62, 14); room("r-lobby", .72); beam(800, 860, 520, .4); X.translate(800, 610); X.scale(k, k); man("weeds", 0, 130, 300, { open: talks(T, 20.8, 21.78), ground: false, turn: sin(T * 24) * .02 }); });
    write("You did it!", 800, 840, 150, T, 20.84, { slam: 1.8 }); flash(t, .14);
  }

  /* ---------- it wasn't me ---------- */
  function chorus(T) {
    const n = floor(beat(T)), kick = n % 2 ? 1 : -1; scene(() => { camera(800, 460, 1.02 + .02 * abs(cos(beat(T) * PI))); room("r-lobby"); bunting();
      for (let i = 0; i < 5; i++) beam(200 + i * 300 + sin(T * 2 + i) * 130, 760, 230, .3, 160 + i * 320);
      LOT.forEach((id, i) => { const d = i % 2 ? 1 : -1; man(id, 142 + i * 188 + sway(T, 26), 696 + (i % 2) * 14, 160, { up: hop(T, 46, i % 2 ? .5 : 0), turn: kick * .13 * d * abs(sin(beat(T) * PI)) + sway(T, .06), open: talks(T, 22.24, 23.2) || talks(T, 23.84, 24.82), sy: 1 - .06 * abs(cos(beat(T) * PI)) }); });
      heap(800, 886, .44, hop(T, 24)); });
    for (let i = 0; i < 46; i++) { const p = ((T - 22.2) * (.3 + noise(i) * .25) + noise(i + 2)) % 1; X.save(); X.translate(noise(i + 6) * 1600 + sin(T * 2 + i) * 30, p * 960 - 30); X.rotate(T * 4 + i); X.fillStyle = ["#e0527e", "#f2b632", "#3f8f7a", "#8fb2f0", "#fff3cf"][i % 5]; X.fillRect(-8, -5 * abs(cos(T * 6 + i)), 16, 10 * abs(cos(T * 6 + i)) + 1); X.restore(); }
    write("It wasn’t me!", 800, 250, 150, T, 22.24, { to: 23.8, turn: -.03 }); write("It wasn’t me!", 800, 250, 168, T, 23.84, { turn: .03, color: "#ffe2a0" }); flash(T - 22.2, .2);
  }
  function fly(T) {
    const t = T - 25.36, hit = T - 26.36, a = T * 9, fx = 980 + sin(a * .7) * 170, fy = 470 + sin(a) * 90 + cos(a * 1.7) * 30, s = [1010, 560];
    scene(() => { shake(hit, 20); camera(800, 480, 1.05); room("r-kitchen"); man("flambe", 520, 846, 270, { open: talks(T, 25.44, 26.6), up: hop(T, 8), turn: hit > -.2 ? .16 : sin(T * 6) * .05 });
      if (hit < 0) { X.fillStyle = "#17120f"; X.beginPath(); X.ellipse(fx, fy, 13, 9, sin(a), 0, 7); X.fill(); X.fillStyle = "rgba(230,240,255,.8)"; for (const w of [-1, 1]) { X.beginPath(); X.ellipse(fx + w * 7, fy - 11, 6, 13, w * .5 + sin(T * 90) * .4, 0, 7); X.fill(); } X.strokeStyle = "rgba(20,12,16,.5)"; X.lineWidth = 3; X.setLineDash([4, 12]); X.beginPath(); for (let i = 0; i < 14; i++) { const b = (T - i * .025) * 9; X[i ? "lineTo" : "moveTo"](980 + sin(b * .7) * 170, 470 + sin(b) * 90 + cos(b * 1.7) * 30); } X.stroke(); X.setLineDash([]); }
      const k = clamp((hit + .14) / .14), m = hit < 0 ? lerp(-1.25, .12, easeIn(k)) : .12 - .1 * exp(-hit * 10) * sin(hit * 40); X.save(); X.translate(700, 700); X.rotate(m); thing("salmon", 330, -90, 460, -.25); X.restore(); });
    bang("Splat!", s[0] + 120, s[1] - 190, 165, hit, "#7ac0e0", .08); write("I’ve never hurt a fly!", 800, 180, 76, T, 25.44); flash(t, .14);
  }
  function tea(T) {
    const t = T - 26.66, go = T - 27.6, crash = T - 27.98, drop = go > 0 ? 900 * go * go * 3.2 : 0, px = 1210, py = 300 + sin(T * 3) * 8 + drop;
    scene(() => { shake(crash, 26); camera(lerp(660, 800, ease((T - 26.95) / .4)), lerp(560, 455, ease((T - 26.95) / .4)), lerp(1.5, 1, ease((T - 26.95) / .4))); room("r-roof");
      X.strokeStyle = "#ff8fb4"; X.lineWidth = 9; X.lineCap = "round"; X.beginPath(); X.moveTo(585, 800); if (go < 0) { X.quadraticCurveTo(760, 690, 860, -40); X.moveTo(px, -40); X.lineTo(px, py - 190); } else { X.bezierCurveTo(660, 700 + sin(T * 20) * 40, 800, 860 - go * 200, 860 + go * 200, -40 + go * 300); } X.stroke();
      thing("piano", px, py, 330, sin(T * 3) * .05 + go * (go > 0 ? .5 : 0)); man("dottie", 480, 820, 260, { open: talks(T, 26.62, 28), up: hop(T, 7) + (crash > 0 ? 60 * sin(clamp(crash / .35) * PI) : 0), turn: -.05 }); thing("teacup", 690, 690 - (crash > 0 ? 90 * sin(clamp(crash / .4) * PI) : 0) - hop(T, 6), 190, sin(T * 5) * .06); });
    puffs(1210, 850, 260, crash, "230,214,190", 14, .7); write("I was having my tea!", 610, 300, 76, T, 26.7); flash(t, .14);
  }

  /* ---------- everybody's got one ---------- */
  function why(T, from, id, head, lines, x = 1160) {
    const t = T - from; const g = X.createRadialGradient(x, 470, 60, x, 470, 1300); g.addColorStop(0, "#b3324e"); g.addColorStop(.5, "#6e1a2b"); g.addColorStop(1, "#30081a"); X.fillStyle = g; X.fillRect(0, 0, W, H);
    X.save(); X.translate(x, 560); X.globalAlpha = .13; X.fillStyle = "#ffe2a0"; for (let i = 0; i < 16; i++) { X.rotate(PI / 8); X.beginPath(); X.moveTo(0, 0); X.lineTo(1500, -130); X.lineTo(1500, 130); X.fill(); } X.restore(); X.globalAlpha = 1;
    man(id, x + 60 * (1 - spring(t / .3)), 850, 370, { open: talks(T, from + .05, from + 1.2), up: hop(T, 14), turn: sway(T, .05) }); const tx = x > 800 ? 480 : 1120;
    write(head, tx, 290, 60, T, from + .02, { color: "#ffd98c", wide: 760 }); lines.forEach(([l, at], i) => write(l, tx, (lines.length > 1 ? 420 : 460) + i * 140, 82, T, at, { wide: 800, slam: 1.5 })); flash(t, .14);
  }
  function point(T) {
    const t = T - 33.4, all = T - 34.98, xs = LOT.map((_, i) => 142 + i * 188), at = [6, 1, 4, 2, 7, 0], n = clamp(t / .27, 0, 5), i0 = Math.min(4, floor(n)), bx = lerp(xs[at[i0]], xs[at[i0 + 1]], ease(n - i0));
    scene(() => { camera(800, 470, 1.03); room("r-lobby", all < 0 ? .74 : 0); if (all < 0) beam(bx, 800, 300, .62, 800);
      LOT.forEach((id, i) => { const near = clamp(1 - abs(xs[i] - bx) / 150); if (all < 0) man(id, xs[i], 792, 166, { sy: 1 - near * .3, sx: 1 + near * .12, tint: near > .3 ? null : NIGHT, a: .62, open: near > .5 }); else man(id, xs[i] + (800 - xs[i]) * .06 * spring(all / .25), 792, 166, { up: hop(T, 40, i % 2 ? .5 : 0) + 40 * sin(clamp(all / .3) * PI), open: talks(T, 35, 35.98), turn: sway(T, .1, i * .5) }); }); });
    write("Point your finger anywhere", 800, 230, 84, T, 33.56, { to: 34.96 }); write("But it wasn’t me!", 800, 260, 140, T, 35); flash(t, .14); flash(all, .2);
  }

  /* ---------- send for the detectives ---------- */
  const CASE = 36.05, HUNCH = 38.5, HUNT = 40.35, OOPS = 42.95, GULP = 47.05, LOGO = 50.1;
  function detectives(T) {
    const t = T - CASE; scene(() => { camera(lerp(760, 800, ease(t / 2.4)), 500, lerp(1.12, 1.04, ease(t / 2.4))); X.drawImage(P.hotel, 0, 0, W, H); });
    rain(T, .5); if (t < .6) fill("#cfdcff", (t % .2 < .1 ? .6 : .1) * (1 - t / .6));
    const g = X.createLinearGradient(0, 700, 0, 900); g.addColorStop(0, "rgba(6,8,26,0)"); g.addColorStop(1, "rgba(6,8,26,.8)"); X.fillStyle = g; X.fillRect(0, 700, W, 200);
    stars.forEach((_, i) => { const x = -160 - i * 128 + t * 830 + i * 20 * sin(i), foot = 850 - (i % 2) * 40; if (x > 1700) return; star(i, x, foot, 150, { up: abs(sin(T * 9 + i * 1.3)) * 52, turn: .16 + sin(T * 9 + i) * .1 }); });
    write("So they sent for\nthe very best", 340, 330, 78, T, CASE + .12, { wide: 590 });
  }
  function hunch(T) {
    const t = T - HUNCH, n = T - HUNCH - .75; scene(() => { camera(800, 470, lerp(1.12, 1.02, ease(t / .5))); room("r-bar", .12);
      const sq = stars.length; for (let i = 0; i < 5 && i < sq; i++) star(i, 990 + i * 124, 838 - (i % 2) * 46, 132, { up: hop(T, 5, i * .5), turn: -.1 });
      man("hunch", 520, 846, 330, { open: talks(T, HUNCH + .8, HUNCH + 1.75), turn: n > 0 ? -.12 : 0, up: hop(T, 8) }); });
    write("And Inspector Hunch", 800, 190, 92, T, HUNCH + .08, { to: HUNCH + .78 }); write("Aha! The killer was…\nSir Monty Grand!", 800, 170, 74, T, HUNCH + .8, { by: "Inspector Hunch" }); flash(t, .14);
  }
  /** The power goes, and everybody's torch looks for somebody. In the end they all find the same face. */
  const [dk, D] = sheet(960, 540);
  function hunt(T) {
    const t = T - HUNT, end = ease((T - 41.75) / .8), xs = [170, 385, 600, 1015, 1230, 1445], who = ["ida", "weeds", "fiasco", "donna", "flambe", "dottie"];
    scene(() => { room("r-lobby"); who.forEach((id, i) => man(id, xs[i], 790 - (i % 2) * 24, 172, { turn: sin(T * 2 + i) * .04 })); man("hunch", 805, 838, 230, { open: T > 43.12 && T < 43.42 }); thing("bowl", 985, 812, 120); });
    dark(T, end, 805, 720);
    if (t < 1.6) write("One of them did it", 800, 190, 100, T, HUNT + .1, { to: 41.85 }); if (T > 43.1) write("What?", 800, 330, 80, T, 43.12);
  }
  function dark(T, end, fx, fy) {
    const k = D.canvas.width / W; D.globalCompositeOperation = "source-over"; D.clearRect(0, 0, 960, 540); D.fillStyle = "rgba(9,15,58,.92)"; D.fillRect(0, 0, 960, 540); D.globalCompositeOperation = "destination-out"; const spots = [];
    stars.slice(0, 6).forEach((s, i) => { const a = T * (1.5 + noise(i) * .8) + i * 1.9, x = lerp(800 + sin(a) * 660, fx + cos(i * 1.05) * 26, end), y = lerp(620 + cos(a * 1.4) * 170, fy + sin(i * 1.05) * 22, end), r = 165, g = D.createRadialGradient(x * k, y * k, r * k * .5, x * k, y * k, r * k * 1.15); g.addColorStop(0, "#000"); g.addColorStop(.8, "rgba(0,0,0,.9)"); g.addColorStop(1, "transparent"); D.fillStyle = g; D.beginPath(); D.arc(x * k, y * k, r * k * 1.2, 0, 7); D.fill(); spots.push([x, y, s.color]); });
    X.drawImage(dk, 0, 0, W, H); for (const [x, y, c] of spots) { X.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue(c).trim() || "#fff"; X.lineWidth = 4; X.globalAlpha = .9; X.beginPath(); X.arc(x, y, 165, 0, 7); X.stroke(); X.globalAlpha = 1; }
  }
  function confess(T) {
    const all = T - 46, say = T - GULP, sick = ease((T - 48.35) / .5), down = T - 49.15;
    scene(() => { shake(all, 22); shake(down - .3, 18); camera(800, lerp(560, 480, all > 0 ? 1 : 0), all < 0 ? lerp(1.35, 1.5, ease((T - 43.5) / 2)) : 1.02); room("r-lobby", all < 0 ? .7 : .1); if (all < 0) beam(805, 850, 480, .5);
      const xs = [150, 330, 510, 1100, 1280, 1460], who = ["ida", "weeds", "fiasco", "donna", "flambe", "dottie"]; who.forEach((id, i) => { const j = all > 0 ? 130 * sin(clamp((all - (i % 3) * .03) / .5) * PI) : 0; man(id, xs[i], 760 - (i % 2) * 20, 170, { up: j, turn: all > 0 && all < .6 ? (i < 3 ? .12 : -.12) : (i < 3 ? .06 : -.06), open: all > 0 && all < .7, tint: all < 0 ? NIGHT : null, a: .62 }); });
      const fall = easeIn(down / .32), green = sick > .02; man("hunch", 805 + fall * 130, 850, 280, { open: talks(T, 43.62, 44.8) || talks(T, GULP, 48.2), turn: down > 0 ? fall * PI / 2 + (down > .32 ? sin(down * 30) * .05 * exp(-(down - .32) * 9) : 0) : sick * sin(T * 11) * .14 + (all < 0 ? -.05 : 0), up: all > 0 && all < .5 ? 40 * sin(clamp(all / .4) * PI) : 0, tint: green ? "#58c83a" : null, a: green ? Math.round(sick * 10) / 10 * .36 : .4 });
      if (T > 43.4) thing("bowl", 575, 806, 170, 0); });
    write("All right, it was me.", 800, 190, 84, T, 43.62, { to: 45.96, by: "Inspector Hunch" }); write("What?!", 800, 260, 210, T, 46, { to: GULP - .04, slam: 1.9 }); write("I ate the trifle.", 800, 190, 100, T, GULP, { to: 49.4, by: "Inspector Hunch" }); flash(all, .2);
  }
  function logo(T) {
    const t = T - LOGO, g = X.createRadialGradient(800, 430, 40, 800, 450, 1050); g.addColorStop(0, "#8a2238"); g.addColorStop(.55, "#54101f"); g.addColorStop(1, "#22060f"); X.fillStyle = g; X.fillRect(0, 0, W, H);
    LOT.forEach((id, i) => { const p = T - LOGO - .35 - i * .07; if (p > 0) man(id, 205 + i * 170, 852, 128, { up: 150 * (spring(p / .3) - 1) + hop(T, 6, i * .5), sy: clamp(p / .1) }); });
    const k = spring(t / .3) * .78, up = 200 * (1 - easeOut((t - .45) / .4)), look = 17 * (ease((t - 1) / .15) - 2 * ease((t - 1.5) / .2) + ease((t - 2.1) / .2)), lid = Math.min(1, .06 + abs(t - 1.6) / .11);
    title(800, 290, k, up, look, lid);
    write("Everybody’s got one", 800, 540, 58, T, LOGO + .75, { color: "#ffe2a0" }); flash(t, .22);
  }

  /* ---------- which scene when ---------- */
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#0a0716"; X.fillRect(0, 0, W, H);
    if (T < PARTY) hotel(T); else if (T < 6.42) party(T); else if (T < 9.5) trophies(T); else if (T < 12.65) powder(T); else if (T < 15.98) body(T);
    else if (T < 17.54) blame(T, 15.98, "ida", "donna", "She did it!"); else if (T < 19.1) blame(T, 17.54, "donna", "fiasco", "He did it!"); else if (T < 20.72) blame(T, 19.1, "fiasco", "they", "They did it!"); else if (T < 22.2) you(T);
    else if (T < 25.36) chorus(T); else if (T < 26.66) fly(T); else if (T < 28.54) tea(T);
    else if (T < 30.14) why(T, 28.54, "donna", "Donna Fortissima’s motive", [["He clapped in\nthe wrong place.", 28.9]]); else if (T < 31.16) why(T, 30.14, "fiasco", "The Great Fiasco’s motive", [["He explained\nthe trick.", 30.3]], 440); else if (T < 33.4) why(T, 31.16, "weeds", "Lady Weeds’ motives", [["He proposed.", 31.26], ["Twice.", 31.64], ["In rhyme.", 32.28]]);
    else if (T < CASE) point(T); else if (T < HUNCH) detectives(T); else if (T < HUNT) hunch(T); else if (T < 43.5) hunt(T); else if (T < LOGO) confess(T); else logo(T);
    if (T > 52.6) fill("#0a0716", (T - 52.6) / .4);
  };
}
