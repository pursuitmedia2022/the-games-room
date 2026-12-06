// Broadside shot effects (Kevin 2026-12-06: "more dramatic"): a cannonball arcing across the table, an explosion
// rising out of the square on a hit, a water column on a miss, a ship going down, a camera push-in and shake, and
// big gold calls ("TWO IN A ROW", "THE GALLEON IS SUNK"). Flat, outlined, cel-shaded shapes in the table's style
// (no blur or glow). Everything is plain DOM + Web Animations, and always plays (Kevin wants animations even with
// reduced motion on). Self-contained: no imports, so the concept page can inline it.

const rnd = (a, b) => a + Math.random() * (b - a);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Centre of cell i inside a chart box (cell size s, label pad P), in the chart's own pixels. */
export function cellXY(i, s, P) { return { x: P + (i % 10) * s + s / 2, y: P + Math.floor(i / 10) * s + s / 2 }; }

/** A zero-size layer pinned to a point (x, y) inside host; particles are placed relative to it. */
function layer(host, x, y, z = 6) {
  const el = document.createElement("div");
  el.className = "bsfx";
  Object.assign(el.style, { position: "absolute", left: x + "px", top: y + "px", width: 0, height: 0, zIndex: z, pointerEvents: "none", overflow: "visible" });
  host.append(el);
  return el;
}
/** One animated particle: a div with css, run through keyframes, removed when done. */
function part(host, css, frames, opts) {
  const el = document.createElement("div");
  Object.assign(el.style, { position: "absolute", left: 0, top: 0, ...css });
  host.append(el);
  const a = el.animate(frames, { fill: "both", ...opts });
  return a.finished.then(() => el.remove(), () => el.remove());
}
const blob = (d, bands, line) => ({ width: d + "px", height: d + "px", marginLeft: -d / 2 + "px", marginTop: -d / 2 + "px", borderRadius: "50%", background: bands, border: `${Math.max(1.5, d * .045)}px solid ${line}`, boxSizing: "border-box" });
// cel-shaded fills: hard colour bands, lit from the top
const FIRE = "radial-gradient(circle at 50% 62%, #fff1b8 0 26%, #ffc63a 27% 50%, #ff7a1c 51% 74%, #d8361a 75%)";
const FIRE2 = "radial-gradient(circle at 50% 62%, #ffc63a 0 38%, #ff7a1c 39% 70%, #c22a14 71%)";
const SMOKE = "radial-gradient(circle at 40% 35%, #8b929c 0 38%, #626973 39% 72%, #464c56 73%)";
const SMOKE2 = "radial-gradient(circle at 40% 35%, #6c727c 0 40%, #4b515b 41%)";
const WATER = "linear-gradient(90deg, #8cc6ea 0 22%, #eef8ff 23% 62%, #b9def5 63%)";

/** Hit: a flash, a shock ring, a column of fire and smoke rising out of the square, and timber flying. */
export function explode(chart, i, s, P, { scale = 1.7 } = {}) {
  const { x, y } = cellXY(i, s, P), L = layer(chart, x, y), k = s * scale, jobs = [];
  // flash on the square itself
  jobs.push(part(L, { width: s + "px", height: s + "px", marginLeft: -s / 2 + "px", marginTop: -s / 2 + "px", background: "#fff3cf" },
    [{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-out" }));
  // shock ring
  jobs.push(part(L, { ...blob(k, "transparent", "#ffd27a"), borderWidth: Math.max(2, k * .07) + "px" },
    [{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(2.8)", opacity: 0 }], { duration: 520, easing: "cubic-bezier(.2,.7,.3,1)" }));
  // smoke (behind the fire): a column that billows into a cap and lingers
  for (let n = 0; n < 13; n++) {
    const cap = n >= 6, d = k * (cap ? rnd(.75, 1.1) : rnd(.55, .85)), dx = (cap ? rnd(-1, 1) : rnd(-.3, .3)) * k, top = -k * (cap ? rnd(2.8, 3.6) : rnd(1.2, 2.6)), delay = 160 + n * 45;
    jobs.push(part(L, { ...blob(d, n % 2 ? SMOKE : SMOKE2, "#2b2f36") },
      [{ transform: `translate(0px, ${-k * .2}px) scale(.3)`, opacity: 0 },
       { transform: `translate(${dx * .5}px, ${top * .6}px) scale(.9)`, opacity: 1, offset: .22 },
       { transform: `translate(${dx * .9}px, ${top}px) scale(1.25)`, opacity: 1, offset: .6 },
       { transform: `translate(${dx * 1.1}px, ${top - k * .5}px) scale(1.5)`, opacity: 0 }],
      { duration: rnd(2100, 2600), delay, easing: "cubic-bezier(.15,.6,.35,1)" }));
  }
  // the fire column: blobs that punch upward, burn for a moment, then shrink away
  for (let n = 0; n < 14; n++) {
    const d = k * rnd(.55, .95), dx = rnd(-.45, .45) * k * (1 - n / 20), top = -k * (0.2 + n * 0.2 + rnd(0, .25));
    jobs.push(part(L, { ...blob(d, n % 3 ? FIRE : FIRE2, "#3b0e06") },
      [{ transform: "translate(0,0) scale(.2)", opacity: 1 },
       { transform: `translate(${dx}px, ${top}px) scale(1.1)`, opacity: 1, offset: .28 },
       { transform: `translate(${dx * 1.1}px, ${top - k * .25}px) scale(.95)`, opacity: 1, offset: .65 },
       { transform: `translate(${dx * 1.2}px, ${top - k * .6}px) scale(.2)`, opacity: 0 }],
      { duration: rnd(1150, 1450), delay: n * 22, easing: "cubic-bezier(.2,.8,.4,1)" }));
  }
  // base fireball on the square
  jobs.push(part(L, blob(k * 1.35, FIRE, "#3b0e06"),
    [{ transform: "scale(.2)", opacity: 1 }, { transform: "scale(1.15)", opacity: 1, offset: .2 }, { transform: "scale(1)", opacity: 1, offset: .6 }, { transform: "scale(.3)", opacity: 0 }], { duration: 1100, easing: "ease-out" }));
  // timber splinters
  for (let n = 0; n < 9; n++) {
    const a = rnd(-Math.PI * .95, -Math.PI * .05), r = k * rnd(1.1, 2.1), dx = Math.cos(a) * r, up = Math.sin(a) * r, spin = rnd(-900, 900);
    const w = k * rnd(.22, .38), hh = Math.max(3, k * .085);
    jobs.push(part(L, { width: w + "px", height: hh + "px", marginLeft: -w / 2 + "px", marginTop: -hh / 2 + "px", background: n % 3 ? "#b7834a" : "#8a5a2b", border: "1.5px solid #2f1a0a", borderRadius: "2px", boxSizing: "border-box" },
      [{ transform: "translate(0,0) rotate(0deg)", opacity: 1 },
       { transform: `translate(${dx * .6}px, ${up}px) rotate(${spin * .5}deg)`, opacity: 1, offset: .45 },
       { transform: `translate(${dx}px, ${up * .2 + k * .6}px) rotate(${spin}deg)`, opacity: 0 }],
      { duration: rnd(900, 1200), delay: 40, easing: "linear" }));
  }
  return Promise.all(jobs).then(() => L.remove());
}

/** Miss: a tall water column bursting up out of the square, droplets falling back, rings spreading. */
export function splash(chart, i, s, P) {
  const { x, y } = cellXY(i, s, P), L = layer(chart, x, y), jobs = [];
  for (let n = 0; n < 3; n++) {
    const ring = { width: s * 1.1 + "px", height: s * .55 + "px", marginLeft: -s * .55 + "px", marginTop: -s * .275 + "px", borderRadius: "50%", border: "2px solid #d8eeff", boxSizing: "border-box" };
    jobs.push(part(L, ring, [{ transform: "scale(.3)", opacity: .95 }, { transform: "scale(2.4)", opacity: 0 }], { duration: 1100, delay: 120 + n * 220, easing: "ease-out" }));
  }
  const cols = [[0, 3.2, .5], [-.3, 2.3, .38], [.3, 2.5, .38], [-.55, 1.4, .28], [.56, 1.6, .28], [-.75, .8, .2], [.78, .9, .2]];
  cols.forEach(([dx, hgt, w], n) => {
    const W = s * w, H = s * hgt;
    jobs.push(part(L, { width: W + "px", height: H + "px", marginLeft: dx * s - W / 2 + "px", marginTop: -H + s * .12 + "px", background: WATER, border: "1.5px solid #0e3a5e", borderRadius: `${W}px ${W}px ${W * .3}px ${W * .3}px`, boxSizing: "border-box", transformOrigin: "50% 100%" },
      [{ transform: "scaleY(0) scaleX(.6)", opacity: 1 }, { transform: "scaleY(1.05) scaleX(1)", opacity: 1, offset: .35 }, { transform: "scaleY(.9) scaleX(1.1)", opacity: 1, offset: .55 }, { transform: "scaleY(0) scaleX(1.4)", opacity: .6 }],
      { duration: 1050, delay: n * 40, easing: "cubic-bezier(.2,.8,.4,1)" }));
  });
  for (let n = 0; n < 22; n++) {
    const d = s * rnd(.12, .26), dx = rnd(-1, 1) * s * 1.3, up = -s * rnd(1.6, 3.6);
    jobs.push(part(L, blob(d, "radial-gradient(circle at 40% 35%, #ffffff 0 40%, #a9d6f2 41%)", "#0e3a5e"),
      [{ transform: "translate(0,0)", opacity: 1 }, { transform: `translate(${dx * .55}px, ${up}px)`, opacity: 1, offset: .45, easing: "cubic-bezier(.3,0,.7,1)" }, { transform: `translate(${dx}px, ${s * .2}px)`, opacity: 0 }],
      { duration: rnd(950, 1250), delay: 80 + n * 15, easing: "cubic-bezier(.1,.6,.4,1)" }));
  }
  return Promise.all(jobs).then(() => L.remove());
}

/**
 * The cannonball: fired from the shooter's chart edge, arcing high over the table, landing on the target square.
 * from / to are elements (.bs-chart); returns when it lands. ms = flight time.
 */
export async function fly(from, chart, i, s, P, ms = 1400) {
  const a = from.getBoundingClientRect(), b = chart.getBoundingClientRect(), c = cellXY(i, s, P);
  const right = a.left < b.left; // fire from the edge facing the target
  const x0 = right ? a.right - 6 : a.left + 6, y0 = a.top + a.height * .55, x1 = b.left + c.x, y1 = b.top + c.y;
  const peak = Math.min(y0, y1) - Math.max(140, Math.abs(x1 - x0) * .32);
  const L = layer(document.body, 0, 0, 60);
  L.style.position = "fixed";
  // muzzle smoke at the firing edge
  for (let n = 0; n < 6; n++) {
    const d = s * rnd(.6, 1), dx = (right ? 1 : -1) * s * rnd(.2, 1.4), dy = -s * rnd(0, .9);
    part(L, { ...blob(d, n % 2 ? SMOKE : SMOKE2, "#2b2f36"), left: x0 + "px", top: y0 + "px" },
      [{ transform: "scale(.2)", opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) scale(1.3)`, opacity: .9, offset: .3 }, { transform: `translate(${dx * 1.4}px, ${dy - s}px) scale(1.7)`, opacity: 0 }],
      { duration: 1300, delay: n * 25, easing: "ease-out" });
  }
  part(L, { ...blob(s * .7, FIRE, "#3b0e06"), left: x0 + "px", top: y0 + "px" }, [{ transform: "scale(.3)", opacity: 1 }, { transform: "scale(1.1)", opacity: 0 }], { duration: 260 });
  // path: quadratic bezier through a high control point; ball grows as it climbs (closer to the camera)
  const qx = (x0 + x1) / 2, qy = peak * 2 - (y0 + y1) / 2, F = [], SH = [], steps = 30, d = Math.max(20, s * .62);
  for (let k = 0; k <= steps; k++) {
    const t = k / steps, u = 1 - t, x = u * u * x0 + 2 * u * t * qx + t * t * x1, y = u * u * y0 + 2 * u * t * qy + t * t * y1;
    const lift = (u * y0 + t * y1) - y, sc = 1 + lift / 420;
    F.push({ transform: `translate(${x}px, ${y}px) scale(${sc})` });
    SH.push({ transform: `translate(${u * x0 + t * x1}px, ${u * y0 + t * y1}px) scale(${1 / sc})`, opacity: .45 / sc });
  }
  const ball = { ...blob(d, "radial-gradient(circle at 35% 30%, #e8edf2 0 16%, #8d949c 17% 34%, #3d4249 35% 70%, #1a1d21 71%)", "#000"), border: "2.5px solid #e2c07f" };
  const shadow = { width: d * 1.1 + "px", height: d * .45 + "px", marginLeft: -d * .55 + "px", marginTop: -d * .22 + "px", borderRadius: "50%", background: "#020a14" };
  // a few trailing smoke puffs along the way
  for (let n = 1; n < 6; n++) {
    const t = n / 7, u = 1 - t, x = u * u * x0 + 2 * u * t * qx + t * t * x1, y = u * u * y0 + 2 * u * t * qy + t * t * y1, dd = s * .32;
    part(L, { ...blob(dd, SMOKE, "#2b2f36"), left: x + "px", top: y + "px" }, [{ transform: "scale(0)", opacity: 0 }, { transform: "scale(1)", opacity: .8, offset: .2 }, { transform: "scale(1.8) translateY(-10px)", opacity: 0 }], { duration: 900, delay: ms * t });
  }
  const opts = { duration: ms, easing: "linear" };
  await Promise.all([part(L, shadow, SH, opts), part(L, ball, F, opts)]);
  setTimeout(() => L.remove(), 1500);
}

/** Camera push-in on the chart being fired at (towards the target square), then back. */
export function pushIn(side, chart, i, s, P, on = true) {
  const c = cellXY(i, s, P), sr = side.getBoundingClientRect(), cr = chart.getBoundingClientRect();
  side.style.transformOrigin = `${cr.left - sr.left + c.x}px ${cr.top - sr.top + c.y}px`;
  return side.animate(on ? [{ transform: "scale(1)" }, { transform: "scale(1.14)" }] : [{ transform: "scale(1.14)" }, { transform: "scale(1)" }],
    { duration: on ? 1300 : 500, easing: on ? "cubic-bezier(.4,0,.2,1)" : "cubic-bezier(.3,0,.2,1)", fill: "forwards" }).finished;
}
/** Camera shake: power 1 = a hit, 2 = a sinking. */
export function shake(el, power = 1) {
  const p = 9 * power, f = [];
  for (let k = 0; k < 9; k++) { const d = 1 - k / 9; f.push({ transform: `translate(${rnd(-p, p) * d}px, ${rnd(-p, p) * d * .7}px) rotate(${rnd(-.4, .4) * power * d}deg)` }); }
  f.push({ transform: "none" });
  return el.animate(f, { duration: 420 + 180 * power, easing: "linear" }).finished;
}

/**
 * Ship going down: fires along its length, it lists and slips under with bubbles. svg = the ship's outline markup
 * (shipSvg) for its whole length; ship = { cells, len, vert }.
 */
export async function sink(chart, ship, s, P, svg) {
  const r = Math.floor(ship.cells[0] / 10), c = ship.cells[0] % 10, w = ship.vert ? s : s * ship.len, hh = ship.vert ? s * ship.len : s;
  const box = layer(chart, P + c * s, P + r * s, 5);
  const hull = document.createElement("div");
  Object.assign(hull.style, { position: "absolute", left: 0, top: 0, width: w + "px", height: hh + "px", transformOrigin: "50% 50%" });
  hull.innerHTML = `<svg width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}" style="overflow:visible">${svg}</svg>`;
  box.append(hull);
  // fire breaks out along the hull, one square after another
  const order = ship.cells.slice().sort(() => Math.random() - .5);
  order.forEach((ci, n) => setTimeout(() => explode(chart, ci, s, P, { scale: 1 }), n * 170));
  await wait(order.length * 170 + 300);
  // list over and slip under the waves
  const lean = ship.vert ? [0, 7] : [7, 0];
  const go = hull.animate([
    { transform: "translate(0,0) rotate(0deg) scale(1)", opacity: 1, filter: "brightness(1)" },
    { transform: `translate(${lean[1]}px, ${lean[0]}px) rotate(${ship.vert ? -6 : 6}deg) scale(.97)`, opacity: 1, filter: "brightness(.85)", offset: .35 },
    { transform: `translate(${lean[1] * 2}px, ${lean[0] * 2}px) rotate(${ship.vert ? -12 : 12}deg) scale(.82)`, opacity: 0, filter: "brightness(.4)" },
  ], { duration: 1500, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" });
  // bubbles and rings over the wreck
  for (const ci of ship.cells) {
    const p = cellXY(ci, s, P), dx = p.x - (P + c * s), dy = p.y - (P + r * s);
    for (let n = 0; n < 4; n++) {
      const d = s * rnd(.12, .24);
      part(box, { ...blob(d, "radial-gradient(circle at 35% 30%, #ffffff 0 30%, transparent 31%)", "#cfe9ff"), left: dx + rnd(-.3, .3) * s + "px", top: dy + "px" },
        [{ transform: "translate(0,0) scale(.4)", opacity: 0 }, { transform: `translate(${rnd(-6, 6)}px, ${-s * .4}px) scale(1)`, opacity: 1, offset: .3 }, { transform: `translate(${rnd(-8, 8)}px, ${-s * 1.1}px) scale(1.2)`, opacity: 0 }],
        { duration: rnd(900, 1300), delay: 300 + n * 260 + rnd(0, 200), easing: "ease-out" });
    }
    part(box, { width: s * .9 + "px", height: s * .5 + "px", marginLeft: -s * .45 + "px", marginTop: -s * .25 + "px", left: dx + "px", top: dy + "px", borderRadius: "50%", border: "2px solid #d8eeff", boxSizing: "border-box" },
      [{ transform: "scale(.3)", opacity: .9 }, { transform: "scale(1.8)", opacity: 0 }], { duration: 1300, delay: 600 + rnd(0, 300), easing: "ease-out" });
  }
  await go.finished;
  await wait(500);
  box.remove();
}

/**
 * A big gold call stamped over the table: "TWO IN A ROW", "THE GALLEON IS SUNK". kind "sunk" is red-edged.
 * Sits centred over host (an element) for ms, then lifts away.
 */
export function call(host, text, { sub = "", ms = 1500, kind = "" } = {}) {
  const r = host.getBoundingClientRect();
  const el = document.createElement("div");
  el.className = "bsfx-call" + (kind ? " " + kind : "");
  Object.assign(el.style, { left: r.left + r.width / 2 + "px", top: r.top + r.height / 2 + "px" });
  el.innerHTML = `<i></i><b></b>${sub ? "<small></small>" : ""}<i></i>`;
  el.querySelector("b").textContent = text;
  if (sub) el.querySelector("small").textContent = sub;
  document.body.append(el);
  const a = el.animate([
    { transform: "translate(-50%,-50%) scale(1.6) rotate(-3deg)", opacity: 0 },
    { transform: "translate(-50%,-50%) scale(.96) rotate(-1.5deg)", opacity: 1, offset: .12 },
    { transform: "translate(-50%,-50%) scale(1) rotate(-1.5deg)", opacity: 1, offset: .2 },
    { transform: "translate(-50%,-50%) scale(1) rotate(-1.5deg)", opacity: 1, offset: .85 },
    { transform: "translate(-50%,-62%) scale(1.02) rotate(-1.5deg)", opacity: 0 },
  ], { duration: ms + 450, easing: "cubic-bezier(.2,.8,.3,1)", fill: "forwards" });
  return a.finished.then(() => el.remove());
}

/** SVG for a hit mark that keeps smouldering: small smoke puffs looping up off it (CSS class bsfx-wisp). */
export const wispSvg = (x, y, s) => `<g class="bsfx-wisp" transform="translate(${x + s / 2} ${y + s * .32})">${[0, 1, 2].map((n) => `<circle r="${s * .13}" fill="#6b717b" stroke="#2b2f36" stroke-width="1" style="animation-delay:${-n * .9}s"/>`).join("")}</g>`;

export const CSS = `
.bsfx-call { position: fixed; z-index: 70; pointer-events: none; display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 14px 44px 16px; background: rgba(6,22,42,.92); border: 2px solid #e2c07f; border-radius: 6px; box-shadow: 0 0 0 6px rgba(6,22,42,.92), 0 0 0 7px rgba(226,192,127,.55), 0 18px 40px rgba(0,0,0,.5); white-space: nowrap; }
.bsfx-call i { display: none; }
.bsfx-call b { font: 400 clamp(34px, 4.4vw, 72px)/1.05 Marcellus, serif; letter-spacing: .06em; background: linear-gradient(180deg, #fbe7b4 0%, #e2c07f 45%, #a87a35 55%, #f2d58e 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
.bsfx-call small { font: 700 clamp(13px, 1.2vw, 18px) "Open Sans", sans-serif; letter-spacing: .32em; color: #e2c07f; text-transform: uppercase; }
.bsfx-call.sunk { border-color: #ff7a5a; box-shadow: 0 0 0 6px rgba(6,22,42,.92), 0 0 0 7px rgba(255,122,90,.6), 0 18px 40px rgba(0,0,0,.5); }
.bsfx-wisp circle { transform-box: fill-box; transform-origin: center; animation: bsWisp 2.7s linear infinite; opacity: 0; }
@keyframes bsWisp { 0% { transform: translate(0, 0) scale(.4); opacity: 0; } 15% { opacity: .85; } 100% { transform: translate(4px, -34px) scale(1.6); opacity: 0; } }
`;
