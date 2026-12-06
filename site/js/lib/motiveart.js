// Motive (Classic hub): a murder at the Grand Hotel. Suspects, weapons and rooms, with gold line drawings, shared by
// the TV and the phones. All original characters and places.
import { h } from "./util.js";

const GOLD = "#e2c07f";
export const SUSPECTS = [
  { id: "duke", name: "Duke Mercer", role: "The Bandleader", art: `<path d="M43 74 L50 78 L57 74 L57 82 L50 78 L43 82 Z"/><path d="M35 34 Q50 20 65 34"/><path d="M72 58 L90 40"/>` },
  { id: "lola", name: "Lola Fairweather", role: "The Starlet", art: `<path d="M34 46 Q30 24 50 22 Q72 22 66 46 Q74 52 64 60 M34 46 Q26 54 36 60"/><path d="M38 76 Q50 84 62 76" stroke-dasharray="1 5"/>` },
  { id: "celeste", name: "Celeste Vane", role: "The Heiress", art: `<path d="M30 40 Q30 18 50 18 Q70 18 70 40 Z M26 40 H74"/><path d="M60 26 l10 -10"/>` },
  { id: "felix", name: "Felix Marlowe", role: "The Croupier", art: `<path d="M30 36 H70 L62 28 H38 Z"/><path d="M40 70 L50 84 L60 70"/>` },
  { id: "henri", name: "Henri Batiste", role: "The Chef", art: `<path d="M36 30 Q28 14 42 14 Q50 4 58 14 Q72 14 64 30 Z M36 30 H64"/><path d="M44 50 Q50 54 56 50"/>` },
  { id: "billy", name: "Billy Quinn", role: "The Bellhop", art: `<path d="M38 28 H62 V20 H38 Z M38 28 Q36 40 40 52 M62 28 Q64 40 60 52"/><circle cx="50" cy="80" r="2"/><circle cx="50" cy="88" r="2"/>` },
];
export const WEAPONS = [
  { id: "vial", name: "Poison Vial", art: `<path d="M42 18 H58 M44 18 V40 L30 70 Q28 80 38 80 H62 Q72 80 70 70 L56 40 V18 M34 62 H66"/>` },
  { id: "hatpin", name: "Hatpin", art: `<circle cx="34" cy="28" r="10"/><circle cx="31" cy="25" r="3"/><path d="M41 35 L80 82"/>` },
  { id: "bottle", name: "Champagne Bottle", art: `<path d="M44 14 H56 V30 Q66 38 66 50 V82 Q66 86 62 86 H38 Q34 86 34 82 V50 Q34 38 44 30 Z M34 56 H66 M34 70 H66 M42 14 Q50 8 58 14"/>` },
  { id: "scarf", name: "Silk Scarf", art: `<path d="M24 30 Q50 18 76 30 Q66 44 58 42 L66 84 L56 84 L52 46 L48 84 L38 84 L44 42 Q34 44 24 30 Z"/>` },
  { id: "opener", name: "Letter Opener", art: `<path d="M50 14 L56 24 L56 62 L50 86 L44 62 L44 24 Z M38 62 H62 M50 24 V60"/>` },
  { id: "trophy", name: "Golf Trophy", art: `<path d="M34 20 H66 V40 Q66 58 50 60 Q34 58 34 40 Z M34 26 Q20 26 22 38 Q24 48 36 48 M66 26 Q80 26 78 38 Q76 48 64 48 M50 60 V72 M38 72 H62 V82 H38 Z"/>` },
];
// Rooms: level 0 = roof (spans both sides), 1-3 floors, 4 = basement; side 0 left, 1 right.
export const ROOMS = [
  { id: "roof", name: "Roof Garden", lvl: 0, side: -1, art: `<path d="M50 82 Q46 60 52 38 M52 38 Q36 26 20 34 M52 38 Q40 18 54 14 M52 38 Q66 22 80 28 M52 38 Q70 38 76 52 M52 38 Q36 42 30 56 M36 84 H66"/>` },
  { id: "pent", name: "Penthouse", lvl: 1, side: 0, art: `<path d="M50 16 V30 M30 42 Q50 52 70 42 M30 42 V48 M70 42 V48 M50 30 L30 42 M50 30 L70 42 M50 30 V54 M24 60 Q50 72 76 60 M50 54 L24 60 M50 54 L76 60"/><circle cx="24" cy="66" r="3"/><circle cx="76" cy="66" r="3"/><circle cx="50" cy="74" r="3"/>` },
  { id: "film", name: "Picture House", lvl: 1, side: 1, art: `<circle cx="50" cy="50" r="28"/><circle cx="50" cy="50" r="5"/><circle cx="50" cy="34" r="7"/><circle cx="50" cy="66" r="7"/><circle cx="34" cy="50" r="7"/><circle cx="66" cy="50" r="7"/>` },
  { id: "cards", name: "Card Room", lvl: 2, side: 0, art: `<rect x="22" y="28" width="32" height="46" rx="4" transform="rotate(-12 38 51)"/><rect x="44" y="26" width="32" height="46" rx="4" transform="rotate(10 60 49)"/><path d="M60 44 l5 7 l-5 7 l-5 -7z"/>` },
  { id: "bath", name: "Turkish Bath", lvl: 2, side: 1, art: `<path d="M20 52 H80 V58 Q80 76 62 76 H38 Q20 76 20 58 Z M30 76 L26 84 M70 76 L74 84 M36 44 Q32 36 38 30 Q42 24 38 18 M50 44 Q46 36 52 30 Q56 24 52 18 M64 44 Q60 36 66 30 Q70 24 66 18"/>` },
  { id: "lobby", name: "Lobby", lvl: 3, side: 0, art: `<path d="M22 72 H78 M28 72 Q28 40 50 40 Q72 40 72 72 M50 40 V33 M44 33 H56"/>` },
  { id: "bar", name: "Cocktail Bar", lvl: 3, side: 1, art: `<path d="M26 26 H74 L50 54 Z M50 54 V78 M36 80 H64 M60 18 L48 44"/><circle cx="47" cy="40" r="4"/>` },
  { id: "kitchen", name: "Kitchen", lvl: 4, side: 0, art: `<path d="M24 46 H76 V70 Q76 78 68 78 H32 Q24 78 24 70 Z M18 46 H24 M76 46 H82 M40 40 Q38 30 44 24 M52 40 Q50 30 56 24 M64 40 Q62 32 66 28"/>` },
  { id: "cellar", name: "Wine Cellar", lvl: 4, side: 1, art: `<ellipse cx="50" cy="50" rx="24" ry="28"/><path d="M27 38 H73 M27 62 H73 M50 22 V78"/><circle cx="50" cy="50" r="5"/>` },
];
export const LEVEL = ["ROOFTOP", "FLOOR 3", "FLOOR 2", "FLOOR 1", "BASEMENT"];
export const ALL = [...SUSPECTS.map((x) => ({ ...x, kind: "suspect" })), ...WEAPONS.map((x) => ({ ...x, kind: "weapon" })), ...ROOMS.map((x) => ({ ...x, kind: "room" }))];
export const BY = Object.fromEntries(ALL.map((x) => [x.id, x]));
/** Steps between rooms: stairs and corridors one step each; the lift goes anywhere for 4. */
export function steps(a, b) {
  const A = BY[a], B = BY[b];
  const side = A.side < 0 || B.side < 0 ? 0 : Math.abs(A.side - B.side);
  return Math.min(Math.abs(A.lvl - B.lvl) + side, 4);
}
const BUST = `<path d="M22 96 Q24 70 50 68 Q76 70 78 96"/><ellipse cx="50" cy="44" rx="15" ry="18"/>`;
/** The gold line drawing for any card id, as an element. */
export function artEl(id, size = 60, sw = 3.2) {
  const x = BY[id];
  const el = h("span", { class: "mo-art", "aria-hidden": "true" });
  el.innerHTML = `<svg width="${size}" height="${size}" viewBox="0 0 100 100" fill="none" stroke="${GOLD}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${x.kind === "suspect" ? BUST : ""}${x.art}</svg>`;
  return el;
}
const KIND = { suspect: "SUSPECT", weapon: "WEAPON", room: "ROOM" };
/** A clue card: black front, gold edge, kind, drawing, name. size: width in px. */
export function clueCard(id, { size = 130, lit = false, dim = false, onPick = null, back = false } = {}) {
  const x = BY[id];
  const kids = back ? [h("span", { class: "mo-q" }, "?")] : [h("small", {}, KIND[x.kind]), artEl(id, size * 0.42), h("b", {}, x.name)];
  return h(onPick ? "button" : "div", { class: "mo-card" + (lit ? " lit" : "") + (dim ? " dim" : "") + (back ? " back" : ""), type: onPick ? "button" : null, style: { "--w": size + "px" },
    onclick: onPick || null, "aria-label": back ? "A hidden card" : `${KIND[x.kind].toLowerCase()}: ${x.name}` }, h("span", { class: "mo-face" }, ...kids));
}
