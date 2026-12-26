// Odd One Overboard's intro film: 12 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). Eight friends in one balloon, and it is sinking towards
// the sharks. Overboard goes the picnic, overboard goes the anchor, and then seven pairs of eyes turn to the same passenger.
// It stars the chips of whoever is playing. lib/film.js plays it; the sound is tools/sounds/shortintros.py overtheside.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/odd-one-out/film.mjs).
import { castOf } from "./film.js";
import { splash, foam, wake } from "./overboard.js";

const W = 1600, H = 900, S = 4.3, FROM = 16.44, LEN = 12; // S: when the shanty comes in, from FROM seconds into it
const FACE = '"Josefin Sans"';
const DIR = "/brand/overboard/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.replace("film/", "")] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `b${i}`), "shark", "fin", "crate", "sign", "sea", "cloud-a", "cloud-b", "cloud-c"];

export const TOUR_FILM = {
  label: "Odd One Out intro film", song: "chuckthemover", length: LEN, video: DIR + "film/intro.mp4", busy: S + 1,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...FILES.map(pic), Promise.all([document.fonts?.load(`700 60px ${FACE}`)]).catch(() => null)])
    .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players, ["shock", "flat", "sly"]), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI, exp } = Math;

/** win: the winner's film (lib/obwin.js) is given the sky, the balloons and the sharks below, and returns its own draw(T). */
export function director(X, stars, winner, win = null) {
  const q = X.canvas.width / W;
  stars.forEach((s) => { s.n = +s.color.slice(3) - 1; });
  const rest = [...stars.keys()].filter((i) => i !== winner); // everybody but the winner
  const line = [...rest.slice(0, 3), winner, ...rest.slice(3)]; // left to right
  const put = (img, ...a) => X.drawImage(img, ...a);

  /* ---------- pictures made once ---------- */
  const finPic = (() => { const f = PICS.fin, [c, g] = sheet(f.width, f.height), m = g.createLinearGradient(0, 0, 0, f.height); g.drawImage(f, 0, 0); m.addColorStop(0.72, "#000"); m.addColorStop(0.92, "transparent"); g.globalCompositeOperation = "destination-in"; g.fillStyle = m; g.fillRect(0, 0, f.width, f.height); return c; })();
  /* ---------- the props ---------- */
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Sky, clouds and sea. sea = where the water starts, by = how far the clouds have slid. */
  function world(sea, clouds, by = 0, T = 0) {
    const g = X.createLinearGradient(0, 0, 0, Math.max(60, sea)); g.addColorStop(0, "#1d62bd"); g.addColorStop(0.4, "#4f97de"); g.addColorStop(0.7, "#a4cdf0"); g.addColorStop(0.96, "#ffe0c0"); g.addColorStop(1, "#ffd3a6"); X.fillStyle = g; X.fillRect(-300, -300, W + 600, sea + 330);
    if (sea < H + 300) { X.save(); X.translate(248, sea); X.scale(1.65, 1); const r = X.createRadialGradient(0, 0, 10, 0, 0, 460); r.addColorStop(0.03, "rgba(255,250,225,.98)"); r.addColorStop(0.16, "rgba(255,232,180,.75)"); r.addColorStop(0.5, "rgba(255,206,160,.32)"); r.addColorStop(1, "rgba(255,206,160,0)"); X.fillStyle = r; X.fillRect(-460, -460, 920, 460); X.restore(); }
    for (const [k, x, y, w, near = 1] of clouds) { const i = PICS["cloud-" + k]; put(i, x + by * near, y, w, w * i.height / i.width); }
    if (sea < H + 20) put(PICS.sea, -60 + sin(T * 0.8) * 9, sea - 6 + sin(T * 1.3) * 1.5, W + 120, Math.max(345, H + 130 - sea));
  }
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => put(stars[i][o?.mood] || stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** A balloon with one of the players in the basket. x, y = the middle of its bottom edge, h = how tall. look = how far the head tips. */
  function fly(i, x, y, h, { turn = 0, look = 0, hop = 0, dx = 0, mood } = {}) {
    const w = h * 0.57778, d = h * 0.225; at(x, y, () => { put(PICS["b" + stars[i].n], -w / 2, -h, w, h); X.save(); X.beginPath(); X.rect(-h, -h * 2, h * 2, h * 2 - h * 0.121); X.clip(); chip(i, dx, -h * 0.2155 - hop, d, { turn: look, mood }); X.restore(); }, { turn });
  }
  const crate = (x, y, w, turn = 0) => at(x, y, () => put(PICS.crate, -w / 2, -w * 0.5, w, w * 0.8), { turn });
  /** A fin cutting through the water; dir 1 = heading right. */
  function fin(x, y, s, dir, T, seed = 1) { wake(X, x - dir * 20 * s, y, dir * 210 * s, seed, T); at(x, y + sin(T * 3 + seed) * 3, () => put(finPic, -46 * s, -72 * s, 92 * s, 92 * s * finPic.height / finPic.width), { sx: dir }); foam(X, x, y, 52 * s, s * 0.8, seed, 0.8); }
  /** The shark, jumping. x, y = where it breaks the water, up = how much of it is out, 0 to 1. */
  function shark(x, y, w, up, turn = 0) { const hh = w * PICS.shark.height / PICS.shark.width; X.save(); X.beginPath(); X.rect(-400, -600, W + 800, y + 600); X.clip(); at(x, y + hh * (1 - up), () => put(PICS.shark, -w / 2, -hh, w, hh), { turn }); X.restore(); }
  const letters = (g, size, gap = 0.03) => { g.font = `700 ${size}px ${FACE}`; g.letterSpacing = `${size * gap}px`; g.textAlign = "center"; g.textBaseline = "middle"; };
  /** A wooden sign, w wide, its middle at x, y. rows: [words, size, colour]. */
  function sign(x, y, w, rows, turn = 0, ropes = 0) {
    at(x, y, () => { const hh = w * 474 / 1100; if (ropes) { X.fillStyle = "#e2c892"; for (const d of [-1, 1]) X.fillRect(d * w * 0.4 - 4, -hh * 0.42 - ropes, 8, ropes); } put(PICS.sign, -w / 2, -hh / 2, w, hh);
      const all = rows.reduce((a, r) => a + r[1] * 1.12, 0); let v = -all / 2; for (const [s, z, fill = "#fff6e0"] of rows) { letters(X, z); X.shadowColor = "rgba(40,16,4,.8)"; X.shadowBlur = 5 * q; X.shadowOffsetY = 3 * q; X.fillStyle = fill; X.fillText(s, 0, v + z * 0.62); v += z * 1.12; } X.shadowColor = "transparent"; }, { turn });
  }
  const speed = (n, a) => { X.strokeStyle = `rgba(255,255,255,${a})`; X.lineWidth = 5; X.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = noise(i) * W, y = ((noise(i + 3) * 1500 + n * (900 + noise(i + 6) * 700)) % 1500 + 1500) % 1500 - 300, l = 90 + noise(i + 9) * 160; X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + l); X.stroke(); } };

  if (win) return win({ X, q, stars, PICS, put, camera, shake, at, world, fly, crate, fin, shark, letters, speed });

  /* ---------- one big balloon for everybody ---------- */
  const basket = (() => { // woven, 1060 wide, with a leather rim
    const [c, g] = sheet(1060, 300); g.beginPath(); g.moveTo(20, 20); g.lineTo(1040, 20); g.lineTo(1000, 290); g.lineTo(60, 290); g.clip(); g.fillStyle = "#6b3c18"; g.fillRect(0, 0, 1060, 300);
    for (let r = 0; r < 12; r++) for (let k = 0; k < 28; k++) { const x = k * 40 - (r % 2) * 20, y = 34 + r * 22, m = g.createLinearGradient(0, y, 0, y + 20); m.addColorStop(0, "#e3ad69"); m.addColorStop(0.5, "#c48443"); m.addColorStop(1, "#8a5324"); g.fillStyle = m; g.beginPath(); g.roundRect(x, y, 37, 19, 9); g.fill(); }
    const v = g.createLinearGradient(0, 0, 1060, 0); v.addColorStop(0, "rgba(50,20,4,.5)"); v.addColorStop(0.3, "rgba(255,220,160,.12)"); v.addColorStop(1, "rgba(50,20,4,.55)"); g.fillStyle = v; g.fillRect(0, 0, 1060, 300); return c;
  })();
  const seat = (k) => -434 + k * 124, V = line.indexOf(winner); // where everybody stands; V: the odd one's place
  /** x, y = the middle of the basket's rim. face(i, k) = that passenger's { mood, turn, hop, dx, gone }. */
  function big(x, y, z, face, turn = 0) {
    at(x, y, () => { const b = PICS.b3, bw = 1560, bh = bw * 590 / 520; put(b, 0, 0, 520, 538, -bw / 2, -235 - bh * 538 / 590, bw, bh * 538 / 590); X.strokeStyle = "#e8bd84"; X.lineWidth = 15; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(s * 250, -245); X.lineTo(s * 500, 10); X.stroke(); }
      line.forEach((i, k) => { const f = face(i, k) || {}; if (!f.gone) chip(i, seat(k) + (f.dx || 0), -58 - (k % 2) * 16 - (f.hop || 0), 158, f); }); put(basket, -530, 0, 1060, 215);
      const r = X.createLinearGradient(0, -6, 0, 36); r.addColorStop(0, "#b8642c"); r.addColorStop(1, "#5b2a10"); X.fillStyle = r; X.beginPath(); X.roundRect(-532, -6, 1064, 40, 20); X.fill(); for (let k = 0; k < 14; k++) { X.fillStyle = k % 2 ? "#fff3dc" : "#f2a52c"; X.beginPath(); X.arc(-481 + k * 74, 36, 34, 0, PI); X.fill(); } }, { turn, sx: z, sy: z });
  }
  /** An anchor, w wide, hung from its ring. */
  const anchor = (x, y, w, turn) => at(x, y, () => { X.lineCap = X.lineJoin = "round"; for (const [c, l] of [["#1d2936", 34], ["#54697e", 22]]) { X.strokeStyle = c; X.lineWidth = l; X.beginPath(); X.arc(0, -84, 22, 0, 7); X.moveTo(0, -60); X.lineTo(0, 96); X.moveTo(-54, -34); X.lineTo(54, -34); X.moveTo(-96, 26); X.quadraticCurveTo(-78, 98, 0, 98); X.quadraticCurveTo(78, 98, 96, 26); X.stroke(); } }, { turn, sx: w / 200, sy: w / 200 });
  const toss = (from, v0, dir) => (T) => { const v = T - from; return [dir * v * 330, -v * v0 + v * v * 1150, v]; }; // how something thrown over the side flies

  /* ---------- the story ---------- */
  const HISS = 0.75, PICNIC = 1.7, ANCHOR = 2.3, TURN = 2.95, song = (T) => T - S + FROM;
  function sinking(T) { // pfffff. Look down. The picnic, the anchor... and then they all look the same way
    const sunk = [HISS, PICNIC + 0.35, ANCHOR + 0.4].reduce((a, h) => a + spring((T - h) / 0.5) * 1, 0), y = 372 + sunk * 34 + sin(T * 2) * 5, stare = ease((T - TURN) / 0.18), knows = T > 3.85, near = ease((T - TURN - 0.1) / 0.5);
    camera(lerp(800, 800 + seat(V) * 0.9, near), lerp(440, 400, near), lerp(1.06, 1.6, near)); world(860 - sunk * 52, [["a", -160, 240 - sunk * 30, 620], ["b", 1190, 160 - sunk * 30, 460]], T * 6, T);
    if (sunk > 0.4) [[260, 1], [1340, -1], [900, -1]].forEach(([x, d], k) => fin(x + d * T * 60, 880 - sunk * 40 + k * 26, 1.15 + k * 0.2, d, T, k * 7 + 1));
    const scared = T > 1.05 && T < TURN; big(800, y, 1, (i, k) => { const s = Math.sign(V - k); if (k === V) return { mood: knows ? "shock" : scared ? "shock" : "", turn: knows ? sin(T * 50) * 0.05 : T > TURN ? sin(T * 5) * 0.09 : 0, hop: knows ? 14 : 0 };
      const heave = (k === 0 && abs(T - PICNIC) < 0.16) || (k === 7 && abs(T - ANCHOR) < 0.16) ? 34 : 0; return { mood: T > TURN ? "sly" : scared ? "shock" : "", turn: stare * s * 0.26 + (scared ? sin(T * 34 + k) * 0.03 : 0), hop: heave + (T < 0.7 ? abs(sin(T * 5 + k)) * 6 : 0), dx: stare * s * 8 }; }, sin(T * 1.7) * 0.012 + (T > HISS && T < 1.1 ? sin(T * 40) * 0.008 : 0));
    for (const [at0, x, f] of [[PICNIC, 330, (x, y, v) => crate(x, y, 170, -v * 4)], [ANCHOR, 1270, (x, y, v) => anchor(x, y, 170, v * 3)]]) { const [dx, dy, v] = toss(at0, 560, x < 800 ? -0.45 : 0.45)(T), wy = 850; if (v < 0) continue; if (300 + dy < wy) f(x + dx, 300 + dy, v); else splash(X, x + dx, wy, v - 0.97, 0.9, x); }
  }
  function theOdd(T) { // "Throw the odd one overboard!"
    const s = song(T), t = T - S, go = s - 17.52, up = go < 0 ? 0 : easeOut(go / 0.7), pulls = [16.5, 16.98, 17.3]; shake(go, 14); camera(lerp(800 + seat(V) * 0.9, 800, ease((t - 0.45) / 0.5)), 420, lerp(1.6, 1, ease((t - 0.45) / 0.55))); world(730 + up * 90, [["a", -160, 120 + up * 90, 620], ["b", 1190, 60 + up * 90, 460]], 0, T);
    [[330, 1], [1300, -1]].forEach(([x, d], k) => fin(x + d * t * 130, 800 + k * 26 + up * 40, 1.4, d, T, k * 5 + 2)); const near = pulls.reduce((a, p) => a + (s > p ? exp(-(s - p) * 7) : 0), 0);
    big(800, 474 - up * 120, 1, (i, k) => (k === V ? { gone: go > 0, mood: "shock", hop: near * 44, turn: sin(T * 40) * 0.12 } : { mood: go > 0.1 ? "" : "sly", turn: Math.sign(V - k) * (go > 0 ? 0 : 0.26), hop: go > 0.1 ? abs(sin(T * 9 + k)) * 20 : near * 16, dx: Math.sign(V - k) * near * 12 }), sin(T * 3) * 0.02);
    if (go > 0) { const [dx, dy, v] = toss(0, 900, 1.0)(go), x0 = 800 + seat(V), wy = 830; if (430 + dy < wy) chip(winner, x0 + dx, 430 + dy, 190, { mood: "shock", turn: v * 9 }); else { splash(X, x0 + dx, wy, v - 1.12, 1.6, 6); } }
  }
  const ALL = line.filter((i) => i !== winner), KING = ALL[6]; // KING: the last one left in the basket
  function theRest(T) { // and again: "Throw the odd one overboard!" Every one of them is the odd one
    const s = song(T), t = s - 18.76, when = [18.86, 19.1, 19.34, 19.58, 19.82, 20.06], n = when.filter((w) => s >= w).length; shake(s - (when[n - 1] || 99), 8); camera(800, 450, 1); world(760 + n * 16, [["a", -160, 100 + n * 26, 620], ["b", 1190, 40 + n * 26, 460], ["c", 560, -330 + n * 40, 600]], 0, T);
    const order = [ALL[1], ALL[4], ALL[0], ALL[5], ALL[2], ALL[3]], last = n ? exp(-(s - when[n - 1]) * 6) : 0; big(800, 452 - n * 9 - last * 26, 1, (i, k) => { const o = order.indexOf(i); return { gone: i === winner || (o >= 0 && s > when[o]), mood: i === KING ? (n > 5 ? "sly" : "") : s > when[o] - 0.35 ? "shock" : "sly", turn: sin(T * 14 + k) * 0.13, hop: o >= 0 && s > when[o] - 0.16 ? 40 : 0 }; }, sin(T * 6) * 0.03);
    order.forEach((i, o) => { const v0 = s - when[o]; if (v0 < 0) return; const d = o % 2 ? 1 : -1, [dx, dy, v] = toss(0, 820 + noise(o) * 260, d * (0.7 + noise(o + 4) * 0.6))(v0), x0 = 800 + seat(line.indexOf(i)), wy = 800 + (o % 3) * 30, hit = (820 + noise(o) * 260 + Math.sqrt((820 + noise(o) * 260) ** 2 + 4600 * (wy - 420))) / 2300; if (v < hit) chip(i, x0 + dx, 420 + dy, 165, { mood: "shock", turn: d * v * 8 }); else splash(X, x0 + d * (0.7 + noise(o + 4) * 0.6) * hit * 330, wy, v - hit, 1.1, o * 5 + 1); });
  }
  const TITLE = S + 21.02 - FROM;
  function title(T) { // the last one, alone up there and very pleased. Everybody else has company
    const t = T - TITLE; world(640, [["a", -160, 110, 620], ["b", 1180, 70, 430], ["c", 560, 330, 560]], t * 10, T); const y = lerp(1000, 640, easeOut(t / 0.6)) + sin(T * 2) * 8;
    X.save(); X.translate(1310, y); X.scale(0.92, 0.92); fly(KING, 0, 0, 640, { turn: sin(T * 2.2) * 0.03, look: sin(T * 6) * 0.1, hop: abs(sin(T * 7)) * 9, mood: "sly" }); X.restore();
    const d = t - 0.08, sy = lerp(-300, 235, spring(d / 0.42)); if (d > 0) sign(600, sy, 760, [["ODD ONE", 94], ["OUT", 120, "#ffd76a"]], sin(d * 6) * 0.05 * exp(-d * 1.6), 500);
    line.filter((i) => i !== KING).forEach((i, k) => { const x = 110 + k * 190 + sin(T * 1.6 + k) * 14, wy = 800 + (k % 2) * 44, up = easeOut((t - 0.15 - k * 0.03) / 0.35); X.save(); X.beginPath(); X.rect(-100, -200, 1900, wy + 200); X.clip(); chip(i, x, lerp(wy + 120, wy - 34, up) - abs(sin(T * 8 + k)) * 14, 142, { mood: k % 2 ? "shock" : "flat", turn: sin(T * 5 + k) * 0.12 }); X.restore(); foam(X, x, wy, 92, 1.1, k + 2, 0.9); });
    fin(((T * 150) % 2100) - 250, 868, 1.6, 1, T, 5); fin(1750 - ((T * 120) % 2000), 742, 1.1, -1, T, 9); const u = clamp((t - 1.5) / 0.35), dn = clamp((t - 2.4) / 0.4); if (t > 1.5 && dn < 1) { shark(205, 860, 290, easeOut(u) * 0.95 - easeIn(dn), 0.06); splash(X, 205, 860, t - 1.5, 0.9, 8); foam(X, 205, 862, 140, 1.3, 6, 0.9); }
  }
  const SCENES = [[0, sinking], [S, theOdd], [S + 18.76 - FROM, theRest], [TITLE, title]];
  return (T) => {
    const scene = SCENES.findLast(([a]) => T >= a)?.[1] || sinking; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#4f97de"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
    const out = clamp((T - LEN + 0.45) / 0.42); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}
