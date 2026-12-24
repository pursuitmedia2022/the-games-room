// Menu sounds: the lounge music under the home page, hubs and lobbies, and the cards (dealt, brushed past, picked).
// Kevin 2026-12-09: the old casino-floor noises "sound odd", so menus play lounge music instead (menuMusic in music.js).
import { play } from "./fx.js";
import { menuMusic } from "./music.js";

let on = false;
/** Turn the menu music on (home, hubs and lobbies) or off (games). */
export function ambience(want) {
  if (want === on) return;
  on = want;
  menuMusic(on);
}
// Cards dealt one after another are each a touch different, like real ones.
const vary = () => 0.94 + Math.random() * 0.12;
/** One card being dealt or turned over. */
export function cardSnap() { play("dealt", { rate: vary() }); }
/** A playing card on the menus (Kevin 2026-12-10): "hover" = brushed as it is chosen, "click" = flicked as it is
 *  picked. Quiet under the menu music; rapid hovers are spaced out. */
let lastFlick = 0;
export function cardFlick(kind = "hover") {
  const now = performance.now();
  if (kind === "hover" && now - lastFlick < 90) return;
  lastFlick = now;
  play(kind === "click" ? "click" : "hover", { rate: vary() });
}
