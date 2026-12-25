// Take Your Pick on the phone. The TV sends { step: "pick" | "wait" | "res", ... } (games/take-your-pick.js): choose a pick off the five
// banners and answer { t: "typ-pick", id, key }, see who is choosing, or see what you scored. The question itself is an ordinary ask.
// "storm" and "zap" are the bad weather, and climb() is the choice before each storm question (phone/party.js picks it for look: "tower").
import { h } from "../lib/util.js";
import { KINDS, pickEl } from "../lib/typ.js";
import { chipEl } from "../lib/players.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

export function takeyourpick(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-fest"; document.body.classList.toggle("tp-wet", !!m.storm);
  if (m.step === "pick") {
    const has = new Set(m.left), bar = h("i"); let done = false;
    const rows = h("div", { class: "tp-rows" }, KINDS.map((k, c) => h("div", { class: "tp-row", style: { "--ink": k.ink } }, h("small", {}, k.name),
      h("div", { class: "tp-picks" }, [0, 1, 2, 3].map((v) => {
        if (!has.has(`${c}${v}`)) return h("i", { class: "tp-gone" });
        const b = pickEl(c, v, "button");
        b.onclick = () => { if (done) return; done = true; feel.thunk(); b.classList.add("hit"); rows.classList.add("locked"); setTimeout(() => ctx.send({ t: "typ-pick", id: m.id, key: `${c}${v}` }), 260); };
        return b;
      })))));
    feel.buzz();
    if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
    ctx.screen(h("div", { class: "tp-phone" }, h("div", { class: "tp-top" }, h("small", {}, "Your turn"), h("b", {}, "What do you know best?")), rows,
      h("p", { class: "tp-note" }, m.storm ? "Everyone answers this one." : "Everyone answers, but you get double if you’re right."), h("div", { class: "pk-bar" }, bar)));
  } else if (m.step === "res") {
    m.ok ? feel.good() : feel.bad();
    ctx.screen(h("div", { class: "tp-phone mid" }, h("div", { class: "tp-pts" + (m.ok ? "" : " no") }, m.ok ? `+${m.pts}` : "No points"),
      h("p", { class: "tp-line" }, m.ok ? m.dbl || "Right!" : `${m.late ? "Time’s up. " : ""}It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}`),
      h("p", { class: "tp-note" }, `Your score: ${m.score.toLocaleString()}`), m.spot ? h("p", { class: "tp-note" }, m.spot) : null));
  } else if (m.step === "storm") {
    feel.buzz();
    ctx.screen(h("div", { class: "tp-phone mid wet" }, h("div", { class: "tp-pts no" }, "Storm’s here"), h("p", { class: "tp-line" }, "Last four picks. Before each question, climb for double points or hold on tight.")));
  } else if (m.step === "zap") {
    feel.bad();
    ctx.screen(h("div", { class: "tp-phone mid wet" }, h("div", { class: "tp-pts" }, "Zap!"), h("p", { class: "tp-line" }, "Lightning’s knocked you to the bottom of the tower."), h("p", { class: "tp-note" }, `${m.late ? "Time ran out. " : ""}It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}`)));
  } else ctx.screen(h("div", { class: "tp-phone mid" }, chipEl(m.who, "tp-star"), h("p", { class: "tp-line big" }, `${m.who.name} is choosing`), h("p", { class: "tp-note" }, "Get ready, you’ll answer too.")));
}

/** Climb for double, or hold on tight. */
export function climb(m, ctx) {
  let done = false; const bar = h("i");
  const go = (id, el) => { if (done) return; done = true; id === "up" ? feel.whoosh() : feel.thunk(); el.classList.add("hit"); box.classList.add(id); setTimeout(() => ctx.answer(m.id, id), 420); };
  const btn = (id, big, small) => h("div", {}, h("button", { type: "button", class: `tp-choice ${id}`, onclick: (e) => go(id, e.currentTarget) }, big), h("p", { class: "tp-small" }, small));
  const box = h("div", { class: "tp-climb" }, h("div", { class: "tp-view", "aria-hidden": "true" }, chipEl(m.who, "tp-onit")),
    h("div", { class: "tp-say2" }, h("b", {}, "Climb or hold on?"), h("p", {}, m.top ? "You’re at the top. Choose before you see the question." : "Choose before you see the question.")),
    h("div", { class: "tp-choices" }, btn("up", "Climb for double", `${m.worth * 2} points, but wrong answers get lightning`), btn("hold", "Hold on tight", `${m.worth} points and no lightning`), h("div", { class: "pk-bar" }, bar)));
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
  ctx.screen(box);
}
