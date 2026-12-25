// Close Call on the phone. cannon() is the aiming screen: slide to your guess and light the fuse. After that the TV sends { step, ... }
// (games/close-call.js) and cannonball() shows where you came down.
import { h } from "../lib/util.js";
import { cannonEl } from "../lib/cannon.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const mine = (ctx) => { const chip = ctx.chip(); chip.className = "cb-chip"; return chip; };

/** Aim (phone/party.js picks it for look: "cannon"). */
export function cannon(m, ctx) {
  const dp = m.step < 1 ? String(m.step).split(".")[1].length : 0, bar = h("i"); let done = false;
  const say = (v) => (m.year ? String(Math.round(v)) : Number(v).toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp }));
  const num = h("output", {}, say(m.value)), range = h("input", { type: "range", min: m.min, max: m.max, step: m.step, value: m.value, "aria-label": "How far to fly" });
  const set = (v) => { if (done) return; range.value = Math.min(m.max, Math.max(m.min, v)); if (num.textContent !== say(range.value)) { num.textContent = say(range.value); feel.tick(); } };
  range.oninput = () => set(Number(range.value));
  const jump = Math.max(m.step, Math.round((m.max - m.min) / 20 / m.step) * m.step);
  const nudge = (d) => h("button", { type: "button", onclick: () => set(Number(range.value) + d) }, (d > 0 ? "+" : "−") + Math.abs(d).toLocaleString("en-AU", { maximumFractionDigits: dp }));
  const chip = mine(ctx), gun = cannonEl({ color: ctx.color() }, chip);
  const go = h("button", { type: "button", class: "cb-go", onclick: () => {
    if (done) return; done = true; feel.thunk(); go.disabled = range.disabled = true; gun.classList.add("bang");
    chip.animate([{ transform: "none" }, { transform: "translateY(-900px) rotate(220deg)" }], { duration: 480, easing: "cubic-bezier(.2,.6,.6,1)", fill: "forwards" });
    setTimeout(() => ctx.answer(m.id, Number(range.value)), 420);
  } }, "Light the fuse");
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
  ctx.screen(h("div", { class: "pcb" }, h("div", { class: "pk-bar" }, bar), h("p", { class: "question pcb-q" }, m.q),
    h("div", { class: "pcb-num" }, num, m.unit ? h("small", {}, m.unit) : null), h("div", { class: "pcb-gun", "aria-hidden": "true" }, gun),
    h("div", { class: "pcb-aim" }, range, h("div", { class: "cb-ends" }, h("span", {}, say(m.min)), h("span", {}, m.x > 1 ? "Triple points" : `Aim for the ${m.target}`), h("span", {}, say(m.max))), h("div", { class: "cb-nudge" }, [-jump, -m.step, m.step, jump].filter((d, i, a) => a.indexOf(d) === i).map(nudge)), go)));
}

export function cannonball(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-circus";
  const it = m.a ? `It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}` : "", off = m.off ? `You were ${m.off}.` : "";
  const page = (big, line, cls = "") => ctx.screen(h("div", { class: "pcb-page " + cls }, h("div", { class: "pcb-me", "aria-hidden": "true" }, mine(ctx)), h("div", { class: "pcb-big" }, big), line ? h("p", {}, line) : null, m.score === undefined ? null : h("p", { class: "pcb-score" }, `Your score: ${m.score.toLocaleString()}`)));
  if (m.step === "in") { feel.good(); page(`+${m.pts}`, `You’re ${m.where}! ${off === "You were spot on." ? "Spot on." : off}`, "won"); }
  else if (m.step === "sand") { m.pts ? feel.tap() : feel.bad(); page(m.pts ? `+${m.pts}` : "Splat!", `${it} ${off}`, "sand"); }
  else if (m.step === "roof") { feel.bad(); page("Through the roof!", `${it} ${off} No points for that one.`, "roof"); }
  else if (m.step === "damp") page("Damp fuse", `${it} Light it sooner next time.`);
  else page(m.big || "Close Call", m.text || "Watch the TV.");
}
