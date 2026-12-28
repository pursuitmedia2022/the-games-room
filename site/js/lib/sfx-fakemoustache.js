// Sounds for Dinner with the Enemy, by the game's own names for each moment. The recordings are in lib/samples.js.
// Use: import { sfx } from "./sfx-fakemoustache.js"; sfx("pretzel");
import { soundSet } from "./fx.js";

export const sfx = soundSet({
  role: "tension", nominate: "snap", cheers: [["glass", 0, .22]], smash: "glass", yes: "applause", no: "awww",
  dishes: [["dealt", 0, 2.5], ["dealt", .18, 2.5], ["dealt", .36, 2.5]], bin: "splat", plan: "right", pretzel: "wrong",
  danger: "heart", chaos: "klaxon", power: "drum", bell: "bell", tug: "boing", snow: "trapdoor", gasp: "gasp",
  off: "boing", stuck: "boing", leader: "dun", alliesWin: "solved", nazisWin: "horn",
});
