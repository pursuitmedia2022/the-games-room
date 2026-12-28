// Timeline on the phone. pastPad() is the question: drag the four moments into order (or tap two to swap them), then pull the lever. If the time runs
// out after you have moved something, it sends what you have. The TV sends { t: "tl", step, ... } (games/timeline.js) for the pages in between.
import { h } from "../lib/util.js";
import { answerChip } from "../lib/chips.js";
import { feel, drag, runClock } from "./kit.js";
import { felt } from "./table.js";

const P = "/brand/timeline/", FRAMES = 5;
Array.from({ length: FRAMES }, (_, i) => { new Image().src = `${P}lever${i}.webp`; });

/** The phone is in the same era as its player. */
const era = (n) => { if (n >= 0) document.body.style.setProperty("--tl-era", `url(/brand/timeline/${n < 12 ? `eras/p${n}` : "tunnelp"}.webp)`); };

export function pastPad(m, ctx) {
  era(m.stop);
  let order = m.items.map((_, i) => i), held = null, moved = false, sent = false, high = 0; const fill = h("i");
  const cards = m.items.map((t, i) => h("div", { class: "tl-card" + (t.length > 40 ? " long" : ""), role: "button", tabindex: 0 }, answerChip(i, "k"), h("span", {}, t), h("i", { "aria-hidden": "true" })));
  const list = h("div", { class: "tl-cards" }, cards);
  const lay = (skip = -1) => { high = cards[0].offsetHeight + 9; order.forEach((c, at) => { if (c !== skip) cards[c].style.transform = `translateY(${at * high}px)`; cards[c].setAttribute("aria-label", `${m.items[c]}, number ${at + 1} of 4`); }); };
  const move = (c, to) => { const at = order.indexOf(c); if (at === to) return false; order.splice(at, 1); order.splice(to, 0, c); moved = true; feel.tick(); return true; };
  const pick = (c) => { cards.forEach((x, i) => x.classList.toggle("held", i === c)); held = c; };
  cards.forEach((el, c) => {
    let top = 0;
    drag(el, {
      start: () => { top = order.indexOf(c) * high; },
      move: (dx, dy) => { if (sent) return; if (held !== null) pick(null); el.classList.add("up"); const y = Math.max(-14, Math.min(3 * high + 14, top + dy)); el.style.transform = `translateY(${y}px)`; if (move(c, Math.max(0, Math.min(3, Math.round(y / high))))) lay(c); },
      end: () => { el.classList.remove("up"); if (!sent) lay(); },
      tap: () => { if (sent) return; if (held === null) { feel.tap(); pick(c); } else if (held === c) pick(null); else { const a = order.indexOf(held), b = order.indexOf(c); [order[a], order[b]] = [order[b], order[a]]; moved = true; feel.thunk(); pick(null); lay(); } },
    });
    el.addEventListener("keydown", (e) => { const d = { ArrowUp: -1, ArrowDown: 1 }[e.key]; if (d && !sent) { e.preventDefault(); const to = order.indexOf(c) + d; if (to >= 0 && to < 4 && move(c, to)) lay(); } });
  });

  // the lever
  const pics = Array.from({ length: FRAMES }, (_, i) => h("img", { src: `${P}lever${i}.webp`, alt: "", draggable: "false" })), hint = h("span", { class: "tl-hint" }, "Pull it when you’re sure");
  const lever = h("div", { class: "tl-pull", role: "button", tabindex: 0, "aria-label": "Pull the lever" }, pics, hint);
  let at = -1; const frame = (i) => { if (i === at) return; if (at >= 0 && i > at) feel.tick(); at = i; pics.forEach((p, k) => p.classList.toggle("on", k === i)); }; frame(0);
  const send = () => { if (sent) return; sent = true; clock?.stop(); pick(null); feel.thunk(); for (let i = at; i < FRAMES; i++) setTimeout(() => frame(i), (i - at) * 45); el.classList.add("sent"); setTimeout(() => ctx.answer(m.id, order.slice()), 330); };
  drag(lever, { move: (dx, dy) => { if (!sent) { frame(Math.max(0, Math.min(FRAMES - 1, Math.round(dy / 30)))); if (dy > 105) send(); } }, end: (dx, dy, vx, vy) => { if (sent) return; if (dy > 70 || vy > .5) send(); else frame(0); }, tap: send });
  lever.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); send(); } });

  const el = h("div", { class: "tl-pad" }, h("div", { class: "pk-bar" }, fill), h("div", { class: "tl-k" }, m.meta), h("p", { class: "question pk-q tl-big" }, m.q || "Oldest first"), list, lever);
  ctx.screen(el); lay(); document.fonts?.ready.then(() => el.isConnected && lay());
  const clock = runClock(m.ms, (f) => { fill.style.width = f * 100 + "%"; if (moved && f * m.ms < 450) send(); }); if (clock) ctx.clock(clock);
  const size = () => (el.isConnected ? lay() : window.removeEventListener("resize", size)); window.addEventListener("resize", size);
}

export function timelinePage(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-past"; era(m.stop);
  const page = (big, line, ...more) => ctx.screen(h("div", { class: "tl-page" }, h("div", { class: "tl-big" }, big), line ? h("p", {}, line) : null, more));
  const far = m.left > 0 ? h("p", { class: "tl-far" }, `${m.left} ${m.left === 1 ? "stop" : "stops"} from home`) : null;
  if (m.step === "res") {
    if (m.got === 4) feel.good(); else if (!m.got) feel.bad(); else feel.tap();
    const where = m.left <= 0 ? "You’re going home." : m.back ? `You slipped back to ${m.now}.` : m.same ? (m.left === 1 ? "The last jump takes a perfect round." : `You’re still in ${m.now}.`) : `You jumped from ${m.from} to ${m.now}.`;
    const at = m.left > 0 ? h("img", { class: "tl-where", src: `/brand/timeline/eras/w${m.stop}.webp`, alt: "" }) : null;
    page(m.got === 4 ? "Perfect!" : m.got ? `${m.got} right` : m.late ? "Too slow" : "None right", where, at, far, h("ol", { class: "tl-truth" }, m.truth.map(([y, e]) => h("li", {}, h("b", {}, y), h("span", {}, e)))));
  } else if (m.step === "home") { feel.good(); page("You’re home!", "And history’s back in one piece."); }
  else if (m.step === "closest") { feel.good(); page("You got closest", `Nobody made it all the way, but you got to ${m.now}.`, far); }
  else if (m.step === "over") page(`Stuck in ${m.now}`, m.who ? `${m.who} ${m.some ? (m.many ? "are home." : "is home.") : "got closest."}` : "Nobody got home.", far);
  else page(m.big || "Timeline", m.text || "Watch the TV.");
}
