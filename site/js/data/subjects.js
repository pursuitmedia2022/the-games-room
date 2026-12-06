export const SUBJECTS = [
  { id: "mixed", name: "Mixed bag", emoji: "🎲" },
  { id: "general", name: "General knowledge", emoji: "💡" },
  { id: "history", name: "History", emoji: "🏛️" },
  { id: "science", name: "Science & nature", emoji: "🔬" },
  { id: "geography", name: "Geography", emoji: "🌏" },
  { id: "sport", name: "Sport", emoji: "🏉" },
  { id: "music", name: "Music", emoji: "🎵" },
  { id: "screen", name: "Film & TV", emoji: "🎬" },
];
export const subjectName = (id) => (SUBJECTS.find((s) => s.id === id) || SUBJECTS[0]).name;

/* Colourful category badges, like The Collection's: a bold pill with a black icon and a spaced capital label. */
import { catIcon } from "./reel.js";
const BADGE = {
  general: ["#d4b07a", "gen"], history: ["#c8475b", "his"], geography: ["#4f9fd8", "geo"], music: ["#9b7be0", "mus"],
  science: ["#4fb39a", "sci"], sport: ["#e08a4a", "spo"], screen: ["#e07fb3", "screen"], mixed: ["#e7c46b", "mixed"],
};
const EXTRA = {
  // clapperboard
  screen: (fg, bg) => `<rect x="-24" y="-8" width="48" height="30" rx="4" fill="${fg}"/><path d="M-24 -10 L20 -24 L23 -14 L-21 0 Z" fill="${fg}"/><path d="M-13 -13.5 L-6 -4.5 M1 -18 L8 -9 M14 -22 L20 -13" stroke="${bg}" stroke-width="4"/>`,
  // two dice
  mixed: (fg, bg) => `<rect x="-6" y="-26" width="30" height="30" rx="6" fill="${fg}" transform="rotate(15 9 -11)"/><circle cx="2" cy="-18" r="3" fill="${bg}"/><circle cx="16" cy="-6" r="3" fill="${bg}"/>
    <rect x="-26" y="-6" width="32" height="32" rx="6" fill="${fg}" stroke="${bg}" stroke-width="3" transform="rotate(-12 -10 10)"/><circle cx="-17" cy="3" r="3.2" fill="${bg}"/><circle cx="-10" cy="10" r="3.2" fill="${bg}"/><circle cx="-3" cy="17" r="3.2" fill="${bg}"/>`,
};
/** A subject as a poker chip (Kevin 2026-12-05): the subject's colour, white edge spots, its icon in the middle. */
export function subjectChipSvg(id) {
  const [c, icon] = BADGE[id] || BADGE.mixed;
  const art = EXTRA[icon] ? EXTRA[icon]("#111", c) : catIcon(icon, "#111", c);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="48" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="14.2 11"/><circle cx="50" cy="50" r="33" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".95"/><g transform="translate(50 50) scale(.78)">${art}</g></svg>`;
}
/** The subject's icon alone, in one colour, as if printed on the felt (the table rail, Kevin 2026-12-06). */
export function subjectIconSvg(id, ink = "#e2c07f", felt = "#0b2a1c") {
  const [, icon] = BADGE[id] || BADGE.mixed;
  const art = EXTRA[icon] ? EXTRA[icon](ink, felt) : catIcon(icon, ink, felt);
  return `<svg viewBox="-34 -34 68 68" aria-hidden="true"><g transform="scale(.78)">${art}</g></svg>`;
}
/** The subject badge used in game headers, question lines and the curtain: the chip, then the name on a dark plate. */
export function subjectBadge(id) {
  const [color] = BADGE[id] || BADGE.mixed;
  const el = document.createElement("span");
  el.className = "cat-badge";
  el.dataset.subject = id;
  el.style.setProperty("--c", color);
  el.innerHTML = subjectChipSvg(id);
  el.append(document.createTextNode(subjectName(id)));
  return el;
}
/** A question's meta line: the category badge, then any extra text (e.g. "Question 3"). */
export const subjectMeta = (id, extra) => [subjectBadge(id), extra ? Object.assign(document.createElement("span"), { className: "meta-extra", textContent: extra }) : null];
