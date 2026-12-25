// Capitalism phone screens (Kevin 2026-12-06). cap(m, ctx) answers the TV's ask (roll, buy, bid, manage, bribe,
// audit); capIdle(m, screen) is the waiting screen (t: "cap"). Both show your cash, your streets and your
// secret Insider Tips, which only you can see.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { SPACES, DISTRICTS, TIPS, money, deedSvg, tipSvg } from "../lib/capart.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "money"; };
const title = (t, cls = "") => (t ? h("h2", { class: "c3p-title " + cls }, t) : null);
const note = (t) => (t ? h("p", { class: "explain center c3p-note" }, t) : null);
const btn = (label, onclick, cls = "gold big") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const svg = (s, cls) => { const d = h("div", { class: cls }); d.innerHTML = s; return d; };

function wallet(m, ctx) {
  const em = m.empire || [];
  return h("div", { class: "cap-pwallet" },
    // your black card, the same one that is on top of the pile on the TV
    h("div", { class: "cap-pcard" }, h("div", { class: "cap-cardhd" }, h("span", { class: "cap-brand" }, "Greedwich Black"), ctx.chip()), h("i", { class: "cap-emv" }),
      h("div", { class: "cap-pcash", "aria-label": "Your cash" }, money(m.cash || 0)), h("b", { class: "cap-pname" }, ctx.name())),
    em.length ? h("div", { class: "cap-pemp" }, em.map((e) => { const s = SPACES[e.i]; return h("span", { class: "cap-pst" + (e.pl ? " pl" : ""), style: { "--c": s.kind === "st" ? DISTRICTS[s.d].c : "#e2c07f" } }, s.name, e.f ? h("i", {}, e.f === 4 ? " ▲" : " " + "▮".repeat(e.f)) : null, e.pl ? h("i", {}, " pledged") : null); }))
      : h("p", { class: "explain center" }, "No streets yet."),
    (m.tips || []).length ? h("div", { class: "cap-ptips" }, h("div", { class: "c3p-lbl" }, "YOUR INSIDER TIPS"), h("div", { class: "cap-ptiprow" }, m.tips.map((id) => h("div", { class: "cap-ptip", title: TIPS[id].body.join(" ") }, svg(tipSvg(id), "cap-ptipcard"))))) : null);
}

export function capIdle(m, ctx) {
  felt();
  ctx.screen(h("div", { class: "c3p cap-p" }, h("div", { class: "c3p-lbl center" }, "CAPITALISM"),
    h("p", { class: "wait-text center" }, m.text || "Eyes on the TV."), wallet(m, ctx)));
}

export function cap(m, ctx) {
  felt();
  let done = false;
  const send = (v) => { if (done) return; done = true; feel.thunk(); ctx.answer(m.id, v); };
  const manage = (m.buttons || []).find((b) => /cap-hidden/.test(b.style || ""));
  const buttons = (m.buttons || []).filter((b) => b !== manage).map((b) => { const x = btn(b.label, () => send(b.id), /\balt\b/.test(b.style || "") ? "line big" : "gold big"); if (b.disabled) x.disabled = true; return x; });
  let top = [];
  if (m.step === "buy") { feel.tick(); top = [title(m.q), svg(deedSvg(m.i), "cap-pdeed")]; }
  else if (m.step === "bid") {
    feel.tick();
    top = [title(SPACES[m.i].name, "small"), svg(deedSvg(m.i), "cap-pdeed sm"), h("div", { class: "cap-ptop" }, h("small", {}, "TOP BID"), h("b", {}, m.top ? money(m.top) : "none yet"), m.lead ? h("span", {}, m.lead) : null)];
  } else if (m.step === "jail") top = [title("Under Audit"), note(m.tries > 1 ? `Try ${m.tries} of 3. Roll a double, lawyer up, or wait it out.` : "Roll a double to walk free, or pay a lawyer.")];
  else if (m.step === "manage") top = [title("Your empire"), note("Gentrify full districts, pledge streets for cash, or buy them back.")];
  else if (m.step === "trade") top = [title(m.q, "small"), note(m.sum)];
  else if (m.step === "hall") top = [title("Bribe City Hall?"), note("Slip them $50K and a free luxury floor appears. Don't ask.")];
  else top = [title(m.q || "Your turn")];
  const list = h("div", { class: "cap-pbtns" + (m.step === "manage" || m.step === "hall" || m.step === "trade" ? " list" : "") }, buttons);
  const w = wallet(m, ctx);
  if (manage) { w.classList.add("can"); w.append(h("div", { class: "cap-ptap" }, "Tap here to manage your empire")); w.addEventListener("click", () => send(manage.id)); }
  ctx.screen(h("div", { class: "c3p cap-p" }, ...top, list, w));
}
