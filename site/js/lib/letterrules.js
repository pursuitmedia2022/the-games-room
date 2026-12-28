// TAKE ME TO YOUR LETTER, the sums and the words: no screen in here, so the tests can play thousands of rounds.
// Spin the saucer, call a letter, read the message from Earth. Three wedges are ABDUCTED and five are powers, a new mix every round.
// The game itself is games/table/take-me-to-your-letter.js, the stage lib/letterstage.js, the phrases data/letterphrases.js.
import { shuffle } from "./util.js";

export const ROUNDS = 4, WEDGES = 20, VOWEL = 250, BONUS = 1000, GRAB = 500;
export const ABC = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], VOWELS = [..."AEIOU"], CONS = ABC.filter((c) => !VOWELS.includes(c));
export const isLetter = (c) => /[A-Z]/.test(c), money = (n) => "$" + Math.round(n).toLocaleString("en-US");

/** The seven powers: the name on the screen, its picture, and what it does in one line. */
export const POWERS = {
  grab: { name: "Cash grab", pic: "i1", does: `Abducts up to ${money(GRAB)} from anybody you like.` },
  zap: { name: "Zap!", pic: "i2", does: "Blasts four letters that aren’t there." },
  cow: { name: "Super Cow", pic: "i4", does: "Next time you’re abducted, she goes instead." },
  freeze: { name: "Freeze", pic: "i5", does: "Somebody misses a go." },
  swap: { name: "Halfwit", pic: "i3", does: "Take half of somebody’s money this round." },
  crop: { name: "Crop circle", pic: "i7", does: "A free vowel." },
  mind: { name: "Mind control", pic: "i8", does: "The next player spins for you." },
};

/** A new wheel: 20 wedges, clockwise from the top (Kevin 2026-12-28: "Maybe add more pieces"). Numbers, "x2", "abducted" and five of the powers. With nobody else to pick on, only the powers that work alone. */
export function newWheel(round = 1, players = 4) {
  const keys = shuffle(Object.keys(POWERS).filter((k) => players > 1 || !["grab", "freeze", "swap", "mind"].includes(k))), last = round >= ROUNDS, k = last ? 2 : 1;
  const five = [0, 1, 2, 3, 4].map((i) => keys[i % keys.length]), cash = shuffle([200, 250, 300, 350, 400, 500, 600, 700, 800, 900]).map((n) => n * k), W = [];
  // powers at 2, 6, 10, 14 and 18; abducted at 5, 12 and 19, right beside the top prize; the x2 across from it, and cash in between
  for (let i = 0; i < WEDGES; i++) W.push(i % 4 === 2 ? five[(i - 2) / 4] : i % 7 === 5 ? "abducted" : i === 0 ? 1000 * k : i === 9 ? "x2" : cash.pop());
  return W;
}
export const isPower = (w) => typeof w === "string" && w in POWERS;

/** The message, as the players see it. shown: a Set of letters. */
export const lettersIn = (text) => new Set([...text].filter(isLetter));
export const count = (text, c) => [...text].filter((x) => x === c).length;
export const hidden = (text, shown) => [...lettersIn(text)].filter((c) => !shown.has(c));
export const left = (text, shown) => { const h = hidden(text, shown); return { cons: h.filter((c) => !VOWELS.includes(c)).length, vowels: h.filter((c) => VOWELS.includes(c)).length, all: h.length }; };
/** What somebody filled in, against the message: only the letters count. */
export const solved = (text, guess) => String(guess || "").toUpperCase().replace(/[^A-Z]/g, "") === text.replace(/[^A-Z]/g, "");
/** The blanks somebody has to fill in to solve it, in order. */
export const blanks = (text, shown) => [...text].map((c, i) => (isLetter(c) && !shown.has(c) ? i : -1)).filter((i) => i >= 0);
/** The whole message with a player's letters in the blanks. */
export const fillIn = (text, shown, typed) => { let k = 0; return [...text].map((c) => (isLetter(c) && !shown.has(c) ? typed[k++] || " " : c)).join(""); };

/** The message in rows that fit on the screen, words kept whole: [[{ c, i }]]. As few rows as fit, and as even as they can be. */
export function rows(text, wide = 14, most = 4) {
  const words = []; let i = 0; for (const w of text.split(" ")) { words.push({ w, i }); i += w.length + 1; }
  let best = null;
  for (let most1 = 1; most1 <= most && !best; most1++) for (let max = Math.max(...words.map((x) => x.w.length)); max <= wide && !best; max++) {
    const out = [[]]; let n = 0;
    for (const x of words) { const add = x.w.length + (n ? 1 : 0); if (n + add > max) { out.push([x]); n = x.w.length; } else { out[out.length - 1].push(x); n += add; } }
    if (out.length <= most1) best = out;
  }
  return best && best.map((r) => r.flatMap((x, k) => [...(k ? [{ c: " ", i: x.i - 1 }] : []), ...[...x.w].map((c, j) => ({ c, i: x.i + j }))]));
}

/** Four letters for the ray gun: not in the message, and not tried yet. The likeliest guesses go first, so it really helps. */
export const duds = (text, tried, n = 4) => [..."RSTNLDHCMPGBFYWKVJXZQ"].filter((c) => !text.includes(c) && !tried.has(c)).slice(0, n);

/* ---------- the computer players ---------- */
const COMMON = [..."TNSRLHDCMPGYBWFKVJXZQ"], VOW = [..."EAOIU"];
/** How much of the message is showing, 0 to 1. */
export const showing = (text, shown) => { const all = [...text].filter(isLetter); return all.filter((c) => shown.has(c)).length / all.length; };
/** skill 0 to 1. A cleverer one often sees which letter it must be. */
export function cpuLetter(text, shown, tried, skill, vowel = false) {
  const free = (vowel ? VOW : COMMON).filter((c) => !tried.has(c)); if (!free.length) return null;
  const right = free.filter((c) => text.includes(c)), sees = skill * (.35 + .65 * showing(text, shown));
  if (right.length && Math.random() < sees) return right[Math.floor(Math.random() * right.length)];
  return free[Math.floor(Math.pow(Math.random(), 1.8) * free.length)];
}
/** What a computer player does with its go: "spin", "vowel" or "solve". */
export function cpuMove(text, shown, tried, purse, skill, can) {
  const s = showing(text, shown);
  if (can.solve && (!can.spin && !can.vowel || s > .92 || Math.random() < Math.max(0, (s - .72 + skill * .12) * 1.9))) return "solve";
  if (can.vowel && (!can.spin || Math.random() < .28 + (purse > 900 ? .2 : 0))) return "vowel";
  return can.spin ? "spin" : "solve";
}
/** Does it get the message right when it tries? */
export const cpuSolves = (text, shown, skill) => Math.random() < Math.min(1, .35 + skill * .3 + showing(text, shown) * .5);
