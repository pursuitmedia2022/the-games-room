// Live at Eight's intro film (Kevin 2026-12-25: "design a little intro video once we pick these items"): 34 seconds cut to the
// words of the big band song, starring the chips of whoever is playing. lib/film.js plays it.
// The song is the theme with six bars of the opening band music taken out (tools/sounds/onetake.py film). A beat is .4 s,
// and the band comes in at 3.11, so everything below lands on 3.11 + a number of beats, or on the word being sung.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/one-take-story/film.mjs).
import { castOf, svgPic } from "./film.js";
import { TOMATO, SPLAT } from "./live.js";

const W = 1600, H = 900, FLOOR = 731, GAP = 155, B = .4, IN = 3.11; // laid out like the game's own stage, 1600 x 900
const GOLD = "#ffc65c", PINK = "#ffb9e2", INK = "#1a0c4e", RED = "#e8193c";
const RAYS = ["#ff4fa0", "#7a5cff", "#22b8ff", "#ffb52e"];
const FACE = "Righteous", TEXT = "Outfit";
const DIR = "/brand/one-take/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });

export const LIVE_FILM = {
  label: "Live at Eight intro film", song: "liveateightcut", length: 33.9, video: DIR + "film/intro.mp4", busy: 25.3,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["stage", "traps", "lounge", "set", "cam", "logo"].map((n) => pic(n)),
    svgPic(TOMATO, 300, 288).then((c) => (PICS.tomato = c)), svgPic(SPLAT, 700, 700).then((c) => (PICS.splat = c)),
    Promise.all([document.fonts?.load(`100px ${FACE}`), document.fonts?.load(`800 40px ${TEXT}`)]).catch(() => null)])
    .then((l) => { const ok = l.slice(0, 8).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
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
  function chip(i, x, y, d, { sx = 1, sy = 1, turn = 0 } = {}) {
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy);
    put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore();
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
    g.addColorStop(0, colour); g.addColorStop(1, colour + "00");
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
  /** The lit-up title, with bulbs running round it. */
  function sign(x, y, k, T, turn = 0) {
    const w = 1040, h = 400;
    X.save(); X.translate(x, y); X.rotate(turn); X.scale(k, k);
    X.fillStyle = "rgba(6,2,24,.45)"; X.beginPath(); X.roundRect(-w / 2 + 6, -h / 2 + 20, w, h, 56); X.fill();
    let g = X.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#ff5fae"); g.addColorStop(1, "#c1125f"); X.fillStyle = g; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 56); X.fill();
    g = X.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#40259c"); g.addColorStop(1, "#1a0f5c"); X.fillStyle = g; X.beginPath(); X.roundRect(-w / 2 + 44, -h / 2 + 44, w - 88, h - 88, 28); X.fill();
    const a = w - 44, b = h - 44, round = 2 * (a + b), n = 46;
    for (let i = 0; i < n; i++) {
      let s = i / n * round, bx, by; if (s < a) [bx, by] = [s, 0]; else if ((s -= a) < b) [bx, by] = [a, s]; else if ((s -= b) < a) [bx, by] = [a - s, b]; else [bx, by] = [0, b - (s - a)];
      const cx = Math.abs(bx - a / 2) > a / 2 - 18 && Math.abs(by - b / 2) > b / 2 - 18 ? 10 : 0; bx += bx < a / 2 ? cx : -cx; by += by < b / 2 ? cx : -cx;
      const on = (i + Math.floor((T - IN) / B * 2)) % 3 !== 0; bx -= a / 2; by -= b / 2;
      if (on) put(glow, bx - 27, by - 27, 54, 54); X.fillStyle = on ? "#fff6d8" : "#a8486e"; X.beginPath(); X.arc(bx, by, 9, 0, 7); X.fill();
    }
    X.textAlign = "center"; X.textBaseline = "middle"; X.font = `190px ${FACE}`; X.lineJoin = "round"; const text = "LIVE AT EIGHT", wide = 880, s = wide / X.measureText(text).width;
    X.scale(s, s * 1.32); X.strokeStyle = "#0c0533"; X.lineWidth = 26; X.strokeText(text, 0, 12); g = X.createLinearGradient(0, -80, 0, 80); g.addColorStop(0, "#fff3c9"); g.addColorStop(.5, GOLD); g.addColorStop(1, "#ff9d2e"); X.fillStyle = g; X.fillText(text, 0, 6);
    X.restore();
  }

  /* ---------- the studio ---------- */
  function studio(dark = 0) { put(PICS.stage, -200, -180, 2000, 1260); if (dark > 0) { X.fillStyle = `rgba(9,4,36,${dark})`; X.fillRect(-200, -180, 2000, 1260); } }
  function trap(i, open, k = 1) { const n = stars[i].n; put(PICS.traps, n * 480, open ? 260 : 0, 480, 260, xOf(i) - 120 * k, FLOOR - 61 * k, 240 * k, 130 * k); }
  /** A star on their trapdoor. down = how far they are below it; the front of the hole covers them. */
  function stand(i, T, { open = false, down = 0, turn = 0, jump = 12, sx = 1, sy = 1 } = {}) {
    const x = xOf(i), d = 112;
    trap(i, open);
    if (down > 380) return;
    if (!open) shade(x, FLOOR - 4, 96, .35);
    X.save();
    if (down > 0) { X.beginPath(); X.rect(x - 150, -400, 300, 400 + FLOOR); X.ellipse(x, FLOOR, 80, 17, 0, 0, Math.PI); X.clip(); }
    chip(i, x, FLOOR - 9 - d / 2 + down + (open ? 0 : hop(T, jump, SEAT[i] % 2 ? .5 : 0)), d, { turn, sx, sy }); X.restore();
  }
  const back = [...stars.keys()];
  function screen(draw) { X.save(); X.beginPath(); X.rect(455, 134, 690, 372); X.clip(); const g = X.createLinearGradient(0, 134, 0, 506); g.addColorStop(0, "#35208a"); g.addColorStop(1, "#1a0f5c"); X.fillStyle = g; X.fillRect(455, 134, 690, 372); draw(); X.restore(); }

  /* ---------- the scenes ---------- */
  const COUNT = [[0, "5"], [.79, "4"], [1.59, "3"], [2.39, "2"]];
  function countdown(T) {
    const g = X.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 950); g.addColorStop(0, "#4a2fa8"); g.addColorStop(1, "#150b45"); X.fillStyle = g; X.fillRect(0, 0, W, H);
    const [at, n] = COUNT.findLast(([a]) => T >= a - 1e-6), t = T - at, len = at === 0 ? .79 : .8;
    X.fillStyle = "rgba(255,79,160,.35)"; X.beginPath(); X.moveTo(W / 2, H / 2); X.arc(W / 2, H / 2, 1000, -Math.PI / 2, -Math.PI / 2 + clamp(t / len) * Math.PI * 2); X.fill();
    X.strokeStyle = "rgba(255,255,255,.55)"; X.lineWidth = 5; X.beginPath(); X.moveTo(0, H / 2); X.lineTo(W, H / 2); X.moveTo(W / 2, 0); X.lineTo(W / 2, H); X.stroke();
    for (const r of [330, 375]) { X.beginPath(); X.arc(W / 2, H / 2, r, 0, 7); X.stroke(); }
    word(n, W / 2, H / 2 + 16, 470, { at, T, fill: "#fff", w: .1 });
    pill(70, 60, 230, 62, T % .8 < .5 ? RED : "#7a1440"); label("STAND BY", 185, 93, 30, "#fff", "center");
    if (T > 2.79) { X.fillStyle = `rgba(9,4,36,${easeIn((T - 2.79) / .32)})`; X.fillRect(0, 0, W, H); }
  }
  // the band comes in: a lamp and a player on every beat, then all the lights
  function lights(T) {
    const t = T - IN, up = T - 6.39;
    X.save(); camera(W / 2, lerp(520, 450, ease(t / 3)), lerp(1.2, 1, ease(t / 4.4)));
    studio(up > 0 ? 0 : lerp(.86, .5, clamp(t / 3.2)));
    const order = [0, 7, 1, 6, 2, 5, 3, 4]; // from the outside in
    screen(() => { if (T > 6.39) { word("LIGHTS", 800, 262, 104, { at: 6.39, T, w: .1 }); word("ARE UP!", 800, 382, 104, { at: 6.79, T, fill: GOLD, w: .1 }); } });
    back.forEach((i) => { const k = order.indexOf(SEAT[i]), at = T - IN - k * B; beam(xOf(i), stars[i].ink, at > 0 ? lerp(1, .5, clamp(at / .3)) : 0, up > 0 ? Math.sin(T * 3.4 + i) * 60 : 0); });
    back.forEach((i) => {
      const at = T - IN - order.indexOf(SEAT[i]) * B;
      if (at < 0) return void (X.globalAlpha = .25, trap(i, false), X.globalAlpha = 1);
      const rise = easeOut(at / .2), leap = at < .5 ? -Math.sin(clamp((at - .06) / .44) * Math.PI) * 130 : 0;
      if (at < .5) { X.save(); trap(i, at < .3); X.beginPath(); X.rect(xOf(i) - 150, -400, 300, 400 + FLOOR); X.ellipse(xOf(i), FLOOR, 80, 17, 0, 0, Math.PI); X.clip(); chip(i, xOf(i), FLOOR - 65 + lerp(200, 0, rise) + leap, 112, { turn: (1 - clamp(at / .5)) * .5 }); X.restore(); } else stand(i, T, { jump: 14 });
    });
    X.restore(); heads(T, lerp(1010, 858, ease((T - 4.71) / .8)));
    flash(up, .3);
  }
  // cameras roll in from both sides
  function cameras(T) {
    const t = T - 7.91;
    X.save(); camera(W / 2, 450, lerp(1, 1.12, ease(t / 1.6))); studio();
    screen(() => { word("THE CAMERAS", 800, 262, 88, { at: 7.98, T, w: .1 }); word("ROLL!", 800, 382, 128, { at: 8.69, T, fill: GOLD, w: .1 }); });
    back.forEach((i) => { beam(xOf(i), stars[i].ink, .45, Math.sin(T * 3.4 + i) * 60); }); back.forEach((i) => stand(i, T, { jump: 16 })); X.restore();
    const k = easeOut(t / .7), s = 760, y = 235 + hop(T, 5);
    put(PICS.cam, lerp(W + 40, 1010, k), y, s, s); X.save(); X.translate(W, 0); X.scale(-1, 1); put(PICS.cam, lerp(W + 40, 1010, easeOut((t - .2) / .7)), y, s, s); X.restore();
    if (T % .8 < .4) for (const [x, a] of [[lerp(W + 40, 1010, k) + .4 * s, t], [W - lerp(W + 40, 1010, easeOut((t - .2) / .7)) - .4 * s, t - .2]]) if (a > 0) { X.save(); X.globalCompositeOperation = "screen"; X.drawImage(glow, x - 70, y + .177 * s - 70, 140, 140); X.restore(); }
  }
  // through the viewfinder, one after another
  const CLOSE = [...new Set([winner, ...stars.keys()])].filter((i) => i !== loser);
  function smile(T) {
    const n = clamp(Math.floor((T - 9.51) / B + 1e-6), 0, 2), at = 9.51 + n * B, t = T - at, i = CLOSE[n], s = stars[i];
    X.save(); camera(800 + (n - 1) * 130, 420, 2.2 + t * .1); studio(.25); X.restore(); rays(800, 470, T, s.ink, .5);
    chip(i, 800, 500 + hop(T, 26), lerp(520, 560, spring(t / .2)), { turn: [-.07, .06, -.04][n] });
    X.strokeStyle = "#fff"; X.lineWidth = 9; for (const [x, y, a, b] of [[110, 90, 1, 1], [1490, 90, -1, 1], [110, 810, 1, -1], [1490, 810, -1, -1]]) { X.beginPath(); X.moveTo(x + a * 120, y); X.lineTo(x, y); X.lineTo(x, y + b * 100); X.stroke(); }
    if (T % .8 < .55) { X.fillStyle = RED; X.beginPath(); X.arc(178, 152, 20, 0, 7); X.fill(); } label("REC", 214, 154, 42);
    word("SMILE!", 1290, 710, 150, { at: 9.51, T, fill: GOLD, turn: -.08 });
    flash(t, .2);
  }
  // pull back out of the telly in somebody's lounge room
  function home(T) {
    const t = T - 10.71, k = ease(t / 1.1), tv = [625.8, 293.3, 270.9, 207];
    X.save(); camera(lerp(761, 800, k), lerp(397, 450, k), lerp(4.4, 1, k)); put(PICS.lounge, 0, 0, W, H);
    X.save(); X.beginPath(); X.roundRect(...tv, 8); X.clip(); X.translate(tv[0], tv[1]); X.scale(tv[2] / 1200, tv[2] / 1200); X.translate(-200, 0); studioShot(T); X.restore();
    X.save(); X.beginPath(); X.rect(-200, -200, 2000, 973); X.clip(); // they pop up from behind the sofa
    [CLOSE[3], CLOSE[4], CLOSE[5]].forEach((i, n) => { const u = spring((T - 11.11 - n * .13) / .3); if (T > 11.11 + n * .13) chip(i, [330, 800, 1270][n], 720 + lerp(230, 0, u) + hop(T, 20, n * .5), 200, { turn: Math.sin(T * 5 + n) * .06 }); }); X.restore();
    X.restore();
    word("THE FOLKS", 420, 110, 110, { at: 10.43, T, turn: -.03 }); word("AT HOME", 1200, 110, 110, { at: 11.07, T, fill: GOLD, turn: -.03 });
  }
  function studioShot(T) { X.save(); X.beginPath(); X.rect(0, 0, W, H + 20); X.clip(); studio(); beam(800, stars[CLOSE[0]].ink, .6); chip(CLOSE[0], 800, 560 + hop(T, 40), 470); X.restore(); }

  const ANSWERS = [["A", "Sydney"], ["B", "Canberra"], ["C", "Melbourne"], ["D", "Perth"]], KEYS = ["#1c1a24", "#e0262f", "#1f6fe5", "#18a04a"];
  function wrong(T) {
    const t = T - 12.71, at = [xOf(loser), 640], k = ease((T - 13.95) / .5), open = T > 14.95, fall = T - 15.13, nerve = T > 14.2 && T < 15.13 ? Math.sin(T * 90) * 4 : 0;
    X.save(); camera(lerp(800, at[0], k), lerp(450, at[1], k), lerp(lerp(1.02, 1.12, clamp(t / 1.3)), 2.5, k)); shake(T - 13.65); studio(T > 13.65 ? .35 : 0);
    screen(() => {
      X.font = `700 37px ${TEXT}`; X.textAlign = "left"; X.textBaseline = "middle"; X.fillStyle = "#fff"; X.fillText("What is the capital of Australia?", 492, 208);
      ANSWERS.forEach(([key, text], i) => {
        const x = 489 + (i % 2) * 318, y = i < 2 ? 270 : 370, bad = !i && T > 13.65, mine = !i && T > 13.25;
        pill(x, y, 304, 74, bad ? "#c3203a" : mine ? "#fff" : "rgba(255,255,255,.12)"); X.strokeStyle = bad ? "#fff" : "rgba(255,214,150,.6)"; X.lineWidth = 2; X.beginPath(); X.roundRect(x, y, 304, 74, 37); X.stroke();
        X.fillStyle = KEYS[i]; X.beginPath(); X.arc(x + 38, y + 37, 23, 0, 7); X.fill(); label(key, x + 38, y + 39, 22, "#fff", "center"); label(text, x + 76, y + 39, 26, mine && !bad ? "#24126e" : "#fff");
      });
    });
    back.forEach((i) => { if (i !== loser) stand(i, T, { jump: T > 13.65 ? 0 : 12 }); });
    beam(xOf(loser), "#ff2f4f", T > 13.65 ? .75 : 0);
    X.translate(nerve, 0); stand(loser, T, { open, down: fall > 0 ? 1500 * fall * fall : open ? .01 : 0, jump: T > 13.65 ? 0 : 12, turn: open ? Math.sin(T * 30) * .07 : 0, sy: fall > 0 ? 1.12 : 1, sx: fall > 0 ? .92 : 1 });
    X.restore();
    if (T < 14.15) { word("ONE", 222, 250, 130, { at: 12.8, T, turn: -.05 }); word("WRONG", 222, 385, 110, { at: 13.12, T, turn: -.05, wide: 380 }); word("WORD", 1378, 318, 150, { at: 13.65, T, fill: "#ff5a6e", turn: .05, wide: 390 }); }
    else word("DOWN YOU GO!", 800, 110, 150, { at: 14.39, T, fill: GOLD, turn: -.03 });
  }
  // the long way down
  function shaft(T) {
    const t = T - 15.51, cx = 800 + Math.sin(t * 2.2) * 60, cy = 470;
    X.fillStyle = "#160a44"; X.fillRect(0, 0, W, H);
    for (let n = 0; n < 14; n++) { // rings of the shaft, coming up past us
      const z = n + 1 - (t * 5.2 % 1), r = 1050 / z, id = n + Math.floor(t * 5.2), f = clamp(1 - z / 14); if (r > 2300) continue;
      const x = lerp(cx, 800, 1 / z), y = lerp(cy, 450, 1 / z);
      X.fillStyle = `rgb(${lerp(255, 34, f)},${lerp(140, 16, f)},${lerp(50, 88, f)})`; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill();
      X.strokeStyle = RAYS[id % 4]; X.lineWidth = 34 / z; X.globalAlpha = .35 + .65 * f; X.beginPath(); X.arc(x, y, r * .97, 0, 7); X.stroke(); X.globalAlpha = 1;
      X.fillStyle = "#fff3c9"; for (let k = 0; k < 10; k++) { const a = k * .628 + id * .3; X.beginPath(); X.arc(x + Math.cos(a) * r * .9, y + Math.sin(a) * r * .9, 13 / z, 0, 7); X.fill(); }
    }
    let g = X.createRadialGradient(cx, cy, 5, cx, cy, 300); g.addColorStop(0, "rgba(255,226,150,1)"); g.addColorStop(.3, "rgba(255,150,60,.7)"); g.addColorStop(1, "rgba(255,110,40,0)"); X.fillStyle = g; X.fillRect(cx - 300, cy - 300, 600, 600);
    X.strokeStyle = "rgba(255,255,255,.35)"; X.lineWidth = 6; for (let k = 0; k < 18; k++) { const a = noise(k) * 6.283, d = 160 + ((noise(k + 9) + t * 1.9) % 1) ** 2 * 900; X.beginPath(); X.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); X.lineTo(cx + Math.cos(a) * d * 1.16, cy + Math.sin(a) * d * 1.16); X.stroke(); }
    const d = t < .25 ? lerp(1500, 520, easeOut(t / .25)) : lerp(520, 34, easeIn((t - .3) / 2.7) * .75 + clamp((t - .3) / 2.7) * .25);
    if (t < 2.95) chip(loser, lerp(800 + Math.sin(t * 4) * 130, cx, clamp(t / 2.9)), lerp(500 + Math.cos(t * 3) * 60, cy, clamp(t / 2.9)), d, { turn: t * 4.4 });
    if (t > 2.72 && t < 3.02) { X.save(); X.translate(cx, cy); X.rotate(t * 3); X.fillStyle = "#fff"; const s = 150 * Math.sin((t - 2.72) / .3 * Math.PI); X.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? s * .16 : s, a = k * Math.PI / 4; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.fill(); X.restore(); }
    if (T < 16.75) word("DOWN", 800, 140, 190, { at: 15.82, T, turn: -.03 }); else word("THROUGH THE FLOOR!", 800, 140, 140, { at: 16.76, T, fill: GOLD, turn: -.03 });
    if (T > 17.27) word("ALONE.", 800, 800, 110, { at: 17.27, T, fill: PINK });
  }
  // the title, twice
  function title(T) {
    const again = T >= 19.51, at = again ? 19.51 : 18.63, t = T - at, c = again ? ["#ff9d2e", "#c1125f"] : ["#7a3fe0", "#2a1a74"];
    const g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, c[0]); g.addColorStop(1, c[1]); X.fillStyle = g; X.fillRect(0, 0, W, H); rays(800, 450, T * 1.6, "#fff", .15);
    const line = [...stars.keys()].filter((i) => i !== loser); // the ones still in, dancing above and below
    line.forEach((i, k) => { const top = k % 2 === (again ? 1 : 0), u = spring((t - k * .03) / .25); chip(i, 170 + k * 210, (top ? lerp(-200, 130, u) : lerp(1100, 775, u)) + hop(T, 34, k * .5), 170, { turn: Math.sin(T * 7 + k) * .14 }); });
    X.save(); shake(t, 20); sign(800, 452, lerp(1.7, 1, spring(t / .24)) + .015 * Math.sin(T * 8), T, again ? .035 : -.035); X.restore(); flash(t, .14);
  }
  // tellies all over the world
  const wall = stars.map((s, i) => {
    const [c, x] = sheet(900, 820), [small, y] = sheet(225, 205), g = x.createRadialGradient(395, 457, 20, 395, 457, 300); x.drawImage(PICS.set, 0, 0, 900, 820);
    g.addColorStop(0, "#fff"); g.addColorStop(.35, s.ink); g.addColorStop(1, "#1a0f5c"); x.save(); x.beginPath(); x.roundRect(200, 308, 390, 298, 16); x.clip(); x.fillStyle = g; x.fillRect(190, 290, 410, 330);
    x.drawImage(s.chip, 395 - 158, 470 - 182, 316, 330); x.fillStyle = "rgba(255,255,255,.1)"; x.beginPath(); x.moveTo(200, 308); x.lineTo(400, 308); x.lineTo(270, 606); x.lineTo(200, 606); x.fill(); x.restore();
    y.drawImage(c, 0, 0, 225, 205); return [c, small];
  });
  function world(T) {
    const t = T - 20.71, k = ease(t / 2.3), zoom = 1 / lerp(1 / 1.35, 1 / .135, k ** 1.7), cw = 620, ch = 640; // each telly's own plot
    const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#1b1058"); g.addColorStop(1, "#0b0629"); X.fillStyle = g; X.fillRect(0, 0, W, H);
    X.save(); X.translate(800, 470); X.rotate(lerp(0, -.1, k)); X.scale(zoom, zoom);
    const nx = Math.ceil(960 / zoom / cw), ny = Math.ceil(620 / zoom / ch);
    for (let r = -ny; r <= ny; r++) for (let c = -nx; c <= nx; c++) {
      const who = !r && !c ? winner : Math.floor(noise(r * 31 + c * 7) * 8), up = hop(T, 40, (r + c) % 2 ? .5 : 0);
      put(wall[who][zoom > .3 ? 0 : 1], c * cw - 395 + (r % 2 ? cw / 2 : 0), r * ch - 457 + up, 900 * .82, 820 * .82);
    }
    X.restore();
    word("THE WHOLE WIDE WORLD", 800, 118, 120, { at: 20.77, T, turn: -.02 }); word("IS WATCHING!", 800, 262, 110, { at: 21.95, T, fill: GOLD, turn: -.02 });
    const u = spring((t - .3) / .3); if (t > .3) watching(lerp(1e6, 8e6, ease((t - .4) / 1.7)), 800, lerp(1100, 735, u), 1.45);
  }
  // the clock strikes eight
  function clock(T) {
    const t = T - 23.11, late = T - 24.31, m = ease(t / 1.2);
    X.save(); camera(800, 450, 1.25); studio(.55); X.restore(); rays(800, 420, T, "#ffb52e", .1);
    X.save(); X.translate(800, 420); shake(late, 22); const z = spring(t / .22) * (late > 0 ? 1 + .07 * Math.exp(-late * 8) : 1); X.scale(z, z);
    X.fillStyle = "rgba(6,2,24,.45)"; X.beginPath(); X.arc(6, 22, 352, 0, 7); X.fill(); X.fillStyle = "#ff4fa0"; X.beginPath(); X.arc(0, 0, 350, 0, 7); X.fill(); X.fillStyle = "#fff8ea"; X.beginPath(); X.arc(0, 0, 306, 0, 7); X.fill();
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12, on = (i + Math.floor(T / .2)) % 2, x = Math.cos(a) * 328, y = Math.sin(a) * 328; if (on) put(glow, x - 24, y - 24, 48, 48); X.fillStyle = on ? "#fff6d8" : "#a81e60"; X.beginPath(); X.arc(x, y, 8, 0, 7); X.fill(); }
    X.textAlign = "center"; X.textBaseline = "middle"; for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6, hit = n === 8 && late > 0; X.font = `${hit ? 104 : 62}px ${FACE}`; X.fillStyle = hit ? RED : INK; X.fillText(n, Math.sin(a) * 246, -Math.cos(a) * 246 + 4); }
    const hour = lerp(5, 8, m), hand = (a, l, w, c) => { X.save(); X.rotate(a); X.strokeStyle = c; X.lineWidth = w; X.lineCap = "round"; X.beginPath(); X.moveTo(0, 30); X.lineTo(0, -l); X.stroke(); X.restore(); };
    hand(hour * Math.PI / 6, 130, 24, INK); hand(hour * Math.PI * 2, 205, 16, INK); X.fillStyle = "#ff4fa0"; X.beginPath(); X.arc(0, 0, 22, 0, 7); X.fill(); X.restore();
    const run = CLOSE[1], x = lerp(-150, 1750, clamp((t - .1) / 1.45)); for (let i = 1; i < 5; i++) { X.fillStyle = `rgba(255,255,255,${.3 - i * .06})`; X.beginPath(); X.arc(x - 90 - i * 52, 838 - i * 4, 30 - i * 4, 0, 7); X.fill(); }
    chip(run, x, 745 - Math.abs(Math.sin(t * 15)) * 46, 210, { turn: x / 105 }); // late, and rolling flat out
    word("DON’T BE", 285, 170, 130, { at: 23.91, T, turn: -.06, wide: 500 }); word("LATE!", 1330, 170, 170, { at: 24.31, T, fill: GOLD, turn: .05, wide: 480 });
  }
  // the crowd lets fly
  const THROWS = [[25.11, CLOSE[3], -1], [25.31, CLOSE[5], 1], [25.51, winner, 1], [25.61, CLOSE[4], -1], [25.81, CLOSE[1], 1], [25.91, CLOSE[2], -1]];
  function tomatoes(T) {
    const t = T - 24.71, lens = T - 25.97;
    X.save(); camera(800, lerp(470, 560, ease(t / 1.4)), lerp(1.1, 1.38, ease(t / 1.4))); studio(); THROWS.forEach(([at]) => shake(T - at, 8));
    screen(() => { word("THERE’S NO WAY", 800, 262, 74, { at: 24.71, T, w: .1 }); word("OF STOPPING!", 800, 372, 92, { at: 25.11, T, fill: GOLD, w: .1 }); });
    back.forEach((i) => beam(xOf(i), stars[i].ink, .4)); back.forEach((i) => { if (i !== loser) { const hit = THROWS.filter(([at, who]) => who === i && T > at).length ? T - THROWS.find(([, who]) => who === i)[0] : -1; stand(i, T, { jump: 18, turn: hit > 0 ? .5 * Math.exp(-hit * 6) * Math.cos(hit * 24) : 0 }); } else trap(i, true); });
    THROWS.forEach(([at, who, side], k) => {
      const x = xOf(who), hit = T - at, f = (hit + .38) / .38;
      if (hit >= 0) { const s = 150 * spring(hit / .12); put(PICS.splat, x - s / 2, 662 - s / 2, s, s); }
      else if (f > 0) { const d = lerp(230, 70, f); X.save(); X.translate(lerp(800 + side * 700, x, f), lerp(1000, 662, f) - Math.sin(f * Math.PI) * 220); X.rotate(f * 9 * side + k); put(PICS.tomato, -d / 2, -d / 2, d, d * .96); X.restore(); }
    });
    X.restore(); heads(T, 846);
    if (lens > -.24) { // the last one gets the camera
      if (lens < 0) { const f = 1 + lens / .24, d = lerp(60, 900, f * f); X.save(); X.translate(lerp(300, 800, f), lerp(800, 440, f)); X.rotate(f * 5); put(PICS.tomato, -d / 2, -d / 2, d, d * .96); X.restore(); }
      else { const s = lerp(700, 2300, easeOut(lens / .25)); X.fillStyle = `rgba(216,35,28,${clamp((lens - .06) / .2)})`; X.fillRect(0, 0, W, H); put(PICS.splat, 800 - s / 2, 440 - s / 2, s, s); }
    }
  }
  // the doors open two at a time until there's one left
  const OUT = [CLOSE[6], CLOSE[5], CLOSE[4], CLOSE[3], CLOSE[2], CLOSE[1]].filter((v) => v !== undefined), WHEN = [26.31, 26.71, 27.11, 27.51, 27.91, 28.31];
  function lastOne(T) {
    const t = T - 26.31, k = ease((T - 27.9) / .8);
    X.save(); camera(lerp(800, xOf(winner), k), lerp(450, 610, k), lerp(1.06, 2.2, k)); WHEN.forEach((at) => shake(T - at, 9)); studio(lerp(.1, .6, clamp(t / 2.2)));
    screen(() => { const two = T >= 27.11; if (T < 27.6) word("ONE", 640, 320, 122, { at: two ? 27.05 : 26.25, T, w: .08, wide: 280 }); if (T < 27.6) word("TAKE", 938, 320, 122, { at: two ? 27.23 : 26.41, T, fill: GOLD, w: .08, wide: 350 }); });
    back.forEach((i) => {
      if (i === loser) return trap(i, true);
      const n = OUT.indexOf(i), u = n < 0 ? -1 : T - WHEN[n];
      beam(xOf(i), n < 0 ? "#ffe9a8" : stars[i].ink, n < 0 ? lerp(.4, .95, clamp(t / 2)) : u > 0 ? 0 : .4);
      stand(i, T, { open: u > 0, down: u > .1 ? 1700 * (u - .1) ** 2 : u > 0 ? .01 : 0, turn: u > 0 ? Math.sin(T * 34) * .12 : 0, jump: n < 0 ? 4 : 10 });
    });
    X.restore(); if (T < 27.9) heads(T, 852);
    word("THAT’S ALL YOU GET!", 800, 130, 130, { at: 27.64, T, turn: -.02 });
    flash(T - 26.31, .12);
  }
  function hero(T) {
    const second = T > 29.62, c = stars[winner].ink, g = X.createRadialGradient(800, 500, 60, 800, 500, 1050); g.addColorStop(0, "#fff"); g.addColorStop(.3, c); g.addColorStop(1, INK); X.fillStyle = g; X.fillRect(0, 0, W, H); rays(800, 520, T * 2, "#fff", .22);
    confetti(T - 28.6); X.save(); shake(T - 29.11, 16); shake(T - 29.62, 16);
    shade(800, 838, 430); chip(winner, 800, 540 + hop(T, 60), 540 * (second ? 1.06 : 1), { turn: Math.sin(T * 7) * .06 });
    word("LIVE!", 270, 300, 210, { at: 29.05, T, turn: -.1, wide: 440 }); word("LIVE!", 1330, 300, 210, { at: 29.62, T, fill: GOLD, turn: .1, wide: 440 }); X.restore();
    flash(T - 29.05, .16);
  }
  function finale(T) {
    const t = T - 30.41;
    X.save(); camera(800, 450, lerp(1.12, 1, easeOut(t / 1.2))); studio(.12); screen(() => {}); back.forEach((i) => beam(xOf(i), stars[i].ink, .55, Math.sin(T * 3 + i) * 70));
    back.forEach((i) => { const u = T - 30.61 - Math.abs(SEAT[i] - 3.5) * .09, jump = u > 0 && u < .5; if (u < 0) return trap(i, true); if (!jump) return stand(i, T, { jump: i === winner ? 46 : 20 });
      trap(i, u < .25); X.save(); X.beginPath(); X.rect(xOf(i) - 150, -400, 300, 400 + FLOOR); X.ellipse(xOf(i), FLOOR, 80, 17, 0, 0, Math.PI); X.clip(); chip(i, xOf(i), FLOOR - 65 + lerp(200, 0, easeOut(u / .2)) - Math.sin(clamp((u - .06) / .44) * Math.PI) * 120, 112); X.restore(); });
    X.restore(); confetti(t + .9); heads(T, 860);
    const L = PICS.logo, h = 318 * lerp(1.9, 1, spring(t / .26)) * (1 + .012 * Math.sin(T * 8)), w = h * L.naturalWidth / L.naturalHeight; // the game's own logo
    X.save(); shake(t, 22); X.globalAlpha = clamp(t / .05); put(L, 800 - w / 2, 320 - h / 2, w, h); X.restore();
    flash(t, .2);
  }

  if (win) return win({ X, q, stars, PICS, put, camera, shake, hop: (T, high, off) => hop(T + IN, high, off), chip, shade, word, label, pill, flash, beam, rays, heads: (T, y) => heads(T + IN, y), confetti, studio, screen });
  const SCENES = [[0, countdown], [IN, lights], [7.91, cameras], [9.51, smile], [10.71, home], [12.71, wrong], [15.51, shaft], [18.63, title], [20.71, world], [23.11, clock], [24.71, tomatoes], [26.31, lastOne], [29.05, hero], [30.41, finale]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1;
    SCENES.findLast(([from]) => T >= from - 1e-6)?.[1](T);
  };
}
