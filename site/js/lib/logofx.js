// Animated hub game logos: the still logo is split (tools/logofx/build.py) into a base plus moving parts,
// and each part gets a small looping effect (css/logofx.css). Always plays, even with reduced motion on.
import { LOGOFX } from "./logofx-data.js";
import { CLOSECALL as CC } from "./closecall-logo.js";
import { DESK_LOGO, deskLogo } from "./desklogo.js";

const DIR = "/brand/hubs/games/fx/";
const box = (l) => `left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%`;
// Layers are full-size images (so they line up exactly with the base); the part's own box sets the pivot and
// --kx/--ky scale moves to the part's size.
const origin = (l) => { const [ox, oy] = l.o.split(" ").map(parseFloat); return `${(l.x + ox * l.w / 100).toFixed(2)}% ${(l.y + oy * l.h / 100).toFixed(2)}%`; };
const vars = (l) => `--i:${l.i};--kx:${(l.w / 100).toFixed(4)};--ky:${(l.h / 100).toFixed(4)}`;

// Timeline (Kevin 2026-12-26: "Pulse logo."): the vortex turns, and a pulse of light runs out of it and lifts each letter as it passes.
// Its parts and these places come from tools/timeline-past/logo/parts.cjs: letter, left, top, width, height, the point it turns about,
// how long after the pulse starts it is reached (s), and how far it is pushed out and up (all but the time in %).
const LETTERS = [["t", -1.694, 17.889, 27.031, 66.806, 49.9, 45.5, 1.43, -2.8, 5.4], ["i", 14.241, 17.889, 17.031, 66.806, 49.9, 45.5, 1.11, -3.2, 5.4], ["m", 20.457, 17.889, 30.781, 66.806, 50, 45.5, .73, -.9, 5.4], ["e", 39.943, 17.889, 23.047, 66.806, 50, 45.5, .36, .1, 5.4],
  ["l", 51.635, 17.889, 17.813, 66.806, 49.8, 45.5, .62, 1.2, 5.4], ["i", 58.542, 17.889, 17.031, 66.806, 49.9, 45.5, .81, 2, 5.4], ["n", 64.758, 17.889, 25.391, 66.806, 49.9, 45.5, 1.12, 2.2, 5.4], ["e", 78.67, 17.889, 23.047, 66.806, 50, 45.5, 1.49, 3.5, 5.4]];
function pulseLogo() {
  const pic = (n) => `<img src="/brand/timeline/logo/${n}.webp" alt="">`, d = -(Math.random() * 8).toFixed(2);
  const word = LETTERS.map(([s, x, y, w, hh, px, py, wait, out, up], i) => `<span class="tlg-l" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%;transform-origin:${px}% ${py}%;--at:${wait}s;--n:${i};--out:${out}%;--up:-${up}%">${pic("l-" + s)}${pic("w-" + s)}</span>`).join("");
  return `<span class="lgx-fit"><span class="lgx tlg" data-logo="timeline" style="aspect-ratio:1280/720;--r:1.7778;--d:${d}s"><span class="tlg-v">${pic("swirl")}</span><span class="tlg-g"></span>${[0, 1, 2].map((i) => `<span class="tlg-s" style="--n:${i}">${pic("sparks")}</span>`).join("")}<span class="tlg-d">${pic("shade")}</span>${word}</span></span>`;
}
const PULSE = "/brand/games/timeline.webp";

/**
 * Odd One Out (Kevin 2026-12-26: "Just have it all lightly move and the clouds float through"): the words and
 * the balloon bob on the breeze while clouds cross behind and in front. Pieces: tools/odd-one-out/logo/pieces.py.
 */
const BALLOONS = "/brand/games/odd-one-out.webp";
// [picture, width % of the logo, top %, seconds to cross, how far through it starts, strength]
const CLOUDS = [["a", 46, 4, 30, 0.3, 0.75], ["c", 42, 57, 38, 0.72, 0.65], ["c", 34, 33, 34, 0.02, 0.6]];
const CLOUDS_FRONT = [["a", 32, 81, 26, 0.5, 0.85]];
function balloonsLogo() {
  const sky = (list) => `<span class="oob-sky">${list.map(([c, w, y, secs, from, o]) => `<span class="oob-cloud" style="top:${y}%;--w:${w}%;opacity:${o};animation-duration:${secs}s;animation-delay:${-secs * from}s"><img src="/brand/overboard/cloud-${c}.webp" alt=""></span>`).join("")}</span>`;
  const piece = (p) => `<span class="lgx-l oob-${p}"><img src="/brand/games/fx/odd-one-out-${p}.webp" alt=""></span>`;
  return `<span class="lgx-fit"><span class="lgx" data-logo="odd-one-out" style="aspect-ratio:16/9;--r:1.7778">${sky(CLOUDS)}${["odd", "one", "out", "balloon"].map(piece).join("")}${sky(CLOUDS_FRONT)}</span></span>`;
}

/**
 * Close Call (Kevin 2026-12-26: "1", Down the barrel): the O is a cannon's mouth, and every nine seconds Gustavo is fired out of it at you.
 * Pieces, places and movement: tools/close-call/logo/pack.py. soon = start just before the bang, for the curtains.
 */
const CANNON = "/brand/games/close-call.webp";
function cannonLogo(soon) {
  const pic = (n, b) => `<img src="/brand/games/fx/close-call-${n}.webp" alt="" style="${box(b)}">`;
  const letter = (l) => `<span class="ccl-${l.row === 1 ? "knock" : "jolt"}" style="--p:${l.push};--w:${l.wait}s;transform-origin:${l.ox}% ${l.oy}%">${pic(l.src, l)}</span>`;
  const m = CC.muzzle, start = soon ? CC.go - 0.6 : Math.random() * CC.loop;
  return `<span class="lgx-fit"><span class="lgx ccl" data-logo="close-call" style="aspect-ratio:16/9;--r:1.7778;--d:${-start.toFixed(2)}s">${CC.letters.map(letter).join("")}` +
    `<span class="ccl-kick" style="transform-origin:${m.ox}% ${m.oy}%">${pic("muzzle", m)}</span>` +
    `<span class="ccl-hole" style="${box(CC.hole)}"><span class="ccl-seat"><span class="ccl-sway">${pic("gustavo", CC.seat)}</span></span></span>` +
    CC.smoke.map((p) => `<i class="ccl-puff" style="${box(p)};--x:${p.dx}%;--y:${p.dy}%"></i>`).join("") +
    `<i class="ccl-flash" style="${box(CC.flash)}"></i><span class="ccl-fly" style="transform-origin:${CC.at[0]}% ${CC.at[1]}%">${pic("gustavo", CC.fly)}</span></span></span>`;
}

// Lie Detector (Kevin 2026-12-26: "3 porcelain"): the porcelain word keeps still while the gunge on its last letters slowly runs and
// lets go of a drop. Both pictures and the running gunge's place (in % of the logo) come from tools/truth-machine/logo.py.
const PORCELAIN = "/brand/games/lie-detector.webp";
const GUNGE = "left:68.36%;top:28.044%;width:22.398%;height:83.134%";
const porcelainLogo = () => `<span class="lgx-fit"><span class="lgx" data-logo="lie-detector" style="aspect-ratio:800/667;--r:1.1994"><img src="${PORCELAIN}" alt=""><img class="lgx-smoke" style="${GUNGE}" src="/brand/games/fx/lie-detector-gunge.webp" alt=""></span></span>`;

// Motive (Kevin 2026-12-26: "2 peekaboo"): somebody creeps up inside the O, has a look round, and drops out of sight so fast that the letters jump.
// Pieces and places (%): tools/motive/logo/pack.py. soon = start as the eyes come up, for the curtains.
const PEEKABOO = "/brand/hubs/games/motive.webp";
const PEEK = [["m", 0.877, 10.922, 25.506, 85.194], ["t", 47.099, 19.417, 16.802, 70.388], ["i", 62.348, 20.146, 8.704, 69.66], ["v", 68.893, 19.66, 17.949, 78.883], ["e", 85.02, 19.903, 14.103, 69.903]];
function peekLogo(soon) {
  const pic = (n, b = "inset:0;width:100%;height:100%") => `<img src="${DIR}motive-${n}.webp" alt="" style="${b}">`, at = ([, x, y, w, hh]) => `left:${x}%;top:${y}%;width:${w}%;height:${hh}%`;
  const eye = (side) => `<span class="mol-eye" style="left:${side}%">${pic("white")}<span class="mol-pupil">${pic("pupil")}</span></span>`;
  return `<span class="lgx-fit"><span class="lgx mol" data-logo="motive" style="aspect-ratio:1482/412;--r:3.5971;--d:${(soon ? -.3 : -Math.random() * 6).toFixed(2)}s">${PEEK.map((l, i) => `<span class="mol-l" style="${at(l)};--n:${i}">${pic(l[0])}</span>`).join("")}` +
    `<span class="mol-o" style="left:24.426%;top:3.883%;width:24.022%;height:86.65%">${pic("o")}</span><span class="mol-hole" style="left:28.543%;top:18.811%;width:15.789%;height:56.796%"><span class="mol-rise">${eye(9.8)}${eye(50)}</span></span></span></span>`;
}

// Doodle Duel (Kevin 2026-12-26: "The hunt logo please."): the name is painted on a stone, and every nine seconds three little painted hunters
// chase a mammoth along the foot of it. Pieces and places: tools/doodle-duel/logo.py. soon = start as the mammoth comes on, for the curtains.
const HUNT = "/brand/games/doodle-duel.webp";
function huntLogo(soon) {
  const runner = (n, right, w, h, i) => `<img src="/brand/games/fx/doodle-duel-${n}.webp" alt="" style="left:auto;right:${right}%;top:auto;bottom:3%;width:${w}%;height:${h}%;--n:${i}">`;
  return `<span class="lgx-fit"><span class="lgx hnt" data-logo="doodle-duel" style="aspect-ratio:938/514;--r:1.8249;--d:${(soon ? .3 : -Math.random() * 9).toFixed(2)}s"><img src="/brand/games/fx/doodle-duel-stone.webp" alt="">` +
    `<span class="hnt-strip" style="left:19.4%;top:77.6%;width:65%;height:18.3%"><span class="hnt-run">${runner("mammoth", 0, 24.6, 89.4, 0)}${[34, 52, 70].map((r, i) => runner("hunter", r, 13.3, 63.8, i + 1)).join("")}</span></span></span></span>`;
}

// Uphill Battle (Kevin 2026-12-26: "get the snow coming off the edges like the old logo and the flag waving"; of the old one: "Just have the mountain with snow blowing off the peaks and letters a bit"): the snow is a six-second moving
// picture that lies over the rock, and the rippling flag is another. All made by tools/slope/logo_pack.py, which also prints their places.
const SUMMIT = "/brand/games/uphill-battle.webp", SUMMIT_BOX = "aspect-ratio:1000/557";
const summitLogo = () => `<span class="lgx-fit"><span class="lgx" data-logo="uphill-battle" style="${SUMMIT_BOX};--r:1.7953">${["rock", "flag", "snow"].map((n) => `<img class="smt-${n}" src="/brand/games/fx/uphill-battle-${n}.webp" alt="">`).join("")}</span></span>`;

// Mine's Bigger, the pyramid (Kevin 2026-12-26: "dynamic", "i want the headdress to be a pyramid"): the cobra sways, its hood breathing. Every ten seconds the golden tip lifts off
// with light pouring out, the cobra rears back and strikes, and BIGGER jumps out at you. Made by tools/pyramid/logo.py, which also prints the places in css/logofx.css.
const GIZA = "/brand/hubs/games/mines-bigger.webp", GIZA_BOX = "aspect-ratio:1000/657";
const pyramidLogo = () => { const img = (n) => `<img class="gz-${n}" src="/brand/pyramid/logo/${n}.webp" alt="">`;
  return `<span class="lgx-fit"><span class="lgx" data-logo="mines-bigger" style="${GIZA_BOX};--r:1.5221"><i class="gz-light"></i>${["base", "gold", "cap", "word"].map(img).join("")}<span class="gz-snake"><span class="gz-neck">${img("hood")}<span class="gz-face">${img("head")}<i></i><i></i></span></span></span></span></span>`; };

const HORNS = "/brand/hubs/games/truth-or-sip.webp"; // Truth or Sip moves on the curtains too
const FOIL = "/brand/hubs/games/balls-deep.webp"; // and so does Balls Deep
const BATHTUB = "/brand/hubs/games/kings-cup.webp"; // and so does Kings Cup
const PUBSIGN = "/brand/hubs/games/last-orders.webp"; // and so does Last Orders

/** HTML for an animated logo, or "" when the logo has no effects. */
export function fxLogo(src) {
  if (src === LEAFY) return leafLogo();
  if (src === BALLOONS) return balloonsLogo();
  if (src === DESK_LOGO) return deskLogo();
  if (src === PULSE) return pulseLogo();
  if (src === CANNON) return cannonLogo();
  if (src === PORCELAIN) return porcelainLogo();
  if (src === PEEKABOO) return peekLogo();
  if (src === HUNT) return huntLogo();
  if (src === SUMMIT) return summitLogo();
  if (src === GIZA) return pyramidLogo();
  const m = /\/brand\/hubs\/games\/([a-z0-9-]+)\.webp$/.exec(src || "");
  const d = m && LOGOFX[m[1]];
  if (!d) return "";
  if (d.parts) return partsLogo(d, m[1]);
  const layer = (l) => l.clip
    ? `<span class="lgx-l" style="clip-path:inset(${l.y}% ${(100 - l.x - l.w).toFixed(3)}% ${(100 - l.y - l.h).toFixed(3)}% ${l.x}%)"><img class="a-${l.anim}" style="${vars(l)}" src="${DIR + l.src}" alt=""></span>`
    : `<span class="lgx-l a-${l.anim}" style="${vars(l)};transform-origin:${origin(l)}"><img src="${DIR + l.src}" alt=""></span>`;
  const behind = d.layers.filter((l) => l.behind).map(layer).join("");
  const front = d.layers.filter((l) => !l.behind).map(layer).join("");
  // smoke: a moving picture behind the logo, and a thin veil of the same in front of it
  const puff = d.smoke ? `<img class="lgx-smoke" style="${box(d.smoke)}" src="${DIR + d.smoke.src}" alt="">` : "";
  const veil = puff && `<span class="lgx-veil" style="-webkit-mask-image:url(${src});mask-image:url(${src})">${puff}</span>`;
  const chase = d.chase ? `<span class="lgx-chase" style="${box(d.chase)};-webkit-mask-image:url(${DIR + d.chase.src});mask-image:url(${DIR + d.chase.src})"><i></i></span>` : "";
  const shine = d.fx === "shine" ? `<span class="lgx-shine" style="-webkit-mask-image:url(${src});mask-image:url(${src})"><i></i></span>` : "";
  // a random start point so cards side by side don't move in step
  const delay = -(Math.random() * 6).toFixed(2);
  return `<span class="lgx-fit"><span class="lgx lgx-fx-${d.fx}" data-logo="${m[1]}" style="aspect-ratio:${d.w}/${d.h};--r:${(d.w / d.h).toFixed(4)};--d:${delay}s">${puff}${behind}<img class="lgx-base" src="${DIR + d.base}" alt="">${front}${veil}${chase}${shine}</span></span>`;
}

/** Double Bill: the writing stands still and the leaves behind it rustle, as if a breeze blows through from the left (tools/double-bill/logopack.py). */
const LEAFY = "/brand/games/double-bill.webp";
function leafLogo() {
  const dir = "/brand/double-bill/logo/", d = Math.random() * 6;
  const leaf = (k) => `<span class="lgx-l a-rustle" style="animation-delay:${(-d - 6 + .45 * (1 + Math.cos(k * Math.PI / 5)) + (k % 3) * .07).toFixed(2)}s;--s:${k % 2 ? 1 : -1}"><img src="${dir}leaf${k}.webp" alt=""></span>`;
  return `<span class="lgx-fit"><span class="lgx lgx-leafy" data-logo="double-bill" style="aspect-ratio:16/9;--r:1.7778"><img class="lgx-base" src="${dir}bush.webp" alt="">${Array.from({ length: 10 }, (_, k) => leaf(k)).join("")}<span class="lgx-l"><img src="${dir}words.webp" alt=""></span></span></span>`;
}

/** A logo that was drawn in pieces, each with its own long movement (Broadside: tools/broadside/logo). Its keyframes load with the first one. */
function partsLogo(d, id) {
  if (d.css && !document.querySelector(`link[href="${d.css}"]`)) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: d.css }));
  const img = (l) => `<img class="lgx-part a-${l.anim}" style="inset:auto;left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%;max-width:none;object-fit:fill;transform-origin:${l.o}" src="${DIR + l.src}" alt="">`;
  return `<span class="lgx-fit"><span class="lgx lgx-fx-${d.fx}" data-logo="${id}" style="aspect-ratio:${d.w}/${d.h};--r:${(d.w / d.h).toFixed(4)};--d:${-(Math.random() * 6).toFixed(2)}s">${d.parts.map(img).join("")}</span></span>`;
}

/**
 * A game's logo for its lobby (Kevin 2026-12-06: lobby logos move too). Hub logos with effects use the same
 * moving parts as their hub cards; any other logo gets the gold shine sweep, masked to the logo's own shape.
 */
export function lobbyLogo(src, alt = "", cls = "intro-logo") {
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const m = /\/brand\/hubs\/games\/([a-z0-9-]+)\.webp$/.exec(src || "");
  const d = src === BALLOONS || src === DESK_LOGO || src === CANNON ? { w: 16, h: 9 } : m && LOGOFX[m[1]];
  const delay = -(Math.random() * 6).toFixed(2);
  if (src === LEAFY) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:16/9">${fxLogo(src)}</span>`;
  if (src === PULSE) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:1280/720">${pulseLogo()}</span>`;
  if (src === PEEKABOO) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:1482/412">${peekLogo()}</span>`;
  if (src === HUNT) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:938/514">${huntLogo()}</span>`;
  if (src === SUMMIT) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${SUMMIT_BOX}">${summitLogo()}</span>`;
  if (src === GIZA) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${GIZA_BOX}">${pyramidLogo()}</span>`;
  // a wider box than the logo itself, so this tall one takes no more height than the others
  if (src === PORCELAIN) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:3/2">${porcelainLogo()}</span>`;
  if (d) return `<span class="${cls} lgx-lobby${d.smoke ? " lgx-smoky" : ""}" role="img" aria-label="${esc(alt)}" style="aspect-ratio:${d.w}/${d.h}">${fxLogo(src)}</span>`;
  return `<span class="${cls} lgx-lobby lgx-plain" role="img" aria-label="${esc(alt)}" style="--d:${delay}s"><img src="${esc(src)}" alt="">` +
    `<span class="lgx-shine" style="-webkit-mask-image:url(${esc(src)});mask-image:url(${esc(src)})"><i></i></span></span>`;
}

/** A game's logo for the curtains: the moving one where a game has its own, or else its picture. */
export function curtainLogo(src) {
  const t = document.createElement("template");
  t.innerHTML = src === PULSE || src === SUMMIT || src === GIZA || src === PORCELAIN || src === HORNS || src === BATHTUB || src === FOIL || src === PUBSIGN ? lobbyLogo(src, "", "curtain-logo")
    : src === PEEKABOO ? `<span class="curtain-logo lgx-lobby" style="aspect-ratio:1482/412">${peekLogo(true)}</span>`
    : src === HUNT ? `<span class="curtain-logo lgx-lobby" style="aspect-ratio:938/514">${huntLogo(true)}</span>`
    : src === CANNON ? `<span class="curtain-logo lgx-lobby" style="aspect-ratio:16/9">${cannonLogo(true)}</span>` : `<img class="curtain-logo" src="${src}" alt="">`;
  return t.content.firstElementChild;
}
