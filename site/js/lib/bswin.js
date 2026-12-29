// The winner's film of Broadside (storyboard Kevin approved 2026-12-29: "I like the signatures and the winner video"): the captain rows to Skull Island, through a cave
// full of cannons, butts the ship's wheel that opens the octopus door, and finds the treasure: the Slappin' Glove, as floppy as ever. Then the slapping (loot() in lib/bsshow.js), in the treasure cave.
// voyage() gives draw(c, t) on a 1600 x 900 canvas; lib/bstage.js treasure() runs it. The song is slappinglove() in tools/sounds/shortintros.py, and the pictures come from tools/broadside/upgrade/win_pack.py.
import { ball, rays, glove, head, loot, slaps, SWING } from "./bsshow.js";

const { sin, cos, abs, PI, max, min, exp } = Math;
const cl = (v, a = 0, b = 1) => max(a, min(b, v)), L = (a, b, k) => a + (b - a) * k, P = (t, a, b) => cl((t - a) / (b - a)), E = (k) => { k = cl(k); return k * k * (3 - 2 * k); }, out = (k) => 1 - (1 - cl(k)) ** 3, arc = (u) => 4 * u * (1 - u), back = (k) => { k = cl(k) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k ** 2; }, R = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
/** The beats: the battle music until the chest opens (125 a minute), then the chorus (120). */
const B = (k) => .379 + .48 * k;
export const DOOR = B(20), GOLD = B(28), OPENS = B(36), SLAPS = OPENS + 4; // when each place starts, the lid flies up, and the first slap
const CAVE = B(8), SHOTS = [[10, 0], [12, 1], [14, 2], [16, 3], [17, 0], [18, 1]], AIR = .72;
export const winMs = (n) => (SLAPS + slaps(n).at(-1)[1] - SWING + 2) * 1000;

const PICS = ["isle", "cave", "wall", "gold", "boat", "boat-front", "oars", "door", "wheel", "chest-shut", "chest-open"], got = {};
const pic = (n) => (got[n] ||= new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { delete got[n]; no(new Error("no picture " + n)); }; i.src = `/brand/broadside/${n}.webp`; }));
/** Fetches everything for one captain. Resolves with the pictures, or null if something is missing. */
export const winPics = async (id) => { try { const a = await Promise.all([...PICS.map((n) => pic("win/" + n)), ...["", "-l", "-r", "-o"].map((f) => pic(`scenes/${id}${f}`))]); return Object.fromEntries([...PICS, "f", "l", "r", "o"].map((n, i) => [n, a[i]])); } catch { return null; } };

const lamp = (a, b, k) => { const q = document.createElement("canvas"); q.width = q.height = 256; const g = q.getContext("2d"), f = g.createRadialGradient(128, 128, 0, 128, 128, 128); f.addColorStop(0, `rgba(${a},1)`); f.addColorStop(.35, `rgba(${b},.5)`); f.addColorStop(1, `rgba(${k},0)`); g.fillStyle = f; g.fillRect(0, 0, 256, 256); return q; };

/** T: the stage's drawing tools. I: from winPics. id: the winner. losers: captain ids. */
export function voyage(T, I, id, losers, light = false) { // light: fewer drops and billows, for TVs
  const FIRE = lamp("255,226,160", "255,150,50", "255,100,20"), SUN = lamp("255,250,220", "255,215,120", "255,180,60"), MIST = lamp("235,246,255", "170,205,225", "150,190,215"), DUST = lamp("220,200,165", "190,165,125", "170,150,110");
  const glow = (c, x, y, r, a, p = SUN) => { if (a <= 0) return; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= cl(a); c.drawImage(p, x - r, y - r, 2 * r, 2 * r); c.restore(); };
  const flame = (c, x, y, r, t, n) => glow(c, x, y, r * (1 + .07 * sin(t * 17 + n) + .05 * sin(t * 29 + n * 2)), .3 + .09 * sin(t * 13 + n * 3) + .06 * sin(t * 31 + n), FIRE);
  const shade = (c, x, y, w, a = .5) => { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(1, .17); const q = c.createRadialGradient(0, 0, 0, 0, 0, w); q.addColorStop(0, "rgba(8,3,0,1)"); q.addColorStop(.6, "rgba(8,3,0,.75)"); q.addColorStop(1, "rgba(8,3,0,0)"); c.fillStyle = q; c.beginPath(); c.arc(0, 0, w, 0, 7); c.fill(); c.restore(); };
  /** The winner, turned: f front, l and r to the side, o with an open mouth. (x, y) = the middle of the face, r = its radius. */
  const face = (c, x, y, r, w = "f", { rot = 0, sx = 1, sy = 1 } = {}) => { const k = r / 145; c.save(); c.translate(x, y); c.rotate(rot); c.scale(sx * k, sy * k); c.drawImage(I[w], -260, -635); c.restore(); };
  /** Looks at a picture closer up: z times bigger round (x, y). */
  const lens = (c, x, y, z, f) => { c.save(); c.translate(800, 450); c.scale(z, z); c.translate(-x, -y); f(); c.restore(); };
  const full = (c, i) => c.drawImage(i, 0, 0, 1600, 900);
  const motes = (c, t, n, x0, x1, y0, y1) => { for (let i = 0; i < n; i++) glow(c, L(x0, x1, R(i)) + sin(t * .6 + i) * 30, L(y0, y1, R(i + 40)) - (t * (8 + 14 * R(i + 9))) % 60, 7, max(0, sin(t * 1.4 + i * 1.9)) * .6); };
  const puff = (c, x, y, u, w, seed) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < 12; i++) { const a = R(i + seed) * 7, v = out(u) * w * (.35 + .65 * R(i * 3 + seed)), r = w * (.2 + .22 * R(i * 7 + seed)) * (.6 + u); c.save(); c.globalAlpha *= (1 - u) * .6; c.drawImage(DUST, x + cos(a) * v - r, y + sin(a) * v * .4 - r, 2 * r, 2 * r); c.restore(); } };
  const coin = (c, x, y, r, t, n) => { c.save(); c.translate(x, y); c.rotate(R(n) * 6 + t * 3 * (R(n + 3) - .5)); c.scale(max(.14, abs(cos(t * (5 + R(n + 1) * 7) + n))), 1); const q = c.createLinearGradient(-r, -r, r, r); q.addColorStop(0, "#fff3b0"); q.addColorStop(.45, "#f2b92e"); q.addColorStop(1, "#a8650c"); c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.strokeStyle = "#8a4f08"; c.lineWidth = r * .1; c.stroke(); c.beginPath(); c.arc(0, 0, r * .66, 0, 7); c.stroke(); c.restore(); };
  const shower = (c, x, y, u, many, far, seed) => { if (u <= 0 || u > 1.8) return; for (let i = 0; i < many; i++) { const a = -PI * (.12 + .76 * R(i + seed)), v = far * (.45 + R(i * 3 + seed)); coin(c, x + cos(a) * v * u, y + sin(a) * v * 1.5 * u + far * 1.5 * u * u, 7 + R(i * 7) * 9, u * 2, i + seed); } };

  /* Powder smoke: lumps of many small billows, lit from above, so that no two are alike. */
  const smokes = [0, 1, 2, 3].map((v) => { const q = document.createElement("canvas"); q.width = q.height = 300; const g = q.getContext("2d"); for (let i = 0; i < 120; i++) { const a = R(i + v * 200) * 7, d = 92 * Math.sqrt(R(i * 3 + v * 77)) * (.75 + .25 * sin(a * 3 + v)), x = 150 + cos(a) * d, y = 150 + sin(a) * d, z = 14 + R(i * 7 + v) * 30, l = 224 - (y - 60) * .42 + R(i * 5 + v) * 26 - (i < 50 ? 34 : 0), f = g.createRadialGradient(x - z * .3, y - z * .4, 0, x, y, z); f.addColorStop(0, `rgba(${l + 10},${l + 5},${l - 2},.5)`); f.addColorStop(.6, `rgba(${l - 8},${l - 14},${l - 20},.28)`); f.addColorStop(1, `rgba(${l - 30},${l - 36},${l - 40},0)`); g.fillStyle = f; g.fillRect(x - z, y - z, 2 * z, 2 * z); } return q; });
  /** A cannon going off at (x, y), a seconds ago: a flash, a tongue of fire, and smoke rolling out along the barrel and up. */
  const blast = (c, x, y, a, dir, k, n) => {
    if (a < 0 || a > 1.9) return;
    for (let i = 0; i < 15; i++) { const u = i / 14, d = out(a * (1.5 + R(i + n))), w = (24 + 52 * d + 30 * R(i * 3 + n) + 34 * a) * k * (.55 + .6 * u), px = x + dir * (12 + (40 + 215 * u) * d) * k, py = y + ((R(i * 5 + n) - .5) * 90 * d * (.3 + u) - 62 * a * a * (.4 + R(i))) * k; c.save(); c.globalAlpha *= cl(1.35 - a / 1.35) * (.5 + .4 * R(i * 9 + n)) * cl(a * 14); c.translate(px, py); c.rotate(R(i + n) * 7 + a * (R(i * 2) - .5) * 1.6); c.drawImage(smokes[i % 4], -w, -w, 2 * w, 2 * w); c.restore(); if (a < .4 && !light) glow(c, px, py, w * 1.1, .5 * (1 - a / .4) * (1.2 - u), FIRE); }
    if (a < .16) { const f = 1 - a / .16; c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= f; c.translate(x, y); c.scale(dir * k, k); for (let i = 0; i < 7; i++) { c.save(); c.rotate((i - 3) * .17); const l = (120 + 90 * R(i + n)) * (.6 + a * 5), q = c.createLinearGradient(0, 0, l, 0); q.addColorStop(0, "rgba(255,250,220,1)"); q.addColorStop(.4, "rgba(255,180,60,.8)"); q.addColorStop(1, "rgba(255,80,10,0)"); c.fillStyle = q; c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(l * .5, -20, l, 0); c.quadraticCurveTo(l * .5, 20, 0, 13); c.fill(); c.restore(); } c.restore(); glow(c, x + dir * 40 * k, y, 260 * k, f, FIRE); glow(c, x + dir * 20 * k, y, 110 * k, f); }
  };
  /** Water thrown up at (x, y), a seconds ago: a column that falls apart into drops, with spray round it and a ring. */
  const plume = (c, x, y, a, k, n) => {
    if (a < 0 || a > 1.15) return; const g = 1500, fade = cl((1.15 - a) * 3);
    c.save(); c.globalAlpha *= fade * (1 - a / 1.15) * .8; c.strokeStyle = "rgba(230,248,255,.9)"; for (const j of [0, .12]) { const e = a - j; if (e > 0) { c.lineWidth = 7 * k * (1 - e / 1.2); c.beginPath(); c.ellipse(x, y, (60 + 230 * out(e)) * k, (11 + 42 * out(e)) * k, 0, 0, 7); c.stroke(); } } c.restore();
    c.save(); c.beginPath(); c.rect(x - 600, y - 1200, 1200, 1200 + 16 * k); c.clip(); c.globalAlpha *= fade;
    for (let i = 0; i < (light ? 15 : 34); i++) { const v = 420 + 480 * R(i + n), h = v * a - g * a * a * .5, w = (26 + 60 * a + 30 * R(i * 3 + n)) * k; if (h < -30) continue; c.save(); c.globalAlpha *= .8 * cl(1.15 - a); c.drawImage(MIST, x + (R(i * 5 + n) - .5) * (50 + 330 * a) * (1.2 - R(i + n) * .7) * k - w, y - h * k - w, 2 * w, 2 * w); c.restore(); }
    for (let i = 0; i < (light ? 70 : 190); i++) { const d = (R(i + n) - .5) * 2, v = (840 - 420 * abs(d)) * (.45 + .6 * R(i * 3 + n)), h = v * a - g * a * a * .5, px = x + d * 300 * a * k + d * 26 * k, py = y - h * k; if (h < 0) continue; const vy = (v - g * a) * .03, s = (1.3 + 4.2 * R(i * 7 + n) ** 3) * k * (1 - a * .4); c.fillStyle = i % 3 ? "rgba(240,251,255,.92)" : "rgba(160,214,232,.85)"; c.beginPath(); c.ellipse(px, py, s, s + abs(vy) * .35, d * .35, 0, 7); c.fill(); }
    c.restore();
  };
  /** Foam along a hull, soft, never the same twice. */
  const froth = (c, t, w) => { for (let i = 0; i < 26; i++) { const u = (i + .5) / 26 * 2 - 1, r = 16 + 12 * R(i) + 5 * sin(t * 4 + i * 1.7); c.save(); c.globalAlpha *= .34 + .2 * sin(t * 3 + i * 2.3); c.translate(u * w, 3 + 10 * (1 - u * u) + 3 * sin(t * 2.6 + i)); c.scale(1, .34); c.drawImage(MIST, -r * 1.7, -r * 1.7, r * 3.4, r * 3.4); c.restore(); } };

  /* The rowing boat, seen from behind, with the captain facing us, as you do when you row. It is painted 640 wide with the rowlocks at (182, 112) and (458, 112). (x, y) = the middle of the back of it at the water. */
  const LINE = 352;
  function boat(c, t, x, y, k, { w = "f", rot = 0, dip = 1, jump = 0 } = {}) {
    const s = t / .96 * 2 * PI, pull = sin(s), lift = cos(s); // one stroke every two beats
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(k, k);
    // the shadow it leaves in the water
    c.save(); c.globalAlpha *= .5; c.fillStyle = "rgba(2,12,16,.9)"; c.beginPath(); c.ellipse(0, 10, 235, 34, 0, 0, 7); c.fill(); c.restore();
    c.save(); c.beginPath(); c.rect(-700, -900, 1400, 900 + 4); c.clip(); c.translate(-320, -LINE + sin(t * 2.2) * 4);
    const oar = (left) => { c.save(); if (!left) { c.translate(640, 0); c.scale(-1, 1); } c.translate(182, 112); c.rotate((-.12 - .2 * lift) * dip); c.scale(1 + .1 * pull * dip, 1); c.beginPath(); c.rect(-400, -200, 422, 700); c.clip(); c.drawImage(left ? I.oars : flip, -182, -112, 640, 425); c.restore(); };
    c.drawImage(I.boat, 0, 0, 640, 425); oar(true); oar(false);
    face(c, 320, 168 + 7 * pull * dip - jump, 92, w, { sy: 1 - .04 * pull * dip, sx: 1 + .03 * pull * dip });
    c.drawImage(I["boat-front"], 0, 0, 640, 425); glow(c, 180, 236, 74, .42 + .08 * sin(t * 15) + .05 * sin(t * 27), FIRE); c.restore();
    froth(c, t, 215);
    // rings where the oars went in
    for (const d of [-1, 1]) { const u = ((t / .96 + .25) % 1); c.save(); c.globalAlpha *= (1 - u) * .7 * dip; c.strokeStyle = "rgba(235,250,255,.9)"; c.lineWidth = 3; c.beginPath(); c.ellipse(d * (262 + 10 * u), -16 + 30 * u, 24 + 52 * u, 6 + 12 * u, 0, 0, 7); c.stroke(); c.restore(); }
    c.restore();
  }
  const flip = (() => { const q = document.createElement("canvas"); q.width = I.oars.naturalWidth; q.height = I.oars.naturalHeight; const g = q.getContext("2d"); g.translate(q.width, 0); g.scale(-1, 1); g.drawImage(I.oars, 0, 0); return q; })();
  const glints = (c, t, y0, y1, col, n = 60) => { c.save(); c.globalCompositeOperation = "lighter"; c.fillStyle = col; for (let i = 0; i < n; i++) { const u = R(i * 3) ** 1.6, y = L(y0, y1, u), a = max(0, sin(t * (1.5 + R(i) * 2) + i * 2.1)) ** 3; if (a < .05) continue; c.globalAlpha = a * .5; c.beginPath(); c.ellipse(R(i * 7) * 1600 + sin(t * .8 + i) * 14, y, 10 + 40 * u, 1 + 2 * u, 0, 0, 7); c.fill(); } c.restore(); };

  /* 1. Skull Island */
  function isle(c, t) {
    const go = E(P(t, 0, CAVE + .3)), z = L(1.02, 1.34, go ** 1.5);
    lens(c, 800, L(450, 490, go), z, () => { full(c, I.isle); glow(c, 800, 500, 210, .3 + .08 * sin(t * 6) + .3 * go, FIRE); for (const x of [672, 800 + 128]) glow(c, x + (x < 800 ? 22 : -4), 232, 46, .75 * E(P(t, 2.3, 2.6)) * (1 - .5 * P(t, 2.9, 3.4)), FIRE); glints(c, t, 575, 900, "rgba(255,214,140,.9)"); boat(c, t, 800 + 26 * sin(t * .9), L(856, 590, go ** .8), L(1.32, .3, go ** .62), { w: t > 1.5 && t < 2.35 ? "l" : t > 2.35 && t < 3 ? "o" : "f", rot: .02 * sin(t * 2) }); });
  }
  /* 2. the cannons */
  const MUZ = [[454, 262, 1, 1], [1158, 266, -1, 1], [604, 428, 1, .5], [1016, 424, -1, .5]], swerve = (t) => { let x = 800; SHOTS.forEach(([k], i) => { x = L(x, 800 + (i % 2 ? -1 : 1) * [215, 235, 250, 230, 200, 170][i], E(P(t, B(k) + AIR - .44, B(k) + AIR + .02))); }); return x; };
  function cave(c, t) {
    const u = t - CAVE, go = P(t, CAVE, DOOR), end = E(P(t, B(18.7), DOOR)), x = L(swerve(t), 812, end), v = swerve(t + .06) - swerve(t - .06), y = L(L(884, 800, E(go * 1.2)), 640, end), k = L(L(1.18, .95, go), .34, end), jolt = SHOTS.reduce((s, [q]) => { const a = t - B(q); return a > 0 && a < .3 ? s + (1 - a / .3) * 10 * sin(a * 80) : s; }, 0), hit = SHOTS.map(([q]) => B(q) + AIR).filter((q) => t > q - .3 && t < q + .28).length;
    c.save(); c.translate(jolt * .5, jolt);
    lens(c, L(800, 815, end), L(460, 520, end), L(1.05, 1.7, end) + .04 * go, () => {
      full(c, I.cave); [[112, 118], [1528, 88], [324, 385], [1300, 385], [450, 385], [1155, 380]].forEach(([p, q], i) => flame(c, p, q, i < 2 ? 100 : 55, t, i * 3)); glow(c, 820, 500, 330, .1 + .04 * sin(t), MIST); glints(c, t, 600, 900, "rgba(170,225,245,.9)");
      SHOTS.forEach(([q, m]) => { const a = t - B(q), [mx, my, d, s] = MUZ[m]; if (a > 0) blast(c, mx, my, a, d, 1.05 * s + .1, m * 31 + q); });
      // the balls that land behind the boat first, then the boat, then those in front of it
      const balls = (front) => SHOTS.forEach(([q, m], i) => { const b0 = B(q), a = (t - b0) / AIR, tx = swerve(b0 + AIR - .46) + (i % 2 ? 26 : -26), ty = y - 4 + (i % 3 ? 14 : -34), [mx, my, , s] = MUZ[m]; if ((i % 3 > 0) !== front) return; if (a > 0 && a < 1) { for (let j = 3; j >= 0; j--) { const e = a - j * .035; if (e < 0) continue; c.save(); c.globalAlpha *= j ? .16 : 1; ball(c, L(mx, tx, e), L(my, ty, e) - arc(e) * (130 + 50 * s), L(15 * s, 31, e)); c.restore(); } } plume(c, tx, ty, t - b0 - AIR, .95, i * 40); });
      balls(false); boat(c, t * 1.6, x, y, k, { w: hit ? "o" : v > 12 ? "r" : v < -12 ? "l" : "f", rot: cl(v / 260, -.17, .17), jump: hit ? 12 : 0 }); balls(true);
    });
    c.restore(); if (u < 0) return;
  }
  /* 3. the wheel. The captain has no hands, so it is opened with a good hard head */
  const BUTT = B(22), SPLIT = B(24), DR = 316, DX = 801, DY = 382, HOPS = [[DOOR + .05, DOOR + .42, -80, 772, 106, 330, 772, 106, 90], [DOOR + .48, DOOR + .82, 330, 772, 106, 545, 726, 100, 110], [BUTT - .3, BUTT, 545, 726, 100, 690, 470, 100, 60], [BUTT, BUTT + .42, 690, 470, 100, 500, 730, 102, 90], [B(25.6), B(26.3), 500, 730, 102, 745, 640, 92, 130], [B(26.6), B(27.7), 745, 640, 92, 804, 500, 34, 110]];
  const walk = (H, t) => { let p = [H[0][2], H[0][3], H[0][4], 0, 9]; for (const [a, z, x0, y0, r0, x1, y1, r1, up] of H) if (t >= a) { const u = P(t, a, z); p = [L(x0, x1, u), L(y0, y1, u) - arc(u) * up, L(r0, r1, u), u < 1 ? sin(u * 2 * PI) * .16 * (x1 > x0 ? 1 : -1) : 0, t - z]; } return p; };
  const leaf = document.createElement("canvas"); leaf.width = leaf.height = 720; // the door with its wheel, as it is just now
  function wall(c, t) {
    const turn = t < BUTT ? 0 : 2 * PI * 2 * out(P(t, BUTT, SPLIT - .05)), open = E(P(t, SPLIT + .1, B(26.2))), go = E(P(t, B(26.4), GOLD)), shake = t > SPLIT && t < B(26.2) ? 3 : t > BUTT && t < BUTT + .25 ? 8 * (1 - (t - BUTT) / .25) : 0;
    lens(c, 800 + sin(t * 90) * shake, L(L(430, 460, P(t, DOOR, BUTT)), 440, go) + cos(t * 77) * shake, L(1.02, 1.1, E(P(t, DOOR, SPLIT))) * L(1, 1.75, go), () => {
      full(c, I.wall); flame(c, 172, 420, 130, t, 2); flame(c, 1430, 420, 130, t, 7);
      const g = leaf.getContext("2d"), q = 360 / 330; g.setTransform(q, 0, 0, q, 360, 360); g.clearRect(-340, -340, 680, 680); g.drawImage(I.door, -DR * 1.02, -DR * 1.005, DR * 2.04, DR * 2.01); g.save(); g.shadowColor = "rgba(20,8,0,.7)"; g.shadowBlur = 16; g.shadowOffsetY = 12; g.rotate(turn); g.drawImage(I.wheel, -178, -182, 356, 364); g.restore();
      c.save(); c.beginPath(); c.arc(DX, DY, DR - 3, 0, 7); c.clip();
      if (open > 0) { c.drawImage(I.gold, DX - 1125 * .78, DY - 470 * .78, 1600 * .78, 900 * .78); glow(c, DX, DY - 30, 420, .5 + .06 * sin(t * 6)); }
      for (const d of [-1, 1]) { c.save(); c.translate(DX + d * open * (DR + 16), DY); if (open > 0) { c.shadowColor = "rgba(0,0,0,.7)"; c.shadowBlur = 30; } c.drawImage(leaf, d < 0 ? 0 : 360, 0, 360, 720, d < 0 ? -330 : 0, -330, 330, 660); c.restore(); }
      const e = c.createRadialGradient(DX, DY, DR - 40, DX, DY, DR); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(1, "rgba(10,4,0,.7)"); c.fillStyle = e; c.fillRect(DX - DR, DY - DR, 2 * DR, 2 * DR); c.restore();
      const gap = P(t, SPLIT, SPLIT + .2) * (1 - P(open, 0, .25)); if (gap > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= gap; const w = 46 + open * 300, l = c.createLinearGradient(DX - w, 0, DX + w, 0); l.addColorStop(0, "rgba(255,190,70,0)"); l.addColorStop(.5, "rgba(255,240,190,1)"); l.addColorStop(1, "rgba(255,190,70,0)"); c.fillStyle = l; c.fillRect(DX - w, DY - DR + 14, 2 * w, 2 * DR - 28); c.restore(); }
      if (open > 0) { c.save(); c.globalCompositeOperation = "lighter"; c.globalAlpha *= open * .16; rays(c, DX, DY, t * 1.6, 1); c.restore(); glow(c, DX, 760, 460, open * .4); }
      puff(c, DX, 700, P(t, SPLIT, SPLIT + 1.2), 380, 3); puff(c, 330, 905, P(t, DOOR + .4, DOOR + .85), 120, 9);
      const n = t - BUTT; if (n > 0 && n < .35) { c.save(); c.translate(760, 440); c.globalAlpha *= 1 - n / .35; c.fillStyle = "#fff0b4"; for (let i = 0; i < 9; i++) { c.rotate(2 * PI / 9); c.beginPath(); c.moveTo(40 + 160 * n, -9); c.lineTo(110 + 330 * n, 0); c.lineTo(40 + 160 * n, 9); c.fill(); } c.restore(); }
      const [x, y, r, rot, since] = walk(HOPS, t), land = since > 0 && since < .2 ? .16 * sin(since / .2 * PI) : 0, dizzy = t > BUTT && t < BUTT + 1 ? sin((t - BUTT) * 16) * .16 * (1 - (t - BUTT)) : 0; if (t < BUTT - .3 || t > BUTT + .4) shade(c, x, y + r * .96, r * 1.05, .55 * (1 - go));
      c.save(); c.globalAlpha *= 1 - P(t, B(27.3), B(27.7)); face(c, x, y + r * land, r, t < BUTT - .3 ? "r" : t < BUTT ? "f" : t < SPLIT + .1 ? "o" : t < B(25.4) ? "o" : "r", { rot: rot + dizzy, sx: 1 + land, sy: 1 - land }); c.restore();
    });
  }
  /* 4. the treasure. The chest stands on the altar, (1150, 452) in the painting */
  const HOP4 = [[GOLD + .1, GOLD + .55, -160, 680, 130, 90, 680, 130, 120], [GOLD + .62, GOLD + 1.02, 90, 680, 130, 330, 645, 116, 90]], CX = 1150, CY = 500, CW = 330;
  const room = (c, t, x, y, z, more) => lens(c, x, y, z, () => { full(c, I.gold); [[352, 180], [555, 300], [852, 400], [1462, 375]].forEach(([p, q], i) => flame(c, p, q, 60, t, i * 3)); for (let i = 0; i < 40; i++) { const v = max(0, sin(t * (2 + R(i) * 3) + i * 2.3)) ** 6; if (v > .05) glow(c, i % 3 ? R(i * 3) * 620 : 1180 + R(i * 3) * 400, 330 + R(i * 5) * 330, 26 * v, v); } motes(c, t, 16, 820, 1500, 120, 620); more?.(); });
  function treasure(c, t) {
    const near = E(P(t, B(33.5), OPENS)), up = t - OPENS, jolt = up > 0 && up < .35 ? (1 - up / .35) * 12 * sin(up * 75) : 0, shut = t < OPENS, early = t > B(32) && shut, jig = early ? sin(t * 62) * 5 * (.4 + .6 * P(t, B(32), OPENS)) * (Math.floor((t - .379) / .24) % 2 ? .25 : 1) : 0;
    c.save(); c.translate(jolt, jolt * .6);
    room(c, t, L(L(830, 800, P(t, GOLD, GOLD + 1)), 880, near), L(L(500, 452, E(P(t, GOLD, GOLD + 1))), 445, near), L(L(1.35, 1.04, E(P(t, GOLD, GOLD + 1.2))), 1.14, near), () => {
      if (up > 0) { c.save(); c.globalCompositeOperation = "lighter"; rays(c, CX, CY - 210, t, .24 * cl(up / .4)); c.restore(); }
      shade(c, CX, CY - 4, 230, .6);
      if (shut) { const h = CW * 778 / 892; glow(c, CX, CY - 190, 260, early ? .25 : 0); c.save(); c.translate(CX, CY - (early ? abs(jig) * 1.2 : 0)); c.rotate(jig * .007); c.drawImage(I["chest-shut"], -CW / 2, -h, CW, h); c.restore(); }
      else { // the lid is up: the glove stands up out of it, and then it remembers what it is
        const w = CW * 841 / 892, k = w / 841, h = 952 * k, top = CY - h, rim = top + 568 * k, bump = 1 + .1 * exp(-up * 6) * cos(up * 22); c.save(); c.translate(CX, CY); c.scale(2 - bump, bump); c.translate(-CX, -CY); c.drawImage(I["chest-open"], CX - w / 2, top, w, h); glow(c, CX, rim - 40, 230, .75);
        c.save(); c.beginPath(); c.rect(CX - 500, -200, 1000, rim + 4 + 200); c.clip(); glove(c, T, "limp", t * 9, CX - 6, rim + 130 - 215 * back((up - .12) / .6), 1.12, false, .1 * sin(t * 5)); c.restore(); c.restore();
      }
      shower(c, CX, CY - 200, up / 1.1, 46, 460, 1);
      const [x, y, r, rot, since] = walk(HOP4, t), land = since > 0 && since < .2 ? .14 * sin(since / .2 * PI) : 0, glee = up > .5 ? -abs(sin((up) * 2 * PI)) * 34 : 0; shade(c, x, 645 + 113, r * 1.05, .6); face(c, x, y + r * land + glee, r, up > -.02 && up < .9 ? "o" : "r", { rot: rot + (up > .5 ? .07 * sin(up * 2 * PI) : 0), sx: 1 + land, sy: 1 - land });
    });
    c.restore();
  }
  /* 5. what it is for */
  const slapping = loot(T, id, losers, { back: (c, t) => room(c, t, 870, 520, 1.22), stand: (c, who, x, y, r, o) => { shade(c, x, y + r * .97, r * 1.05, .6); head(c, T, who, x, y, r, o); } });

  return (c, t) => {
    if (t < CAVE) isle(c, t); else if (t < DOOR) cave(c, t); else if (t < GOLD) wall(c, t); else if (t < SLAPS - .7) treasure(c, t); else slapping(c, t - SLAPS + SWING);
    // from place to place: the glow of the mouth, the mist, the light through the door
    for (const [at, col, a, z] of [[CAVE, "255,196,104", .4, .5], [DOOR, "196,224,238", .4, .45], [GOLD, "255,240,196", .45, .6]]) { const v = t < at ? E(P(t, at - a, at)) : 1 - E(P(t, at, at + z)); if (v > 0 && v <= 1 && (t < at ? t > at - a : t < at + z)) { c.fillStyle = `rgba(${col},${v})`; c.fillRect(-10, -10, 1620, 920); } }
  };
}
