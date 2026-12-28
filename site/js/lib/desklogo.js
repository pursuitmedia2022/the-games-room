// Sound Check's moving logo, "The Phantom's Signature" (Kevin's pick 2026-12-28; he wanted the mask kept): gold handwriting that lifts a
// little on the beat, with a gleam running along it now and then, and the Phantom's mask, which turns, blinks and nods along. The same
// movement drives the menu, the lobby and the phones (as CSS, made here once) and the curtain in the intro film (drawn on its canvas).
// The pictures come from tools/sound-check-story/logo/moving/signature.py; places are in the logo's own 1280 x 720.
export const DESK_LOGO = "/brand/games/sound-check.webp";
const DIR = "/brand/games/fx/sound-check-", W = 1280, H = 720, BEATS = 8, SECS = 4;
const NAME = [51, 88, 880, 595], MASK = [809, -33, 555, 676]; // x, y, wide, high

const smooth = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
/** How big the signature is at beat `b`: up on the beat, then it settles. */
const lift = (b) => { const f = b % 1; return 1 + .024 * (f < .15 ? smooth(0, .15, f) : Math.exp(-(f - .15) * 3.6) * (1 - smooth(.8, 1, f))); };
/** Where the gleam is at beat `b`, 0 to 1 along the signature; it is past the end the rest of the time. */
const gleam = (b) => smooth(2, 4.4, b);
/** The mask's nod at beat `b`: a dip on the beat and a lean, one way and then the other. */
function nod(b) {
  const f = b % 1;
  return { y: 13 * Math.exp(-f * 3.6) * smooth(0, .15, f), turn: .06 * (Math.floor(b) % 2 ? 1 : -1) * smooth(0, .5, f) * (1 - smooth(.5, 1, f)) };
}

const frames = (name, at) => {
  let css = `@keyframes ${name}{`;
  for (let n = 0; n < BEATS; n++) for (const f of [0, .05, .1, .15, .3, .5, .7, .85]) css += `${((n + f) / BEATS * 100).toFixed(3)}%{${at(n + f)}}`;
  return `${css}99.9%{${at(BEATS - .01)}}100%{${at(0)}}}`;
};
function styles() {
  if (document.getElementById("desk-logo-css")) return;
  const run = (name, secs = SECS) => `animation:${name} ${secs}s linear infinite;animation-delay:var(--d)`;
  const css = `.lgx .dsk{position:absolute;display:block}.dsk-glow{background:radial-gradient(closest-side,rgba(255,176,60,.2),rgba(255,150,40,0));pointer-events:none}.dsk-mask{${run("dsk-nod")}}.dsk-name{transform-origin:50% 60%;${run("dsk-lift")}}` +
    `.dsk-gleam{position:absolute;inset:0;overflow:hidden;-webkit-mask:url(${DIR}name.webp) 0 0/100% 100%;mask:url(${DIR}name.webp) 0 0/100% 100%}.dsk-gleam i{position:absolute;top:0;bottom:0;left:0;width:30%;background:linear-gradient(90deg,rgba(255,252,230,0),rgba(255,252,230,.6),rgba(255,252,230,0));${run("dsk-gleam", SECS * 2)}}` +
    frames("dsk-nod", (b) => { const m = nod(b); return `transform:translateY(${(m.y / MASK[3] * 100).toFixed(2)}%) rotate(${m.turn.toFixed(4)}rad)`; }) +
    frames("dsk-lift", (b) => `transform:scale(${lift(b).toFixed(4)})`) + frames("dsk-gleam", (b) => `transform:translateX(${(gleam(b) * 510 - 130).toFixed(1)}%) skewX(-18deg)`);
  document.head.append(Object.assign(document.createElement("style"), { id: "desk-logo-css", textContent: css }));
}
const box = ([x, y, w, h]) => `left:${(x / W * 100).toFixed(3)}%;top:${(y / H * 100).toFixed(3)}%;width:${(w / W * 100).toFixed(3)}%;height:${(h / H * 100).toFixed(3)}%`;

/** The moving logo's HTML, for fxLogo in logofx.js. */
export function deskLogo() {
  styles();
  return `<span class="lgx-fit"><span class="lgx" data-logo="sound-check" style="aspect-ratio:16/9;--r:1.7778;--d:${-(Math.random() * SECS).toFixed(2)}s">` +
    `<span class="dsk dsk-glow" style="${box([756, -28, 660, 660])}"></span><span class="dsk dsk-name" style="${box(NAME)}"><img src="${DIR}name.webp" alt=""><span class="dsk-gleam"><i></i></span></span><span class="dsk dsk-mask" style="${box(MASK)}"><img src="${DIR}mask.webp" alt=""></span></span></span>`;
}

/** The pictures drawDeskLogo needs, under /brand/games/fx/. */
export const DESK_PICS = ["name", "mask-still"].map((n) => DIR + n + ".webp");
let shine = null; // a small sheet for the gleam
/** Draws the logo on a canvas, `w` wide with its middle on x, y, at beat `b`. `pics` = the pictures of DESK_PICS, in order. */
export function drawDeskLogo(X, [name, mask], x, y, w, b, alpha = 1) {
  b = ((b % BEATS) + BEATS) % BEATS;
  const [nx, ny, nw, nh] = NAME, k = lift(b), g = gleam(b), m = nod(b);
  X.save(); X.globalAlpha *= alpha; X.translate(x, y); X.scale(w / W, w / W); X.translate(-W / 2, -H / 2);
  X.save(); X.translate(nx + nw * .5, ny + nh * .6); X.scale(k, k); X.translate(-nw * .5, -nh * .6); X.drawImage(name, 0, 0, nw, nh);
  if (g > 0 && g < 1) {
    if (!shine) { shine = document.createElement("canvas"); shine.width = nw; shine.height = nh; }
    const S = shine.getContext("2d"), at = (g * 1.53 - .39) * nw, l = S.createLinearGradient(0, 0, nw * .3, 0); S.globalCompositeOperation = "copy"; S.drawImage(name, 0, 0, nw, nh); S.globalCompositeOperation = "source-in";
    l.addColorStop(0, "rgba(255,252,230,0)"); l.addColorStop(.5, "rgba(255,252,230,.6)"); l.addColorStop(1, "rgba(255,252,230,0)");
    S.save(); S.transform(1, 0, -.325, 1, at + .1625 * nh, 0); S.fillStyle = l; S.fillRect(-nw * 3, 0, nw * 6, nh); S.restore(); X.drawImage(shine, 0, 0);
  }
  X.restore(); X.translate(MASK[0] + MASK[2] / 2, MASK[1] + MASK[3] / 2 + m.y); X.rotate(m.turn); X.drawImage(mask, -MASK[2] / 2, -MASK[3] / 2, MASK[2], MASK[3]); X.restore();
}
