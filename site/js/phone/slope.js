// Uphill Battle on the phone. The TV sends { t: "ss", step, at, of, score, ... } (games/uphill-battle.js): up, slipped or how it ended, a skill test to play, or who to send back.
// The question itself is an ordinary ask.
import { h } from "../lib/util.js";
import { chipEl } from "../lib/players.js";
import { hike } from "../lib/hikes.js";
import { feel } from "./kit.js";
import { felt } from "./table.js";

let off = null;
export function slope(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-slope"; off?.(); off = null;
  const answer = (value) => ctx.send({ t: "answer", id: m.id, value });
  if (m.step === "hike") {
    const host = h("div", { class: "ub-hike" }); ctx.screen(host);
    const stop = hike(document.body, m.kind, { chip: ctx.chip(), feel, done: (r) => { answer(r); host.replaceWith(page("Done!", `${r.t}. Eyes on the TV.`)); if (off === quit) { off = null; quit(); } } });
    // any other screen takes the test away
    const eye = new MutationObserver(() => { if (!host.isConnected && off === quit) { off = null; quit(); } }); eye.observe(document.body, { childList: true, subtree: true });
    const quit = () => { eye.disconnect(); stop(); }; off = quit; return;
  }
  if (m.step === "go") { // the rules are on the TV; anybody can start the climb
    const go = h("button", { type: "button", class: "ub-go", onclick: () => { if (go.classList.contains("hit")) return; feel.thunk(); go.classList.add("hit"); answer("go"); } }, "Let’s go!");
    const p = page("How to win", "It’s on the TV. Press when everybody’s ready."); p.append(go); ctx.screen(p); return;
  }
  if (m.step === "pick") {
    feel.good(); let sent = false;
    ctx.screen(h("div", { class: "ub-pick" }, h("h1", {}, "You won!"), h("p", {}, "Who goes back two steps?"), m.list.map((p) => h("button", { type: "button", class: "ub-row", onclick: (e) => { if (sent) return; sent = true; feel.thunk(); e.currentTarget.classList.add("hit"); setTimeout(() => answer(p.id), 350); } },
      chipEl({ color: p.color, icon: p.icon }), h("b", {}, p.name), h("em", {}, `Step ${p.at}`)))));
    return;
  }
  const it = m.a ? `It was ${m.a.replace(/^(A|An|The) (?=[a-z])/, (w) => w.toLowerCase())}${/[.!?]$/.test(m.a) ? "" : "."}` : "", late = m.none ? "You ran out of time. " : "", pts = m.pts ? `${m.pts > 0 ? "+" : "−"}${Math.abs(m.pts)} points` : "", left = m.of - m.at;
  function page(big, line, gold = "") {
    return h("div", { class: "ub-page" }, h("div", { class: "ub-chip" }, ctx.chip()), h("div", { class: "ub-sign" }, h("div", { class: "ub-big" }, big), gold ? h("div", { class: "ub-gold" }, gold) : null, line ? h("p", {}, line) : null),
      m.at == null ? null : h("div", { class: "ub-trail" }, h("div", { class: "ub-bar" }, h("i", { style: { width: m.at / m.of * 100 + "%" } })), h("span", {}, m.at ? `Step ${m.at} of ${m.of}` : "At the bottom"), h("span", {}, `${(m.score || 0).toLocaleString()} points`)));
  }
  const put = (...a) => ctx.screen(page(...a));
  if (m.step === "up") { feel.good(); put("Up you go!", left === 1 ? "One more and you’re there!" : [5, 9, 13, 17].includes(m.at) ? "Careful, this step is dangerous." : "", pts); }
  else if (m.step === "stay") { feel.bad(); put("Stuck!", late + it, pts); }
  else if (m.step === "slip") { feel.bad(); put("You slipped!", `${late}${it} Back one step.`, pts); }
  else if (m.step === "slide") { feel.bad(); put("Down you slide!", `Three wrong in a row. ${it}`, pts); }
  else if (m.step === "late") { feel.bad(); put("So close!", `You were right, but ${m.who} was quicker to the flag.`); }
  else if (m.step === "sent") { feel.bad(); put("Whoa!", `${m.who} sent you back ${m.back === 1 ? "a step" : "two steps"}.`); }
  else if (m.step === "tested") { m.won ? feel.good() : feel.tap(); put(m.won ? "Nice work!" : m.who ? `${m.who} won that one` : "Nobody did it!", m.none ? (m.won ? "There’s nobody to send back yet." : "Everybody stays put.") : m.who ? "Hope they like you." : "", pts); }
  else if (m.step === "won") { feel.good(); put("You win!", m.flag ? "First to the flag." : "Highest on the mountain.", "+500 points"); }
  else if (m.step === "over") put(`${m.who} wins!`, "", pts);
  else put(m.big || "Uphill Battle", m.text || "Watch the TV.");
}
