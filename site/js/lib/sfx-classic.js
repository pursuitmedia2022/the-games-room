// Sounds for Broadside, Motive, Wordsmith, Capitalism and Outrank. Each game calls sfx() with its own name for the moment;
// the recordings are in lib/samples.js.   Use: import { sfx } from "./sfx-classic.js"; sfx("hit");
import { play, loop, soundSet } from "./fx.js";

export const sfx = soundSet({
  // Broadside
  cannon: "cannon", incoming: "incoming", splash: "splash", hit: "boom", sunk: "sunk", fleetWin: "finale",
  // Motive
  dunDun: "dun", gasp: "gasp", ooh: "ooh", tension: "tension", cardShown: "slide", accuse: "drum", solved: "solved", wrongAccuse: "wrong",
  // Wordsmith
  tile: "tile", shuffle: "shuffletiles", word: "word", bigWord: "applause", bonus: "bonus", highScore: "finale",
  // Capitalism
  capDice: "dice", capStep: "coinstep", capKaching: "register", capTicket: "register", capLaugh: "laugh", capCoins: "paid", capStamp: "stamp", capGavel: "gavel",
  capBid: "join", capHammer: "hammer", capTower: "tower", capScandal: "scandal", capTip: "tip", capSiren: "siren", capBust: "bust", capWin: "tycoon",
  // Capitalism: the objects that pop up with how it turned out (cappages.js)
  "pop-cash": "wads", "pop-bar": "goldbar", "pop-paddle": "paddleup", "pop-ruby": "jewel", "pop-emerald": "jewel", "pop-bubbly": "bubbly", "pop-box": "ringbox",
  // Outrank
  rfTick: "chess", rfStep: "march", rfCharge: "warhorn", rfReveal: "click", rfClash: "clash", rfBanner: "banner", rfVictory: "victory",
});

/** The room chattering, looping until the returned stop() is called. level 1 = under a bidding war. */
export const crowdStart = (level = 1) => loop("crowd", { vol: level, fade: 1.2 });

// Capitalism's event pages: a loop behind the page. The newspaper page opens with a gasp.
const AMB = { haven: "haven", hall: "hall", jail: "jail", scandal: "press2", tax: "typing", tip: "rain" };
/** Loop an event page's background sound until the returned stop() is called. Unknown kinds do nothing. */
export function ambStart(kind, level = 1) {
  if (!AMB[kind]) return () => {};
  if (kind === "scandal") play("gasp", { vol: .7 });
  return loop(AMB[kind], { vol: level });
}
