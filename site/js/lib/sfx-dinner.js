// Sounds for Dinner with the Enemy, by the game's own names for each moment. The recordings are in lib/samples.js.
// Use: import { sfx } from "./sfx-dinner.js"; sfx("order");
import { soundSet } from "./fx.js";

export const sfx = soundSet({
  role: "tension", nominate: "snap", cheers: [["glass", 0, .22]], smash: "glass", yes: "applause", no: "awww", slide: "slide", hop: "boing",
  dishes: [["envelope", 0, .7], ["envelope", .18, .7], ["envelope", .36, .7]], burn: "burn", plan: "right", order: "wrong",
  danger: "heart", chaos: "klaxon", power: "drum", bell: "bell", papers: "envelope", stamp: "splat", snow: "trapdoor", gasp: "gasp",
  ally: "snap", enemy: "sly", tug: "boing", leader: "dun", alliesWin: "solved", enemyWins: "horn",
});
