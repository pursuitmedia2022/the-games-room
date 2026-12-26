// Odd One Overboard (Odd One Out) on the phone. The TV sends { step, ... } (games/odd-one-out.js): how you did, with your own balloon climbing or dropping.
// overboard() is the question itself: your balloon sinking, and four crates to throw overboard.
import { h } from "../lib/util.js";
import { LINE, SINK, up, pic, balloon, swimmer } from "../lib/overboard.js";
import { answerChip } from "../lib/chips.js";
import { fit } from "../lib/looks.js";
import { feel, drag, flyOff, runClock } from "./kit.js";
import { felt } from "./table.js";

const dress = () => { felt(true); document.body.dataset.felt = "lk-balloon"; };
/** Your balloon (or you, in the water) beside a gauge that shows how high you are. set(metres) moves both. */
function sky(ctx, b, m, sea) {
  const num = h("b", {}), dot = h("i"), fly = sea ? h("div", { class: "obp-sea" }, pic("fin"), swimmer(ctx.chip()), pic("fin")) : balloon(b, ctx.chip());
  const el = h("div", { class: "obp-sky" + (sea ? " in" : "") }, h("div", { class: "obp-fly" }, fly), h("div", { class: "obp-gauge", style: { "--line": up(LINE) } }, dot, num, h("small", {}, "Shark height")));
  const set = (v) => { el.style.setProperty("--m", up(v).toFixed(4)); num.textContent = `${Math.round(v).toLocaleString()} m`; el.classList.toggle("low", v < LINE); };
  set(sea ? 0 : m); return { el, set };
}

export function overboardPage(m, ctx) {
  dress();
  const page = (big, line, s, cls = "") => ctx.screen(h("div", { class: "obp " + cls }, h("div", { class: "obp-head" }, h("div", { class: "obp-big" }, big), h("p", {}, line)), s.el));
  const go = (from, to) => { const s = sky(ctx, m.b, from, false); s.el.classList.add("glide"); requestAnimationFrame(() => requestAnimationFrame(() => s.set(to))); return s; };
  if (m.step === "ok") { feel.good(); page(m.out ? "You’re out!" : `Up ${(m.m - m.from).toLocaleString()} m!`, m.out ? "Back in the air, and only a bit soggy." : "That was the one.", go(m.from, m.m)); }
  else if (m.step === "no") { feel.bad(); page(m.none ? "Too slow!" : "Wrong crate!", m.low ? "You’re at shark height. One more and you’re in." : "Down you go.", go(m.from, m.m), "bad"); }
  else if (m.step === "sea" || m.step === "still") { feel.bad(); page(m.step === "still" ? (m.none ? "Too slow!" : "Still in!") : "Splash!", m.solo ? "You’re in the water." : "Get the next one right to climb out.", sky(ctx, m.b, 0, true), "bad"); }
  else page(m.big || "Get ready", m.text || "Watch the TV.", sky(ctx, m.b || 0, m.m || 0, !!m.sea));
}

/** Throw a crate (phone/party.js picks it for look: "overboard"). */
export function overboard(m, ctx) {
  let done = false, sel = null; const bar = h("i"), s = sky(ctx, m.b, m.m, m.sea), hint = h("p", {}, m.sea ? "Get it right to climb out." : "Swipe the odd one overboard.");
  const out = (b, vx, vy) => { if (done) return; done = true; feel.whoosh(); b.classList.add("gone"); grid.classList.add("locked"); flyOff(b, vx, vy, () => ctx.answer(m.id, b.dataset.v)); };
  const grid = h("div", { class: "obp-crates" }, m.options.map((o, i) => {
    const b = h("div", { class: "obp-crate", role: "button", tabindex: 0, "data-v": o }, pic("crate"), h("span", { class: "obp-chip" }, answerChip(i)), h("span", { class: "obp-word" }, o));
    drag(b, {
      move: (dx, dy) => { if (!done) { b.classList.add("lift"); b.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 12}deg)`; } },
      end: (dx, dy, vx, vy, e, cancel) => {
        if (done) return; b.classList.remove("lift");
        if (!cancel && (Math.hypot(dx, dy) > 90 || Math.hypot(vx, vy) > 0.8)) { out(b, vx || dx, vy || dy); return; }
        b.style.transition = "transform .25s"; b.style.transform = ""; setTimeout(() => (b.style.transition = ""), 260);
      },
      tap: () => { if (done) return; if (sel === b) { out(b, i % 2 ? 1 : -1, -0.4); return; } feel.tick(); sel = b; grid.querySelectorAll(".obp-crate").forEach((x) => x.classList.toggle("sel", x === b)); hint.textContent = "Tap it again to throw it out."; },
    });
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") out(b, 1, -0.4); });
    return b;
  }));
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; if (!done && !m.sea) s.set(Math.max(20, m.m - (SINK * m.ms * (1 - f)) / 1000)); }));
  ctx.screen(h("div", { class: "obp ask" }, h("div", { class: "pk-bar" }, bar), h("div", { class: "obp-head" }, h("div", { class: "obp-big" }, m.sea ? "You’re swimming!" : "You’re sinking!"), hint), s.el, grid));
  grid.querySelectorAll(".obp-word").forEach((w) => fit(w, 19, 9));
}
