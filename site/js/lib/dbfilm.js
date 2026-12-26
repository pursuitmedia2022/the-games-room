// Double Bill's intro film (Kevin 2026-12-25: "walking through the jungle, someone has a map to a hidden treasure and they come to these
// bridges"): 31 seconds cut to "Gerald's Gold", starring the chips of whoever is playing. lib/film.js plays it.
// A beat is .476 s, the first one at .446. The tune opens up at beat 31 (the leaves part), hits at 47 (everybody runs) and ends on 59 (Gerald's jaws).
// Pictures: painted ones, tools/double-bill/filmpack.py. The gorge is the game's own (lib/gorge.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/double-bill/film.mjs).
import { castOf } from "./film.js";

import { W, H, FACE, PICS, pic, clamp, lerp, easeOut, easeIn, ease, spring, noise, kit } from "./dbkit.js";
const B = .476, IN = .446, at = (n) => IN + n * B; // at(n) = when beat n falls
const DIR = "/brand/double-bill/film/", GAME = "/brand/double-bill/"; let loading = null;

export const JUNGLE_FILM = {
  label: "Double Bill intro film", song: "geraldsgold", length: 31.1, video: DIR + "intro.mp4", busy: at(33),
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["jungle", "swamp", "map", "leaves", "stonea", "stoneb", "hat"].map((n) => pic(n, `${DIR}${n}.webp`)),
    ...["whole", "brokenl", "midl", "gerald", "geraldopen", "kernel"].map((n) => pic(n, `${GAME}${n}.webp`)), pic("logo", "/brand/games/double-bill.webp"),
    Promise.resolve(document.fonts?.load(`100px "${FACE}"`)).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }, () => { loading = null; return false; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.max(1, Math.min(8, players.length)))),
};


// scenes, by beat
const WALK = at(8), LOST = at(13), FLIP = at(15), BACK = at(16.6), SWAMP = at(20), HAT = at(25), RISE = at(27), LEAP = at(28.4), SHUT = at(29.7), REVEAL = at(31), BRIDGES = at(39), CHOOSE = at(43), RUN = at(47), SNAP = at(53), JAWS = at(55), BITE = at(59);

/** stars = eight chips (the players first). hero = the one with the map. */
export function director(X, stars, hero) {
  const { put, camera, shake, flash, dim, word, chip, shade, stand, gerald, motes, ring, drops } = kit(X, stars);
  const q = X.canvas.width / W, rest = [...stars.keys()].filter((i) => i !== hero), line = [hero, ...rest];
  const hop = (T, high = 10, off = 0) => Math.abs(Math.sin(((T - IN) / B + off) * Math.PI)) * high; // off the ground between beats
  const sway = (T, much = .06, off = 0) => Math.sin(((T - IN) / B / 2 + off) * Math.PI * 2) * much;



  /* ---------- the map ---------- */
  const ROUTE = [[.155, .77], [.19, .66], [.25, .67], [.32, .69], [.385, .62], [.44, .53], [.50, .54], [.57, .56], [.62, .545], [.655, .50]]; // the path painted on it, as parts of its width and height
  const FORK = [[[.655, .50], [.675, .405], [.765, .425], [.855, .395], [.885, .30]], [[.655, .50], [.69, .465], [.78, .497], [.87, .455], [.90, .30]]], ASK = [[.765, .355], [.80, .66]];
  const curve = (P, t) => { const s = clamp(t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(s)), f = s - i, g = (j) => P[clamp(j, 0, P.length - 1)], c = (k) => { const [a, b, d, e] = [g(i - 1)[k], g(i)[k], g(i + 1)[k], g(i + 2)[k]]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }; return [c(0), c(1)]; };
  function dashes(P, n, far, w, h) { X.strokeStyle = "#c2231b"; X.lineCap = "round"; X.lineWidth = h * .013; for (let i = 0; i < n; i++) { if (i / n >= far) break; const a = curve(P, (i + .15) / n), b = curve(P, Math.min(far, (i + .68) / n)); X.beginPath(); X.moveTo((a[0] - .5) * w, (a[1] - .5) * h); X.lineTo((b[0] - .5) * w, (b[1] - .5) * h); X.stroke(); } }
  /** The map, h high, its middle at x, y. far = how much of the route is on it, open = how far it is unrolled, fork = the two bridges marked. */
  function map(x, y, h, { turn = 0, far = 1, open = 1, fork = 0 } = {}) {
    const m = PICS.map, w = h * m.width / m.height, half = w / 2 * open;
    X.save(); X.translate(x, y); if (turn) X.rotate(turn);
    X.save(); X.beginPath(); X.rect(-half, -h, half * 2, h * 2); X.clip(); put(m, -w / 2, -h / 2, w, h); dashes(ROUTE, 22, far, w, h);
    if (fork > 0) FORK.forEach((P, i) => { dashes(P, 7, fork, w, h); const k = spring(fork * 1.6 - .5); if (fork > .32) { X.save(); X.translate((ASK[i][0] - .5) * w, (ASK[i][1] - .5) * h); X.scale(k, k); X.font = `${h * .17}px "${FACE}"`; X.textAlign = "center"; X.lineJoin = "round"; X.strokeStyle = "#fbeec4"; X.lineWidth = h * .025; X.strokeText("?", 0, 0); X.fillStyle = "#c2231b"; X.fillText("?", 0, 0); X.restore(); } });
    X.restore();
    if (open < .995) for (const s of [-1, 1]) { const r = 14 + 30 * (1 - open), g = X.createLinearGradient(s * half - r, 0, s * half + r, 0); g.addColorStop(0, "#8d6431"); g.addColorStop(.45, "#f0d79c"); g.addColorStop(1, "#7a5226"); X.fillStyle = g; X.beginPath(); X.roundRect(s * half - r, -h * .49, r * 2, h * .98, r * .6); X.fill(); }
    X.restore();
  }
  function opening(T) {
    const z = easeIn((T - at(6.6)) / (B * 1.4)); X.save(); camera(lerp(800, 1130, z), lerp(450, 250, z), 1.04 + T * .012 + z * 1.4);
    put(PICS.jungle, -500, -60, 3030, 1010); dim(.58, "10,26,12");
    map(800, 428, 760, { open: easeOut((T - .1) / 1.1), far: clamp((T - at(2)) / (B * 4)), turn: Math.sin(T * 1.1) * .008 }); X.restore(); motes(T, 22);
    word("Somewhere in the jungle", 800, 850, 104, T, at(0), { to: at(4) - .02 }); word("is the Golden Popcorn", 800, 850, 112, T, at(4));
    if (T > at(7)) dim(ease((T - at(7)) / B), "255,226,150");
  }

  /* ---------- the walk ---------- */
  const LEN = 3240, gone = (T) => (T < LOST ? (T - WALK) * 300 : T < BACK ? (LOST - WALK) * 300 : (LOST - WALK) * 300 - (T - BACK) * 430);
  const fern = (x, y, s, flip) => { X.save(); X.translate(x, y); X.scale(flip ? -s : s, s); X.rotate(-1.35); put(PICS.leaves, -300, -300, 600, 600); X.restore(); };
  function walk(T) {
    const s = 700 + gone(T), still = T > LOST && T < BACK, off = T > BACK ? 1 : 0; X.save(); put(PICS.jungle, -s * .8, -180, LEN, 1080);
    line.slice().reverse().forEach((i, k) => {
      const n = line.length - 1 - k, pile = easeOut((T - LOST - n * .05) / .2) * (1 - easeOut((T - BACK) / .3)), d = n ? 146 : 172, gap = lerp(168, 132, pile);
      const x = 1350 - n * gap - pile * 60 + (off ? -easeIn((T - BACK) / 1.5) * 320 : 0), bump = clamp((T - LOST - n * .05) / .32);
      if (!n && !still) map(x + 112, 640 - hop(T, 34), 150, { turn: (off ? .12 : Math.PI - .12) + sway(T, .05) }); // the map is behind the one who has it, so it hides nobody
      stand(i, x, 712 + (n % 2) * 26, d, { up: still ? 0 : hop(T, 34, n % 2 ? .5 : 0), turn: still ? Math.sin(bump * Math.PI) * .22 : sway(T, .08, n * .5) + (off ? -.1 : .07), sq: still ? 1 - .16 * Math.sin(bump * Math.PI) : 1 });
    });
    for (let i = 0; i < 7; i++) { const x = ((i * 470 - s * 1.7) % 3290 + 3290) % 3290 - 500; fern(x, 985, .62 + noise(i) * .2, i % 2); }
    X.restore(); motes(T, 26);
    if (still || (T >= BACK && T < BACK + .2)) { const u = spring((T - LOST - .1) / .34) * (1 - easeIn((T - BACK) / .2)), r = spring((T - FLIP) / .5); dim(.35 * clamp(u)); if (u > 0) map(800, 370, 560 * u, { turn: Math.PI * (1 - clamp(r, 0, 1.2)) }); }
    const n = stars[hero].name || "Somebody"; word(`${n} has the map`, 800, 190, 116, T, WALK + .1, { to: LOST - .05, wide: 1300 });
    word("Upside down", 800, 850, 128, T, LOST + .3, { to: BACK - .02 }); word("Other way!", 800, 190, 140, T, BACK + .04, { turn: -.08 });
    flash(T - WALK, .22);
  }

  /* ---------- the swamp ---------- */
  const STEP = [170, 420, 670, 920, 1170, 1420], TOP = 672, GX = 1170; // the fifth stepping stone is somebody's hat
  function swamp(T) {
    const t = T - SWAMP, up = T < RISE ? 0 : spring((T - RISE) / .5), beat = (T - IN) / B, snap = T > LEAP + .12;
    X.save(); shake(T - RISE, 12); camera(lerp(800, 850, ease(t / 5)), 460, 1.02 + ease((T - HAT) / 1.2) * .1); put(PICS.swamp, 0, 0, W, H);
    for (let i = 0; i < 6; i++) ring(STEP[i], TOP + 48, 170, (T * .45 + i * .37) % 1);
    STEP.forEach((x, i) => { if (i === 4) return; const a = i % 2, w = a ? 224 : 200, p = PICS[a ? "stoneb" : "stonea"], h = w * p.height / p.width; X.save(); X.beginPath(); X.rect(x - 200, 0, 400, TOP + 56); X.clip(); put(p, x - w / 2, TOP - h * .1, w, h); X.restore(); });
    const gy = lerp(1010, 640, up) + (T > RISE ? Math.sin(T * 5) * 5 : 0), dip = T < HAT ? 0 : Math.exp(-(T - HAT) * 4) * Math.cos((T - HAT) * 18) * 14 + Math.sin(T * 24) * 3 * ease((T - at(26)) / .4);
    X.save(); X.beginPath(); X.rect(GX - 400, -200, 800, TOP + 264); X.clip();
    if (T < RISE) { const w = 220, p = PICS.hat, h = w * p.height / p.width; put(p, GX - w / 2, TOP - 4 + dip, w, h); } else gerald(snap && T < LEAP + .5, GX, gy, 640, Math.sin(T * 9) * .03); X.restore();
    ring(GX, TOP + 60, 260, (T - RISE) / .8); ring(GX, TOP + 60, 380, (T - RISE - .15) / .9); drops(GX, TOP + 40, 230, T - RISE);
    line.map((i, n) => [i, n]).reverse().forEach(([i, n]) => {
      const s = Math.min(beat, 25) - 21 - n, a = Math.floor(s), f = s - a, xs = (k) => (k < 0 ? STEP[0] + k * 250 : STEP[Math.min(5, k)]); if (s < -1) return;
      const j = beat >= 25 ? 0 : clamp((f - .3) / .7), x = lerp(xs(a), xs(a + 1), j), high = Math.sin(j * Math.PI) * 120, land = clamp((f < .3 ? f : 1) / .3), sq = beat < 25 && f < .3 ? 1 - .15 * Math.sin(land * Math.PI) : 1, v = T - LEAP - n * .05, d = 128;
      if (v > 0) { const p = v / .75; if (p < 1.3) chip(i, x + (n % 2 ? -1 : 1) * p * (n ? 380 : 260), TOP - 64 - (n ? 0 : up * 330) - Math.sin(clamp(p) * 2.2) * 620, d, { turn: p * 7 * (n % 2 ? -1 : 1) }); return; }
      const lift = n ? 0 : up * 330, scared = T > RISE ? Math.sin(T * 60 + n) * 4 : 0; stand(i, x + scared, TOP + (n ? 10 : 12 + dip), d, { up: high + lift, turn: j ? Math.sin(j * Math.PI) * .25 : 0, sq, a: n || !up ? .3 : 0 });
    });
    X.restore(); motes(T, 20, "210,255,200");
    word("Mind the stepping stones", 800, 190, 108, T, SWAMP + .1, { to: HAT - .02 }); word("That one has a hat", 800, 190, 124, T, HAT + .16, { to: RISE - .02 }); word("Gerald!", 520, 250, 190, T, RISE + .04, { turn: -.1 });
    flash(t, .2);
  }

  /* ---------- the leaves, and what is behind them ---------- */
  /** shut = 1 when the leaves cover the picture, 0 when they are off it. */
  function leaves(shut, T) { if (shut <= 0) return; for (const s of [-1, 1]) for (const [k, dy, z] of [[0, -170, 1], [1, 130, .92]]) { X.save(); X.translate(800, 450 + dy * .5); X.scale(-s, 1); X.translate(-lerp(1750, 860, shut) - k * 30, 0); X.rotate(Math.sin(T * 7 + k + s) * .02 * shut); put(PICS.leaves, 0, -640 * z, 1180 * z, 1280 * z); X.restore(); } }
  function gorge(x, y, zoom, broken = false) { camera(x, y, zoom); put(PICS.whole, -215, -180, 2030, 1260); if (broken) put(PICS.brokenl, 130, 220, 615, 580); }
  const rays = (T, a) => { X.save(); X.globalCompositeOperation = "lighter"; X.translate(800, 60); X.rotate(T * .12); for (let i = 0; i < 14; i++) { X.rotate(Math.PI / 7); const g = X.createLinearGradient(0, 0, 760, 0); g.addColorStop(0, `rgba(255,206,90,${a})`); g.addColorStop(1, "rgba(255,190,70,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(0, 0); X.lineTo(760, -52); X.lineTo(760, 52); X.fill(); } X.restore(); };
  function reveal(T) {
    const t = T - REVEAL, k = ease(t / 3.6); X.save(); gorge(800, lerp(420, 215, k), lerp(1.02, 1.9, k)); rays(T, .32); X.restore(); leaves(1 - ease(t / .9), T);
    line.forEach((i, n) => { const x = 170 + n * 180, u = spring((t - .5 - n * .04) / .4) * (1 - easeIn((T - at(38)) / B)); if (u > 0) chip(i, x, lerp(1080, 806, u) - hop(T, 22, n % 2 ? .5 : 0), 176, { turn: sway(T, .07, n * .5) }); });
    word("The Golden Popcorn!", 800, 620, 138, T, at(33), { to: at(38.4) }); flash(t, .3);
  }

  /* ---------- the bridges ---------- */
  const PATH = [[291, 930, 128], [352, 770, 104], [394, 662, 86], [470, 566, 68], [533, 484, 55], [600, 370, 42], [652, 262, 30]], along = (t, side) => { const s = clamp(t) * (PATH.length - 1), i = Math.min(PATH.length - 2, Math.floor(s)), f = s - i, [x, y, d] = PATH[i].map((v, k) => lerp(v, PATH[i + 1][k], f)); return [side ? 1600 - x : x, y, d]; };
  const left = [rest[0], rest[2], rest[4], rest[5]], right = [hero, rest[1], rest[3], rest[6]], SPOT = [[150, 806], [300, 876], [450, 806], [600, 884]];
  function bridges(T) {
    const t = T - BRIDGES, u = spring((t - .1) / .4) * (1 - easeIn((T - CHOOSE + .2) / .25)); X.save(); shake(T - CHOOSE, 7); gorge(800, 450, 1.01 + t * .006); rays(T, .12);
    [left, right].forEach((g, side) => g.map((i, n) => [i, n]).sort((a, b) => SPOT[a[1]][1] - SPOT[b[1]][1]).forEach(([i, n]) => { const [x, foot] = SPOT[n], c = Math.floor((T - IN) / B), look = T > CHOOSE ? (c % 2 ? .2 : -.2) : 0; stand(i, side ? 1600 - x : x, foot, 142, { up: hop(T, 18, n % 2 ? .5 : 0), turn: look + sway(T, .04, n * .5) }); })); X.restore();
    if (u > 0) { dim(.45 * clamp(u)); const z = ease((T - at(40)) / .8), k = lerp(640, 1120, z), w = k * PICS.map.width / PICS.map.height; map(800 - (.775 - .5) * w * z, lerp(1200, 400, u) + (.5 - .46) * k * z, k, { fork: clamp((T - at(41)) / (B * 1.4)), turn: -.02 * (1 - z) }); }
    word("Two bridges...", 800, 850, 124, T, BRIDGES + .1, { to: at(41) - .02 }); word("The map doesn’t say which", 800, 850, 108, T, at(41), { to: CHOOSE - .02 });
    word("One will hold", 800, 330, 128, T, CHOOSE, { to: at(45) - .02 }); word("One won’t", 800, 330, 150, T, at(45), { turn: -.08 }); flash(t, .2);
  }
  function run(T) {
    const t = T - RUN, fall = T - SNAP; X.save(); shake(t, 10); shake(fall, 26); gorge(800, lerp(450, 400, ease(t / 3)), 1.01 + ease(t / 3) * .1, fall > 0); rays(T, .2);
    if (fall > 0 && fall < 1) for (let i = 0; i < 9; i++) { const h = PICS.midl.height / 9; X.save(); X.globalAlpha = clamp((1 - fall) * 2); X.translate(485 + (noise(i) - .5) * 90 * fall, 285 + i * 36.1 + 18 + 620 * fall * fall * (.8 + noise(i + 3) * .5)); X.rotate((noise(i + 6) - .5) * 2 * fall); put(PICS.midl, 0, i * h, PICS.midl.width, h, -205, -18, 410, 37); X.restore(); }
    [left, right].forEach((g, side) => g.map((i, n) => [i, n]).reverse().forEach(([i, n]) => {
      const go = (T) => clamp((T - RUN - n * .3) / 3.5) * .9 + .03, wob = side || T < at(51) ? 0 : Math.sin(T * 50) * 4, [x, y, d] = along(go(side ? T : Math.min(T, SNAP)), side), zig = [-.4, .42, -.36, .4][n] * d;
      if (!side && fall > .12 + n * .05) { const v = fall - .12 - n * .05; chip(i, x + zig + (740 - x) * v * .5, y - d * .5 - 130 * v + 760 * v * v, d, { turn: v * 6 * (n % 2 ? 1 : -1) }); return; }
      stand(i, x + zig + wob, y, d, { up: !side && fall > 0 ? 0 : Math.abs(Math.sin((T * 2.6 + n * .37) * Math.PI)) * d * .32, turn: Math.sin((T * 2.6 + n * .37) * Math.PI) * .12 });
    })); X.restore();
    word("Run!", 800, 330, 220, T, RUN, { to: at(49) - .02 }); word("First one there keeps it", 800, 850, 112, T, at(49), { to: SNAP - .04 }); word("Wrong bridge!", 800, 850, 136, T, SNAP + .1, { turn: -.08 }); flash(t, .2);
  }
  function jaws(T) {
    const t = T - JAWS, k = ease(t / 1.9); X.save(); gorge(800, 690, lerp(2, 2.25, k)); X.restore(); dim(.12, "0,40,50");
    const gy = lerp(1150, 640, spring(t / .4)) + Math.sin(T * 6) * 6; gerald(true, 800, gy, 1010, Math.sin(T * 4) * .03);
    X.save(); X.beginPath(); X.rect(0, -400, W, gy + 330); X.clip(); left.forEach((i, n) => { const p = (t - .12 - n * .3) / .66; if (p < 0 || p > 1) return; chip(i, lerp([420, 1180, 560, 1010][n], 830, p), lerp(-160, gy + 90, p ** 1.6), lerp(290, 150, p), { turn: p * 8 * (n % 2 ? 1 : -1) }); }); X.restore();
    word("Dinner is served", 800, 150, 120, T, JAWS + .1); flash(t, .16);
  }
  function title(T) {
    const t = T - BITE, l = spring((t - .1) / .4); X.save(); shake(t, 22); gorge(800, 440, 1.04 - .02 * ease(t / 3)); rays(T, .2); dim(.38, "12,20,14");
    for (let i = 0; i < 26; i++) { const p = (t * (.38 + noise(i) * .3) + noise(i + 3)) % 1, s = 26 + noise(i + 7) * 30; X.save(); X.globalAlpha = clamp(t * 3); X.translate(noise(i + 11) * W, p * 1040 - 70); X.rotate(t * (noise(i) - .5) * 6); put(PICS.kernel, -s / 2, -s / 2, s, s * PICS.kernel.height / PICS.kernel.width); X.restore(); }
    line.forEach((i, n) => { const m = n < 4 ? n : n + 2, x = 92 + m * 157.5, u = spring((t - .2 - n * .04) / .4); if (u > 0) chip(i, x, lerp(1080, 800, u) - Math.abs(Math.sin(t * 5 + n)) * 16, 140, { turn: Math.sin(t * 5 + n) * .06 }); });
    const chew = t < 1.3 ? Math.sin(t * 24) * .03 * (1 - t / 1.3) : 0; gerald(false, 800, lerp(640, 700, easeOut(t / .4)), lerp(1010, 520, easeOut(t / .4)), chew);
    if (l > 0) { const w = 1060 * l; X.globalAlpha = clamp((t - .1) / .1); put(PICS.logo, 800 - w / 2, 262 - w * .28, w, w * .5625); X.globalAlpha = 1; } X.restore();
    flash(t, .28); if (T > 30.6) dim(ease((T - 30.6) / .5), "0,40,30");
  }

  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high";
    if (T < WALK) opening(T); else if (T < SWAMP) walk(T); else if (T < REVEAL) { swamp(T); leaves(ease((T - SHUT) / (REVEAL - SHUT - .06)), T); }
    else if (T < BRIDGES) reveal(T); else if (T < RUN) bridges(T); else if (T < JAWS) run(T); else if (T < BITE) jaws(T); else title(T);
  };
}
