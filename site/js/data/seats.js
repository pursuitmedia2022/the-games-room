// The seats at an online table (six, or two for a duel), and the computer players who take the empty ones. Shared by the server (worker/online.js)
// and by a screen that has lost its connection (lib/online.js), so both fill a table in the same way. No page code in here.
import { AVATARS } from "./avatars.js";

export const SEATS = 6;
export const WAIT = 15_000; // how long a table waits for people (Kevin 2026-12-27)
/** Every game that is played online. seats = how many sit down; step = the longest anybody can be waited for in one step; back = how long a seat
 *  is kept for a lost connection; longest = how long a table can last; keep = the table is written down, so it survives the server starting
 *  again (which it does every time a new version goes live, and a game of chess is long). */
export const TABLES = {
  "one-take": { seats: SEATS, step: 30_000, back: 8000, longest: 45 * 60_000, keep: false },
  chess: { seats: 2, step: 150_000, back: 25_000, longest: 4 * 3600_000, keep: true },
};

const COLORS = ["--p1", "--p2", "--p3", "--p4", "--p5", "--p6", "--p7", "--p8"];
/** The characters nobody has picked, leaving out any whose name somebody at the table already goes by. taken = [{ name, icon }]. */
export const spareCharacters = (taken) => AVATARS.filter((a) => !taken.some((p) => p.icon === a.id || String(p.name).toLowerCase() === a.short.toLowerCase()));

/** Random numbers that come out the same on every screen for the same words: rng("seed-question-3")() -> 0 to 1. */
export function rng(text) {
  let a = 2166136261;
  for (const c of String(text)) a = Math.imul(a ^ c.codePointAt(0), 16777619);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** The same shuffle on every screen. */
export function mix(list, random) {
  const a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** Everybody gets a colour of their own (the one they like if it's free) and a character that exists. */
export function seatPeople(people) {
  const used = new Set();
  return people.map((p) => {
    const color = COLORS.includes(p.color) && !used.has(p.color) ? p.color : COLORS.find((c) => !used.has(c) && !people.some((x) => x.color === c)) || COLORS.find((c) => !used.has(c));
    used.add(color);
    return { name: p.name, icon: AVATARS.some((a) => a.id === p.icon) ? p.icon : AVATARS[0].id, color, cpu: false };
  });
}
/** The people, then computer players in the seats that are left. */
export function fillSeats(people, seed, count = SEATS) {
  const seats = seatPeople(people), r = rng(seed + "-seats"), free = (all, key) => mix(all.filter((x) => !seats.some((s) => String(s[key]).toLowerCase() === x.toLowerCase())), r);
  const who = mix(spareCharacters(seats), r), colors = free(COLORS, "color");
  while (seats.length < count) { const a = who.pop(); seats.push({ name: a.short, icon: a.id, color: colors.pop(), cpu: true }); }
  return seats;
}
