// Poker chips used across the whole app (Kevin 2026-12-06): strong solid colours, white edge spots, no white centres.
// Players are chips in their colour with their character in the middle; answers A-D are chips from a four-colour deck.
import { avatarPic } from "../data/avatars.js";
import { MOODS } from "../data/moods.js";

const SPOTS = '<circle cx="50" cy="50" r="43.5" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="13.66 9.1"/>';
const INLAY = '<circle cx="50" cy="50" r="33" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>';

/** A chip in any colour (CSS colours or var()s allowed), with inner SVG markup in its middle. */
export function chipSvg(fill, inner = "", shade) {
  const sh = shade || `color-mix(in srgb, ${fill} 62%, #000)`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" style="fill:${fill}"/>${SPOTS}<circle cx="50" cy="50" r="33" style="fill:${fill};stroke:${sh}" stroke-width="2"/>${INLAY}${inner}</svg>`;
}

/** The character's picture as svg markup on the 100x100 chip. */
const picture = (color, icon) => { const { src, box: [x, y, w, h] } = avatarPic(icon, color || "--p4"); return `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}"/>`; };
const SVG = '<svg viewBox="0 0 100 100" aria-hidden="true" overflow="visible" style="overflow:visible">';

/** A player's chip: their character, with the rim in their colour (a CSS var name like "--p1", or a hex colour). Hats and props stick out past the chip. */
export const playerChipSvg = (color, icon) => `${SVG}${picture(color, icon)}</svg>`;

/** A player's chip character with their short name (3 letters) on a small plate across the bottom edge. */
export function namedChipSvg(color, icon, name) {
  const nm = (String(name || "").replace(/^the \s*(?=\S)/i, "").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3) || "?").toUpperCase().replace(/[<&]/g, "");
  return `${SVG}${picture(color, icon)}<rect x="24" y="83" width="52" height="21" rx="10.5" fill="#14100c" stroke="#d4b07a" stroke-width="1.8"/><text x="51" y="98.6" text-anchor="middle" font-family="'Open Sans', Arial, sans-serif" font-weight="800" font-size="15" letter-spacing="2" fill="#fff">${nm}</text></svg>`;
}

/** A player's chip drawn on a canvas for the intro films: w x h showing the area `view` (x, y, width, height) of the 100x100 chip, shrunk if the hat would poke out of it.
 *  mood: another face, "shock", "flat" or "sly" (data/moods.js). */
export async function playerChipCanvas(color, icon, w, h, view, mood) {
  const { src, box } = avatarPic(icon, color), img = new Image(); img.src = src; await img.decode();
  const [vx, vy, vw, vh] = view, foot = 98, k = Math.min(1, (foot - vy) / (foot - box[1]), (vy + vh - foot) / Math.max(1, box[1] + box[3] - foot), (50 - vx) / (50 - box[0]), (vx + vw - 50) / (box[0] + box[2] - 50));
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.scale(w / vw, h / vh); x.translate(50 - vx, foot - vy); x.scale(k, k);
  x.drawImage(img, box[0] - 50, box[1] - foot, box[2], box[3]);
  const pic = /(\w+)-\d\.webp$/.exec(src)[1], at = mood && MOODS[pic][mood]; // Bony Tony has no "flat": his jaw is always shut
  if (at) {
    const [mx, my, mw, mh] = at, face = new Image(); face.src = `/img/chips/moods/${pic}-${mood}.webp`;
    if (await face.decode().then(() => true, () => false)) x.drawImage(face, mx - 50, my - foot, mw, mh); // without it they keep their everyday face
  }
  return c;
}

/* Answer chips: A black, B red, C blue, D green (four-colour deck). Kevin 2026-12-06: letter only, no suit pip,
   in the same Open Sans 700 as the rail captions (37/100 of the chip = 26px on a 70px chip). */
export const ANSWER_COLORS = ["#1c1c22", "#e0262f", "#1f6fe5", "#18a04a"];
const PIPS = [
  '<path d="M50 22 C42 34 28 40 28 52 C28 61 36 66 44 62 C43 68 40 72 37 75 L63 75 C60 72 57 68 56 62 C64 66 72 61 72 52 C72 40 58 34 50 22Z"/>',
  '<path d="M50 74 C40 64 26 55 26 42 C26 33 33 27 40 27 C45 27 48 30 50 34 C52 30 55 27 60 27 C67 27 74 33 74 42 C74 55 60 64 50 74Z"/>',
  '<path d="M50 22 L72 50 L50 78 L28 50Z"/>',
  '<circle cx="50" cy="32" r="14"/><circle cx="34" cy="54" r="14"/><circle cx="66" cy="54" r="14"/><path d="M46 50 L54 50 L58 76 L42 76Z"/>',
];
export const SUITS = ["spade", "heart", "diamond", "club"];
/** The chip for answer i (0 = A). Past D the colours and suits repeat with the next letters. */
export function answerChipSvg(i) {
  const k = i % 4, L = "ABCDEFGH"[i] || "";
  return chipSvg(ANSWER_COLORS[k], `<text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-family="'Open Sans', Arial, sans-serif" font-weight="700" font-size="37" fill="#fff">${L}</text>`);
}
/** Answer chip as an element (span.achip), for answer buttons on the TV and phones. */
export function answerChip(i, cls = "achip") {
  const el = document.createElement("span");
  el.className = cls;
  el.setAttribute("aria-hidden", "true");
  el.innerHTML = answerChipSvg(i);
  return el;
}
