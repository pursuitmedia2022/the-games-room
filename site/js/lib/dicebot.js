// How the computer players play Five Dice (lib/rivals.js): which dice to keep, and which box to score. cats: the boxes of the card, from games/table/five-dice.js.
import { roll } from "./cards.js";

// What each box is worth on a normal day: a hand is judged by how far it beats this, so a computer player doesn't throw Sixes away on one six.
const PAR = { 1: 2, 2: 5, 3: 8, 4: 12, 5: 15, 6: 18, "3k": 21, "4k": 13, fh: 21, ss: 27, ls: 31, "5k": 14, ch: 22 };
const open = (cats, card) => cats.filter((c) => card[c.id] == null);
const worth = (c, dice) => c.score(dice) - PAR[c.id];

/** The best open box for these dice. */
export const bestBox = (cats, card, dice) => open(cats, card).reduce((a, c) => (!a || worth(c, dice) > worth(a, dice) ? c : a), null);

/** Which dice to keep before rolling again: five times true or false. All true = score it now. skill: 0 to 1; a worse player looks at fewer rolls. */
export function keepers(cats, card, dice, skill = .5) {
  const tries = Math.round(8 + skill * 40), value = (d) => worth(bestBox(cats, card, d), d);
  let best = null, top = -Infinity;
  for (let mask = 0; mask < 32; mask++) {
    const keep = dice.map((_, i) => !!(mask & (1 << i))), n = mask === 31 ? 1 : tries; let sum = 0;
    for (let t = 0; t < n; t++) sum += value(dice.map((d, i) => (keep[i] ? d : roll())));
    if (sum / n > top) { top = sum / n; best = keep; }
  }
  return best;
}

/** A whole turn at once, for a computer player who has to catch up. */
export function quickTurn(cats, p) {
  let dice = [1, 2, 3, 4, 5].map(roll);
  for (let r = 0; r < 2; r++) { const keep = keepers(cats, p.card, dice, p.skill); dice = dice.map((d, i) => (keep[i] ? d : roll())); }
  const c = bestBox(cats, p.card, dice); p.card[c.id] = c.score(dice);
}
