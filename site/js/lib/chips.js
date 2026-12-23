// Poker chips used across the whole app (Kevin 2026-12-06): strong solid colours, white edge spots, no white centres.
// Players are chips in their colour with their character in the middle; answers A-D are chips from a four-colour deck.
import { avatarLayers } from "../data/avatars.js";

const SPOTS = '<circle cx="50" cy="50" r="43.5" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="13.66 9.1"/>';
const INLAY = '<circle cx="50" cy="50" r="33" fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>';

/** A chip in any colour (CSS colours or var()s allowed), with inner SVG markup in its middle. */
export function chipSvg(fill, inner = "", shade, back = "") {
  const sh = shade || `color-mix(in srgb, ${fill} 62%, #000)`;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"${back || back === null ? ' overflow="visible" style="overflow:visible"' : ""}>${back || ""}<circle cx="50" cy="50" r="48" style="fill:${fill}"/>${SPOTS}<circle cx="50" cy="50" r="33" style="fill:${fill};stroke:${sh}" stroke-width="2"/>${INLAY}${inner}</svg>`;
}

/** A player's chip: their colour (a CSS var name like "--p1", or a colour) as a chip character. Hats and props stick out past the chip. */
export function playerChipSvg(color, icon) {
  const c = color || "--gold", fill = c.startsWith("--") ? `var(${c})` : c;
  const { back, front } = avatarLayers(icon, c);
  return chipSvg(fill, front, undefined, back || null);
}

/** A player's chip character with their short name (3 letters) on a small plate across the bottom edge. */
export function namedChipSvg(color, icon, name) {
  const c = color || "--gold", fill = c.startsWith("--") ? `var(${c})` : c;
  const { back, front } = avatarLayers(icon, c);
  const nm = (String(name || "").replace(/[^\p{L}\p{N}]/gu, "").slice(0, 3) || "?").toUpperCase().replace(/[<&]/g, "");
  return chipSvg(fill, front + `<rect x="24" y="83" width="52" height="21" rx="10.5" fill="#14100c" stroke="#d4b07a" stroke-width="1.8"/><text x="51" y="98.6" text-anchor="middle" font-family="'Open Sans', Arial, sans-serif" font-weight="800" font-size="15" letter-spacing="2" fill="#fff">${nm}</text>`, undefined, back || null);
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
