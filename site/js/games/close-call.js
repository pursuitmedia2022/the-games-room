// Close Call: 8 number questions. Slide to your guess. Spot on = 100, falling away to 0 at the question's tolerance.
import { h, shuffle, lifecycle, tens } from "../lib/util.js";
import { shell, intro, results, nextButton } from "../lib/ui.js";
import { ESTIMATES } from "../data/closecall.js";
import { subjectName } from "../data/subjects.js";

const ROUNDS = 8;

const fmt = (n, q) => {
  if (q.year) return String(Math.round(n));
  const dp = q.step < 1 ? String(q.step).split(".")[1].length : 0;
  return Number(n).toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp }) + (q.unit ? " " + q.unit : "");
};

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["8 questions with a number for an answer.", "Slide to your best guess and lock it in.", "Spot on scores 100. The further off, the fewer points."],
  });
  if (!life.alive) return;
  const deck = shuffle(ESTIMATES).slice(0, ROUNDS);
  let score = 0, bullseyes = 0;
  ui.hud("Score", 0);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const q = deck[i];
    ui.hud("Round", `${i + 1}/${deck.length}`);
    const start = q.min + Math.round(((q.max - q.min) / 2) / q.step) * q.step;
    const out = h("output", {}, fmt(start, q));
    const range = h("input", { type: "range", min: q.min, max: q.max, step: q.step, value: start, "aria-label": "Your guess" });
    const set = (v) => { range.value = Math.min(q.max, Math.max(q.min, v)); out.textContent = fmt(Number(range.value), q); };
    range.oninput = () => set(Number(range.value));
    const big = Math.max(q.step, Math.round((q.max - q.min) / 20 / q.step) * q.step);
    const nudges = [-big, -q.step, q.step, big].map((d) =>
      h("button", { type: "button", onclick: () => set(Number(range.value) + d) }, (d > 0 ? "+" : "−") + fmt(Math.abs(d), { ...q, unit: "", year: false })));
    const lock = h("button", { class: "btn" }, "Lock it in");
    const fb = h("div", { class: "feedback" });
    const panel = h("div", { class: "panel" },
      h("div", { class: "meta" }, subjectName(q.s)),
      h("p", { class: "question" }, q.q),
      h("div", { class: "estimate" }, out, range,
        h("div", { class: "range-ends" }, h("span", {}, fmt(q.min, q)), h("span", {}, fmt(q.max, q))),
        h("div", { class: "nudge" }, nudges)),
      fb,
      h("div", { class: "btn-row" }, lock));
    ui.body.replaceChildren(panel);
    range.focus({ preventScroll: true });

    await new Promise((res) => (lock.onclick = res));
    if (!life.alive) return;
    lock.parentElement.remove();
    range.disabled = true;
    nudges.forEach((b) => (b.disabled = true));
    const guess = Number(range.value);
    const off = Math.abs(guess - q.a);
    const pts = tens(100 * Math.max(0, 1 - off / q.tol));
    if (pts === 100) bullseyes++;
    score += pts;
    ui.hud("Score", score);
    fb.className = "feedback " + (pts >= 70 ? "good" : pts === 0 ? "bad" : "");
    fb.textContent = `The answer is ${fmt(q.a, q)}. You said ${fmt(guess, q)}. +${pts}`;
    await nextButton(panel, i + 1 < deck.length ? "Next" : "See score");
  }
  if (!life.alive) return;
  results(ui.body, game, score, { lines: [bullseyes ? `${bullseyes} bullseye${bullseyes === 1 ? "" : "s"}!` : "No bullseyes this time."], onAgain: () => play(root, game) });
}
