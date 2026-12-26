// Wordsmith's winner film (Kevin's pick "Spell It Out", 2026-12-26): the spotlight looks for the winner, the bag tips out golden letters, and the winner's own name crashes down
// on the beats where the song would spell. Then everybody dances round them on the board. No talking and no story. It stars whoever is playing; everybody with the top score is in the name.
// lib/film.js plays it, lib/wsfilm.js has the intro film and what both draw with, tools/sounds/spellwin.py makes the song.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/wordsmith/film.mjs, "win"). That copy says WINNER in place of a name.
import { castOf } from "./film.js";
import { SPELL_FILM, PICS, SHELF, W, H, kit, clamp, lerp, easeOut, easeIn, ease, spring, noise, B, beat } from "./wsfilm.js";
import { VAL } from "./wordsmith.js";

const LEN = 18.4, { sin, cos, abs, PI, floor, min, max } = Math;
/** The letters of the winners' names, ready for tiles: capitals without accents. A very long name is cut to the first name, and a crowd of winners to their first letters. */
export function spelling(names) {
  const clean = (n) => String(n).normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().replace(/[^\p{L}\p{N} ]/gu, "").trim().replace(/ +/g, " "), short = (n, most) => (n.length > most ? n.split(" ")[0].slice(0, most) : n);
  let l = names.map(clean).filter(Boolean); if (!l.length) return "WINNER"; if (l.length === 1 && l[0] === "YOU") return "YOU WIN";
  l = l.map((n) => short(n, 14)); const all = l.join("&"); return l.length > 1 && [...all].length > 18 ? l.map((n) => [...n][0]).join("&") : all;
}
/** best = everybody with the top score. */
export const nameFilm = (best) => ({ label: "The winner's film", song: "spellwin", length: LEN, video: "/brand/wordsmith/film/win.mp4", busy: 13.4, load: SPELL_FILM.load,
  make: async (ctx, players) => named(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), best.map((p) => p.name)) });

export function named(X, stars, names) {
  const K = kit(X, stars), { eyes, at, look, shake, room, flash, shadow, chip, tile, beams, footlights, confetti, rays, squares, hop, sway, glow, hang, shelf, partners } = K, all = [...stars.keys()], P = eyes.stage;
  const champs = clamp(names.length, 1, 8), winners = all.slice(0, champs), gang = all.slice(champs);
  const star = (i, x, z, d, up = 0, o) => { const [a, b, k] = P(x, 0, z), [c, e] = P(x, up, z); shadow(a, b, d * k * .42 * (1 - min(.6, up * .16))); chip(i, c, e, d * k, o); };

  // the name, laid out: each letter's place along the shelf in tiles, and which beat it lands on
  const text = [...spelling(names)], NAME = []; let len = 0; for (const l of text) { if (l === " ") { len += .5; continue; } NAME.push({ l, x: len }); len += 1.04; } len -= 1.04; for (const t of NAME) t.x -= len / 2;
  const n = NAME.length, big = min(2.5, 17.6 / (len + 1)), FROM = 15, step = n <= 4 ? 2 : n <= 8 ? 1 : 8 / n; NAME.forEach((t, i) => (t.at = beat(FROM + i * step))); const DONE = NAME[n - 1].at;
  const gold = (l) => ({ skin: "gold", value: VAL[l] ?? "" }), home = winners.map((_, k) => ((k + .5) / champs - .5) * (len + 1) * min(1, champs > 1 ? .9 : 1)); // where each winner stands on the name

  /* ---------- 0 to 5: who is it going to be? ---------- */
  const SPOTS = [[-5.2, 2.4], [-1.75, 2.8], [1.75, 2.8], [5.2, 2.4], [-6.9, .5], [6.9, .5], [-3.5, .9], [3.5, .9]], HUNT = [4, 1, 5, 2, 6, 3, 7], FOUND = beat(7);
  const place = all.map((i) => SPOTS[[2, 0, 3, 4, 5, 6, 7, 1][i]]), dim = (a) => { X.fillStyle = `rgba(6,14,38,${a})`; X.fillRect(-300, -300, W + 600, H + 600); };
  function hunt(T) {
    const f = T - FOUND, out = ease(f / .35), px = (i) => lerp(place[i][0], (i - (champs - 1) / 2) * min(2.4, 11 / champs), out), pz = (i) => lerp(place[i][1], champs > 4 ? 2.6 : 3.4, out), jump = sin(clamp(f / .5) * PI) * 2.4;
    look(lerp(800, P(champs > 1 ? 0 : px(0), 0, 2)[0], out), lerp(450, 520, out), lerp(1.06, champs > 3 ? 1.2 : 1.5, ease((f + .1) / .4))); shake(f - .45, 14); room("stage"); footlights(T);
    // the light jumps from face to face, a beat each, and stops on the winner
    const seekers = all.filter((i) => i >= champs), s = floor(T / B), pick = (k) => (seekers.length ? seekers[HUNT[(k + 7) % 7] % seekers.length] : k % all.length), u = ease((T / B - s) / .4), a = pick(s - 1), b = f > -B ? 0 : pick(s), lx = lerp(place[a][0], place[b][0], u), lz = lerp(place[a][1], place[b][1], u);
    const person = (i) => star(i, i < champs ? px(i) : place[i][0], i < champs ? pz(i) : place[i][1], 1.55 * (i < champs ? lerp(1, champs > 4 ? 1.05 : 1.35, out) : 1), (i < champs && f > 0 ? jump : 0) + hop(T, 0, .36), { turn: i < champs && f > 0 && f < .5 ? f / .5 * 2 * PI : sway(T, i % 2) * .13 });
    const back = all.slice().sort((a, b) => place[a][1] - place[b][1]);
    if (f < 0) { // dark, but for the light
      back.forEach(person); const [x, y, k] = P(lx, 0, lz), r = 1.75 * k, cy = y - k; X.save(); X.beginPath(); X.rect(-300, -300, W + 600, H + 600); X.moveTo(x + r, cy); X.arc(x, cy, r, 0, 2 * PI, true); X.fillStyle = "rgba(6,14,38,.72)"; X.fill(); X.restore();
      X.save(); X.globalCompositeOperation = "lighter"; const g = X.createLinearGradient(0, -100, 0, cy); g.addColorStop(0, "rgba(255,240,190,.3)"); g.addColorStop(1, "rgba(255,240,190,.05)"); X.fillStyle = g; X.beginPath(); X.moveTo(780, -200); X.lineTo(820, -200); X.lineTo(x + r, cy); X.lineTo(x - r, cy); X.fill(); X.restore(); glow(x, cy, r * 1.2, "255,236,170", .22);
    } else { beams(T, .34); back.filter((i) => i >= champs).forEach(person); dim(.24); rays(T, ...P(champs > 1 ? 0 : px(0), 1, 2).slice(0, 2), "255,214,120", .42 * out); winners.forEach(person); confetti(T, 60, clamp(f / .3)); }
  }

  /* ---------- 5 to 7.1: golden letters out of the bag, with the winner riding it ---------- */
  const SIDES = [[-9.6, -4], [9.6, -4], [-9.9, 0], [9.9, 0], [-10.2, 4.2], [10.2, 4.2], [-12.6, -1.6], [12.6, -1.6]];
  function pour(T) {
    const t = T - 5, Q = eyes.table, bx = 800 + sin(t * 3.4) * 230 * clamp(t / .4), by = lerp(-80, 345, spring(t / .45)) - easeIn((t - 1.75) / .4) * 900, sh = sin(T * 13); look(800, 460, lerp(1.04, 1.16, ease(t / 2))); room("table");
    all.filter((i) => i > 0).forEach((i, j) => { const [x, z] = SIDES[j], [a, b, k] = Q(x, -.4, z); shadow(a, b, 1.1 * k); chip(i, a, b - hop(T, i, .5) * k, 2.3 * k, { turn: sway(T, i) * .14 }); });
    for (let i = 0; i < 46; i++) { const s = 5.2 + i * .036, u = (T - s) / .5; if (u < 0) continue; const x0 = 800 + sin((s - 5) * 3.4) * 230, tx = x0 + (noise(i) - .5) * 760, ty = 600 + noise(i * 3) * 230, v = min(1, u), b = u > 1 ? exp1(u) : 0, w = 62, l = NAME[i % n].l, spin = u < 1 ? cos(u * 9 + i) : 1; tile(l, lerp(x0, tx, v), lerp(by + 150, ty, v * v) - sin(v * PI) * 60 - b * 26, w * lerp(.8, 1, v), { turn: (noise(i * 5) - .5) * 1.5 + (1 - v) * 5, sy: max(.18, abs(spin)), ...gold(l) }); }
    if (by > -600) { const bw = 310; at(bx, by, () => { X.drawImage(PICS.bag, -bw / 2, -bw / 2, bw, bw * PICS.bag.height / PICS.bag.width); chip(0, 0, -bw / 2 + 30, 140, { turn: sh * .16 }); }, { turn: sh * .1 }); }
    confetti(T, 30);
  }
  const exp1 = (u) => abs(sin((u - 1) * 7)) * Math.exp(-(u - 1) * 4);

  /* ---------- 7.1 to 11.5, and from 14.8: the name ---------- */
  const GANG = [[-5, 2.4], [5, 2.4], [-1.7, 2.8], [1.7, 2.8], [-7.6, .9], [7.6, .9], [-3.4, .8]];
  /** end: the last scene, with everything at once. */
  function name(T, end) {
    const last = max(0, NAME.findLastIndex((t) => T > t.at - .2)), hit = NAME[last].at, wide = end ? 1 : ease((T - DONE - .1) / .3), zoom = min(1.9, 11 / (big * 3.2)), mid = lerp(P(NAME[last].x * big, 0, -3.6)[0], 800, wide), t = T - beat(31), shout = beat(32.2);
    if (end) look(800, 430, 1.04 + .03 * sin(t * 2)); else look(mid, lerp(big < 1.8 ? 400 : 330, 430, wide), lerp(zoom, 1.05, wide)); if (!end) shake(T - hit, last === n - 1 ? 26 : 15); else shake(T - shout, 18);
    room("stage"); if (end || T > DONE) rays(T, 800, 300, "255,214,120", .4 * (end ? 1 : clamp((T - DONE) / .3))); beams(T, end ? .4 : .28); footlights(T);
    NAME.forEach((q, i) => { const w = T - q.at, wave = end ? sin(clamp((T - shout - i * .035) / .4) * PI) * .9 + hop(T, i, .12) : T > DONE + .1 ? hop(T, i, .16) : 0; hang(q.l, q.x * big, big, end ? 9 : w, { up: wave, turn: (i % 2 ? 1 : -1) * .035, ...gold(q.l) }); });
    shelf();
    winners.forEach((i) => { const L = last - i, prev = L > 0 ? NAME[L - 1].x * big : -9.5; // they skip along on top as it grows, and end in the middle of it
      const d = min(champs > 1 ? 1.5 : 1.75, (len + 1) * big / champs * .95), rest = home[i] * big; let x = rest, up = 0, turn = sway(T, i) * .14;
      if (!end && T < DONE + .6) { const go = clamp((T - hit) / .24), from = prev, back = clamp((T - DONE - .22) / .3); x = lerp(lerp(from, NAME[max(0, L)].x * big, ease(go)), rest, ease(back)); up = sin(go * PI) * .9 + sin(back * PI) * 1.1; turn = back > 0 ? back * 2 * PI : go < 1 ? go * .8 : 0; if (L < 0 && back <= 0 || T < NAME[0].at) return; }
      const jump = end ? sin(clamp((T - shout) / .55) * PI) * 1.7 : 0; if (end && T > shout) turn += clamp((T - shout) / .55) * 2 * PI; const [a, b, k] = P(x, SHELF + big - .03 + up + jump + (T > DONE + .5 ? hop(T, 0, .25) : 0), -3.6); chip(i, a, b, d * k, { turn });
    });
    gang.slice(0, 7).map((i, j) => [i, ...GANG[gang.length === 1 ? 2 : j]]).sort((a, b) => a[2] - b[2]).forEach(([i, x, z]) => { const m = gang.length === 1 ? 0 : x, bump = end ? sin(clamp((T - shout - .1) / .5) * PI) * 1.6 : T > hit ? sin(clamp((T - hit) / .3) * PI) * .5 : 0; star(i, m, z, 1.5, max(bump, hop(T, 0, .36)), { turn: sway(T, i % 2) * .14 }); });
    if (end || T > DONE) confetti(T, end ? 120 : 70, end ? 1 : clamp((T - DONE) / .3)); if (end && T > shout) glow(800, 300, 620, "255,226,150", .4 * Math.exp(-(T - shout) * 4));
  }

  /* ---------- 11.5 to 14.8: everybody on the board ---------- */
  function party(T) {
    const t = T - beat(24), Q = eyes.dance, w = min(1.75, 15.4 / (len + 1)); X.translate(W / 2, H / 2); X.rotate(sin(t * 1.1) * .035); X.translate(-W / 2, -H / 2); look(800 + sin(t * 1.4) * 60, 470, lerp(1.22, 1.1, ease(t / 3))); room("dance"); squares(T, .36); beams(T, .44, [[150, .42], [1450, -.42], [560, .1], [1040, -.1]]);
    NAME.forEach((q, i) => { const j = clamp((t - 1.6 - i * .05) / .36), [x, y, k] = Q(q.x * w, 3.6 + hop(T, i, .45), -8.5); tile(q.l, x, y, w * k, { turn: sway(T, i) * .09 + ease(j) * 2 * PI, ...gold(q.l) }); });
    // the winners in the middle, each on their own first letter, spinning on every fourth beat
    const ped = champs > 2 ? 1.5 : 2.1, s = T / (4 * B), u = ease((s - floor(s)) / .3); partners(T, gang, winners.map((i) => { const a = i / champs * 2 * PI + T * .9, r = champs > 1 ? (champs > 4 ? 3.2 : 2.2) : 0; return [i, sin(a) * r, 1.4 + cos(a) * r * .8, ped + sin(u * PI) * 1.6 + hop(T, i, .3), (x, y, k) => tile(spelling(names.slice(i, i + 1))[0], x, y, ped * k, gold(""))]; }));
    confetti(T, 60);
  }

  /** The film T seconds in, on a canvas 16 to 9. */
  return function draw(T) {
    X.save(); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.fillStyle = "#0f2c58"; X.fillRect(0, 0, W, H); X.save(); const C = [5, 6.93, beat(24), beat(31)];
    if (T < C[0]) hunt(T); else if (T < C[1]) pour(T); else if (T < C[2]) name(T, false); else if (T < C[3]) party(T); else name(T, true);
    X.restore(); for (const c of [FOUND, ...C]) flash(T - c, .35); const out = max(1 - T / .15, (T - LEN + .3) / .3); if (out > 0) { X.fillStyle = `rgba(8,20,44,${clamp(out)})`; X.fillRect(0, 0, W, H); } X.restore();
  };
}
