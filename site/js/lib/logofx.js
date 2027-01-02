// Animated hub game logos: the still logo is split (tools/logofx/build.py) into a base plus moving parts,
// and each part gets a small looping effect (css/logofx.css). Always plays, even with reduced motion on.
import { LOGOFX } from "./logofx-data.js";
import { DESK_LOGO, deskLogo } from "./desklogo.js";
import { STORM, stormLogo } from "./stormlogo.js";
import "./mischieflogo.js";
import { crackleLogo } from "./crackle.js";

const DIR = "/brand/hubs/games/fx/";
const box = (l) => `left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%`;
// Layers are full-size images (so they line up exactly with the base); the part's own box sets the pivot and
// --kx/--ky scale moves to the part's size.
const origin = (l) => { const [ox, oy] = l.o.split(" ").map(parseFloat); return `${(l.x + ox * l.w / 100).toFixed(2)}% ${(l.y + oy * l.h / 100).toFixed(2)}%`; };
const vars = (l) => `--i:${l.i};--kx:${(l.w / 100).toFixed(4)};--ky:${(l.h / 100).toFixed(4)}`;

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

// Doodle Duel (Kevin 2026-12-26: "The hunt logo please."): the name is painted on a stone, and every nine seconds three little painted hunters
// chase a mammoth along the foot of it. Pieces and places: tools/doodle-duel/logo.py. soon = start as the mammoth comes on, for the curtains.
const HUNT = "/brand/games/doodle-duel.webp";
function huntLogo(soon) {
  const runner = (n, right, w, h, i) => `<img src="/brand/games/fx/doodle-duel-${n}.webp" alt="" style="left:auto;right:${right}%;top:auto;bottom:3%;width:${w}%;height:${h}%;--n:${i}">`;
  return `<span class="lgx-fit"><span class="lgx hnt" data-logo="doodle-duel" style="aspect-ratio:938/514;--r:1.8249;--d:${(soon ? .3 : -Math.random() * 9).toFixed(2)}s"><img src="/brand/games/fx/doodle-duel-stone.webp" alt="">` +
    `<span class="hnt-strip" style="left:19.4%;top:77.6%;width:65%;height:18.3%"><span class="hnt-run">${runner("mammoth", 0, 24.6, 89.4, 0)}${[34, 52, 70].map((r, i) => runner("hunter", r, 13.3, 63.8, i + 1)).join("")}</span></span></span></span>`;
}

// Uphill Battle, letters of ice (Kevin 2026-12-28: "Logo 2"; before it: "snow and wind coming off the top of it, flag waving"): the snow is a six-second moving
// picture that lies over the ice, and the rippling flag is another. All made by tools/slope/logo_pack.py, which also prints their places.
const SUMMIT = "/brand/games/uphill-battle.webp", SUMMIT_BOX = "aspect-ratio:1000/713";
const summitLogo = () => `<span class="lgx-fit"><span class="lgx" data-logo="uphill-battle" style="${SUMMIT_BOX};--r:1.4025">${["ice", "flag", "snow"].map((n) => `<img class="smt-${n}" src="/brand/games/fx/uphill-battle-${n}.webp" alt="">`).join("")}</span></span>`;

// Mine's Bigger, the pyramid (Kevin 2026-12-26: "dynamic", "i want the headdress to be a pyramid"): the cobra sways, its hood breathing. Every ten seconds the golden tip lifts off
// with light pouring out, the cobra rears back and strikes, and BIGGER jumps out at you. Made by tools/pyramid/logo.py, which also prints the places in css/logofx.css.
const GIZA = "/brand/hubs/games/mines-bigger.webp", GIZA_BOX = "aspect-ratio:1000/657";
const pyramidLogo = () => { const img = (n) => `<img class="gz-${n}" src="/brand/pyramid/logo/${n}.webp" alt="">`;
  return `<span class="lgx-fit"><span class="lgx" data-logo="mines-bigger" style="${GIZA_BOX};--r:1.5221"><i class="gz-light"></i>${["base", "gold", "cap", "word"].map(img).join("")}<span class="gz-snake"><span class="gz-neck">${img("hood")}<span class="gz-face">${img("head")}<i></i><i></i></span></span></span></span></span>`; };

// Take Me to Your Letter: the saucer's beam breathes, a scoop of light rides up it, and the lights round the saucer take turns
const SAUCER = "/brand/hubs/games/take-me-to-your-letter.webp", SAUCER_BOX = "aspect-ratio:1000/525";
const saucerLogo = () => `<span class="lgx-fit"><span class="lgx ufo" data-logo="take-me-to-your-letter" style="${SAUCER_BOX};--r:1.9048"><img class="lgx-base" src="${SAUCER}" alt=""><i class="ufo-beam"><b></b></i>${[[50.2, 22.4], [52.4, 24.2], [55.1, 25.1], [58.5, 25.4], [62, 25], [64.9, 24], [67.2, 22.2]].map(([x, y], i) => `<i class="ufo-lamp" style="left:${x}%;top:${y}%;--n:${i}"></i>`).join("")}</span></span>`;

// Don't Count Your Chickens: three chicks behind the word. Pieces and places (%): tools/chickens/logo.py.
const CHICKS_MOVE = false; // waits for Kevin's pick: the chicks peek out (as it is), or bump heads (add class "bump" to .chk)
const CHICKS = "/brand/hubs/games/chickens.webp", CHICKS_BOX = "aspect-ratio:1000/426", CHICK_AT = [[18.591, 25.939, 13.143, 32.277], [41.729, 22.3, 13.743, 33.568], [69.915, 28.873, 13.143, 30.869]];
const chickLogo = () => { const pic = (n) => `<img src="${DIR}chickens-${n}.webp" alt="" style="position:absolute;inset:0;width:100%;height:100%">`;
  return `<span class="lgx-fit"><span class="lgx chk" data-logo="chickens" style="${CHICKS_BOX};--r:2.3474;--d:${(-Math.random() * 6).toFixed(2)}s"><span class="chk-board">${pic("board")}</span>${CHICK_AT.map(([x, y, w, hh], n) => `<span style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%;--n:${n}"><span class="chk-duck"><span class="chk-nod">${pic("chick" + n)}</span></span></span>`).join("")}<span style="inset:0">${pic("word")}</span></span></span>`; };
// Chess (Kevin 2026-12-30: "I like logo 3, but i like the light coming across like logo 1... could you merge the two please"): one airbrushed poster picture. The light swings across, behind the glass, and turns the red
// letters cream where it lands; the olive bobs in the drink. "lit" is the cream word, seen only through the light's own shape (ray), and turned back so that it stays put. Pieces: tools/chess/logo/logo.py.
const MARTINI = "/brand/hubs/games/chess.webp", MARTINI_BOX = "aspect-ratio:870/590";
const martiniLogo = () => { const at = "/brand/chess/logo/", pic = (n) => `<img class="mtl-${n}" src="${at}${n}.webp" alt="">`;
  return `<span class="lgx-fit"><span class="lgx mtl" data-logo="chess" style="${MARTINI_BOX};--r:1.4746;--d:${(-Math.random() * 9).toFixed(2)}s">${pic("base")}${pic("glow")}${pic("far")}${pic("near")}${pic("olive")}</span></span>`; };

// Final Reel (Kevin's picks 2026-12-30: "Logo 5. Breaking out", then "2 letter by letter"): the gold letters step out of the emerald plaque one after the other, twice in eight seconds, while the
// plaque sways a little. Pieces and places (%): project files concepts/final-reel/new-york/logo/src/breaking-out/logobake.cjs.
const PLAQUE = "/brand/games/final-reel.webp", PLAQUE_BOX = "aspect-ratio:980/1025", PLAQUE_AT = [[0, 20.195, 20.816, 48.39], [22.143, 17.854, 10.612, 40.293], [35.612, 14.927, 21.735, 39.707], [57.143, 16.39, 26.735, 43.317], [83.367, 20.195, 16.633, 48], [11.122, 55.024, 23.673, 43.902], [35.816, 51.902, 17.551, 41.756], [55.816, 52.683, 17.551, 42.927], [74.694, 55.22, 17.959, 44.78]];
const plaqueLogo = () => `<span class="lgx-fit"><span class="lgx frl" data-logo="final-reel" style="${PLAQUE_BOX};--r:.9561;--d:${(-Math.random() * 4).toFixed(2)}s"><span class="frl-sway"><img src="/brand/final-reel/ny/logo/plaque.webp" alt="" style="inset:0;width:100%;height:100%">${PLAQUE_AT.map(([x, y, w, hh], i) =>
  `<img class="frl-l" src="/brand/final-reel/ny/logo/${i}.webp" alt="" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%;--t:${(i < 5 ? .5 + i * .17 : .82 + (i - 5) * .17).toFixed(2)}s">`).join("")}</span></span></span>`;

// Greedy Guts (Kevin 2026-12-28: "Make it dynamic"): the crown jumps on the G, the dragon's tail swishes behind the Y, the duck winks and the jewels twinkle. Pieces and places (%): tools/greedy-guts/logo.py.
const HEAP = "/brand/hubs/games/greedy-guts.webp", HEAP_BOX = "aspect-ratio:863/817";
const heapLogo = () => { const pic = (n, x, y, w, hh) => `<img class="gg-${n}" src="/brand/greedy/logo/${n}.webp" alt="" style="inset:auto;left:${x}%;top:${y}%;width:${w}%;height:${hh}%;max-width:none">`;
  return `<span class="lgx-fit"><span class="lgx ggl" data-logo="greedy-guts" style="${HEAP_BOX};--r:1.0563;--d:${(-Math.random() * 8).toFixed(2)}s">${pic("tail", 73.81, 2.33, 26.19, 50.06)}${pic("letters", 1.74, 17.63, 98.26, 82.37)}${pic("crown", 0.0, 0.0, 29.08, 26.07)}<i class="gg-lid"></i>${[[45, 82.5, 1], [85, 85, .8], [18, 9, .75]].map(([x, y, z], n) => `<i class="gg-star" style="left:${x}%;top:${y}%;--z:${z};--n:${n}"></i>`).join("")}</span></span>`; };

// Rich Pickings (Kevin's pick 2026-12-28, "cash explosion... but less stuff coming out of it"): the bulbs of the sign take turns, three loose coins bob about, and the gold glints. Pieces: tools/bums/logo.py.
const CASH = "/brand/hubs/games/rich-pickings.webp", CASH_BOX = "aspect-ratio:1040/640";
const cashLogo = () => { const pic = (n, c) => `<img class="${c}" src="/brand/bums/logo/${n}.webp" alt="">`;
  return `<span class="lgx-fit"><span class="lgx rpl" data-logo="rich-pickings" style="${CASH_BOX};--r:1.625;--d:${(-Math.random() * 6 - 5).toFixed(2)}s">${pic("sign", "rp-sign")}${pic("off0", "rp-sign rp-off")}${pic("off1", "rp-sign rp-off two")}${[[0, 27, 10.5, 58], [89.5, 45, 10, 0], [13, 84, 9, 24]].map(([x, y, w, r], n) => `<span class="rp-coin" style="left:${x}%;top:${y}%;width:${w}%;rotate:${r}deg;--n:${n}">${pic("coin", "")}</span>`).join("")}${[[17, 27, 1], [64, 23, .8]].map(([x, y, z], n) => `<i class="rp-star" style="left:${x}%;top:${y}%;--z:${z};--n:${n}"></i>`).join("")}</span></span>`; };

// Live at Eight (Kevin's pick 2026-12-28, "Rex Steals the Show"): Rex pops up between LIVE and AT, and his comb-over has a life of its own. The still one is made by tools/one-take-story/logo.py.
const REX = "/brand/games/one-take.webp", REX_BOX = "aspect-ratio:1100/767";
const rexLogo = () => { const pic = (n, c) => `<img class="${c}" src="/brand/one-take/${n}.webp" alt="">`;
  return `<span class="lgx-fit"><span class="lgx rxl" data-logo="one-take" style="${REX_BOX};--r:1.4342;--d:${(-Math.random() * 3).toFixed(2)}s"><span class="rxl-box"><span class="rxl-pop">${pic("rex/grin", "rxl-rex")}${pic("rex/hair", "rxl-rex rxl-hair")}</span></span>${pic("logo/word", "rxl-word")}</span></span>`; };

// Dinner with the Enemy (Kevin's picks 2026-12-28, the wartime poster, tilted): every eight seconds the fork hops up and stabs the table, and the words jump. Pieces and places (%):
// tools/dinner/logo.py. soon = just before the stab, for the curtains.
const POSTER = "/brand/games/dinner.webp", POSTER_BOX = "aspect-ratio:1100/799", POSTER_AT = { words: [1.091, 5.006, 98.909, 58.448], enemy: [0, 52.941, 99.636, 47.059], fork: [19.636, 0, 11.182, 50.188] };
const posterLogo = (soon) => `<span class="lgx-fit"><span class="lgx dne" data-logo="inside-job" style="${POSTER_BOX};--r:1.3767;--d:${(soon ? -2.4 : -Math.random() * 8).toFixed(2)}s">${Object.entries(POSTER_AT).map(([n, [x, y, w, hh]]) =>
  `<img class="dne-${n}" src="/brand/dinner/logo/${n}.webp" alt="" style="inset:auto;left:${x}%;top:${y}%;width:${w}%;height:${hh}%;max-width:none">`).join("")}</span></span>`;

// The Vault (Kevin 2026-12-29: "its not a dynamic logo"): every nine seconds the door's wheel of gold spokes spins open and back like a safe being cracked, the word jumps
// and the gold catches the light. Pieces: tools/vault/logo.py.
const VAULT = "/brand/the-vault.webp";
const vaultLogo = () => { const at = "/brand/games/fx/the-vault-";
  return `<span class="lgx-fit"><span class="lgx vlt" data-logo="the-vault" style="aspect-ratio:711/542;--r:1.3118;--d:${(-Math.random() * 9).toFixed(2)}s"><img src="${at}door.webp" alt="">` +
    `<img class="vlt-wheel" src="${at}wheel.webp" alt="" style="inset:auto;left:17.581%;top:8.487%;width:61.885%;height:81.181%;max-width:none"><span class="lgx-l vlt-word"><img src="${at}words.webp" alt=""><span class="lgx-shine" style="-webkit-mask-image:url(${at}words.webp);mask-image:url(${at}words.webp)"><i></i></span></span></span></span>`; };

// The Last Million (Kevin's pick 2026-12-30: an emerald and gold auction tag, "just have the last million"): the tag swings from its eyelet, the tassel lags behind, and light runs over the gold.
// Pieces and the tassel's place (%): tools/million/logo.py.
const LOT_TAG = "/brand/games/last-million.webp", LOT_BOX = "aspect-ratio:1100/458";
const lotLogo = () => { const at = "/brand/last-million/logo/";
  return `<span class="lgx-fit"><span class="lgx emt" data-logo="last-million" style="${LOT_BOX};--r:2.4017;--d:${(-Math.random() * 8).toFixed(2)}s"><span class="emt-swing"><img class="emt-tassel" src="${at}tassel.webp" alt="" style="inset:auto;left:0;top:57.697%;width:13.832%;height:42.303%;max-width:none"><img src="${at}tag.webp" alt="">` +
    `<span class="lgx-shine" style="-webkit-mask-image:url(${at}tag.webp);mask-image:url(${at}tag.webp)"><i></i></span>${[[21, 9, 1], [96, 33, .8], [52, 87, .7]].map(([x, y, z], n) => `<i class="emt-star" style="left:${x}%;top:${y}%;--z:${z};--n:${n}"></i>`).join("")}</span></span></span>`; };

const HORNS = "/brand/hubs/games/truth-or-sip.webp"; // Truth or Sip moves on the curtains too
const FOIL = "/brand/hubs/games/balls-deep.webp"; // and so does Balls Deep
const BATHTUB = "/brand/hubs/games/kings-cup.webp"; // and so does Kings Cup
const PUBSIGN = "/brand/hubs/games/last-orders.webp"; // and so does Last Orders

/** HTML for an animated logo, or "" when the logo has no effects. */
export function fxLogo(src) {
  if (src === LEAFY) return leafLogo();
  if (src === BALLOONS) return balloonsLogo();
  if (src === DESK_LOGO) return deskLogo();
  if (src === QUILL) return quillLogo();
  if (src === STORM) return stormLogo();
  if (src === HUNT) return huntLogo();
  if (src === SUMMIT) return summitLogo();
  if (src === GIZA) return pyramidLogo();
  if (src === SAUCER) return saucerLogo();
  if (CHICKS_MOVE && src === CHICKS) return chickLogo();
  if (src === MARTINI) return martiniLogo();
  if (src === PLAQUE) return plaqueLogo();
  if (src === HEAP) return heapLogo();
  if (src === CASH) return cashLogo();
  if (src === REX) return rexLogo();
  if (src === POSTER) return posterLogo();
  if (src === VAULT) return vaultLogo();
  if (src === LOT_TAG) return lotLogo();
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

// Mischief in Colour: it writes itself in gold, then its poppies pop open (Kevin 2027-01-03, "The Quill"): lib/mischieflogo.js
const QUILL = "/brand/games/mischief.webp", QUILL_BOX = "aspect-ratio:880/600";
const quillLogo = (soon) => `<span class="lgx-fit"><span class="lgx" data-logo="mischief" style="${QUILL_BOX};--r:1.4667"><mischief-logo${soon ? " soon" : ""} style="position:absolute;inset:0;display:block"></mischief-logo></span></span>`;
/** Snakes Alive!: the writing stands still and the leaves behind it rustle, as if a breeze blows through from the left (tools/double-bill/logopack.py). */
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
  const d = src === BALLOONS || src === DESK_LOGO ? { w: 16, h: 9 } : m && LOGOFX[m[1]];
  const delay = -(Math.random() * 6).toFixed(2);
  if (src === LEAFY) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:16/9">${fxLogo(src)}</span>`;
  if (src === QUILL) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${QUILL_BOX}">${quillLogo()}</span>`;
  if (src === STORM) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:2">${stormLogo()}</span>`;
  if (src === HUNT) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="aspect-ratio:938/514">${huntLogo()}</span>`;
  if (src === SUMMIT) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${SUMMIT_BOX}">${summitLogo()}</span>`;
  if (src === GIZA) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${GIZA_BOX}">${pyramidLogo()}</span>`;
  if (src === SAUCER) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${SAUCER_BOX}">${saucerLogo()}</span>`;
  if (CHICKS_MOVE && src === CHICKS) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${CHICKS_BOX}">${chickLogo()}</span>`;
  if (src === MARTINI) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${MARTINI_BOX}">${martiniLogo()}</span>`;
  if (src === PLAQUE) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${PLAQUE_BOX}">${plaqueLogo()}</span>`;
  if (src === HEAP) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${HEAP_BOX}">${heapLogo()}</span>`;
  if (src === CASH) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${CASH_BOX}">${cashLogo()}</span>`;
  if (src === REX) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${REX_BOX}">${rexLogo()}</span>`;
  if (src === POSTER) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${POSTER_BOX}">${posterLogo()}</span>`;
  if (src === LOT_TAG) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}" style="${LOT_BOX}">${lotLogo()}</span>`;
  if (crackleLogo(src)) return `<span class="${cls} lgx-lobby" role="img" aria-label="${esc(alt)}">${crackleLogo(src)}</span>`;
  if (d) return `<span class="${cls} lgx-lobby${d.smoke ? " lgx-smoky" : ""}" role="img" aria-label="${esc(alt)}" style="aspect-ratio:${d.w}/${d.h}">${fxLogo(src)}</span>`;
  return `<span class="${cls} lgx-lobby lgx-plain" role="img" aria-label="${esc(alt)}" style="--d:${delay}s"><img src="${esc(src)}" alt="">` +
    `<span class="lgx-shine" style="-webkit-mask-image:url(${esc(src)});mask-image:url(${esc(src)})"><i></i></span></span>`;
}

/** A game's logo for the curtains: the moving one where a game has its own, or else its picture. */
export function curtainLogo(src) {
  const t = document.createElement("template");
  t.innerHTML = src === STORM || src === SUMMIT || src === GIZA || src === MARTINI || src === PLAQUE || src === HEAP || src === CASH || src === REX || src === LOT_TAG || src === HORNS || src === BATHTUB || src === FOIL || src === PUBSIGN || crackleLogo(src) ? lobbyLogo(src, "", "curtain-logo")
    : src === POSTER ? `<span class="curtain-logo lgx-lobby" style="${POSTER_BOX}">${posterLogo(true)}</span>`
    : src === QUILL ? `<span class="curtain-logo lgx-lobby" style="${QUILL_BOX}">${quillLogo(true)}</span>`
    : src === HUNT ? `<span class="curtain-logo lgx-lobby" style="aspect-ratio:938/514">${huntLogo(true)}</span>` : `<img class="curtain-logo" src="${src}" alt="">`;
  return t.content.firstElementChild;
}
