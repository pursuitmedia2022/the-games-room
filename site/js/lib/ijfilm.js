// Inside Job's intro film, "Who Ate the Cheese?" (Kevin 2026-12-25): 34 seconds of dinner at the Don's, cut to the words of
// "Rat in the Family", with the whole cast. lib/film.js plays it. The pictures are the game's own (tools/inside-job/v3).
// The words land here in the song: "Who ate the cheese?" 4.2, "Not me!" 5.2, "Who took the keys?" 6.1, "Not me!" 7.0, a verse, then the
// chorus: "There's a rat" 19.1, "in the family" 21.2, "It's an inside job" 23.2, again 25.2, "sitting right next to me" 27.4, "Inside job!" 30.9.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/inside-job/v3/film.cjs).
import { PLACE, faceBox } from "./mansion.js";
import { CREW, WHO, face } from "../data/ijcrew.js";

const W = 1600, H = 900, DIR = "/brand/inside-job/", END = 34.2, P = {}; let loading = null;
const LOOKS = ["idle", "talk", "wow", "mad", "rat"], IDS = CREW.map((c) => c.id);
export const get = (n, url) => new Promise((ok) => { const i = new Image(); i.onload = () => { P[n] = i; ok(true); }; i.onerror = () => ok(false); i.src = url || `${DIR}${n}.webp`; });
const FONT = { linguine: "46px 'Abril Fatface'", nonna: "700 40px Merienda", tiny: "38px 'Bowlby One'", dolly: "48px Limelight", vinnie: "58px Yellowtail", bernie: "700 46px 'Courier Prime'", fingers: "46px 'Special Elite'", norman: "600 42px 'Open Sans'" };
export const DINNER_FILM = {
  label: "Inside Job intro film", song: "ratfamily", length: END, video: DIR + "film/intro.mp4", busy: 24.4,
  load: () => (loading ||= Promise.all([...["room", "room-police", "table", "big-dome", "big-cheese", ...[0, 1, 2, 3, 4, 5].map((i) => "pic-" + i)].map((n) => get(n)), get("logo", "/brand/games/inside-job.svg"),
    ...["don-idle", "don-talk", "don-wow", "don-mad", ...IDS.flatMap((c) => LOOKS.map((l) => `${c}-${l}`))].map((n) => get(n)),
    Promise.all(["60px 'Abril Fatface'", "600 30px 'Open Sans'", ...Object.values(FONT)].map((f) => document.fonts?.load(f))).then(() => true, () => true)]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx) => director(ctx),
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, out = (t) => 1 - (1 - clamp(t)) ** 3, spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
/** a value that moves through [time, value] points */
const track = (T, pts) => { if (T <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (T < pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return lerp(x, y, ease((T - a) / (b - a))); } return pts.at(-1)[1]; };

/** The film. act = another film to play instead with the same kit and pictures (lib/ijwinfilm.js): it gets the kit and gives back its own draw(T). */
export function director(X, act) {
  const q = X.canvas.width / W, dark = document.createElement("canvas"); dark.width = 640; dark.height = 360; const D = dark.getContext("2d");
  const SEAT = Object.fromEntries(IDS.map((id, i) => [id, PLACE.seats[i]])), DON = PLACE.don;
  const pic = (n, [x, y, w, h]) => X.drawImage(P[n], x, y, w, h);
  const chip = (id, look, x, y, r, { turn = 0, sx = 1, sy = 1, ghost = 1 } = {}) => { const b = faceBox(0, 0, r); X.save(); X.globalAlpha *= ghost; X.translate(x, y + r); X.rotate(turn); X.scale(sx, sy); X.drawImage(P[`${id}-${look}`], b[0], b[1] - r, b[2], b[3]); X.restore(); };
  const beat = (T) => (T - 19.15) / .4575;
  const bob = (T, i, high) => -Math.abs(Math.sin((beat(T) + (i % 2) * .5) * Math.PI)) * high;
  /** the whole room. o: cam [zoom, x, y], look(id, i), hop height, police, lid (0 to 1), cheese, shift(id) */
  function room(T, { cam: [k, cx, cy], look = () => "idle", donLook = "idle", hop = 0, police = 0, lid = null, shift = () => 0, only = null } = {}) {
    const hw = 800 / k, hh = 450 / k; cx = clamp(cx, -190 + hw, 1790 - hw); cy = clamp(cy, -104 + hh, 1004 - hh);
    X.save(); X.translate(800, 450); X.scale(k, k); X.translate(-cx, -cy); pic("room", [-200, -112.5, 2000, 1125]);
    if (police) { X.globalAlpha = police; pic("room-police", [-200, -112.5, 2000, 1125]); X.globalAlpha = 1; }
    PLACE.pics.forEach((p, i) => pic("pic-" + i, p));
    chip("don", donLook, DON[0], DON[1] + bob(T, 0, hop * .4), DON[2], { turn: Math.sin(T * 1.3) * .015 });
    IDS.forEach((id, i) => { if (only && !only.includes(id)) return; const [x, y, r] = SEAT[id], j = bob(T, i, hop); chip(id, look(id, i), x + shift(id), y + j, r * (id === "tiny" ? 1.1 : 1), { turn: Math.sin(T * 1.7 + i) * .03 + shift(id) * .003, sy: 1 + j / 900 }); });
    X.drawImage(P.table, -200, 540, 2000, 2000 * P.table.naturalHeight / P.table.naturalWidth);
    PLACE.flames.forEach(([x, y], i) => glow(x, y, 26 + Math.sin(T * 13 + i * 2) * 4, "255,190,80", .9));
    if (lid != null) { if (lid > 0) { glow(800, 610, 330, "255,200,70", .5 * lid); pic("big-cheese", PLACE.big); } if (lid < 1) { const [x, y, w, h] = PLACE.big; X.save(); X.globalAlpha = 1 - clamp((lid - .55) / .45); X.translate(x + w / 2, y + h / 2 - lid * 520); X.rotate(lid * .25); X.drawImage(P["big-dome"], -w / 2, -h / 2, w, h); X.restore(); } }
    X.restore();
  }
  function glow(x, y, r, rgb, a) { X.save(); X.globalCompositeOperation = "lighter"; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.35, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); }
  /** darkness with soft holes [x, y, r] in it, in screen places */
  function night(a, holes) { D.setTransform(.4, 0, 0, .4, 0, 0); D.globalCompositeOperation = "source-over"; D.clearRect(0, 0, W, H); D.fillStyle = `rgba(8,7,26,${a})`; D.fillRect(0, 0, W, H); D.globalCompositeOperation = "destination-out"; for (const [x, y, r] of holes) { const g = D.createRadialGradient(x, y, r * .55, x, y, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); D.fillStyle = g; D.fillRect(x - r, y - r, r * 2, r * 2); } X.drawImage(dark, 0, 0, W, H); for (const [x, y, r] of holes) glow(x, y, r, "255,226,150", .16); }
  function scrim(a = 1) { const g = X.createLinearGradient(0, 560, 0, 900); g.addColorStop(0, "rgba(28,8,6,0)"); g.addColorStop(.6, `rgba(28,8,6,${.82 * a})`); g.addColorStop(1, `rgba(28,8,6,${.92 * a})`); X.fillStyle = g; X.fillRect(0, 560, W, 340); }
  /** words that pop up on the beat, low on the screen */
  function words(text, T, at, { y = 800, size = 84, fill = "#ffe9b8", font = "'Abril Fatface'", till = 1e9 } = {}) {
    const t = T - at; if (t < 0 || T > till) return; const k = lerp(.6, 1, spring(t / .22)); X.save(); X.globalAlpha = clamp(t / .08) * clamp((till - T) / .12); X.translate(800, y); X.scale(k, k); X.font = `${size}px ${font}`; const w = X.measureText(text).width; if (w > 1420) X.font = `${size * 1420 / w}px ${font}`;
    X.textAlign = "center"; X.textBaseline = "middle"; X.shadowColor = "rgba(0,0,0,.6)"; X.shadowBlur = 14 * q; X.shadowOffsetY = 4 * q; X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  const flash = (t, len = .25, c = "255,244,214") => { if (t >= 0 && t < len) { X.fillStyle = `rgba(${c},${.9 * (1 - t / len)})`; X.fillRect(0, 0, W, H); } };
  function money(T, at, n = 60) { const t = T - at; if (t < 0) return; for (let i = 0; i < n; i++) { const a = noise(i) * 2 - 1, v = 700 + noise(i + 99) * 700, x = 800 + a * 900 * Math.min(1, t * .9), y = 760 - v * t + 620 * t * t; if (y > 960) continue; X.save(); X.translate(x, y); X.rotate(a * 5 + t * a * 6); X.scale(1, Math.cos(t * (5 + a * 4) + i)); X.fillStyle = "#a9cf9b"; X.fillRect(-34, -17, 68, 34); X.strokeStyle = "#2f6b3c"; X.lineWidth = 3; X.strokeRect(-29, -12, 58, 24); X.fillStyle = "#2f6b3c"; X.beginPath(); X.arc(0, 0, 8, 0, 7); X.fill(); X.restore(); } }
  if (act) return act({ X, q, P, W, H, pic, chip, glow, scrim, words, flash, money, clamp, lerp, ease, out, spring, noise, track });
  const LEFT = IDS.slice(0, 4), screen = ([x, y], [k, cx, cy]) => { const hw = 800 / k, hh = 450 / k; cx = clamp(cx, -190 + hw, 1790 - hw); cy = clamp(cy, -104 + hh, 1004 - hh); return [(x - cx) * k + 800, (y - cy) * k + 450]; };

  const CAST0 = 7.95, PER = 1.045; // eight of them, one after the other
  return function draw(T) {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over";
    if (T < 3.75) { // dinner at the Don's
      room(T, { cam: [track(T, [[0, 1.75], [3.75, 1.02]]), 800, track(T, [[0, 190], [3.75, 450]])], lid: 0, hop: 5 }); scrim();
      words("Dinner at the Don’s", T, .7, { y: 780, size: 92 }); words("Everybody came. Not everybody can be trusted.", T, 1.7, { y: 852, size: 34, fill: "#fff", font: "'Open Sans'" });
    } else if (T < 6.02) { // who ate the cheese?
      const no = T >= 5.2, cam = no ? [1.35, track(T, [[5.2, 420], [6, 460]]), 560] : [track(T, [[3.75, 1.35], [5.2, 1.6]]), 800, 560];
      room(T, { cam, lid: clamp((T - 3.85) / .55), hop: no ? 34 : 0, donLook: no ? "mad" : "wow", look: (id) => (no && LEFT.includes(id) ? "talk" : "wow") }); scrim();
      words("Who ate the cheese?", T, 4.2, { till: 5.2 }); words("Not me!", T, 5.22, { size: 120, fill: "#ffc94a" });
    } else if (T < CAST0) { // who took the keys?
      const no = T >= 6.98, v = SEAT.vinnie; room(T, { cam: no ? [1.35, track(T, [[6.98, 1190], [7.9, 1150]]), 560] : [track(T, [[6, 2.1], [7, 2.35]]), v[0], v[1] - 20], hop: no ? 34 : 0, lid: 1, donLook: "mad", look: (id) => (no && !LEFT.includes(id) ? "talk" : id === "vinnie" ? "wow" : "idle") }); scrim();
      words("Who took the keys?", T, 6.1, { till: 6.98 }); words("Not me!", T, 7, { size: 120, fill: "#ffc94a" });
    } else if (T < CAST0 + PER * 8) { // the suspects
      const i = Math.floor((T - CAST0) / PER), t = T - CAST0 - i * PER, id = IDS[i], c = CREW[i], [x, y] = SEAT[id], side = i % 2 ? 1 : -1;
      X.fillStyle = c.col; X.fillRect(0, 0, W, H); X.save(); X.globalAlpha = .34; room(T, { cam: [1.7, x, y - 60], only: [] }); X.restore(); const g = X.createRadialGradient(800 + side * 330, 430, 60, 800 + side * 330, 430, 900); g.addColorStop(0, "rgba(255,235,190,.34)"); g.addColorStop(1, "rgba(20,4,8,.72)"); X.fillStyle = g; X.fillRect(0, 0, W, H);
      const s = spring(t / .3), leave = clamp((t - PER + .12) / .12) * 260; chip(id, t < .2 ? "wow" : t < .75 ? "talk" : "mad", 800 + side * (330 + (1 - s) * 700 + leave), 540 + bob(T, 0, 16), 215, { turn: side * (1 - s) * .5 });
      X.save(); X.globalAlpha = clamp((t - .08) / .12); X.translate(800 - side * 330 - side * (1 - out(t / .35)) * 140, 420); X.textAlign = "center"; X.textBaseline = "middle"; X.shadowColor = "rgba(0,0,0,.5)"; X.shadowBlur = 12 * q; X.fillStyle = "#fff"; X.font = FONT[id].replace(/(\d+)px/, (_, n) => n * 1.95 + "px"); const [a, ...b] = c.name.split(" "), two = b.length ? [a, b.join(" ")] : [a]; two.forEach((l, k) => X.fillText(l, 0, (k - (two.length - 1) / 2) * 104)); X.font = "600 31px 'Open Sans'"; X.fillStyle = "#ffe9b8"; const lines = c.about.replace(/\. /g, ".\n").split("\n").flatMap((l) => (l.length > 44 ? [l.slice(0, l.lastIndexOf(" ", 34)), l.slice(l.lastIndexOf(" ", 34) + 1)] : [l])); lines.forEach((l, k) => X.fillText(l, 0, 60 + two.length * 48 + k * 42)); X.restore(); flash(t, .1);
    } else if (T < 19.05) { // the lights go out
      const t = T - CAST0 - PER * 8, cam = [track(T, [[16.3, 1.9], [17.4, 1.9], [19, 1.25]]), 800, track(T, [[16.3, 510], [17.4, 510], [19, 400]])]; room(T, { cam, donLook: t < .9 ? "mad" : "wow", lid: 1, look: () => "wow" }); const a = ease((T - 17.25) / .25);
      if (a > 0) { night(.95 * a, []); if (T > 17.6) { const up = out((T - 17.6) / 1.2); X.save(); X.globalAlpha = clamp((T - 17.6) / .3); glow(800, 330, 520, "255,226,150", 1); ratShadow(800 + Math.sin(T * 5) * 12, 560 - up * 210, 1.25); X.restore(); } IDS.forEach((id, i) => { if ((T * 1.3 + i * .37) % 1.6 < .12) return; const [x, y] = screen([SEAT[id][0], SEAT[id][1] - 12], cam); eyes(x, y, a); }); }
      else { scrim(); words("So who was it?", T, 16.5, { size: 72 }); }
    } else if (T < 23.05) { chorus(T, [[19.15, "tiny"], [19.85, "bernie"], [20.55, "nonna"]], 21.2, 19.12, "There’s a rat, there’s a rat, there’s a rat in the family!");
    } else if (T < 25.15) { inside(T, 23.2);
    } else if (T < 27.3) { chorus(T, [[25.2, "norman"], [25.9, "linguine"], [26.6, "dolly"]], 99, 25.2, "There’s a rat, there’s a rat, and he’s…");
    } else if (T < 30.75) { // sitting right next to me
      const t = T - 27.3, sees = T > 28.9, d = ease((T - 29.05) / .35) * 46; room(T, { cam: [track(T, [[27.3, 2.2], [30.7, 2.5]]), 522, 545], lid: 1, look: (id) => (id === "tiny" ? (sees ? "rat" : "talk") : id === "dolly" ? (sees ? "wow" : t % .5 < .25 ? "talk" : "idle") : "mad"), hop: sees ? 0 : 12, shift: (id) => (id === "dolly" ? d : id === "tiny" ? -d * .15 : 0) }); scrim();
      words("…sitting right next to me!", T, 27.42); flash(T - 28.9, .15);
    } else { // Inside Job
      room(T, { cam: [track(T, [[30.75, 1.35], [31.3, 1.05], [34.2, 1.14]]), 800, 470], lid: 1, hop: 20, police: Math.floor(T * 3) % 2 ? .9 : .2, donLook: "talk", look: (id, i) => (i % 3 === 1 ? "rat" : "talk") }); X.fillStyle = "rgba(20,5,6,.55)"; X.fillRect(0, 0, W, H); money(T, 32.1);
      const k = lerp(1.9, 1, spring((T - 30.9) / .28)), im = P.logo, h = 520, w = h * (im.naturalWidth || 3) / (im.naturalHeight || 2); if (T > 30.88) { X.save(); X.globalAlpha = clamp((T - 30.88) / .06); X.translate(800, 440); X.scale(k, k); glow(0, 0, 620, "255,190,80", .3); X.drawImage(im, -w / 2, -h / 2, w, h); X.restore(); } if (T > 32.2) scrim(.9); words("Trust nobody. Eat everything.", T, 32.2, { y: 806, size: 52 }); flash(T - 30.9, .3); flash(T - 32.15, .2);
    }
  };
  /** a rat in a hat, side on, as a shadow on the wall: long snout, whiskers, one ear poking out behind the brim, and a tail */
  function ratShadow(x, y, k) {
    X.save(); X.translate(x, y); X.scale(k, k); X.globalAlpha *= .9; X.fillStyle = X.strokeStyle = "#1a0f12"; X.lineCap = "round";
    X.beginPath(); X.moveTo(-190, 34); X.quadraticCurveTo(-120, -30, -40, -62); X.bezierCurveTo(40, -96, 130, -50, 138, 40); X.bezierCurveTo(144, 130, 40, 150, -30, 104); X.quadraticCurveTo(-110, 74, -178, 60); X.closePath(); X.fill(); // head and snout
    X.beginPath(); X.arc(-190, 44, 17, 0, 7); X.fill(); X.beginPath(); X.ellipse(118, -62, 36, 62, .7, 0, 7); X.fill(); // nose, ear
    X.lineWidth = 4; for (const [a, b] of [[-26, 10], [6, 44], [40, 82]]) { X.beginPath(); X.moveTo(-140, 50); X.quadraticCurveTo(-170, 60 + a * .3, -236, 60 + b); X.stroke(); }
    X.save(); X.translate(10, -70); X.rotate(-.12); X.beginPath(); X.ellipse(0, 4, 138, 17, 0, 0, 7); X.fill(); X.beginPath(); X.moveTo(-76, 0); X.bezierCurveTo(-74, -92, -40, -104, 0, -84); X.bezierCurveTo(36, -108, 74, -90, 78, 0); X.fill(); X.restore(); // the hat
    X.lineWidth = 15; X.beginPath(); X.moveTo(110, 110); X.bezierCurveTo(230, 170, 250, 20, 320, 60); X.bezierCurveTo(370, 92, 330, 150, 296, 122); X.stroke(); // the tail
    X.fillStyle = "#ffe296"; X.beginPath(); X.ellipse(-46, -10, 13, 8, -.35, 0, 7); X.fill(); X.restore();
  }
  function eyes(x, y, a = 1) { X.save(); X.globalAlpha = a; for (const d of [-1, 1]) { X.fillStyle = "#fff"; X.beginPath(); X.ellipse(x + d * 17, y, 11, 12, 0, 0, 7); X.fill(); X.fillStyle = "#111"; X.beginPath(); X.arc(x + d * 17 + 2, y + 1, 5.5, 0, 7); X.fill(); } X.restore(); }
  /** a torch jumps from face to face, and everyone it lands on is a rat for a moment; then the lights come up */
  function chorus(T, stops, lit, at, line) {
    const n = stops.filter(([t]) => T >= t).length - 1, [t0, id] = stops[Math.max(0, n)], up = T >= lit, cam = up ? [track(T, [[lit, 1.3], [lit + 1.8, 1.05]]), 800, 500] : [1.32, clamp(SEAT[id][0], 560, 1040), 520];
    room(T, { cam, lid: 1, hop: up ? 30 : 0, donLook: up ? "wow" : "mad", look: (w, i) => (up ? (Math.floor((T - lit) * 4 + i) % 4 ? "talk" : "wow") : w === id ? (T - t0 < .12 ? "idle" : "rat") : "wow") });
    if (!up) { const [x, y] = screen(SEAT[id], cam); night(.93, [[x, y - 20, 190]]); IDS.forEach((w) => { if (w === id) return; const [ex, ey] = screen([SEAT[w][0], SEAT[w][1] - 12], cam); eyes(ex, ey); }); } else flash(T - lit, .2);
    scrim(); words(line, T, at, { size: 72 });
  }
  function inside(T, at) { room(T, { cam: [1.12, 800, 480], lid: 1, hop: 44, police: Math.floor(T * 4) % 2 ? 1 : .25, donLook: "talk", look: (id, i) => (Math.floor(T * 5 + i) % 2 ? "talk" : "wow") }); money(T, 24.15, 40); scrim(); words("It’s an inside job!", T, at, { size: 110, fill: "#ffc94a" }); flash(T - at, .2); }
}
