// Take Your Pick on the phone. The TV sends { step: "pick" | "wait" | "res", ... } (games/take-your-pick.js): choose a pick off the five
// banners and answer { t: "typ-pick", id, key }, see who is choosing, or see what you scored. The question itself is an ordinary ask.
import { h } from "../lib/util.js";
import { KINDS, pickEl } from "../lib/typ.js";
import { chipEl } from "../lib/players.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

export function takeyourpick(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-fest";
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
      h("p", { class: "tp-note" }, "Everyone answers, but you get double if you’re right."), h("div", { class: "pk-bar" }, bar)));
  } else if (m.step === "res") {
    m.ok ? feel.good() : feel.bad();
    ctx.screen(h("div", { class: "tp-phone mid" }, h("div", { class: "tp-pts" + (m.ok ? "" : " no") }, m.ok ? `+${m.pts}` : "No points"),
      h("p", { class: "tp-line" }, m.ok ? (m.dbl ? "Double, because you chose it" : "Right!") : `${m.late ? "Time’s up. " : ""}It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}`),
      h("p", { class: "tp-note" }, `Your score: ${m.score.toLocaleString()}`)));
  } else ctx.screen(h("div", { class: "tp-phone mid" }, chipEl(m.who, "tp-star"), h("p", { class: "tp-line big" }, `${m.who.name} is choosing`), h("p", { class: "tp-note" }, "Get ready, you’ll answer too.")));
}
