// Sounds for The Inside Job, by the game's own names for each moment. The recordings are in lib/samples.js.
// Use: import { sfx } from "./sfx-insidejob.js"; sfx("business");
import { soundSet } from "./fx.js";

export const sfx = soundSet({
  role: "role", nominate: "snap", vote: "lockin", reveal: "ripple", trust: "right", noTrust: "wrong",
  draw: [["dealt", 0, 2.5], ["dealt", .18, 2.5], ["dealt", .36, 2.5]], // the Boss draws three cards
  burn: "burn", pass: "envelope", business: "register", evidence: "tape", tension: "heart", chaos: "chaos", power: "ledger", ride: "ride",
  familyWin: "family", ratsWin: "rats",
});
