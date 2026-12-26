// Odd One Out's winner's film, "Balloon Conga" (Kevin's pick 2026-12-26; "music and fun... Doesnt need much of a premise"): the winner ropes everybody together
// for a conga line in the sky, it limbos under a pole that two sharks are holding, the sharks join on behind, and it ends as a ring round the winner at sunset.
// It is the theme song as it is with light effects under it (tools/sounds/congafilm.py), so the times here are seconds into the song. A beat is B long and the first is at F.
// It is drawn with the intro film's own balloons, sea and sharks (director's win, lib/obfilm.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/odd-one-out/film.mjs ... win).
import { castOf } from "./film.js";
import { splash, foam, wake } from "./overboard.js";
import { TOUR_FILM, director } from "./obfilm.js";

const W = 1600, H = 900, LEN = 22.3, F = .078, B = .5831, GOLD = "#ffd76a", INK = "#04263f";
const ROPES = 2.55, KICK = 7.0, HEAVE = 9.48, LIMBO = 11.85, SHARKS = 14.12, RING = 16.4, CHEER = 18.72, LAST = 20.95;
/** best = the players who won. They lead the line. */
export const congaFilm = (best) => ({ label: "The winner's film", song: "balloonconga", length: LEN, video: "/brand/overboard/film/win.mp4", busy: 19, load: TOUR_FILM.load,
  make: async (ctx, players) => director(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), 0, (kit) => conga(kit, best.length || 1, !best.length)) });

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const beatAt = (n) => F + n * B;

/** won = how many of the stars won. nameless: no names in it, for the slow TVs' copy. */
export function conga(K, won, nameless = false) {
  const { X, q, stars, put, camera, shake, at, world, fly, crate, fin, shark, letters, speed } = K;
  won = min(won, stars.length - 1); const champs = [...stars.keys()].slice(0, won), rest = [...stars.keys()].slice(won), line = [...champs, ...rest], n = rest.length;
  const names = champs.map((i) => stars[i].name || "You"), cheer = nameless ? "WE HAVE A WINNER!" : (won === 1 ? (names[0] === "You" ? "You win!" : `${names[0]} wins!`) : won === 2 ? `${names[0]} & ${names[1]} win!` : "The winners!").toUpperCase();

  /** Big yellow words. wide = the most room they may take. */
  function shout(text, x, y, size, T, from, { to = 1e9, turn = 0, fill = GOLD, wide = 1460 } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.5, 1, spring(t / .24)); X.save(); letters(X, size, .02); size *= min(1, wide / X.measureText(text).width); letters(X, size, .02);
    X.globalAlpha = clamp(t / .05) * clamp((to - T) / .1); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.lineJoin = "round"; X.strokeStyle = "rgba(4,38,63,.35)"; X.lineWidth = size * .36; X.strokeText(text, 0, size * .06); X.strokeStyle = INK; X.lineWidth = size * .2; X.strokeText(text, 0, 2); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  /** Conga steps: left, right, left, and a big kick. off = how many beats late this one is. */
  function step(T, off = 0, kick = .36) {
    const b = (T - F) / B - off, m = floor(b), u = b - m, to = [-.1, .1, -.1, kick], a = to[((m - 1) % 4 + 4) % 4], z = to[(m % 4 + 4) % 4]; return { turn: lerp(a, z, spring(u / .45)), up: abs(sin(u * PI)) * 24 };
  }
  /** One balloon in the line: { i, x, y, h, turn, look, hop }. ends(): where the ropes tie on, left and right. */
  const one = (o) => fly(o.i, o.x, o.y, o.h, o);
  const end = (o, side) => { const lx = side * o.h * .118, ly = o.h * .375, a = o.turn || 0; return [o.x + lx * cos(a) - ly * sin(a), o.y - o.h * .45 + lx * sin(a) + ly * cos(a)]; };
  /** A rope. sag = how far the middle hangs. */
  function rope([x1, y1], [x2, y2], sag = 40, wide = 9) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + sag * 2; X.lineCap = "round"; for (const [c, w, d] of [["rgba(60,34,10,.75)", wide + 5, []], ["#e8c98c", wide, []], ["rgba(140,92,40,.75)", wide * .7, [3, 11]]]) { X.strokeStyle = c; X.lineWidth = w; X.setLineDash(d); X.beginPath(); X.moveTo(x1, y1); X.quadraticCurveTo(mx, my, x2, y2); X.stroke(); } X.setLineDash([]);
  }
  /** The whole line, the first in front, each tied to the next. */
  function chain(l, sag = 34, wide = 8) { for (let k = l.length - 1; k > 0; k--) { const [a, b] = l[k].x < l[k - 1].x ? [l[k], l[k - 1]] : [l[k - 1], l[k]]; rope(end(a, 1), end(b, -1), sag, wide); } for (let k = l.length - 1; k >= 0; k--) one(l[k]); }
  function confetti(t) { if (t < 0) return; const C = ["#ffd76a", "#ff5fa2", "#66e0ff", "#b98cff", "#fff", "#7be08a"]; for (let i = 0; i < 70; i++) { const v = 150 + noise(i + 4) * 170, y = -60 + ((noise(i) * 980 + t * v) % 1000), x = noise(i + 9) * 1700 - 50 + sin(t * 2 + i) * 30; X.save(); X.translate(x, y); X.rotate(t * 4 + i); X.scale(1, cos(t * 7 + i)); X.fillStyle = C[i % 6]; X.globalAlpha = clamp(t * 3); X.fillRect(-9, -6, 18, 12); X.restore(); } }
  const cloudsBy = (list, x, y) => list.map(([k, cx, cy, w, near = 1]) => [k, ((cx + x * near + w + 200) % 2300 + 2300) % 2300 - w - 200, cy + y * near, w]);

  /* ---------- 0: the winner fancies a dance ---------- */
  function start(T) {
    const z = ease(T / 2.3), back = rest.map((i, k) => { const s = step(T, k * .5, .1), l = k % 2; return { i, x: l ? 1130 + (k >> 1) * 170 : 470 - (k >> 1) * 150, y: 420 + (k * 83) % 210 + sin(T * 1.7 + k) * 8 - s.up * .3, h: 215 + (k % 3) * 24, turn: sin(T * 1.4 + k) * .04, look: (l ? -1 : 1) * .2 * z }; });
    camera(800, lerp(480, 450, z), lerp(1.12, 1, z)); world(690, [["a", -160, 120, 640], ["b", 1160, 250, 460], ["c", 620, 40, 560]], T * 14, T); fin(300 + T * 60, 770, 1, 1, T, 3); fin(1370 - T * 50, 800, 1.2, -1, T, 8); back.forEach(one);
    champs.forEach((i, k) => { const s = step(T, 0, .3), h = 640 * [1, 1, .8, .66, .56, .5, .45, .4][won]; one({ i, x: 800 + (k - (won - 1) / 2) * h * .52, y: 850 - (640 - h) * .4 - s.up, h, turn: s.turn * .8, look: s.turn * 1.4, hop: s.up * .5 }); }); shout("CONGA!", 1260, 115, 125, T, 1.22, { turn: .04 });
  }
  /* ---------- 2.55: "Chuck it over the side!"  A rope to everybody ---------- */
  const GAP = 560, THROW = Array.from({ length: 7 }, (_, k) => 2.68 + (k ? .3 + k * .59 : 0)); // when each one throws to the next
  function ropes(T) {
    const lead = min(7, max(0, ...THROW.map((t, k) => (T >= t ? k + ease((T - t - .1) / .46) : 0)))), cx = -lead * GAP - GAP * .2; world(860, cloudsBy([["a", 100, 90, 700, .5], ["b", 1100, 380, 460, .7], ["c", 1700, 160, 600, .5], ["a", 500, 560, 520, .8]], -cx * .5, 0), 0, T); camera(cx, 440, 1);
    const l = line.map((i, k) => { const s = step(T, k * .25, .2), got = k ? T - THROW[k - 1] - .4 : 9, me = T - (THROW[k] ?? 99), jerk = got > 0 ? exp(-got * 5) * sin(got * 22) * .22 : 0, aim = me > -.2 && me < .25 ? -.3 : 0; return { i, x: -k * GAP, y: 790 + (k % 2) * 34 - s.up * (got > 0 ? 1.2 : .3), h: 640, turn: (got > 0 ? s.turn : sin(T * 2 + k) * .03) + jerk + aim * .5, look: aim || (got > 0 ? s.turn : .2), hop: aim ? 14 : s.up * .4 }; });
    l.forEach((o, k) => { if (abs(o.x - cx) < 1300) one(o); }); l.forEach((o, k) => { const v = T - THROW[k]; if (!(v > 0) || k > 6) return; const u = clamp(v / .4), a = end(o, -1), b = end(l[k + 1], 1), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) - sin(u * PI) * 190; rope(u < 1 ? [x, y] : b, a, u < 1 ? 30 : 46, 12); if (u < 1) for (const [c, w] of [["rgba(60,34,10,.75)", 17], ["#e8c98c", 11]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.ellipse(x - 34, y, 40, 22, u * 5, 0, 7); X.stroke(); } });
    X.setTransform(q, 0, 0, q, 0, 0); shout("ALL ABOARD!", 800, 110, 150, T, 2.72, { turn: -.03 });
  }
  /* ---------- 7: one, two, three, kick ---------- */
  function kick(T) {
    const m = [12, 13, 14, 15].map(beatAt), hit = T - m[3]; camera(800, 450, 1 + (hit > 0 ? .07 * exp(-hit * 4) : 0)); shake(hit, 14); world(790, [["a", -160, 200, 640], ["b", 1160, 330, 460], ["c", 620, 60, 560]], T * 20, T);
    const l = line.map((i, k) => { const s = step(T, 0, .62), pop = hit > 0 ? sin(clamp(hit / .5) * PI) * 60 : 0; return { i, x: 1486 - k * 196, y: 640 + (k % 2) * 30 - s.up - pop, h: 330, turn: s.turn * (hit > 0 ? 1 : 1.3), look: s.turn, hop: s.up * .3 + pop * .2 }; }); chain(l, 26);
    if (hit > 0) line.forEach((_, k) => { const v = hit, x = l[k].x - 60 - v * 150, y = 570 - v * 520 + v * v * 1500; if (k % 2 === 0 && y < 860) crate(["Tofu", "Piano", "Socks", "Pluto"][k / 2], x, y, 120, -v * 6); if (k % 2 === 0 && y >= 860) splash(X, x + 40, 850, v - .72, .5, k + 1); });
    ["1", "2", "3"].forEach((w, k) => shout(w, 560 + k * 240, 135, 180, T, m[k], { to: m[3], fill: "#fff" })); shout("KICK!", 800, 145, 190, T, m[3], { turn: -.05 });
  }
  /* ---------- 9.48: "Heave, ho, up we go" ---------- */
  function heave(T) {
    const beats = [9.54, 10.14, 10.76, 11.28], up = beats.reduce((a, b) => a + easeOut((T - b) / .46), 0), last = T - (beats.findLast((b) => T >= b) ?? 9.54), pull = last < .45 ? sin(last / .45 * PI) : 0; const cl = (list) => list.map(([k, x, y, w]) => [k, x, ((y + up * 420 + 700) % 1900) - 700, w]);
    world(1300, cl([["a", -200, 100, 760], ["b", 1080, 420, 560], ["c", 400, 760, 700], ["a", 900, -260, 760], ["c", -160, -420, 700]]), 0, T); speed(up * .6, .16 + .26 * pull);
    chain(line.map((i, k) => { const p = k / 7, a = p * 6.6 - T * 2.4; return { i, x: 1420 - p * 1240 + cos(a) * 26, y: 470 + p * 330 + sin(a) * 120 - pull * 40, h: 300, turn: cos(a) * .2 + .08, look: cos(a) * .25, hop: pull * 12 }; }), 30);
    for (const [k, x, y, w] of cl([["b", -120, 1150, 640], ["c", 980, 1500, 760]])) { const i = K.PICS["cloud-" + k]; X.globalAlpha = .93; put(i, x, y, w, w * i.height / i.width); X.globalAlpha = 1; } // the line goes behind these
    shout("HEAVE!", 330, 120, 140, T, 9.54, { to: 10.12, turn: -.05 }); shout("HO!", 1270, 120, 140, T, 10.14, { to: 10.74, turn: .05 }); shout("UP WE GO!", 800, 120, 150, T, 10.76);
  }
  /* ---------- 11.85: "Don't you drop too low, low, low" ---------- */
  function limbo(T) {
    const t = T - LIMBO, lows = [12.98, 13.28, 13.58], down = lows.reduce((a, b) => a + easeOut((T - b) / .2), 0), bar = 425 + down * 26, sea = 560; camera(800, 470, 1.04 + down * .012); world(sea, [["a", -160, 120, 640], ["b", 1160, 60, 480], ["c", 560, 190, 560]], 0, T);
    for (const d of [-1, 1]) { const x = 800 + d * 470; X.save(); X.translate(x, 0); X.scale(-d, 1); shark(0, 800, 390, clamp(spring(t / .4)) * (.99 - down * .055), sin(T * PI / B) * .02); X.restore(); foam(X, x, 800, 140, 1.4, 6 + d, .9); }
    const by = bar - 24 + sin(T * PI / B) * 4; if (t > .1) { X.save(); X.lineCap = "round"; for (const [c, w, o] of [["rgba(4,38,63,.5)", 34, 6], ["#fff", 26, 0]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(400, by + o); X.lineTo(1200, by + o); X.stroke(); } X.strokeStyle = "#e8193c"; X.lineWidth = 26; X.lineCap = "butt"; X.setLineDash([44, 44]); X.beginPath(); X.moveTo(410, by); X.lineTo(1190, by); X.stroke(); X.restore(); }
    const l = line.map((i, k) => { const x = 1010 + t * 640 - k * 285, u = clamp(1 - abs(x - 800) / 470), under = ease(u * 1.7), s = step(T, k * .25, .2); return { i, x: x - under * 20, y: lerp(560, 712, under) + down * 8 - s.up * (1 - under), h: 270, turn: lerp(s.turn, -1.42, under), look: under * .5, hop: 0 }; });
    chain(l, 20, 7); l.forEach((o, k) => { if (abs(o.x - 800) < 330) foam(X, o.x - 60, 745, 70, .8, k + 3, .6); }); shout("HOW LOW CAN YOU GO?", 800, 110, 120, T, LIMBO + .05, { to: 12.94, turn: -.02 }); ["LOW", "LOW", "LOW!"].forEach((w, k) => shout(w, [330, 740, 1230][k], 125 + k * 12, 100 + k * 30, T, lows[k], { fill: k === 2 ? GOLD : "#fff", turn: .05 }));
  }
  /* ---------- 14.12: "...and you'll swim along": three more want to join in ---------- */
  function join(T) {
    const t = T - SHARKS, sea = 470; camera(800, 480, 1.02); world(sea, cloudsBy([["a", 100, 60, 600, .3], ["b", 1200, 110, 460, .3], ["c", 1900, 40, 560, .3]], -t * 700, 0), 0, T); speed(0, 0);
    const l = line.slice(-3).reverse().map((i, k) => { const s = step(T, k * .25, .3); return { i, x: 880 + k * 330 + sin(T * 2) * 12, y: 520 + (k % 2) * 20 - s.up, h: 400, turn: .1 + s.turn * .7, look: k ? s.turn : -.28 }; }); chain(l.slice().reverse(), 34, 9);
    let tie = end(l[0], -1); [[610, .25, 330], [340, .85, 290], [90, 1.42, 260]].forEach(([x, from, w], k) => { const v = t - from; if (v < 0) return; const u = ((v / (B * 2)) % 1), h = sin(u * PI), xx = x + sin(T * 3 + k) * 10, y = 800 - h * 210 * (v < B ? 1 : .8), a = lerp(.25, 1.35, u), hh = w * K.PICS.shark.height / K.PICS.shark.width; const mouth = [xx + sin(a) * hh * .86, y - cos(a) * hh * .86]; rope(mouth, tie, 24 + h * 10, 9);
      X.save(); X.beginPath(); X.rect(-300, -300, 2200, 300 + 812); X.clip(); at(xx, y, () => put(K.PICS.shark, -w / 2, -hh, w, hh), { turn: a }); X.restore(); foam(X, xx + 40, 806, 130, 1.4, k * 4 + 2, .9); splash(X, xx, 808, (v % (B * 2)) + .02, .8, k * 6 + 1); wake(X, xx - 40, 806, 330, k + 5, T); tie = [xx - 30, y - 30]; });
    shout("ROOM FOR THREE MORE!", 800, 118, 118, T, SHARKS + .3, { turn: -.02 });
  }
  /* ---------- 16.4: a ring round the winner, at sunset ---------- */
  function sunset(T) { X.save(); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(62,20,120,.55)"); g.addColorStop(.38, "rgba(255,70,120,.42)"); g.addColorStop(.62, "rgba(255,150,50,.42)"); g.addColorStop(1, "rgba(120,30,110,.38)"); X.fillStyle = g; X.fillRect(-300, -300, 2200, 1500); X.restore(); }
  const SPIN = (Math.round(.95 * (LAST - RING) * n / PI / 2 - .5) + .5) * PI * 2 / n / (LAST - RING); // it stops with nobody in front of the winner
  function ring(T) {
    const t = T - RING, big = T >= CHEER, open = easeOut(t / .9), z = big ? lerp(1.12, 1.02, ease((T - CHEER) / 2)) : lerp(.92, 1.04, ease(t / 2.2)), stop = T - LAST; X.save(); shake(T - CHEER, 10); shake(stop, 16); camera(800, big ? 440 : 470, z); world(620, [["a", -260, 150, 640], ["b", 1260, 190, 480], ["c", 560, 60, 560]], T * 9, T); sunset(T);
    const turn = min(t, LAST - RING) * SPIN, l = rest.map((i, k) => { const a = k / n * PI * 2 + turn + PI / 2, d = sin(a), s = step(T, 0, .4); return { i, d, k, x: 800 + cos(a) * lerp(1500, 640, open), y: 560 + d * 115 - s.up * 1.3 - (stop > 0 ? sin(clamp(stop / .5) * PI) * 50 : 0), h: 250 + d * 60, turn: s.turn * .8 + (stop > 0 ? .3 * exp(-stop * 3) : 0), look: s.turn }; });
    const draw = (front) => { l.forEach((o, k) => { const p = l[(k + 1) % n]; if (n > 2 && (o.d + p.d > 0) === front && abs(o.x - p.x) > 60) { const [a, b] = o.x < p.x ? [o, p] : [p, o]; rope(end(a, 1), end(b, -1), 22, 6); } }); l.filter((o) => (o.d > 0) === front).sort((a, b) => a.d - b.d).forEach(one); };
    draw(false); const h = 590 * [1, 1, .8, .64, .54, .47, .42, .38][won], s = step(T, 0, .3), hop = stop > 0 ? sin(clamp(stop / .5) * PI) * 40 : 0; champs.forEach((i, k) => one({ i, x: 800 + (k - (won - 1) / 2) * h * .5, y: 668 - (590 - h) * .3 - s.up * 1.2 - hop, h, turn: s.turn * .7, look: s.turn * 1.3, hop: s.up * .6 })); draw(true);
    [[300, 0, 230], [1300, 1, 230], [560, 2, 200], [1040, 3, 200]].forEach(([x, k, w]) => { const b = (T - F) / B - k * .5, v = (b % 2) * B, from = F + (floor(b / 2) * 2 + k * .5) * B; if (from < RING - .05 + k * .1 || stop > 0) return; const u = v / (B * 1.7), up = u < 1 ? sin(u * PI) : 0; if (up > 0) shark(x, 880, w, up * .92, (x < 800 ? 1 : -1) * lerp(-.1, .25, u)); splash(X, x, 878, v + .02, .7, k * 9 + from); foam(X, x, 880, 100, 1.1, k + 1, .8); });
    if (stop > 0) for (const d of [-1, 1]) { shark(800 + d * 560, 885, 330, easeOut(stop / .3) * .98, -d * .1); splash(X, 800 + d * 560, 880, stop, 1.2, 4 + d); foam(X, 800 + d * 560, 885, 170, 1.5, 6 + d, .9); }
    X.restore(); confetti(T - CHEER + .1); shout(cheer, 800, 104, 150, T, CHEER, { turn: -.02 }); 
  }

  const SCENES = [[0, start], [ROPES, ropes], [KICK, kick], [HEAVE, heave], [LIMBO, limbo], [SHARKS, join], [RING, ring]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#4f97de"; X.fillRect(0, 0, W, H); X.save(); SCENES.findLast(([a]) => T >= a - 1e-6)?.[1](T); X.restore(); };
}
