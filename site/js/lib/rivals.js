// Nobody plays alone (Kevin 2026-12-28: "I dont want any game to have anyone play alone. Put people against some computer players").
// One person, at the TV or on the only phone in the room, gets computer players to beat. They are players like any other, with cpu: true and a skill of 0 to 1.
//   const players = withRivals(gamePlayers());                  the list, with computer players added when there is only one person
//   const bots = think(players, ms, (p) => p's answer);         they answer in their own time while the person plays on the TV ...
//   for (const [pid, { value, left }] of bots.done()) ...       ... and the ones still thinking answer at once when the person is ready
// When the person is on a phone, collect(players, prompt, { cpu: (p) => p's answer }) does all of that by itself (lib/party.js).
import { clock } from "./util.js";
import { COLORS } from "./party.js";
import { ICONS } from "./players.js";
import { NAMES } from "../data/seats.js";

const mix = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
const SKILLS = [.3, .5, .7, .4, .6];

/** Adds n computer players when only one person is playing. Two people or more are left as they are. */
export const withRivals = (players, n = 3) => (players.length === 1 ? fillUp(players, n) : players);
/** Adds n computer players, however many people there are (the team game Bums on Seats needs two even sides). */
export function fillUp(players, n) {
  const me = players[0]; if (me.name === "You") me.name = "Player 1"; // "You wins!" reads badly next to other names
  const names = mix(NAMES.filter((x) => !players.some((p) => p.name.toLowerCase() === x.toLowerCase()))), icons = mix(ICONS.map((x) => x.id).filter((x) => !players.some((p) => p.icon === x))), colors = mix(COLORS.filter((x) => !players.some((p) => p.color === x))), skills = mix(SKILLS.slice(0, Math.max(3, n)));
  return [...players, ...Array.from({ length: n }, (_, i) => ({ id: "cpu" + i, name: names[i], icon: icons[i], color: colors[i], remote: false, cpu: true, skill: skills[i % skills.length], score: 0 }))];
}
export const hasRivals = (players) => players.some((p) => p.cpu);
/** Does this computer player get it right? hard: 0 (easy) to 1 (hard). */
export const knows = (p, hard = .5) => Math.random() < Math.min(.95, Math.max(.05, .8 - hard * .5 + (p.skill - .5) * .7));
/** One of the list, or a wrong one: slip([0, 1, 2, 3], right). */
export const slip = (list, right) => { const l = list.filter((x) => x !== right); return l[Math.floor(Math.random() * l.length)]; };

/**
 * The computer players' answers to one question. pick(p) is asked straight away and kept until that player's time comes; undefined = they never answer.
 * onAnswer(pid, value, left) as each answers. from, to: how much of the time they take, as parts of ms. The clock stands still while the game is paused.
 */
export function think(players, ms, pick, { onAnswer, from = .2, to = .7 } = {}) {
  const plans = players.filter((p) => p.cpu).map((p) => ({ p, value: pick(p), at: ms * Math.min(.95, (from + Math.random() * (to - from)) * (1.25 - p.skill / 2)) })).filter((x) => x.value !== undefined).sort((a, b) => a.at - b.at);
  const out = new Map(); let gone = 0, last = performance.now(), over = false;
  const give = (x) => { const left = ms - x.at; out.set(x.p.id, { value: x.value, left }); onAnswer?.(x.p.id, x.value, left); };
  const timer = setInterval(() => { const now = performance.now(); if (!clock.paused) gone += now - last; last = now; while (plans.length && plans[0].at <= gone) give(plans.shift()); if (!plans.length) clearInterval(timer); }, 100);
  const stop = () => { over = true; clearInterval(timer); window.removeEventListener("gamesroom:leave", stop); };
  window.addEventListener("gamesroom:leave", stop);
  return { stop, done() { if (!over) { stop(); while (plans.length) give(plans.shift()); } return out; } };
}
