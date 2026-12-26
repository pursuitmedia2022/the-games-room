// Full House's sounds: the cage tumbling, a ball landing, the dabber, the bingo calls and the wrecking ball. The recordings are in lib/samples.js.
import { soundSet } from "./fx.js";

export const fhSfx = soundSet({ cage: "cage", drop: "ball", dab: "dab", deal: [["dealt", 0, 2.5]], lock: "lockin", right: "right", wrong: "wrong", line: "line", house: [["house"], ["applause", 0.6]],
  swing: "incoming", crash: [["boom"], ["gasp", 0.35, 0.6]], down: [["bust"], ["awww", 1.1]], pinch: "steal", dotty: "bell", reg: "laugh" });
