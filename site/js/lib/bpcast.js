// Balls Deep cast: the six party guests who heckle. In the game they are 3D chips like the players' (tools/profile-chips/party.js, 2026-12-26), a chip with the line
// beside it and no box, the chip centred on the text. Lines: data/bplines.js. The flat drawings below (Kevin 2026-12-09) are only used by Last Card now.
import { h, shuffle } from "./util.js";
import { LINES } from "../data/bplines.js";
const chip = (body, spots, edge = "#000") => `<circle cx="50" cy="50" r="48" fill="${body}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${spots}" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="${body}" stroke="${edge}" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="${spots}" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`;
const wrap = (inner) => `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const L = (d, c, w = 2.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;

export const CHARS = [
  { id: "ref", name: "The Ref", color: "#f3ead6",
    svg: wrap(`${chip("#f3ead6", "#141416", "#141416")}
      <path d="M17 50 A33 33 0 0 1 83 50" fill="none" stroke="#141416" stroke-width="0"/>
      ${L("M31 36 L45 40", "#141416", 3.6)}${L("M55 38 L69 31", "#141416", 3.6)}
      <circle cx="39" cy="46" r="3.6" fill="#141416"/><circle cx="61" cy="45" r="3.6" fill="#141416"/>
      <ellipse cx="50" cy="64" rx="6" ry="5" fill="#141416"/>
      <g><rect x="44" y="60" width="26" height="9" rx="4.5" fill="#c9ccd2" stroke="#141416" stroke-width="1.6"/><circle cx="68" cy="64.5" r="6.5" fill="#c9ccd2" stroke="#141416" stroke-width="1.6"/><circle cx="68" cy="64.5" r="2.2" fill="#141416"/>${L("M70 70 Q80 82 74 94", "#c4202f", 2)}</g>
      ${L("M80 54 L88 50 M82 60 L91 60 M80 66 L88 70", "#141416", 1.8)}
      <g transform="rotate(-6 50 10)">${F("M26 15 Q27 -2 50 -4 Q73 -2 74 15 Z", "#f3ead6", `stroke="#141416" stroke-width="1.8"`)}${L("M35 -0.5 Q33 7 34 15 M44 -3.6 V15 M56 -3.6 V15 M65 -0.5 Q67 7 66 15", "#141416", 4.6)}<circle cx="50" cy="-4.5" r="2.6" fill="#141416"/>${F("M26 13 H76 Q92 14 94 19 Q80 21 26 19 Z", "#141416")}</g>`) },
  { id: "chad", name: "Chad", color: "#c4202f",
    svg: wrap(`${chip("#c4202f", "#f3ead6", "#5a0c12")}
      ${L("M31 41 Q38 36 46 40", "#1d0a0c", 3.2)}${L("M54 40 Q62 36 69 41", "#1d0a0c", 3.2)}
      <circle cx="39" cy="47" r="3.6" fill="#1d0a0c"/><circle cx="61" cy="47" r="3.6" fill="#1d0a0c"/>
      ${F("M34 57 Q50 74 68 56 Q52 62 34 57 Z", "#fff", `stroke="#1d0a0c" stroke-width="2"`)}${L("M40 60 L41 63 M46 61 L46 64 M52 61 L52 64 M58 60 L58 63", "#1d0a0c", 1)}
      <g>${F("M22 14 Q22 -8 50 -10 Q78 -8 78 14 Z", "#1f4fa8", `stroke="#0b1d44" stroke-width="1.6"`)}${L("M50 -10 V12", "#0b1d44", 1.2)}<circle cx="50" cy="-9.5" r="2.6" fill="#1f4fa8" stroke="#0b1d44" stroke-width="1.2"/>
      ${F("M22 13 Q10 13 2 20 Q4 24 12 22 Q18 18 26 17 Z", "#1f4fa8", `stroke="#0b1d44" stroke-width="1.6"`)}<rect x="22" y="9" width="56" height="5" fill="#f3ead6"/></g>
      <g transform="translate(76 70) rotate(18)">${F("M-7 -10 H7 L5 10 H-5 Z", "#d81f2a", `stroke="#5a0c12" stroke-width="1.4"`)}<rect x="-7.4" y="-12" width="14.8" height="3" rx="1" fill="#fff"/></g>`) },
  { id: "tina", name: "Tequila Tina", color: "#e0457b",
    svg: wrap(`${chip("#e0457b", "#f2d58e", "#6b1232")}
      ${L("M33 38 Q39 35 45 38", "#2a0a16", 2.2)}${L("M55 38 Q61 35 67 38", "#2a0a16", 2.2)}
      <circle cx="39" cy="47" r="3.6" fill="#2a0a16"/>${L("M35 44 L31 40 M38 43 L36 38.5 M41 43.5 L41.5 39", "#2a0a16", 1.6)}
      ${L("M55 48 Q61 45 67 48", "#2a0a16", 2.6)}${L("M66 47 L70 43 M63 45 L65 41", "#2a0a16", 1.6)}
      ${F("M40 62 Q45 57 50 60 Q55 57 60 62 Q55 69 50 68 Q45 69 40 62 Z", "#c8102e", `stroke="#6b1232" stroke-width="1.2"`)}${L("M41 62 Q50 64 59 62", "#6b1232", 1.2)}
      <g>${F("M28 4 C20 -6 32 -12 37 -4 C42 -12 54 -6 46 4 L37 11 Z", "#ff2e7e", `stroke="#2a0a16" stroke-width="1.6"`)}${F("M54 4 C46 -6 58 -12 63 -4 C68 -12 80 -6 72 4 L63 11 Z", "#ff2e7e", `stroke="#2a0a16" stroke-width="1.6"`)}${L("M46 2 Q50 -1 54 2", "#2a0a16", 2)}</g>
      <g transform="translate(88 66)"><path d="M-9 0 A9 9 0 0 1 9 0 Z" fill="#7cc242" stroke="#2a5a12" stroke-width="1.4"/><path d="M-6 -.5 A6 6 0 0 1 6 -.5" fill="none" stroke="#e9f6c8" stroke-width="1.4"/></g>`) },
  { id: "nana", name: "Nana Gin", color: "#8e6bb8",
    svg: wrap(`<g>${[24, 40, 56, 72].map((x, i) => `<rect x="${x - 7}" y="${-4 + (i % 2) * 3}" width="14" height="19" rx="6" fill="${i % 2 ? "#f6a8c4" : "#9fd3f2"}" stroke="#3b2652" stroke-width="1.6"/>${L(`M${x - 5} ${2 + (i % 2) * 3} H${x + 5} M${x - 5} ${8 + (i % 2) * 3} H${x + 5}`, "#3b2652", 1)}`).join("")}</g>
      ${chip("#8e6bb8", "#f3ead6", "#3b2652")}
      ${F("M27 40 Q36 36 47 41 L45 50 Q37 53 29 49 Z", "none", `stroke="#f2d58e" stroke-width="2.4"`)}${F("M53 41 Q64 36 73 40 L71 49 Q63 53 55 50 Z", "none", `stroke="#f2d58e" stroke-width="2.4"`)}${L("M47 43 H53 M27 40 L22 36 M73 40 L78 36", "#f2d58e", 2)}
      <circle cx="37.5" cy="45.5" r="3.2" fill="#1d1029"/><circle cx="62.5" cy="45.5" r="3.2" fill="#1d1029"/>
      ${F("M40 62 Q50 59 61 60 Q57 68 49 67 Q43 66 40 62 Z", "#c8102e", `stroke="#4a0a20" stroke-width="1.2"`)}${L("M41 62 Q51 63 60 60.5", "#4a0a20", 1.2)}${L("M61 60 L64 57", "#1d1029", 1.6)}<circle cx="68" cy="55" r="1.6" fill="#1d1029"/>
      ${L("M22 46 Q14 62 24 76", "#f2d58e", 1)}
      <g transform="translate(86 66)">${F("M-10 -14 H10 L2 0 V10 H6 V12 H-6 V10 H-2 V0 Z", "rgba(220,240,255,.35)", `stroke="#f3ead6" stroke-width="1.4"`)}${F("M-6 -9.5 H6 L1.2 -2 H-1.2 Z", "#cfe9ff")}<circle cx="4" cy="-11" r="2.4" fill="#7cc242"/></g>`) },
  { id: "bouncer", name: "The Bouncer", color: "#141416",
    svg: wrap(`${chip("#141416", "#d4b07a", "#000")}
      ${F("M29 36 L47 40 L46 43 L29 40 Z", "#f0d9a8")}${F("M71 36 L53 40 L54 43 L71 40 Z", "#f0d9a8")}
      ${F("M26 44 Q50 40 74 44 L72 52 Q62 56 54 51 L50 48 L46 51 Q38 56 28 52 Z", "#050506", `stroke="#d4b07a" stroke-width="1.4"`)}${L("M31 46 L38 46", "rgba(255,255,255,.45)", 1.6)}
      ${L("M38 66 H62", "#f0d9a8", 3.4)}${L("M36 62 L38 65 L36 68 M64 62 L62 65 L64 68", "#f0d9a8", 1.6)}
      ${L("M62 26 L68 34 M63 31 L67 29", "#f0d9a8", 1.6)}
      <circle cx="86" cy="44" r="3.6" fill="#1a1a1c" stroke="#d4b07a" stroke-width="1.2"/>${L("M86 48 Q81 52 86 56 Q91 60 86 64 Q81 68 86 72 Q90 76 87 82", "#c9ccd2", 1.5)}`) },
  { id: "steve", name: "Sloppy Steve", color: "#2f8f4e",
    svg: wrap(`<g transform="rotate(-16 50 10)">${F("M34 14 L50 -32 L66 14 Z", "#f2c230", `stroke="#3b2a05" stroke-width="1.6"`)}${L("M40 -2 L58 -8 M38 6 L62 0", "#e0457b", 2.4)}<circle cx="50" cy="-33" r="4.6" fill="#e0457b" stroke="#3b2a05" stroke-width="1.2"/></g>
      ${chip("#2f8f4e", "#f2c230", "#0f3a1e")}
      ${L("M32 37 Q39 41 45 38", "#0b1f10", 2.4)}${L("M55 36 Q61 31 68 35", "#0b1f10", 2.4)}
      <circle cx="40" cy="47" r="3" fill="#0b1f10"/><circle cx="60" cy="44" r="4.4" fill="#0b1f10"/>
      <circle cx="50" cy="55" r="5" fill="#e3524f"/>
      ${F("M38 63 Q50 74 63 62 Q50 66 38 63 Z", "#0b1f10")}${F("M48 66 Q52 78 58 68 Z", "#ff7a9a", `stroke="#0b1f10" stroke-width="1"`)}
      <circle cx="80" cy="28" r="3" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.2"/><circle cx="87" cy="20" r="4.4" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.2"/><circle cx="95" cy="10" r="2.2" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="1.2"/>`) },
];


const NAMES = Object.fromEntries(CHARS.map((c) => [c.id, c.name]));

/** Fills {name} {other} {team} {sips} in a line. */
export const fill = (text, t = {}) => text.replace(/\{(\w+)\}/g, (m, k) => (t[k] != null ? t[k] : m));

// No-repeat decks per moment, so the same joke doesn't land twice in a row.
const decks = {};
export function line(kind, tokens = {}, who = null) {
  const pool = (LINES[kind] || []).filter((l) => !who || l[0] === who);
  if (!pool.length) return null;
  const key = kind + (who || "");
  if (!decks[key] || !decks[key].length) decks[key] = shuffle(pool.slice());
  const [w, t] = decks[key].pop();
  // on your own the player is called You, which reads wrong in a joke about somebody
  const called = Object.fromEntries(Object.entries(tokens).map(([k, v]) => [k, v === "You" ? "champ" : v])), text = fill(t, called);
  return [w, text[0].toUpperCase() + text.slice(1).replace(/([.!?] )champ/g, "$1Champ")];
}

let side = 1;
/** Someone at the party has something to say, over the window. Resolves after `ms`. */
export function say(host, said, { ms = 3600 } = {}) {
  if (!said || !host) return Promise.resolve();
  const [who, text] = said; side = -side;
  host.querySelectorAll(".bp-say").forEach((el) => el.remove());
  const el = h("div", { class: "bp-say" + (side > 0 ? " right" : ""), role: "status" }, h("img", { src: `/brand/balls-deep/h-${who === "nana" ? "nanagin" : who}.webp`, alt: NAMES[who], draggable: "false" }), h("p", {}, text));
  host.append(el);
  // the box as wide as its longest line, so the chip sits right beside the words
  const p = el.lastChild, r = document.createRange(); r.selectNodeContents(p); const k = p.getBoundingClientRect().width / p.offsetWidth || 1; p.style.width = `${Math.ceil(r.getBoundingClientRect().width / k) + 4}px`;
  return new Promise((resolve) => { setTimeout(() => { el.classList.add("out"); setTimeout(() => { el.remove(); resolve(); }, 380); }, ms); });
}
