// Inside Job cast (Kevin 2026-12-09): six poker-chip characters built like the Capitalism banker chip, and the two
// ways they talk: a comment square in the middle of the table under the board (small moments and random chatter) and a
// full-screen moment (taken for a ride, the raid, the win). Lines live in data/ijlines.js.
import { h, shuffle } from "./util.js";
import { RANDOM, CARD, EVENT } from "../data/ijlines.js";
const chip = (body, spots, edge = "#000") => `<circle cx="50" cy="50" r="48" fill="${body}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${spots}" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="${body}" stroke="${edge}" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="${spots}" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`;
const wrap = (inner) => `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const L = (d, c, w = 2.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;

// fedora: crown with a pinch, band, wide brim. tilt in degrees.
const fedora = (crown, band, edge, tilt = 0, star = false) => `<g transform="rotate(${tilt} 50 12)">
  ${F("M30 13 Q31 -6 38 -14 Q44 -10 50 -12 Q56 -10 62 -14 Q69 -6 70 13 Z", crown, `stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"`)}
  ${L("M41 -11 Q50 -4 59 -11", edge, 1.4)}
  <rect x="30.6" y="4.5" width="38.8" height="6" fill="${band}"/>
  ${star ? `<path transform="translate(62 7.5) scale(.32)" d="M0 -10 L2.9 -3.1 L9.5 -3.1 L4.2 1.2 L6.2 8 L0 4 L-6.2 8 L-4.2 1.2 L-9.5 -3.1 L-2.9 -3.1 Z" fill="#f2d58e"/>` : ""}
  ${F("M14 14 Q50 4 86 14 Q90 19 82 19.5 L18 19.5 Q10 19 14 14 Z", crown, `stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"`)}</g>`;
// flat cap (newsboy)
const flatcap = (c, edge, tilt = 0) => `<g transform="rotate(${tilt} 50 12)">
  ${F("M18 16 Q16 -2 50 -6 Q80 -6 84 12 Q86 17 80 17 L22 18 Q18 18 18 16 Z", c, `stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"`)}
  ${L("M30 2 Q50 -4 74 2", edge, 1.2)}<circle cx="50" cy="-5" r="2.6" fill="${c}" stroke="${edge}" stroke-width="1.2"/>
  ${F("M14 16 Q34 10 62 16 Q50 24 22 23 Q12 22 14 16 Z", c, `stroke="${edge}" stroke-width="1.6" stroke-linejoin="round"`)}</g>`;

export const CHARS = [
  { id: "don", name: "The Don", role: "Head of the Family. Hosts the game and has a comment for everything.",
    svg: wrap(`${chip("#141416", "#c4202f")}
      ${L("M31 37 L45 41", "#f0d9a8", 3.4)}${L("M69 37 L55 41", "#f0d9a8", 3.4)}
      ${F("M34 46 Q40 41 46 46 Z", "#f0d9a8")}${F("M54 46 Q60 41 66 46 Z", "#f0d9a8")}${L("M33 46 H47 M53 46 H67", "#f0d9a8", 2.4)}
      ${L("M36 66 Q50 58 64 66", "#f0d9a8", 3)}${L("M33 60 Q35 66 39 69 M67 60 Q65 66 61 69", "#f0d9a8", 1.8)}
      <g transform="rotate(-14 64 66)"><rect x="60" y="63.5" width="26" height="6" rx="2" fill="#8a5a2b"/><rect x="82" y="63.5" width="4" height="6" fill="#f26b3a"/><rect x="63" y="63.5" width="4" height="6" fill="#d4b07a"/></g>
      ${L("M90 56 Q94 50 90 44 Q86 38 91 32", "rgba(240,217,168,.55)", 1.6)}
      ${fedora("#141416", "#c4202f", "#d4b07a", -6)}`) },
  { id: "consigliere", name: "The Consigliere", role: "The Don's adviser. Dry, polite, quietly terrifying. Reads the rules out.",
    svg: wrap(`${chip("#5e0d1a", "#d4b07a")}
      <circle cx="40" cy="46" r="8" fill="none" stroke="#f2d58e" stroke-width="2.2"/><circle cx="60" cy="46" r="8" fill="none" stroke="#f2d58e" stroke-width="2.2"/>${L("M48 46 H52 M32 45 L27 43 M68 45 L73 43", "#f2d58e", 2)}
      <circle cx="41" cy="47" r="2.6" fill="#f6e7c6"/><circle cx="61" cy="47" r="2.6" fill="#f6e7c6"/>
      ${L("M33 34 Q40 31 46 34 M54 33 Q60 29 67 32", "#f6e7c6", 2.4)}
      ${L("M41 60 Q50 57 59 60", "#f6e7c6", 2.2)}${L("M42 66 Q50 69 58 66", "#f6e7c6", 2.4)}
      <g>${F("M31 12 Q31 -8 50 -10 Q69 -8 69 12 Z", "#1a1416", `stroke="#d4b07a" stroke-width="1.6"`)}${L("M40 -7 Q50 -2 60 -7", "#d4b07a", 1.3)}<rect x="31.2" y="5" width="37.6" height="5" fill="#d4b07a"/>${F("M18 12 Q24 17 50 16 Q76 17 82 12 Q84 18 76 19 L24 19 Q16 18 18 12 Z", "#1a1416", `stroke="#d4b07a" stroke-width="1.6"`)}</g>`) },
  { id: "muscle", name: "The Muscle", role: "Does the Boss's heavy lifting. Turns up when someone is taken for a ride.",
    svg: wrap(`${chip("#b3202c", "#f3ead6", "#5a0c12")}
      ${L("M31 38 L46 41", "#1d0a0c", 4)}${L("M55 41 L69 37", "#1d0a0c", 4)}
      ${L("M34 47 H45", "#1d0a0c", 3.4)}<circle cx="61" cy="47" r="3.6" fill="#1d0a0c"/>
      ${L("M57 30 L66 52", "#f3ead6", 1.8)}${L("M58 36 L63 35 M60 41 L65 40 M62 46 L67 45", "#f3ead6", 1.4)}
      ${L("M48 50 L45 57 L50 58", "#1d0a0c", 2.2)}
      ${L("M38 66 H58", "#1d0a0c", 3.2)}${L("M56 66 L74 60", "#e9d3a5", 2.2)}
      ${flatcap("#3a3a3e", "#d4b07a", 4)}`) },
  { id: "rat", name: "The Rat", role: "An informant. Sweaty, shifty, wearing a wire. Pops up when Evidence goes down.",
    svg: wrap(`<ellipse cx="22" cy="12" rx="13" ry="12" fill="#6b6f76" stroke="#2c2f33" stroke-width="1.6"/><ellipse cx="22" cy="13" rx="7.5" ry="7" fill="#f2a3b3"/>
      <ellipse cx="78" cy="12" rx="13" ry="12" fill="#6b6f76" stroke="#2c2f33" stroke-width="1.6"/><ellipse cx="78" cy="13" rx="7.5" ry="7" fill="#f2a3b3"/>
      ${chip("#6b6f76", "#5aa8ff", "#2c2f33")}
      <ellipse cx="40" cy="45" rx="7" ry="6" fill="#f6f1e6"/><ellipse cx="60" cy="45" rx="7" ry="6" fill="#f6f1e6"/><circle cx="36" cy="46" r="3.2" fill="#111"/><circle cx="56" cy="46" r="3.2" fill="#111"/>
      ${L("M33 37 Q40 35 46 39 M54 39 Q60 34 67 36", "#1b1d20", 2.4)}
      ${F("M46 55 Q50 51 54 55 Q50 59 46 55 Z", "#f2a3b3")}
      ${L("M44 57 L26 54 M44 59 L27 61 M56 57 L74 54 M56 59 L73 61", "#1b1d20", 1.2)}
      ${L("M42 64 Q50 61 58 64", "#1b1d20", 2.2)}<rect x="46" y="63" width="3.6" height="5" rx=".8" fill="#fff" stroke="#1b1d20" stroke-width=".8"/><rect x="50.4" y="63" width="3.6" height="5" rx=".8" fill="#fff" stroke="#1b1d20" stroke-width=".8"/>
      ${F("M71 32 Q74 38 71 41 Q68 38 71 32 Z", "#8dc4ff")}
      ${L("M70 72 Q78 80 74 88", "#e05050", 1.6)}<rect x="71" y="86" width="6" height="8" rx="1.5" fill="#222" stroke="#e05050" stroke-width="1"/>
      ${flatcap("#4a4e55", "#1b1d20", -8)}`) },
  { id: "insideman", name: "The Inside Man", role: "The undercover cop. Shades on, poker face, badge hidden in the hat band.",
    svg: wrap(`${chip("#1d4fa0", "#f3f6fb", "#0b2350")}
      ${F("M30 41 H48 L46 52 Q38 55 32 51 Z", "#0b0d12")}${F("M52 41 H70 L68 51 Q62 55 54 52 Z", "#0b0d12")}${L("M48 43 H52 M30 42 L26 40 M70 42 L74 40", "#0b0d12", 2)}
      ${L("M34 44 L39 44 M56 44 L61 44", "rgba(255,255,255,.55)", 1.6)}
      ${L("M42 65 H58", "#f3f6fb", 2.8)}
      ${L("M80 46 Q86 54 82 64 Q79 72 82 80", "#f3f6fb", 1.4)}<circle cx="80" cy="45" r="3" fill="#f3f6fb"/>
      ${fedora("#2a2d33", "#11141a", "#cfd6e2", 8, true)}`) },
  { id: "fed", name: "The Fed", role: "Only shows up for the raid. Mirrored shades, cap, no sense of humour.",
    svg: wrap(`${chip("#0f2747", "#d4b07a", "#061226")}
      ${F("M28 40 Q38 38 48 41 Q47 52 38 52 Q29 51 28 40 Z", "url(#ijmir)")}${F("M52 41 Q62 38 72 40 Q71 51 62 52 Q53 52 52 41 Z", "url(#ijmir)")}${L("M48 42 Q50 40 52 42", "#d4b07a", 2)}
      <defs><linearGradient id="ijmir" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".5" stop-color="#a87a35"/><stop offset="1" stop-color="#3a2a12"/></linearGradient></defs>
      ${L("M41 66 H59", "#f0d9a8", 3)}${L("M38 72 Q50 77 62 72", "#f0d9a8", 1.4)}
      <g>${F("M24 10 Q24 -10 50 -12 Q76 -10 76 10 Z", "#0b1a33", `stroke="#d4b07a" stroke-width="1.6"`)}<rect x="24.6" y="4" width="50.8" height="6" fill="#d4b07a"/>
      <path transform="translate(50 -2) scale(.55)" d="M0 -10 L2.9 -3.1 L9.5 -3.1 L4.2 1.2 L6.2 8 L0 4 L-6.2 8 L-4.2 1.2 L-9.5 -3.1 L-2.9 -3.1 Z" fill="#f2d58e"/>
      ${F("M22 10 H78 Q80 18 70 19 H30 Q20 18 22 10 Z", "#0b1a33", `stroke="#d4b07a" stroke-width="1.6"`)}</g>`) },
];
export const charSvg = (id) => CHARS.find((c) => c.id === id).svg;

const SIG = { don: "The Don", consigliere: "The Consigliere", muscle: "The Muscle", rat: "The Rat", insideman: "The Inside Man", fed: "The Fed" };
const WHO = { don: "THE DON", consigliere: "THE CONSIGLIERE", muscle: "THE MUSCLE", rat: "THE RAT", insideman: "THE INSIDE MAN", fed: "THE FED" };
// lines are dealt from shuffled decks so nothing repeats until a deck runs out
const decks = new Map();
function deal(key, list) { let d = decks.get(key); if (!d || !d.length) { d = shuffle(list.map((_, i) => i)); decks.set(key, d); } return list[d.pop()]; }
const fill = (t, v = {}) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "someone");
/** A random line from a character (who omitted = any of them). Returns [who, text]. */
export function randomLine(v, who = null) { const w = who || shuffle(Object.keys(RANDOM))[0]; return [w, fill(deal("r:" + w, RANDOM[w]), v)]; }
/** The comment for a card going down (B or E). */
export function cardLine(k, v) { const [w, t] = deal("c:" + k, CARD[k]); return [w, fill(t, v)]; }
/** An event line (notrust, chaos, danger, ride, raid, imrh, imride, family). */
export function eventLine(k, v) { const [w, t] = deal("e:" + k, EVENT[k]); return [w, fill(t, v)]; }

const chipEl = (who) => { const s = h("span", { class: "ijc-char" }); s.innerHTML = charSvg(who); return s; };
const leave = (ms) => new Promise((res) => { const t = setTimeout(res, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); res(); }, { once: true }); });

/** The comment square in the middle of the table, under the board. Resolves when it has gone. */
export async function comment(host, [who, line], { eye = "", sub = null, ms = 4200 } = {}) {
  if (!host) return;
  const box = h("div", { class: "ijc-box", role: "status" }, chipEl(who), h("div", { class: "ijc-txt" }, h("div", { class: "ijc-eye" }, eye || WHO[who]), h("div", { class: "ijc-line" }, line), sub ? h("div", { class: "ijc-sub" }, sub) : null));
  host.replaceChildren(box); host.classList.add("on");
  await leave(ms);
  box.classList.add("out"); await leave(380);
  if (host.firstChild === box) { host.replaceChildren(); host.classList.remove("on"); }
}
/** A full-screen moment over the game. Tap to skip. Resolves when it has gone. */
export async function bigEvent([who, line], { eye = "", sub = null, ms = 5200 } = {}) {
  let done;
  const el = h("div", { class: "ijc-full", role: "dialog", "aria-label": eye, onclick: () => done && done() },
    h("div", { class: "ijc-fbox" }, chipEl(who), h("div", { class: "ijc-txt" }, h("div", { class: "ijc-eye" }, eye), h("div", { class: "ijc-line" }, line), sub ? h("div", { class: "ijc-sub" }, sub) : null, h("div", { class: "ijc-sig", "data-who": who }, SIG[who]))));
  document.body.append(el);
  await Promise.race([leave(ms), new Promise((r) => (done = r))]);
  el.classList.add("out"); await leave(450); el.remove();
}
