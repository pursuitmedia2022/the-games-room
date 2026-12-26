// The "how to play" page on the phone: the same card as the TV, to read in your hand. Anybody can press the button (lib/brief.js).
import { h } from "../lib/util.js";
import { BRIEFS } from "../data/briefs.js";
import { briefCard } from "../lib/brief.js";
import { feel } from "./kit.js";

export function briefPage(m, ctx) {
  if (!BRIEFS[m.game]) return;
  const go = h("button", { type: "button", class: "br-go", onclick: () => { if (go.classList.contains("hit")) return; feel.thunk(); go.classList.add("hit"); ctx.send({ t: "answer", id: m.id, value: "go" }); } }, BRIEFS[m.game].go);
  ctx.screen(h("div", { class: `br-phone br-${m.game}` }, briefCard(m.game, m.solo, go), h("p", { class: "br-hint" }, m.solo ? "Press it when you’re ready." : "Press it when everybody’s ready.")));
}
