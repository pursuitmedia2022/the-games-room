// Chip characters for Sound Check and Final Reel (Kevin 2026-12-09), drawn the same way as the Inside Job cast
// (lib/ijcast.js) and the Capitalism banker: a poker chip with a face, a hat and one prop. Dot eyes, no hands.
import { h, shuffle } from "./util.js";
import { LINES } from "../data/castlines.js";
const chip = (body, spots, edge = "#000") => `<circle cx="50" cy="50" r="48" fill="${body}"/><circle cx="50" cy="50" r="43.5" fill="none" stroke="${spots}" stroke-width="9" stroke-dasharray="13.66 9.1"/><circle cx="50" cy="50" r="33" fill="${body}" stroke="${edge}" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="none" stroke="${spots}" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity=".7"/>`;
// Kevin 2026-12-09: the props move a little. fill-box origins so each part turns about its own handle/hinge.
const STYLE = `<style>.cc-a{transform-box:fill-box}
.cc-note{animation:ccNote 2.4s ease-in-out infinite;transform-origin:50% 100%}.cc-note.d2{animation-delay:-1.2s}
@keyframes ccNote{0%,100%{transform:translateY(0) rotate(-8deg);opacity:1}50%{transform:translateY(-7px) rotate(8deg);opacity:.7}}
.cc-cup{animation:ccCup .5s ease-in-out infinite alternate;transform-origin:50% 50%}
@keyframes ccCup{to{transform:scale(1.07)}}
.cc-hoop{animation:ccHoop 1.8s ease-in-out infinite alternate;transform-origin:50% 0%}.cc-hoop.d2{animation-delay:-.9s}
@keyframes ccHoop{from{transform:rotate(-14deg)}to{transform:rotate(14deg)}}
.cc-spark{animation:ccSpark 1.6s ease-in-out infinite;transform-origin:50% 50%}.cc-spark.d2{animation-delay:-.8s}
@keyframes ccSpark{0%,100%{transform:scale(.6);opacity:.4}50%{transform:scale(1.15);opacity:1}}
.cc-guitar{animation:ccGuitar .45s ease-in-out infinite alternate;transform-origin:20% 50%}
@keyframes ccGuitar{from{transform:rotate(-5deg)}to{transform:rotate(5deg) translateX(1.5px)}}
.cc-mega{animation:ccMega 1.2s ease-in-out infinite;transform-origin:0% 50%}
@keyframes ccMega{0%,100%{transform:rotate(0)}20%{transform:rotate(-7deg) scale(1.06)}40%{transform:rotate(3deg)}}
.cc-wave path{animation:ccWave 1.2s ease-out infinite;opacity:0}
.cc-wave path:nth-child(2){animation-delay:.12s}.cc-wave path:nth-child(3){animation-delay:.24s}
@keyframes ccWave{15%{opacity:1}60%{opacity:0}}
.cc-pencil{animation:ccPencil .9s ease-in-out infinite;transform-origin:50% 100%}
@keyframes ccPencil{0%,100%{transform:rotate(0) translate(0,0)}25%{transform:rotate(-10deg) translate(-2px,1px)}50%{transform:rotate(6deg) translate(1px,-1px)}75%{transform:rotate(-6deg)}}
.cc-pad{animation:ccPad 2.6s ease-in-out infinite alternate;transform-origin:50% 100%}
@keyframes ccPad{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
.cc-torch{animation:ccTorch 2.2s ease-in-out infinite alternate;transform-origin:0% 50%}
@keyframes ccTorch{from{transform:rotate(-14deg)}to{transform:rotate(16deg)}}
.cc-beam{animation:ccBeam .25s steps(2) infinite alternate}
@keyframes ccBeam{to{opacity:.8}}
@media (prefers-reduced-motion:reduce){.cc-a,.cc-a *{animation:none!important}}</style>`;
const wrap = (inner) => `<svg viewBox="-14 -40 128 146" xmlns="http://www.w3.org/2000/svg">${STYLE}${inner}</svg>`;
const L = (d, c, w = 2.8) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
const F = (d, c, extra = "") => `<path d="${d}" fill="${c}" ${extra}/>`;
const note = (x, y, s, c, cls = "") => `<g transform="translate(${x} ${y}) scale(${s})"><g class="cc-a cc-note ${cls}">${F("M0 0 L0 -14 L9 -17 L9 -3", "none", `stroke="${c}" stroke-width="2.2" stroke-linejoin="round"`)}<ellipse cx="-2.4" cy="0.5" rx="3.4" ry="2.6" fill="${c}"/><ellipse cx="6.6" cy="-2.5" rx="3.4" ry="2.6" fill="${c}"/></g></g>`;
const star = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -10 L2.9 -3.1 L9.5 -3.1 L4.2 1.2 L6.2 8 L0 4 L-6.2 8 L-4.2 1.2 L-9.5 -3.1 L-2.9 -3.1 Z" fill="${c}"/>`;

export const CAST = [
  // ---------- Sound Check ----------
  { id: "dj", game: "sound-check", name: "DJ Spin", role: "The host. Big headphones, shades, never stops talking. Opens every round and hypes up streaks.",
    svg: wrap(`${chip("#3b1d66", "#45e0d0", "#1a0b33")}
      ${L("M4 44 Q2 -18 50 -18 Q98 -18 96 44", "#16161a", 8)}${L("M8 30 Q10 -12 50 -13", "#45e0d0", 1.6)}
      <g class="cc-a cc-cup"><rect x="-6" y="32" width="20" height="32" rx="8" fill="#16161a" stroke="#45e0d0" stroke-width="1.8"/><rect x="-2" y="38" width="6" height="20" rx="3" fill="#45e0d0" opacity=".85"/></g>
      <g class="cc-a cc-cup"><rect x="86" y="32" width="20" height="32" rx="8" fill="#16161a" stroke="#45e0d0" stroke-width="1.8"/><rect x="96" y="38" width="6" height="20" rx="3" fill="#45e0d0" opacity=".85"/></g>
      ${F("M27 38 H48 L47 48 Q38 52 29 48 Z", "#0d0d10")}${F("M52 38 H73 L71 48 Q62 52 53 48 Z", "#0d0d10")}${L("M48 40 H52", "#0d0d10", 2.4)}
      ${L("M31 41 L37 41 M56 41 L62 41", "rgba(69,224,208,.8)", 1.6)}
      ${F("M35 60 Q50 58 65 60 Q62 75 50 75 Q38 75 35 60 Z", "#14081f")}${F("M38 61 H62 L61 64 H39 Z", "#f7f3ea")}${F("M42 71 Q50 67 58 71 Q54 74 50 74 Q46 74 42 71 Z", "#e35d8a")}
      ${note(84, 86, 1, "#45e0d0")}${note(4, 90, .75, "#f2d58e", "d2")}`) },
  { id: "diva", game: "sound-check", name: "The Diva", role: "Five octaves, zero patience. Tiara, lashes, giant hoops. Turns up when everyone gets it wrong.",
    svg: wrap(`${chip("#b0164f", "#f6d36b", "#4d0620")}
      ${F("M28 12 L32 -6 L39 6 L44 -12 L50 4 L56 -12 L61 6 L68 -6 L72 12 Q50 6 28 12 Z", "#f6d36b", `stroke="#7a5a12" stroke-width="1.2" stroke-linejoin="round"`)}
      <circle cx="50" cy="-12" r="3.6" fill="#ff7bb0" stroke="#7a5a12" stroke-width="1"/><circle cx="32" cy="-6" r="2.2" fill="#8fe3ff"/><circle cx="68" cy="-6" r="2.2" fill="#8fe3ff"/>
      ${L("M31 35 Q38 29 46 34", "#2a0612", 2.6)}${L("M55 37 Q62 34 69 37", "#2a0612", 2.6)}
      <circle cx="40" cy="44.5" r="3.2" fill="#2a0612"/><circle cx="61" cy="44.5" r="3.2" fill="#2a0612"/>${L("M35.5 42 L33 39.5 M65.5 42 L68 39.5", "#2a0612", 1.4)}
      ${F("M40 63 Q45 58 50 61 Q55 58 60 63 Q55 70 50 70 Q45 70 40 63 Z", "#e8183a", `stroke="#5a0614" stroke-width="1"`)}${L("M41 63 Q50 65 59 63", "#5a0614", 1.2)}
      <circle cx="62" cy="56" r="1.4" fill="#2a0612"/>
      <g class="cc-a cc-hoop"><circle cx="90" cy="64" r="9" fill="none" stroke="#f6d36b" stroke-width="2.6"/></g><g class="cc-a cc-hoop d2"><circle cx="10" cy="64" r="9" fill="none" stroke="#f6d36b" stroke-width="2.6"/></g>
      <g class="cc-a cc-spark">${star(86, 24, .45, "#fff3c4")}</g><g class="cc-a cc-spark d2">${star(14, 92, .3, "#fff3c4")}</g>`) },
  { id: "rocker", game: "sound-check", name: "Old Rocker", role: "Was at every gig since 1969 (he thinks). Bandana, long grey hair, guitar. Runs the Name the Decade round.",
    svg: wrap(`${F("M18 12 Q-6 40 -2 100 Q6 104 10 96 Q4 70 14 40 Z", "#c9c6c0", `stroke="#5c5a55" stroke-width="1.2"`)}${F("M82 12 Q106 40 102 100 Q94 104 90 96 Q96 70 86 40 Z", "#c9c6c0", `stroke="#5c5a55" stroke-width="1.2"`)}
      ${chip("#284a7e", "#eae3d0", "#0f2140")}
      ${F("M17 18 Q50 -2 83 18 L83 24 Q50 8 17 24 Z", "#c4202f", `stroke="#5a0c12" stroke-width="1.2"`)}
      <circle cx="30" cy="16" r="1.3" fill="#fff"/><circle cx="44" cy="11" r="1.3" fill="#fff"/><circle cx="58" cy="11" r="1.3" fill="#fff"/><circle cx="72" cy="16" r="1.3" fill="#fff"/>
      ${F("M83 20 L97 12 L95 22 Z M83 22 L98 28 L90 32 Z", "#c4202f", `stroke="#5a0c12" stroke-width="1"`)}
      ${L("M32 36 Q38 33 45 36 M55 36 Q62 33 68 36", "#eae3d0", 2.6)}
      <circle cx="39" cy="46" r="7.5" fill="#a0632a" stroke="#eae3d0" stroke-width="1.8" opacity=".95"/><circle cx="61" cy="46" r="7.5" fill="#a0632a" stroke="#eae3d0" stroke-width="1.8" opacity=".95"/>${L("M46.5 46 H53.5", "#eae3d0", 1.8)}
      ${L("M35 43 L38 41 M57 43 L60 41", "rgba(255,240,200,.7)", 1.4)}
      ${L("M38 62 Q50 68 62 60", "#eae3d0", 3)}${F("M43 70 Q50 84 57 70 Q50 74 43 70 Z", "#c9c6c0", `stroke="#5c5a55" stroke-width="1"`)}
      <g transform="translate(80 88) rotate(-64)"><g class="cc-a cc-guitar">
        <rect x="8" y="-2.2" width="36" height="4.4" rx="1" fill="#c99a5b" stroke="#5c3a1a" stroke-width="1"/>${L("M16 -2.2 V2.2 M23 -2.2 V2.2 M30 -2.2 V2.2 M37 -2.2 V2.2", "#f2e6c8", .8)}
        ${F("M43 -4.5 L55 -6 Q57 0 55 6 L43 4.5 Z", "#17171a", `stroke="#d4b07a" stroke-width="1"`)}<circle cx="47" cy="-6.5" r="1.6" fill="#d4b07a"/><circle cx="52" cy="-7.4" r="1.6" fill="#d4b07a"/><circle cx="47" cy="6.5" r="1.6" fill="#d4b07a"/><circle cx="52" cy="7.4" r="1.6" fill="#d4b07a"/>
        ${F("M-16 -3 Q-18 -14 -8 -14 Q-2 -14 2 -9 Q6 -12 10 -9 Q12 -5 9 -3 L9 3 Q12 5 10 9 Q6 12 2 9 Q-2 14 -8 14 Q-18 14 -16 3 Z", "#c4202f", `stroke="#5a0c12" stroke-width="1.4" stroke-linejoin="round"`)}
        ${F("M-10 -9 Q-4 -10 0 -6 L2 0 L-2 7 Q-8 9 -11 5 Z", "#f3ead6")}<rect x="-6" y="-5" width="3" height="10" rx="1" fill="#17171a"/><rect x="1" y="-4" width="3" height="8" rx="1" fill="#17171a"/>
        ${L("M-12 -1.2 L55 -1.2 M-12 0 L55 0 M-12 1.2 L55 1.2", "rgba(240,240,240,.75)", .4)}</g></g>`) },

  // ---------- Final Reel ----------
  { id: "director", game: "final-reel", name: "The Director", role: "Runs the board. Beret, pencil moustache, megaphone. Shouts Action on the roll and Cut on a wrong answer.",
    svg: wrap(`${chip("#ece1c6", "#8b1e2a", "#5a3a1a")}
      ${F("M22 12 Q20 -6 48 -9 Q80 -10 82 6 Q82 14 70 14 L28 15 Q22 15 22 12 Z", "#17171a", `stroke="#d4b07a" stroke-width="1.4"`)}${L("M50 -9 L52 -16", "#17171a", 3)}
      ${L("M33 34 L46 37", "#2a1a10", 3)}${L("M55 36 Q62 31 68 35", "#2a1a10", 3)}
      ${L("M35 45 H45", "#2a1a10", 3.2)}<circle cx="61" cy="45" r="4.2" fill="#2a1a10"/><circle cx="62.3" cy="43.6" r="1.3" fill="#fff"/>
      ${F("M38 58 Q44 55 50 58 Q56 55 62 58 Q56 59.5 50 59 Q44 59.5 38 58 Z", "#2a1a10", `stroke="#2a1a10" stroke-width="1.6" stroke-linejoin="round"`)}
      ${L("M42 66 Q50 70 58 65", "#2a1a10", 2.6)}
      <g transform="translate(84 70) rotate(-24)"><g class="cc-a cc-mega">${F("M-10 -5 L14 -15 L14 15 L-10 5 Z", "#d4b07a", `stroke="#5a3a1a" stroke-width="1.4" stroke-linejoin="round"`)}<rect x="-16" y="-5" width="7" height="10" rx="2" fill="#17171a"/><ellipse cx="14" cy="0" rx="3" ry="15" fill="#f2d58e" stroke="#5a3a1a" stroke-width="1.2"/>${L("M-12 5 L-10 14", "#17171a", 3)}<g class="cc-wave">${L("M20 -10 L26 -15", "#f2d58e", 2)}${L("M21 0 L28 0", "#f2d58e", 2)}${L("M20 10 L26 15", "#f2d58e", 2)}</g></g></g>`) },
  { id: "critic", game: "final-reel", name: "The Critic", role: "Has seen every film and liked none of them. Half-moon glasses, notepad. Rates every wrong answer out of five.",
    svg: wrap(`${chip("#2b2f3a", "#f2d58e", "#0f1218")}
      ${F("M22 18 Q26 -2 52 -4 Q78 -2 80 16 Q64 4 40 10 Q30 12 22 18 Z", "#c9c2b0", `stroke="#5c5649" stroke-width="1.2"`)}
      ${L("M32 35 Q39 33 46 36", "#eae4d4", 2.6)}${L("M54 31 Q61 24 69 29", "#eae4d4", 2.6)}
      <circle cx="40" cy="42" r="2.8" fill="#eae4d4"/><circle cx="61" cy="41" r="2.8" fill="#eae4d4"/>
      ${F("M31 50 H47 Q46 57 39 57 Q32 57 31 50 Z", "rgba(242,213,142,.18)", `stroke="#f2d58e" stroke-width="2"`)}${F("M53 50 H69 Q68 57 61 57 Q54 57 53 50 Z", "rgba(242,213,142,.18)", `stroke="#f2d58e" stroke-width="2"`)}${L("M47 51 Q50 49 53 51", "#f2d58e", 1.8)}
      ${L("M42 68 Q50 65 58 67", "#eae4d4", 2.6)}
      <g transform="translate(86 74) rotate(12)"><g class="cc-a cc-pad"><rect x="-10" y="-14" width="20" height="26" rx="2" fill="#f7f3ea" stroke="#5c5649" stroke-width="1.2"/>${L("M-10 -14 H10", "#8b1e2a", 3)}${star(-4, -3, .32, "#d4a23a")}${star(4, -3, .32, "#d4a23a")}${star(-4, 6, .32, "#c9c2b0")}${star(4, 6, .32, "#c9c2b0")}</g></g>
      <g transform="translate(74 92) rotate(-40)"><g class="cc-a cc-pencil"><rect x="-2" y="-16" width="4" height="26" fill="#d4a23a"/>${F("M-2 10 L0 15 L2 10 Z", "#2a1a10")}</g></g>`) },
  { id: "usher", game: "final-reel", name: "The Usher", role: "Torch, pillbox hat, bow tie. Shows players to their seats, shushes slow answers, punches the ticket when a piece is won.",
    svg: wrap(`${chip("#8b1e2a", "#f2d58e", "#3d0a10")}
      <g transform="rotate(-8 50 6)"><rect x="32" y="-6" width="36" height="20" rx="3" fill="#a3212f" stroke="#f2d58e" stroke-width="1.6"/><rect x="32" y="8" width="36" height="5" fill="#f2d58e"/><rect x="32" y="-6" width="36" height="4" fill="#f2d58e"/><circle cx="50" cy="3" r="2.4" fill="#f2d58e"/></g>
      ${L("M33 36 Q39 32 45 35 M55 35 Q61 32 67 36", "#f6e7c6", 2.6)}
      <circle cx="40" cy="45" r="3.4" fill="#f6e7c6"/><circle cx="60" cy="45" r="3.4" fill="#f6e7c6"/>
      ${L("M41 61 Q50 68 59 61", "#f6e7c6", 2.8)}
      ${F("M38 85 L50 90 L38 95 Z M62 85 L50 90 L62 95 Z", "#17171a", `stroke="#f2d58e" stroke-width="1.2" stroke-linejoin="round"`)}<circle cx="50" cy="90" r="2.6" fill="#f2d58e"/>
      <defs><linearGradient id="ccbeam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff3c4" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient></defs>
      <g transform="translate(82 70) rotate(-30)"><g class="cc-a cc-torch"><g class="cc-beam">${F("M12 -6 L28 -13 L28 14 L12 7 Z", "url(#ccbeam)")}</g><rect x="-14" y="-4" width="20" height="9" rx="2" fill="#2a2a2e" stroke="#f2d58e" stroke-width="1.2"/>${F("M6 -6 L12 -8 L12 9 L6 7 Z", "#d4b07a")}<ellipse cx="12" cy="0.5" rx="1.6" ry="8.5" fill="#fff6d6"/></g></g>`) },
];
export const castSvg = (id) => CAST.find((c) => c.id === id).svg;

// ---------- how they talk (same look as the Inside Job cast: css "the characters" block in classic3.css) ----------
const WHO = { dj: "DJ SPIN", diva: "THE DIVA", rocker: "OLD ROCKER", director: "THE DIRECTOR", critic: "THE CRITIC", usher: "THE USHER" };
const SIG = { dj: "DJ Spin", diva: "The Diva", rocker: "Old Rocker", director: "The Director", critic: "The Critic", usher: "The Usher" };
const decks = new Map();
const fill = (t, v = {}) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "someone");
/** A line for that character and moment, dealt so nothing repeats until the deck runs out. */
export function line(who, key, v) {
  const list = LINES[who]?.[key]; if (!list) return "";
  const k = who + ":" + key; let d = decks.get(k);
  if (!d || !d.length) { d = shuffle(list.map((_, i) => i)); decks.set(k, d); }
  return fill(list[d.pop()], v);
}
const chipEl = (who) => { const s = h("span", { class: "ijc-char" }); s.innerHTML = castSvg(who); return s; };
let leaving = false;
window.addEventListener("gamesroom:leave", () => { leaving = true; document.querySelectorAll(".cc-host, .cc-full").forEach((e) => e.remove()); setTimeout(() => (leaving = false), 50); });
const wait = (ms) => new Promise((res) => { const t = setTimeout(res, ms); window.addEventListener("gamesroom:leave", () => { clearTimeout(t); res(); }, { once: true }); });

/** Small moment: a comment box low in the middle of the screen. Doesn't hold the game up. */
export async function say(who, text, { eye = "", sub = null, ms = 4600, cls = "" } = {}) {
  if (!text || leaving) return;
  document.querySelectorAll(".cc-host").forEach((e) => e.remove());
  const box = h("div", { class: "ijc-box", role: "status" }, chipEl(who), h("div", { class: "ijc-txt" }, h("div", { class: "ijc-eye" }, eye || WHO[who]), h("div", { class: "ijc-line" }, text), sub ? h("div", { class: "ijc-sub" }, sub) : null));
  const host = h("div", { class: "cc-host " + cls }, box);
  document.body.append(host);
  await wait(ms);
  box.classList.add("out"); await wait(380);
  host.remove();
}
/** Big moment: full screen, tap to skip. Resolves when it has gone. */
export async function big(who, text, { eye = "", sub = null, ms = 4800 } = {}) {
  if (!text || leaving) return;
  let done;
  const el = h("div", { class: "ijc-full cc-full", role: "dialog", "aria-label": eye || WHO[who], onclick: () => done && done() },
    h("div", { class: "ijc-fbox" }, chipEl(who), h("div", { class: "ijc-txt" }, eye ? h("div", { class: "ijc-eye" }, eye) : null, h("div", { class: "ijc-line" }, text), sub ? h("div", { class: "ijc-sub" }, sub) : null, h("div", { class: "ijc-sig" }, "— " + SIG[who]))));
  const key = (e) => { if (e.key === "Enter" || e.key === " " || e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done && done(); } };
  window.addEventListener("keydown", key, true);
  document.body.append(el);
  await Promise.race([wait(ms), new Promise((r) => (done = r))]);
  window.removeEventListener("keydown", key, true);
  el.classList.add("out"); await wait(450); el.remove();
}
/** Final Reel: the character takes over the centre of the board for a moment. Returns a cancel function. */
export function hubSay(hub, who, text, { sub = null, ms = 4800 } = {}) {
  if (!hub || !text || leaving) return () => {};
  hub.querySelector(".cc-hubtalk")?.remove();
  const talk = h("div", { class: "cc-hubtalk", role: "status" }, chipEl(who), h("div", { class: "ijc-eye" }, WHO[who]), h("div", { class: "ijc-line" }, text), sub ? h("div", { class: "ijc-sub" }, sub) : null);
  hub.classList.add("cc-talking"); hub.append(talk);
  let gone = false;
  const cancel = () => { if (gone) return; gone = true; talk.classList.add("out"); setTimeout(() => { talk.remove(); if (!hub.querySelector(".cc-hubtalk")) hub.classList.remove("cc-talking"); }, 300); };
  setTimeout(cancel, ms);
  return cancel;
}
/** Take any comment box off the screen (a new question is starting). */
export function quiet() { document.querySelectorAll(".cc-host").forEach((e) => e.remove()); }
