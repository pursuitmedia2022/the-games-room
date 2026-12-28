// Live at Eight's intro film: 11 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). Eight frozen television smiles, live on air.
// A trapdoor opens under one of them. The others keep smiling, and lean, ever so slowly, for a look. Then it's one take, one take, and they all go through the floor but one.
// lib/film.js plays it; the sound is tools/sounds/shortintros.py keepsmiling. A beat is .4 s, and the song starts at S. The winner's film (lib/laewin.js) is drawn with the same studio.
// TO CHANGE THE FILM: edit the scenes, then film the TVs' copy again (tools/one-take-story/film.mjs).
import { clear } from "./util.js";
import { castOf } from "./film.js";

const W = 1600, H = 900, FLOOR = 731, GAP = 155, B = .4, IN = 3.11, S = 4; // laid out like the game's own stage, 1600 x 900
const GOLD = "#ffc65c", PINK = "#ffb9e2", INK = "#1a0c4e", RED = "#e8193c";
const RAYS = ["#ff4fa0", "#7a5cff", "#22b8ff", "#ffb52e"];
const FACE = "Righteous", TEXT = "Outfit";
const DIR = "/brand/one-take/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });

export const LIVE_FILM = {
  label: "Live at Eight intro film", song: "keepsmiling", length: 11.4, video: DIR + "film/intro.mp4", busy: S + 1,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["stage", "podiums", "logo"].map((n) => pic(n)),
    Promise.all([document.fonts?.load(`100px ${FACE}`), document.fonts?.load(`800 40px ${TEXT}`)]).catch(() => null)])
    .then((l) => { const ok = l.slice(0, 3).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players, ["shock", "flat"]), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const people = (n) => (Math.round(n / 10_000) * 10_000).toLocaleString("en-AU");
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

/** win: the winner's film (lib/laewin.js) is given the studio and the props below, and returns its own draw(T). */
export function director(X, stars, winner, win = null) {
  const q = X.canvas.width / W;
  const loser = winner ? 0 : 1; // the one who gets it wrong
  const css = getComputedStyle(document.documentElement);
  stars.forEach((s) => { s.n = +s.color.slice(3) - 1; s.ink = css.getPropertyValue(s.color).trim(); });
  // who stands where: the loser and the winner in the middle, everyone else around them
  const SEAT = []; { const order = [loser, winner, ...stars.keys()].filter((v, i, l) => l.indexOf(v) === i); [3, 4, 2, 5, 1, 6, 0, 7].forEach((seat, k) => { SEAT[order[k]] = seat; }); }
  const xOf = (i) => W / 2 + (SEAT[i] - 3.5) * GAP;

  /* ---------- the props ---------- */
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .35) { const k = much * (1 - t / .35); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin(((T - IN) / B + off) * Math.PI)) * high; // on the beat
  /** One of the stars. x, y = the middle of the chip, d = how wide it is. */
  function chip(i, x, y, d, { sx = 1, sy = 1, turn = 0, mood } = {}) {
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy);
    put(stars[i][mood] || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore();
  }
  const shade = (x, y, w, a = .45) => { X.fillStyle = `rgba(6,2,24,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .1, 0, 0, 7); X.fill(); };
  /** Big outlined words that slam in at a moment. wide: shrink to fit. */
  function word(text, x, y, size, { fill = "#fff", edge = INK, w = .17, at = 0, T, turn = 0, wide = 1480 } = {}) {
    const t = T - at;
    if (t < 0) return;
    const k = lerp(1.9, 1, spring(t / .2));
    X.save(); X.globalAlpha = clamp(t / .05); X.translate(x, y); X.rotate(turn); X.scale(k, k);
    X.font = `${size}px ${FACE}`; const len = X.measureText(text).width; if (len > wide) X.font = `${size = size * wide / len}px ${FACE}`;
    X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(8,3,32,.45)"; X.lineWidth = size * w * 1.1; X.strokeText(text, 0, size * .09);
    X.strokeStyle = edge; X.lineWidth = size * w; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0);
    X.restore();
  }
  function label(text, x, y, size, fill = "#fff", align = "left") { X.font = `800 ${size}px ${TEXT}`; X.textAlign = align; X.textBaseline = "middle"; X.fillStyle = fill; X.fillText(text, x, y); }
  const pill = (x, y, w, h, fill) => { X.fillStyle = fill; X.beginPath(); X.roundRect(x, y, w, h, h / 2); X.fill(); };
  /** The LIVE box from the game, with the number of people watching. */
  function watching(n, x, y, k = 1) {
    X.save(); X.translate(x, y); X.scale(k, k);
    X.fillStyle = "rgba(14,6,48,.9)"; X.strokeStyle = "rgba(255,130,200,.6)"; X.lineWidth = 2; X.beginPath(); X.roundRect(-190, -88, 380, 176, 18); X.fill(); X.stroke();
    pill(-166, -68, 92, 38, RED); label("LIVE", -120, -48, 21, "#fff", "center");
    X.font = `54px ${FACE}`; X.textAlign = "left"; X.fillStyle = "#fff"; X.fillText(people(n), -166, 8); label("people watching", -166, 58, 23, PINK); X.restore();
  }
  const flash = (t, len = .22) => { if (t >= 0 && t < len) { X.fillStyle = `rgba(255,255,255,${.95 * (1 - t / len)})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  /** A coloured lamp shining down on x. */
  function beam(x, colour, a, sway = 0) {
    if (a <= 0) return;
    const top = lerp(x, W / 2, .08) + sway, g = X.createLinearGradient(0, -120, 0, FLOOR + 20);
    g.addColorStop(0, colour); g.addColorStop(1, clear(colour, 0));
    X.save(); X.globalCompositeOperation = "screen"; X.globalAlpha = a; X.fillStyle = g; X.beginPath(); X.moveTo(top - 20, -120); X.lineTo(top + 20, -120); X.lineTo(x + 88, FLOOR + 20); X.lineTo(x - 88, FLOOR + 20); X.fill(); X.restore();
  }
  function rays(x, y, T, colour = "#fff", a = .14) {
    X.save(); X.globalAlpha = a; X.fillStyle = colour; X.translate(x, y); X.rotate(T * .35);
    for (let k = 0; k < 14; k++) { X.rotate(Math.PI / 7); X.beginPath(); X.moveTo(0, 0); X.lineTo(1500, -130); X.lineTo(1500, 130); X.fill(); }
    X.restore();
  }
  function heads(T, y = 850) { // the crowd, bobbing along at the front: only round chips, no bodies (Kevin 2026-12-25)
    X.fillStyle = "#0b0527"; X.fillRect(0, y + 34, W, 200);
    for (let i = 0; i < 25; i++) { const x = -20 + i * 68 + noise(i) * 26, r = 40 + noise(i + 40) * 12, up = hop(T, 13, i % 2 ? .5 : 0); X.beginPath(); X.arc(x, y + up, r, 0, 7); X.fill(); }
  }
  function confetti(t) {
    if (t < 0) return;
    for (let i = 0; i < 90; i++) {
      const fall = t * (230 + noise(i) * 200) - noise(i + 7) * 700, y = fall - 60, x = noise(i + 3) * W + Math.sin(t * 3 + i) * 34;
      if (y < -40 || y > H + 30) continue;
      X.save(); X.translate(x, y); X.rotate(t * 4 + i); X.scale(1, Math.sin(t * 7 + i)); X.fillStyle = [...RAYS, "#fff", "#41d88a"][i % 6]; X.fillRect(-9, -6, 18, 12); X.restore();
    }
  }
  const [glow, G] = sheet(64, 64); { const g = G.createRadialGradient(32, 32, 2, 32, 32, 32); g.addColorStop(0, "rgba(255,240,190,1)"); g.addColorStop(.3, "rgba(255,196,92,.75)"); g.addColorStop(1, "rgba(255,150,40,0)"); G.fillStyle = g; G.fillRect(0, 0, 64, 64); }
  /* ---------- the studio ---------- */
  function studio(dark = 0) { put(PICS.stage, -200, -180, 2000, 1260); if (dark > 0) { X.fillStyle = `rgba(9,4,36,${dark})`; X.fillRect(-200, -180, 2000, 1260); } }
  /** Somebody's green glass podium with the trapdoor on top: y = where they stand. Dark when it's open. */
  const podium = (i, x, y, open, k = 1) => put(PICS.podiums, stars[i].n * PICS.podiums.width / 8, open ? PICS.podiums.height / 2 : 0, PICS.podiums.width / 8, PICS.podiums.height / 2, x - 130 * k, y - 61 * k, 260 * k, 210 * k);
  const trap = (i, open) => podium(i, xOf(i), FLOOR, open, .86);
  /** A star on their trapdoor. down = how far they are below it; the front of the hole covers them. */
  function stand(i, T, { open = false, down = 0, turn = 0, jump = 12, sx = 1, sy = 1, mood } = {}) {
    const x = xOf(i), d = 112;
    trap(i, open);
    if (down > 380) return;
    if (!open) shade(x, FLOOR - 4, 96, .35);
    X.save();
    if (down > 0) { X.beginPath(); X.rect(x - 150, -400, 300, 400 + FLOOR); X.ellipse(x, FLOOR, 70, 15, 0, 0, Math.PI); X.clip(); }
    chip(i, x, FLOOR - 9 - d / 2 + down + (open ? 0 : hop(T, jump, SEAT[i] % 2 ? .5 : 0)), d, { turn, sx, sy, mood }); X.restore();
  }
  const back = [...stars.keys()];
  function screen(draw) { X.save(); X.beginPath(); X.rect(455, 134, 690, 372); X.clip(); const g = X.createLinearGradient(0, 134, 0, 506); g.addColorStop(0, "#5a1a72"); g.addColorStop(1, "#2a0a44"); X.fillStyle = g; X.fillRect(455, 134, 690, 372); draw(); X.restore(); }

  /* ---------- the scenes ---------- */
  if (win) return win({ X, q, stars, PICS, put, camera, shake, hop: (T, high, off) => hop(T + IN, high, off), chip, shade, word, label, pill, flash, beam, rays, heads: (T, y) => heads(T + IN, y), confetti, studio, screen, podium });
  const OPEN = 1.35, GONE = 1.75, LIVE = S + 7 * B, LEN = LIVE_FILM.length, OUT = [...stars.keys()].filter((i) => i !== loser && i !== winner); // in this order, one on every beat
  const onAir = () => { pill(70, 62, 170, 66, RED); label("LIVE", 155, 97, 40, "#fff", "center"); };
  const sink = (u) => (u > 0 ? 1700 * u * u : .01);
  function smiles(T) { // nobody moves. Nobody stops smiling
    const near = ease((T - 2.05) / .6), look = ease((T - 2.35) / .75) * (1 - easeOut((T - 3.42) / .12)), hum = Math.sin(T * 60) * .9, x0 = xOf(loser); X.save(); camera(800, lerp(560, 610, near), lerp(1.16, 1.3, near) + T * .008); shake(T - 3.02, 7); studio(T > OPEN ? .25 : 0);
    [...stars.keys()].forEach((i) => beam(xOf(i), stars[i].ink, i === loser && T > OPEN ? 0 : .42)); if (T > OPEN) beam(x0, "#ff2f4f", .75 * (1 - clamp((T - 2.6) / .6)));
    [...stars.keys()].forEach((i) => { if (i === loser) { const u = T - GONE; stand(i, T, { open: T > OPEN, down: T > OPEN ? sink(u) : 0, jump: 0, mood: T > OPEN + .08 ? "shock" : "chip", turn: T > OPEN && u < 0 ? Math.sin(T * 40) * .08 : 0, sy: u > 0 ? 1.12 : 1, sx: u > 0 ? .92 : 1 }); return; }
      const side = Math.sign(x0 - xOf(i)), far = Math.abs(SEAT[i] - SEAT[loser]); stand(i, T, { jump: 0, turn: side * look * (.42 - far * .03) + hum * .004 }); });
    X.restore(); onAir(); flash(T - .15, .2);
  }
  function oneTake(T) { // "One take, one take, that's all you get"
    const t = T - S, k = ease((t - 5.4 * B) / .5); X.save(); camera(lerp(800, xOf(winner), k), lerp(560, 640, k), lerp(1.16, 2.5, k)); OUT.forEach((_, n) => shake(t - n * B, 9)); studio(lerp(.1, .55, clamp(t / 2.2)));
    [...stars.keys()].forEach((i) => { if (i === loser) return trap(i, true); const n = OUT.indexOf(i), u = n < 0 ? -1 : t - n * B; beam(xOf(i), n < 0 ? "#ffe9a8" : stars[i].ink, n < 0 ? lerp(.4, .95, clamp(t / 2)) : u > 0 ? 0 : .42);
      stand(i, T, { open: u > 0, down: u > 0 ? sink(u - .14) : 0, turn: u > 0 ? Math.sin(T * 34) * .12 : 0, jump: 0, mood: u > 0 ? "shock" : n < 0 && t > 5.6 * B ? "flat" : "chip" }); }); X.restore(); onAir();
  }
  function finale(T) { // "Live at eight!"
    const t = T - LIVE, beat = (high, off) => hop(T - S + IN, high, off); X.save(); camera(800, 450, lerp(1.12, 1, easeOut(t / 1.2))); studio(.12); [...stars.keys()].forEach((i) => beam(xOf(i), stars[i].ink, .55, Math.sin(T * 3 + i) * 70));
    [...stars.keys()].forEach((i) => { const u = i === winner ? 9 : t - .1 - Math.abs(SEAT[i] - SEAT[winner]) * .07; if (u < 0) return trap(i, true); trap(i, u < .25); X.save(); if (u < .5) { X.beginPath(); X.rect(xOf(i) - 150, -400, 300, 400 + FLOOR); X.ellipse(xOf(i), FLOOR, 70, 15, 0, 0, Math.PI); X.clip(); } else shade(xOf(i), FLOOR - 4, 110, .35);
      chip(i, xOf(i), FLOOR - 70 + (u < .5 ? lerp(200, 0, easeOut(u / .2)) - Math.sin(clamp((u - .06) / .44) * Math.PI) * 120 : beat(i === winner ? 40 : 22, SEAT[i] % 2 ? .5 : 0)), 126, { turn: u > .5 ? Math.sin(T * 7.85 + SEAT[i]) * .07 : 0 }); X.restore(); });
    X.restore(); confetti(t + .9); heads(T - S + IN, 862); const L = PICS.logo, h = 380 * lerp(1.9, 1, spring(t / .26)) * (1 + .012 * Math.sin(T * 8)), w = h * L.naturalWidth / L.naturalHeight; X.save(); shake(t, 22); X.globalAlpha = clamp(t / .05); put(L, 800 - w / 2, 300 - h / 2, w, h); X.restore(); flash(t, .2);
  }
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; (T < S ? smiles : T < LIVE ? oneTake : finale)(T);
    const out = clamp((T - LEN + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}
