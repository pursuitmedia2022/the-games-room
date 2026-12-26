// Sound Check's moving logo, "On the beat" (Kevin's pick 2026-12-26): the letters jump like the levels on a sound desk
// and the Phantom's mask turns, blinks and nods along. The same movement drives the menu, the lobby and the phones
// (as CSS, made here once) and the curtain in the intro film (drawn on its canvas).
// The pictures come from tools/sound-check-story/logo/moving/pieces.cjs; places are in the logo's own 1280 x 720.
export const DESK_LOGO = "/brand/games/sound-check.webp";
const DIR = "/brand/games/fx/sound-check-", W = 1280, H = 720, BEATS = 8, SECS = 4;
// each letter's box (x, y, wide, high) and the spot it stands on, from its own corner
const LETTERS = [[20.3, 184.8, 170, 207, 86.4, 157.2], [161.1, 184.8, 210, 190, 105.1, 157.2], [343.3, 186.8, 201, 188, 99.7, 155.2], [512.6, 185.8, 210, 187, 105.2, 156.2], [693, 186.8, 199, 185, 99.4, 155.2],
  [32.8, 392.8, 207, 190, 103.2, 157.2], [206.1, 394.8, 208, 185, 104.4, 155.2], [386.9, 392.8, 167, 187, 81.9, 157.2], [522.7, 392.8, 187, 190, 94.5, 157.2], [683.7, 394.8, 205, 185, 97.3, 155.2]];
const MASK = [846, 82, 460, 560];

const smooth = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
/** How high letter `i` stands at beat `b`, 0 to about 1. It repeats every eight beats. */
function level(i, b) {
  const n = i % 5, row = i < 5 ? 0 : 1, f = b % 1; let v = 0;
  for (const [m, p, a] of [[1, .13, .5], [2, .41, .35], [4, .77, .2]]) v += a * Math.max(0, Math.sin(Math.PI * 2 * (m * b / 4 + p * (n * 2.3 + row * 3.1))));
  return v * (f < .15 ? .41 + .59 * smooth(0, .15, f) : Math.exp(-(f - .15) * 1.05));
}
const pose = (i, b) => { const v = level(i, b); return { sx: 1 - .03 * v, sy: .9 + .24 * v, lit: .34 * v }; };
/** The mask's nod at beat `b`: a dip on the beat and a lean, one way and then the other. */
function nod(b) {
  const f = b % 1;
  return { y: 13 * Math.exp(-f * 3.6) * smooth(0, .15, f), turn: .06 * (Math.floor(b) % 2 ? 1 : -1) * smooth(0, .5, f) * (1 - smooth(.5, 1, f)) };
}

const frames = (name, at) => {
  let css = `@keyframes ${name}{`;
  for (let n = 0; n < BEATS; n++) for (const f of [0, .05, .1, .15, .3, .5, .7, .85]) css += `${((n + f) / BEATS * 100).toFixed(3)}%{${at(n + f)}}`;
  return `${css}100%{${at(0)}}}`;
};
function styles() {
  if (document.getElementById("desk-logo-css")) return;
  const run = (name) => `animation:${name} ${SECS}s linear infinite;animation-delay:var(--d)`;
  let css = `.lgx .dsk{position:absolute;display:block}.dsk-glow{background:radial-gradient(closest-side,rgba(255,176,60,.2),rgba(255,150,40,0));pointer-events:none}.dsk-mask{${run("dsk-nod")}}` +
    frames("dsk-nod", (b) => { const m = nod(b); return `transform:translateY(${(m.y / MASK[3] * 100).toFixed(2)}%) rotate(${m.turn.toFixed(4)}rad)`; });
  LETTERS.forEach((l, i) => {
    css += `.dsk-${i}{transform-origin:${(l[4] / l[2] * 100).toFixed(2)}% ${(l[5] / l[3] * 100).toFixed(2)}%;${run("dsk-up" + i)}}.lgx .dsk-${i} img+img{${run("dsk-lit" + i)}}` +
      frames("dsk-up" + i, (b) => { const p = pose(i, b); return `transform:scale(${p.sx.toFixed(4)},${p.sy.toFixed(4)})`; }) + frames("dsk-lit" + i, (b) => `opacity:${pose(i, b).lit.toFixed(3)}`);
  });
  document.head.append(Object.assign(document.createElement("style"), { id: "desk-logo-css", textContent: css }));
}
const box = ([x, y, w, h]) => `left:${(x / W * 100).toFixed(3)}%;top:${(y / H * 100).toFixed(3)}%;width:${(w / W * 100).toFixed(3)}%;height:${(h / H * 100).toFixed(3)}%`;

/** The moving logo's HTML, for fxLogo in logofx.js. */
export function deskLogo() {
  styles();
  const letters = LETTERS.map((l, i) => `<span class="dsk dsk-${i}" style="${box(l)}"><img src="${DIR}l${i}.webp" alt=""><img src="${DIR}w${i}.webp" alt=""></span>`).join("");
  return `<span class="lgx-fit"><span class="lgx" data-logo="sound-check" style="aspect-ratio:16/9;--r:1.7778;--d:${-(Math.random() * SECS).toFixed(2)}s">` +
    `<span class="dsk dsk-glow" style="${box([746, 32, 660, 660])}"></span>${letters}<span class="dsk dsk-mask" style="${box(MASK)}"><img src="${DIR}mask.webp" alt=""></span></span></span>`;
}

/** The pictures drawDeskLogo needs, under /brand/games/fx/. */
export const DESK_PICS = [...LETTERS.flatMap((_, i) => ["l" + i, "w" + i]), "mask-still"].map((n) => DIR + n + ".webp");
/** Draws the logo on a canvas, `w` wide with its middle on x, y, at beat `b`. `pics` = the pictures of DESK_PICS, in order. */
export function drawDeskLogo(X, pics, x, y, w, b, alpha = 1) {
  const a = X.globalAlpha * alpha; b = ((b % BEATS) + BEATS) % BEATS;
  X.save(); X.translate(x, y); X.scale(w / W, w / W); X.translate(-W / 2, -H / 2);
  LETTERS.forEach((l, i) => {
    const p = pose(i, b); X.save(); X.translate(l[0] + l[4], l[1] + l[5]); X.scale(p.sx, p.sy);
    X.globalAlpha = a; X.drawImage(pics[i * 2], -l[4], -l[5], l[2], l[3]); X.globalAlpha = a * p.lit; X.drawImage(pics[i * 2 + 1], -l[4], -l[5], l[2], l[3]); X.restore();
  });
  const m = nod(b); X.globalAlpha = a; X.translate(MASK[0] + MASK[2] / 2, MASK[1] + MASK[3] / 2 + m.y); X.rotate(m.turn); X.drawImage(pics[20], -MASK[2] / 2, -MASK[3] / 2, MASK[2], MASK[3]); X.restore();
}
