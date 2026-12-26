// Which felt each game wears on the phone, so every phone screen (the logo while the curtain opens, waiting, right or
// wrong, the final score) stays in the same colours as that game on the TV. The TV stamps every message with the game
// it is playing (`g`, lib/party.js). Games that aren't listed play on the green felt on both screens.
// The colours themselves live in the css: body.phone.on-felt[data-felt="..."].
import { felt } from "./table.js";

const FELT = {
  timeline: "lk-past", "one-take": "lk-live", "lie-detector": "lk-lab", "double-bill": "lk-gorge", "odd-one-out": "lk-balloon",
  "close-call": "lk-circus", "last-million": "lk-vault", "get-off-my-mountain": "lk-goat", "sum-of-the-gods": "lk-olympus", "sound-check": "lk-opera", "full-house": "lk-house", "take-your-pick": "lk-fest",
  "five-dice": "lk-saloon", chess: "lk-feast", roulette: "lk-roulette", wordsmith: "lk-words", "final-reel": "lk-reel", phony: "lk-masque", motive: "wine", outrank: "lk-throne",
  capitalism: "capglass", "inside-job": "lk-mansion", broadside: "lk-sea", "last-card": "comic", spectrum: "lk-paint",
  "kings-cup": "lk-bath", "ride-the-bus": "lk-cliff", "truth-or-sip": "lk-truth", "most-likely-to": "lk-likely",
  holdem: "lk-doghouse", craps: "lk-volcano", "mines-bigger": "lk-pyramid", "never-have-i-ever": "lk-never", "last-orders": "lk-flood", "balls-deep": "lk-party", "doodle-duel": "lk-cave", blackjack: "lk-club",
};
let game = null; // null until the TV says (an older TV page never does, and then each screen picks its own felt as before)

/** Note the game a message belongs to. "" = the TV is on its menus. */
export function setGame(m) {
  const g = m.t === "nav" ? (m.v === "tv" && m.game) || "" : m.t === "lobby" ? "" : m.g;
  if (g === undefined || g === game) return;
  game = g;
  document.body.dataset.game = g;
  felt(false);
  wearFelt();
}
/** Put the game's felt back on: a screen may have taken it off while it was being built. */
export function wearFelt() {
  const f = game && FELT[game];
  if (!f) return;
  document.body.classList.add("on-felt");
  document.body.dataset.felt = f;
}
