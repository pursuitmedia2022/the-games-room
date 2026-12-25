// Outrank: The Empty Throne on the phone. The TV asks who you will be (look "thwho"), then for one move a bell (look "thmove"): pick a
// courtier, pick a tile, send them. Nobody else sees your ranks. The board and the cards: lib/thronepad.js, shared with the TV page.
import { h, countdown } from "../lib/util.js";
import { chooser, pad } from "../lib/thronepad.js";
import { feel } from "./kit.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "lk-throne"; };
const press = (el) => { el.addEventListener("click", (e) => { if (e.target.closest("button")) feel.tap(); }); el.querySelector(".th-map")?.addEventListener("pointerdown", () => feel.tick()); return el; };

function thwho(m, ctx) {
  felt(); const C = chooser({ title: "Who will you be?", taken: m.taken, beaten: m.beaten, onpick: (id) => { feel.good(); removeEventListener("thgone", news); ctx.answer(m.id, id); } }), news = (e) => { if (!C.el.isConnected) return removeEventListener("thgone", news); C.take(e.detail || {}); };
  addEventListener("thgone", news); ctx.screen(press(C.el));
}
function thmove(m, ctx) {
  felt(); const el = pad(m, (mv) => { feel.thunk(); ctx.answer(m.id, mv ? `${mv.id}:${mv.to}` : "stay"); }), fill = h("div"), bar = h("div", { class: "timer" }, fill);
  el.prepend(h("div", { class: "th-top" }, h("b", {}, m.bell > m.bells ? "Bell 13!" : m.bell === m.bells ? "The last bell" : `Bell ${m.bell} of ${m.bells}`), h("span", {}, `${m.pts.toLocaleString()} points`)), bar);
  ctx.screen(press(el));
  if (m.ms) ctx.clock(countdown(m.ms, (l) => { fill.style.width = `${l / m.ms * 100}%`; bar.classList.toggle("low", l / m.ms < .25); }, () => {}));
}
export const THRONE_LOOKS = { thwho, thmove };
