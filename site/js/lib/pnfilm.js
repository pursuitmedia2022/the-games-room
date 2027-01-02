// Phony's intro film: 12.5 seconds and nobody talks (Kevin 2026-12-26: "Give phony one as well. You decide"). A guest turns up at the masked ball in joke glasses and a rubber nose. Everybody in their
// fine feathers closes in on him: "Phony! Phony! Phony! Phony!" He owns up. Then their masks slip, and every one of them is wearing the same joke glasses underneath.
// The song is the last chorus of Everybody's Lovely. lib/film.js plays it, the sound is tools/sounds/shortintros.py jokeglasses, the ballroom and the masks are lib/pnwinfilm.js.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/phony/film.mjs) and its still (tools/films/stills.py).
import { castOf } from "./film.js";
import { ballroom, loadBall } from "./pnwinfilm.js";

const { sin, cos, abs, PI, max, exp } = Math;
const C = 3.3, IN = 18.15, B = 60 / 117.6, at = (sung) => C + sung - IN, END = at(27.4); // the chorus starts C seconds in
const CRY = [18.24, 19.34, 20.34, 21.3].map(at), OWNS = at(21.72), SLIP = at(22.5), HIT = at(25.3);
export const GLASSES_FILM = { label: "Phony intro film", song: "jokeglasses", length: END, video: "/brand/phony/film/intro.mp4", busy: 8.6, load: loadBall, make: async (ctx, players) => glasses(ctx, await castOf(players, ["shock", "flat", "sly"])) };

const clamp = (v, a = 0, b = 1) => max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };

export function glasses(X, stars) {
  const q = X.canvas.width / 1600, { camera, shake, fill, flash, scene, hall, at: spot, loose, guest, own, beam, twinkle, feathers, logo } = ballroom(X, stars);
  const beat = (T) => (T - C + IN - .44) / B, hop = (T, high, off = 0) => abs(sin((beat(T) + off) * PI)) * high, sway = (T, much, off = 0) => sin((beat(T) / 2 + off) * PI * 2) * much;
  /** A guest with a look on their face. */
  const face = (i, mood, ...a) => { const c = stars[i].chip; stars[i].chip = stars[i][mood] || c; guest(i, ...a); stars[i].chip = c; };
  const HERO = 0, POSH = [1, 2, 3, 4, 5, 6, 7], FOOT = 790;
  // where the seven stand once they have stopped dancing, from the back to the front: across, height of the floor, size
  const STAND = [[620, 660, 150], [980, 660, 150], [455, 720, 175], [1145, 720, 175], [300, 800, 205], [1300, 800, 205], [800, 610, 135]];
  const wobble = (t, much, speed = 30, die = 7) => (t < 0 ? 0 : much * exp(-t * die) * sin(t * speed));

  /** The dance goes round, and stops. Somebody new is here. */
  function arrive(T) {
    const stop = 1.75, k = ease((T - stop) / .4), v = Math.min(T, stop) * .9; scene(() => { camera(800, 520, lerp(1.04, 1.22, ease((T - 1.9) / 1.2))); hall();
      const l = POSH.map((i, n) => { const a = n / 7 * 2 * PI + v, [dx, dy, s] = spot(sin(a) * 4.9, cos(a) * -1.7 - .2), [sx, sy, sd] = STAND[[6, 0, 1, 2, 3, 4, 5][n]]; return [i, lerp(dx, sx, k), lerp(dy, sy, k), lerp(s * 1.55, sd, k), n]; });
      l.sort((a, b) => a[2] - b[2]).forEach(([i, x, y, d, n]) => { const t = T - stop - n * .05, side = x < 800 ? 1 : -1; guest(i, x, y, d, { mask: own(i), up: T < stop ? abs(sin(T * 5.2 + n)) * 22 : 0, turn: T < stop ? sin(T * 2.6 + n) * .13 : side * .1 * spring(t / .2) }); });
      const walk = clamp((T - .75) / 1.45), step = walk * 7, x = lerp(1760, 800, walk), g = T - 2.45; guest(HERO, x, FOOT, 235, { mask: "jokenose", up: walk < 1 ? abs(sin(step * PI)) * 26 : 0, turn: walk < 1 ? -.05 + sin(step * PI) * .07 : wobble(g, .1, 24, 5), tilt: g > 0 ? wobble(g, .3, 20, 4) + .16 * ease(g / .2) : 0, lift: g > 0 ? -.05 * ease(g / .2) : 0 }); }); // the moustache slips
  }
  /** "Phony! Phony! Phony! Phony!" One step nearer each time. */
  function close(T) {
    let n = 0; while (n < 3 && T >= CRY[n + 1]) n++; const t = T - CRY[n], k = n + spring(t / .2); scene(() => { shake(t, 16); camera(800, 640, lerp(1.12, 1.62, k / 4) + .08 * exp(-t * 7)); hall(); fill("#141a5c", .16 + .09 * n); beam(800, 830, 420, .5);
      STAND.map((p, m) => [p, POSH[m]]).sort((a, b) => a[0][1] - b[0][1]).filter(([p]) => p[1] <= FOOT).forEach(([p, i]) => posh(p, i)); face(HERO, n > 1 ? "shock" : "flat", 800, FOOT, 235, { mask: "jokenose", sy: 1 - .035 * k, sx: 1 + .02 * k, turn: sin(T * 47) * .012 * k, tilt: .16 + .05 * k, lift: -.05 - .012 * k }); STAND.map((p, m) => [p, POSH[m]]).filter(([p]) => p[1] > FOOT).forEach(([p, i]) => posh(p, i));
      function posh([x, y, d], i) { const near = k * .085, px = lerp(x, 800, x === 800 ? 0 : near); guest(i, px, y, d * (1 + .05 * k), { mask: own(i), up: 46 * sin(clamp(t / .24) * PI), turn: (x === 800 ? 0 : x < 800 ? 1 : -1) * (.1 + .05 * k) }); } });
    flash(t, .1);
  }
  /** All right, all right. He takes them off. And then somebody's mask slips. And somebody else's. */
  function own_up(T) {
    const t = T - OWNS, off = clamp(t / .5), caught = T - SLIP - 1.55; scene(() => { camera(800, 620, lerp(1.6, 1.36, ease((T - SLIP + .3) / .5))); hall(); fill("#141a5c", .4 * (1 - ease((T - SLIP) / .8)));
      const order = [2, 5, 0, 3, 6, 1, 4], list = STAND.map((p, m) => [p, POSH[m], SLIP + order[m] * .17]).sort((a, b) => a[0][1] - b[0][1]), draw = ([[x, y, d], i, from]) => { const u = T - from, side = x < 800 ? 1 : -1, px = lerp(x, 800, x === 800 ? 0 : .3 * (1 - ease((T - SLIP) / .5))), fall = clamp(u / .55);
        face(i, u > .12 ? "shock" : null, px, y, d * lerp(1.2, 1, ease((T - SLIP) / .5)), { mask: u > 0 ? "jokenose" : own(i), up: u > 0 ? 40 * sin(clamp(u / .25) * PI) : 0, turn: side * .1 * (1 - ease(u / .3)) + wobble(u, .12) }); if (u > 0 && fall < 1) loose(own(i), px + side * -120 * fall, y - d * .5 - sin(fall * PI) * 70 + fall * fall * (d * .75), d, -side * fall * 2.4); };
      list.filter(([p]) => p[1] <= FOOT).forEach(draw); face(HERO, caught > 0 ? "sly" : T > SLIP + .3 ? "shock" : "flat", 800, FOOT, 235, { turn: caught > 0 ? .08 * spring(caught / .2) : -.05 + wobble(T - SLIP - .3, .08), sy: 1 - .06 * sin(off * PI), up: caught > 0 ? 24 * sin(clamp(caught / .25) * PI) : 0 }); list.filter(([p]) => p[1] > FOOT).forEach(draw);
      if (off < 1) loose("jokenose", 800 + 190 * off, FOOT - 118 - sin(off * PI) * 120 + 170 * off * off, 235, off * 2.2); });
    flash(T - SLIP, .12);
  }
  /** Oh well. Everybody dances, noses and all. */
  function dance(T) {
    const t = T - HIT, l = [HERO, ...POSH]; scene(() => { shake(t, 18); camera(800, 560, lerp(1.24, 1.14, ease(t / .6))); hall(); l.map((i, n) => { const a = n / 8 * 2 * PI + t * 1.1, [x, y, s] = spot(sin(a) * 5.2, cos(a) * -1.6 - .5); return [i, x, y, s * 1.55, n]; }).sort((a, b) => a[2] - b[2]).forEach(([i, x, y, d, n]) => guest(i, x, y, d, { mask: "jokenose", up: abs(sin(t * 6.2 + n)) * 38 + 120 * sin(clamp(t / .4) * PI), turn: sin(t * 6.2 + n) * .17 })); });
    feathers(T, HIT - .6, 34); logo(860 * spring(t / .3), 250); for (let i = 0; i < 6; i++) twinkle(800 + cos(i * 1.05 + t * .5) * 470, 250 + sin(i * 1.05 + t * .5) * 170, 44 * abs(sin(T * 4 + i * 1.9)), clamp(t * 2)); flash(t, .25); fill("#104230", clamp((T - END + .4) / .35));
  }
  const SCENES = [[0, arrive], [CRY[0], close], [OWNS, own_up], [HIT, dance]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; let s = arrive; for (const [from, f] of SCENES) if (T >= from - 1e-6) s = f; s(T); };
}
