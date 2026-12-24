// Full House's sounds: the cage tumbling, a ball landing, the dabber and the bingo calls. The recordings are in lib/samples.js.
import { soundSet } from "./fx.js";

export const fhSfx = soundSet({ cage: "cage", drop: "ball", dab: "dab", deal: [["dealt", 0, 2.5]], right: "right", wrong: "wrong", line: "line", house: "house" });
