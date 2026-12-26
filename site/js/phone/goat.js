// Get Off My Mountain! on the phone. The TV sends { step, at, of, ... } (games/get-off-my-mountain.js): up, down, or how it ended. The question is an ordinary ask.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { felt } from "./table.js";

const SRC = "/brand/mountain/goat-";
export function goat(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-goat";
  const it = m.a ? `It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}` : "", to = m.of - m.at, where = m.at ? `Step ${m.at} of ${m.of}.` : "You’re at the bottom.";
  const page = (mood, big, line) => ctx.screen(h("div", { class: "gp-page" }, h("img", { class: "gp-goat", src: `${SRC}${mood}.webp`, alt: "" }), h("div", { class: "gp-plank" }, h("div", { class: "gp-big" }, big), line ? h("p", { class: "gp-line" }, line) : null),
    h("div", { class: "gp-steps", role: "img", "aria-label": where }, Array.from({ length: m.of || 8 }, (_, i) => h("i", { class: i < m.at ? "on" : "" })))));
  if (m.step === "up") { feel.good(); page("scowl", "Up you go!", `${where} ${to === 1 ? "One more and you’re there!" : ""}`); }
  else if (m.step === "down") { feel.bad(); page(m.foot ? "laugh" : "charge", m.foot ? "Still at the bottom!" : "Baaa!", `${m.none ? "You ran out of time. " : ""}${it} ${m.foot ? "" : where}`); }
  else if (m.step === "late") { feel.bad(); page("shock", "So close!", `You were right, but ${m.who} was quicker to the flag.`); }
  else if (m.step === "won") { feel.good(); page("sulk", "You win!", m.flag ? "The mountain is yours." : "Highest when the sun went down."); }
  else if (m.step === "over") page("scowl", `${m.who} ${/ and /.test(m.who) ? "win" : "wins"}!`, where);
  else page("shout", m.big || "Get off my mountain!", m.text || "Watch the TV.");
}
