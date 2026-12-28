// Rex Sparkle's cut scenes in Live at Eight (Kevin 2026-12-28: "do some cut scene concepts with him", "Nice artistic backgrounds", and he picked the Aussie voice).
// Six little films, each a painting with Rex, his hair and some weather moving over it. Every scene is a function of time, drawn at 1280 x 720; lib/film.js plays them.
// His words come up as he says them, and his mouth follows the recording (data/rexvoice.js, made by tools/one-take-story/rexvoice.py, which also mixes the sound).
// In a scene, m = when each phrase starts, counted from the start of the scene; the last one is when he stops.
// TO CHANGE A SCENE: edit it, film the TVs' copy again (tools/one-take-story/rexfilm.mjs), then tools/films/stills.py one-take/film/rex.
import { castOf } from "./film.js";
import VOICE from "../data/rexvoice.js";

const W = 1280, H = 720, LEAD = 1.1, DIR = "/brand/one-take/";
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const at = (t, a, len) => clamp((t - a) / len), ease = (k) => k * k * (3 - 2 * k), back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const rnd = (i, s = 1) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const PICS = {}, tints = new Map();
const pic = (n) => (PICS[n] ? Promise.resolve(true) : new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n.startsWith("rex-") ? `rex/${n.slice(4)}` : `scenes/${n}`}.webp`; }));
const REX = ["grin", "flat", "shock", "sly", "hair"].map((n) => `rex-${n}`);

/** The painting's own light laid over a character: [colour from the light side, colour in the shade, angle]. */
function lit(name, light) {
  if (!light) return PICS[name];
  const key = name + light; if (tints.has(key)) return tints.get(key);
  const p = PICS[name], c = document.createElement("canvas"), [hi, lo, dir] = light; c.width = p.naturalWidth || p.width; c.height = p.naturalHeight || p.height;
  const g = c.getContext("2d"); g.drawImage(p, 0, 0);
  const r = c.width / 2, dx = Math.cos(dir) * r, dy = Math.sin(dir) * r, fill = (mode, a, b) => { const l = g.createLinearGradient(r + dx, c.height / 2 + dy, r - dx, c.height / 2 - dy); l.addColorStop(0, a); l.addColorStop(1, b); g.globalCompositeOperation = mode; g.fillStyle = l; g.fillRect(0, 0, c.width, c.height); };
  fill("multiply", "#fff", lo); fill("soft-light", hi, "rgba(0,0,0,0)");
  g.globalCompositeOperation = "destination-in"; g.drawImage(p, 0, 0); tints.set(key, c); return c;
}

function kit(X, voice) {
  const k = {};
  k.bg = (name, t, len, [fx, fy], from = 1.02, to = 1.1) => { const z = mix(from, to, ease(clamp(t / len))); X.translate(fx, fy); X.scale(z, z); X.translate(-fx, -fy); X.drawImage(PICS[name], 0, 0, W, H); };
  k.put = (name, x, y, s, { rot = 0, ox = 0, oy = 0, light = null, a = 1, sx = 1, sy = 1 } = {}) => { X.save(); X.globalAlpha *= a; X.translate(x, y); X.rotate(rot); X.scale(s * sx, s * sy); X.drawImage(lit(name, light), -ox, -oy); X.restore(); };
  k.hair = (x, y, s, o = {}) => k.put("rex-hair", x, y, s, { ox: 158, oy: 110, ...o });
  k.shadow = (x, y, w, h, a = .5) => { X.save(); X.translate(x, y); X.scale(w, h); const g = X.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(8,2,8,${a})`); g.addColorStop(.6, `rgba(8,2,8,${a * .6})`); g.addColorStop(1, "rgba(8,2,8,0)"); X.fillStyle = g; X.fillRect(-1, -1, 2, 2); X.restore(); };
  k.glow = (x, y, r, c, a = 1, mode = "screen") => { X.save(); X.globalCompositeOperation = mode; X.globalAlpha *= a; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); };
  /** Rex himself. x, y = the middle of his chip. hair: false = bald, or {dx, dy, rot} to lift it. */
  k.rex = (x, y, s, { mood = "grin", hair = {}, rot = 0, light = null, talk = 0, sy = 1, a = 1 } = {}) => {
    const open = talk > 2, face = mood === "shock" ? (open || !talk ? "shock" : "flat") : open ? "grin" : mood === "grin" && talk ? "flat" : mood;
    X.save(); X.globalAlpha *= a; X.translate(x, y); X.rotate(rot); X.scale(s, s * sy); X.drawImage(lit("rex-" + face, light), -138, -222);
    if (hair) k.hair(20 + (hair.dx || 0), -112 + (hair.dy || 0) - (open ? 3 : 0), 1, { rot: hair.rot || 0, light }); X.restore();
  };
  /** A player: d = how wide the chip is (castOf's pictures: 720 x 750, the chip itself 500 wide with its middle at 360, 415). */
  k.chip = (name, x, y, d, o = {}) => k.put(name, x, y, d / 500, { ox: 360, oy: 415, ...o });
  k.dizzy = (x, y, r, t) => { for (let i = 0; i < 4; i++) { const a = t * 3.2 + i * Math.PI / 2, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r * .28, z = 6 + Math.sin(a) * 2; X.fillStyle = "#ffd75e"; X.beginPath(); for (let j = 0; j < 10; j++) { const q = j * Math.PI / 5 + t, w = j % 2 ? z * .45 : z; X.lineTo(px + Math.sin(q) * w, py - Math.cos(q) * w); } X.fill(); } };
  k.dust = (t, n, [x, y, w, h], c = "#ffe9b0", speed = 9) => { X.save(); X.globalCompositeOperation = "screen"; X.fillStyle = c; for (let i = 0; i < n; i++) { const px = x + ((rnd(i) * w + Math.sin(t * .5 + i) * 14) % w), py = y + ((rnd(i, 2) * h + t * speed * (.5 + rnd(i, 3))) % h); X.globalAlpha = .15 + .4 * rnd(i, 4) * (.6 + .4 * Math.sin(t * 2 + i)); X.beginPath(); X.arc(px, py, .8 + rnd(i, 5) * 1.9, 0, 7); X.fill(); } X.restore(); };
  /** His words, floating with no box. */
  k.words = (t, list, m, x, y, { size = 38, align = "center", w = 520 } = {}) => {
    const i = m.slice(0, -1).findLastIndex((s, n) => t >= s - .05 && list[n]); if (i < 0 || t > m.at(-1) + .7) return;
    const a = clamp((t - m[i] + .05) * 6) * clamp((m.at(-1) + .7 - t) * 4); X.save(); X.globalAlpha = a; X.font = `700 ${size}px Outfit, sans-serif`; X.textAlign = align; X.textBaseline = "alphabetic";
    const rows = []; let row = ""; for (const q of list[i].split(" ")) { if (row && X.measureText(row + " " + q).width > w) { rows.push(row); row = q; } else row = row ? row + " " + q : q; } rows.push(row);
    X.shadowColor = "rgba(10,2,14,.95)"; X.fillStyle = "#fff"; rows.forEach((r, n) => { const yy = y + n * size * 1.18; X.shadowBlur = 18; X.fillText(r, x, yy); X.shadowBlur = 5; X.fillText(r, x, yy); }); X.restore();
  };
  k.talk = (t) => { const v = voice.e[Math.floor((t - LEAD) / .06)]; return t < LEAD || v === undefined ? 0 : +v; };
  return k;
}

let down = 0; // how many players are down in the pit
const PIT = [[744, 400, 104, 0], [575, 338, 92, -.16], [372, 570, 104, .22], [940, 588, 112, -.2], [1112, 566, 92, .16], [560, 600, 100, -.1], [930, 392, 88, .2], [744, 622, 104, .12]]; // where they lie: the middle, how wide, how far over. The first one gets the hair
const SCENES = [
  { id: "dressing", // Opens the show. Rex is ready to go on. His hair has other plans.
    words: ["Five minutes?", "I’ve been ready since 1974.", "Now... where’s my hair?", "", "Nobody move.", "It’s looking at us."],
    draw(X, k, t, m, end) {
      const L = ["#ffc46a", "#8a4a4a", 0]; k.bg("dressing", t, end, [760, 380]);
      const gasp = m[3], jump = m[6] + .35, land = jump + .55, creep = ease(at(t, m[2] + .2, gasp - m[2] - .2)), talk = k.talk(t), on = t >= land;
      // the hair: rustles on its stand, hops down and creeps along the table, then pounces
      let hx = mix(960, 772, creep), hy = 262 + Math.sin(at(t, m[2] + .2, .6) * Math.PI) * -26 + 268 * ease(at(t, m[2] + .4, .5)), hs = .82, hr = Math.sin(t * 30) * .035 * (t > m[1] && t < m[2]) + Math.sin(t * 16) * .05 * (creep > 0 && creep < 1);
      if (t > jump && !on) { const j = at(t, jump, .55); hx = mix(772, 541, j); hy = mix(530, 293, j) - Math.sin(j * Math.PI) * 170; hr = j * -6.28; hs = mix(.82, 1, j); }
      const shock = t > gasp, bounce = on ? Math.exp(-(t - land) * 5) * Math.sin((t - land) * 26) : 0;
      k.shadow(530, 594, 165, 22, .7); if (t > m[2] + .7 && t < jump) k.shadow(hx, 598, 100, 12, .6);
      k.rex(520, 408, 1, { mood: on ? "grin" : shock ? "shock" : t > m[2] ? "sly" : "grin", hair: on ? { dy: bounce * 10, rot: bounce * .06 } : false, light: L, talk, sy: 1 + bounce * .06, rot: Math.sin(t * 1.6) * .015 + (shock && !on ? -.05 : 0) });
      if (!on) { k.hair(hx, hy, hs, { rot: hr, light: L }); if (t > gasp - .1 && t < jump + .05 && !(Math.floor(t * 10) % 17 === 0)) for (const dx of [-28, 14]) { X.fillStyle = "#fff"; X.beginPath(); X.ellipse(hx + dx - 8, hy - 14, 11, 13, 0, 0, 7); X.fill(); X.fillStyle = "#160a10"; X.beginPath(); X.arc(hx + dx - 12, hy - 13, 6, 0, 7); X.fill(); } }
      k.glow(990, 200, 420, "rgba(255,170,70,.32)", .8 + .2 * Math.sin(t * 7) * Math.sin(t * 3)); k.dust(t, 46, [120, 60, 800, 480]);
      k.words(t, this.words, m, 515, 78, { w: 640 });
    } },
  { id: "pit", // After round one. The players who fell are still down there. Rex drops in on them. So does his hair.
    words: ["Hello down there!", "Everybody comfy?", "Lovely!", "The sandwiches are from Tuesday.", "I didn’t say which Tuesday."],
    draw(X, k, t, m, end) {
      const L = ["#ffe2a0", "#4a4468", -1.2]; k.bg("pit", t, end, [740, 420], 1.12, 1.02);
      const drop = m[5] + .1, land = drop + .95, talk = k.talk(t), up = back(at(t, .3, .6)), j = at(t, drop, .95), on = t > land, wob = on ? Math.exp(-(t - land) * 4) * Math.sin((t - land) * 24) : 0;
      X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, 40, 0, 600); g.addColorStop(0, "rgba(255,226,150,.34)"); g.addColorStop(1, "rgba(255,210,120,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(745, 60); X.lineTo(845, 60); X.lineTo(940, 620); X.lineTo(520, 620); X.fill(); X.restore();
      k.dust(t, 60, [520, 80, 380, 500]);
      PIT.slice(1, down).forEach(([x, y, d, r], i) => { const b = Math.sin(t * 1.8 + x) * .05; k.shadow(x + 4, y + d * .5, d * .7, 11, .65); k.chip(`p${i + 1}`, x, y, d, { rot: r + b, light: L }); k.dizzy(x, y - d * .62, d * .42, t + x); });
      k.shadow(744, 452, 74, 12, .6); k.chip("p0", 744, 400 + wob * 4, 104, { rot: Math.sin(t * 1.4) * .05, light: L, sy: 1 + wob * .08 }); if (!on) k.dizzy(744, 338, 46, t);
      const ry = mix(-170, 76, up); X.save(); X.beginPath(); X.moveTo(690, -40); X.lineTo(900, -40); X.lineTo(900, 400); X.lineTo(690, 400); X.clip(); k.rex(792, ry, .56, { mood: t > drop ? "shock" : t > m[4] ? "sly" : "grin", rot: Math.PI + Math.sin(t * 2) * .05, talk, light: ["#fff0c0", "#b08a70", 1.5], hair: t > drop ? false : { dy: -4 + Math.sin(t * 9) * 2 } }); X.restore();
      if (t > drop) k.hair(mix(782, 750, j) + (on ? 0 : Math.sin(j * 9) * 16), on ? 356 + wob * 5 : mix(134, 356, j * j), .5, { rot: on ? wob * .1 : mix(Math.PI, 0, ease(j)) + Math.sin(j * 9) * .3, light: L });
      k.words(t, this.words, m, 330, 150, { w: 430 });
    } },
  { id: "roof", // Between rounds, instead of an advert. One gust on the theatre roof and the comb-over goes sightseeing.
    words: ["Come back! Come back!", "You’re rented!", "You’re due back at nine!"],
    draw(X, k, t, m, end) {
      const L = ["#ff9a7a", "#4d5488", Math.PI]; k.bg("roof", t, end, [760, 0], 1.0, 1.06);
      const talk = k.talk(t), off = .55, u = at(t, off, 2.1), gust = Math.sin(t * 5) * .025, home = m[3] + .35;
      // the hair's flight: off his head, up to the moon, round it, and down onto the flagpole above him
      let hx, hy, hs, hr; const moon = [1084, 158];
      if (t < off) { hx = 0; } else if (u < 1) { const q = ease(u); hx = mix(536, moon[0] - 40, q); hy = mix(330, moon[1], q) - Math.sin(q * Math.PI) * 60; hs = mix(1, .36, q); hr = -q * 9; }
      else if (t < home) { const a = (t - off - 2.1) * 1.9 + Math.PI; hx = moon[0] + 40 + Math.cos(a) * 80; hy = moon[1] + Math.sin(a) * 52; hs = .36; hr = -9 - (t - off) * 1.6; }
      else { const q = ease(at(t, home, 1.1)); hx = mix(1050, 346, q); hy = mix(170, 46, q) - Math.sin(q * Math.PI) * 60; hs = mix(.36, .5, q); hr = mix(-9, 0, q) + (q === 1 ? Math.sin(t * 12) * .1 : 0); }
      k.glow(moon[0], moon[1], 260, "rgba(255,226,150,.35)", .8 + .15 * Math.sin(t)); k.shadow(530, 662, 170, 20, .7);
      X.save(); X.globalAlpha = .16; X.translate(0, 1322); X.scale(1, -1); k.rex(516, 480 + 190 - 0, .98, { mood: "shock", hair: false, light: L }); X.restore();
      k.rex(516, 478, 1, { mood: "shock", hair: t < off ? { rot: -at(t, .1, .45) * .5, dy: -at(t, .1, .45) * 16 } : false, light: L, talk, rot: .07 + gust });
      if (t >= off) { const dark = u >= 1 && t < home; k.hair(hx, hy, hs, { rot: hr, light: dark ? ["#40406a", "#2c2c50", 0] : L }); }
      X.save(); X.strokeStyle = "#dfe4ff"; X.lineCap = "round"; for (let i = 0; i < 26; i++) { const p = (rnd(i) + t * (.5 + rnd(i, 2) * .5)) % 1, x = -200 + p * 1700, y = rnd(i, 3) * 660 - p * 60, w = 60 + rnd(i, 4) * 130; X.globalAlpha = .2 * Math.sin(p * Math.PI); X.lineWidth = 1 + rnd(i, 5) * 1.6; X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + w * .5, y - 14, x + w, y - 6); X.stroke(); } X.restore();
      k.words(t, this.words, m, 880, 408, { w: 560, size: 42 });
    } },
  { id: "sky", pics: ["chute"], // Bargain Parachutes, a word from our sponsor. The adverts get their own films. Rex tests the product himself.
    words: ["Bargain Parachutes!", "Every one opens...", "on impact!", "Side effects may include the ground."],
    draw(X, k, t, m, end) {
      const L = ["#ffd58a", "#a06a90", 0]; k.bg("sky", t, end, [737, 500], 1.04, 1.16);
      const talk = k.talk(t), snap = m[2] + .05, go = m[4] + .5, sw = Math.sin(t * 1.5) * .09, free = t > snap, f = Math.max(0, t - go), cp = PICS.chute, cs = 520 / cp.naturalWidth;
      const px = 640, py = -120, len = 545, a = free ? sw * Math.exp(-(t - snap) * 2) : sw, x = px - Math.sin(a) * len, y = py + Math.cos(a) * len + Math.sin(t * 1.1) * 8;
      // the canopy, tied to the top of his head until it isn't
      const lift = free ? (t - snap) ** 2 * 260 : 0; if (lift < 1000) k.put("chute", x + Math.sin(a) * 95 + lift * .25, y - 95 - lift, cs, { rot: a + lift * .0006, ox: cp.naturalWidth / 2, oy: cp.naturalHeight });
      const d = at(t, go, 1.25), ry = y + 900 * d * d * .16, rs = mix(.78, .02, 1 - (1 - d) ** 2), rx = mix(x, 737, d);
      if (d < 1) k.rex(rx, mix(ry, 505, d * d), rs, { mood: free ? "shock" : "grin", hair: d > 0 ? false : { dy: free ? -10 - Math.sin(t * 20) * 2 : 0 }, light: L, talk, rot: a * .8 + d * 9 });
      if (d > 0) { const q = at(t, go + .55, 1.3); if (q < 1) k.hair(mix(x + 16, 737, q) , mix(y - 87, 505, q * q), .78 * (1 - q) + .02, { rot: q * 7 + Math.sin(t * 8) * .08, light: L }); }
      if (d >= 1) { const q = at(t, go + 1.25, 1); k.glow(737, 505, 20 + 46 * q, "rgba(255,240,215,.95)", 1 - q, "source-over"); }
      X.save(); for (let i = 0; i < 9; i++) { const p = (rnd(i) + t * (.1 + rnd(i, 2) * .1)) % 1, cx = rnd(i, 3) < .5 ? rnd(i, 4) * 300 - 60 : 1040 + rnd(i, 4) * 300, cy = 900 - p * 1100; for (let j = 0; j < 4; j++) k.glow(cx + j * 60 - 90, cy + (j % 2) * 22, 110, "rgba(255,214,200,.3)", 1, "source-over"); } X.restore();
      k.words(t, this.words, m, 640, 655, { w: 900, size: 42 });
    } },
  { id: "opera", // Before the last round. Rex gets a big emotional moment, all to himself. Nearly.
    words: ["Forty years in this business.", "I’ve seen them come.", "I’ve seen them go.", "Mostly down.", "What’s that creaking?", "Oh no. Not me!", "NOT MEEE!"],
    draw(X, k, t, m, end) {
      const L = ["#fff4d6", "#80506a", -1.57]; k.bg("opera", t, end, [620, 520], 1.0, 1.16);
      const talk = k.talk(t), drop = m[6] - .05, open = back(at(t, drop, .22)), f = Math.max(0, t - drop - .22), y = 436 + f * f * 1500, creak = t > m[4] && t < drop ? Math.sin(t * 40) * 2.5 : 0, hd = drop + 1.5, hf = Math.max(0, t - hd);
      X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "rgba(255,248,225,.3)"); g.addColorStop(1, "rgba(255,240,200,.05)"); X.fillStyle = g; X.beginPath(); X.moveTo(688, 0); X.lineTo(745, 0); X.lineTo(815, 616); X.lineTo(425, 616); X.fill(); X.restore(); k.dust(t, 60, [440, 20, 360, 580], "#fff6dd");
      const hole = () => { X.beginPath(); X.moveTo(620 - 128 * open, 596); X.lineTo(620 + 128 * open, 596); X.lineTo(620 + 158 * open, 642); X.lineTo(620 - 158 * open, 642); X.closePath(); };
      if (open > 0) { hole(); X.fillStyle = "#12050c"; X.fill(); X.strokeStyle = "#d8a24a"; X.lineWidth = 4; X.stroke(); } else k.shadow(628, 610, 175, 20, .75);
      X.save(); if (open > 0) { X.beginPath(); X.moveTo(0, -60); X.lineTo(W, -60); X.lineTo(W, 598); X.lineTo(778, 598); X.lineTo(778, 641); X.lineTo(462, 641); X.lineTo(462, 598); X.lineTo(0, 598); X.clip(); }
      if (y < 1200) k.rex(620 + creak, y, 1.04, { mood: t > m[4] ? "shock" : t > m[3] ? "sly" : t > 1 ? "flat" : "grin", hair: open > 0 ? false : {}, light: L, talk, rot: Math.sin(t * .9) * .02 });
      if (open > 0) k.hair(641 + Math.sin(t * 14) * 2 * (hf ? 0 : 1), 320 + Math.sin(t * 5) * 4 + hf * hf * 1500, 1.04, { light: L, rot: hf ? hf * .6 : 0 }); X.restore();
      k.words(t, this.words, m, 620, 118, { w: 760, size: 42 });
    } },
  { id: "rain", pics: ["splash"], // After the winner, before the scores. Show over. Rex tries to leave with the prize money, in the rain.
    words: ["Taxi!", "Follow that prize money!", "What do you mean, you don’t take coupons?"],
    draw(X, k, t, m, end) {
      const L = ["#ffbe6a", "#5a6a88", -2.6]; k.bg("rain", t, end, [860, 400], 1.02, 1.1);
      const talk = k.talk(t), wave = m[3] + .3, q = at(t, wave, .75), wet = t > wave + .32, sag = ease(at(t, wave + .32, .5));
      k.glow(1000, 356, 150, "rgba(255,225,150,.5)", .7 + .3 * (t > m[0] ? Math.sin(t * 9) ** 2 : 0)); k.glow(1118, 356, 150, "rgba(255,225,150,.5)", .8);
      X.save(); X.globalAlpha = .2; X.translate(0, 1290); X.scale(1, -1); k.rex(490, 650 + 205, 1.02, { mood: "flat", light: L }); X.restore(); k.shadow(500, 640, 170, 16, .6);
      k.rex(490, 452, 1.04, { mood: wet ? "flat" : t > m[2] ? "shock" : "grin", light: L, talk, rot: Math.sin(t * 1.8) * .02 + (t < m[2] && t > m[0] ? .05 : 0), hair: wet ? { dy: 58 * sag, dx: -10 * sag, rot: -.16 * sag } : { dy: Math.sin(t * 12) * 1.5 } });
      if (wet) { X.fillStyle = "rgba(190,225,255,.9)"; for (let i = 0; i < 7; i++) { const p = (t * .9 + rnd(i)) % 1; X.beginPath(); X.ellipse(380 + i * 36, 390 + (i % 3) * 20 + p * p * 240, 3, 6, 0, 0, 7); X.globalAlpha = 1 - p; X.fill(); } X.globalAlpha = 1; }
      if (q > 0 && t < wave + 1.15) { const p = PICS.splash, go = ease(at(t, wave, .5)), fall = at(t, wave + .5, .65); k.put("splash", mix(1480, 610, go) - fall * 90, 716 + fall * fall * 520, 760 / p.naturalWidth, { ox: p.naturalWidth / 2, oy: p.naturalHeight, sx: mix(.5, 1.15, go), sy: mix(.35, 1.1, back(at(t, wave, .5))), a: 1 - fall ** 3 }); }
      X.save(); X.strokeStyle = "#cfe0ff"; for (let i = 0; i < 150; i++) { const sp = 1.6 + rnd(i, 2), p = (rnd(i) + t * sp) % 1, x = rnd(i, 3) * 1400 - p * 90, y = p * 860 - 80, l = 16 + rnd(i, 4) * 26; X.globalAlpha = .1 + rnd(i, 5) * .22; X.lineWidth = .8 + rnd(i, 6) * 1.2; X.beginPath(); X.moveTo(x, y); X.lineTo(x - l * .12, y + l); X.stroke(); } for (let i = 0; i < 30; i++) { const p = (rnd(i, 8) + t * 1.4) % 1; X.globalAlpha = .4 * (1 - p); X.lineWidth = 1.2; X.beginPath(); X.ellipse(rnd(i + Math.floor(rnd(i, 8) + t * 1.4) * 31, 9) * 1280, 520 + rnd(i, 10) * 190, 3 + p * 20, 1 + p * 6, 0, 0, 7); X.stroke(); } X.restore();
      k.words(t, this.words, m, 500, 128, { w: 680, size: 42 });
    } },
];

/** One of his cut scenes, as a film for lib/film.js. fallen (only for "pit") = the players to find down there. */
export function rexScene(id, fallen = []) {
  const s = SCENES.find((q) => q.id === id), voice = VOICE.scenes[id], m = voice.m.map((q) => q + LEAD), end = m.at(-1) + voice.tail, names = [...REX, id, ...(s.pics || [])]; let loading = null;
  return { label: `Rex Sparkle: ${id}`, song: `rex${id}`, length: end, video: `${DIR}film/rex-${id}.mp4`, busy: m.at(-2) + .5,
    load: () => (loading ||= Promise.all([...names.map(pic), document.fonts?.load("700 40px Outfit")]).then((l) => { const ok = l.slice(0, names.length).every(Boolean); if (!ok) loading = null; return ok; })),
    make: async (X) => {
      down = 0; if (id === "pit") { const cast = await castOf(fallen, ["flat"]); down = fallen.length || 5; cast.slice(0, down).forEach((c, i) => { PICS[`p${i}`] = c.flat; }); }
      const k = kit(X, voice);
      return (t) => {
        X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.save(); s.draw(X, k, t, m, end); X.restore();
        const v = X.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 800); v.addColorStop(0, "rgba(10,2,14,0)"); v.addColorStop(1, "rgba(10,2,14,.5)"); X.fillStyle = v; X.fillRect(0, 0, W, H);
      };
    },
    stop: () => { tints.clear(); for (const n of Object.keys(PICS)) if (names.includes(n) ? !REX.includes(n) : /^p\d$/.test(n)) delete PICS[n]; loading = null; } };
}
export const REX_SCENES = SCENES.map((s) => s.id);
