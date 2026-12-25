// Sounds for Phony, by the game's own names for each moment. The recordings are in lib/samples.js.   Use: sfx("caught")
import { soundSet } from "./fx.js";

export const sfx = soundSet({
  deal: "sly", turn: "bell", done: "chips", talk: "metronome", vote: "lockin", drum: "drum", caught: "caught", escaped: "getaway", wrong: "buzzer", steal: "steal",
});
