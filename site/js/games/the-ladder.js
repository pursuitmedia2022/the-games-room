// The Ladder: 10 rungs, each harder and worth more. After every right answer: bank what you have, or climb.
// A wrong answer drops you back to the last safe rung (rung 5).
import { h, shuffle, countdown, timerBar, lifecycle } from "../lib/util.js";
import { shell, intro, results, askChoice } from "../lib/ui.js";
import { bank } from "../data/questions.js";
import { subjectName } from "../data/subjects.js";

const RUNGS = [10, 20, 30, 50, 100, 150, 250, 400, 600, 1000];
const SAFE = 4; // index of the safe rung (5th)
const MS = 30_000;
const difficultyFor = (i) => (i < 3 ? 1 : i < 7 ? 2 : 3);

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: [
      "10 questions, each harder and worth more. The top rung is worth 1,000.",
      "After each right answer, bank your points and walk away, or climb.",
      "Get one wrong and you fall back to the safe rung (100), or to zero if you're below it.",
      "30 seconds per question.",
    ],
  });
  if (!life.alive) return;

  const all = shuffle(bank(subject));
  const used = new Set();
  const draw = (d) => {
    const q = all.find((x) => !used.has(x) && x.d === d) || all.find((x) => !used.has(x) && Math.abs(x.d - d) === 1) || all.find((x) => !used.has(x)) || all[0];
    used.add(q);
    return q;
  };

  const ladder = h("ol", { class: "rungs", "aria-label": "The ladder" },
    RUNGS.map((v, i) => h("li", { class: i === SAFE ? "safe" : "" }, h("span", {}, `${i + 1}`), h("span", {}, v.toLocaleString()))));
  const paint = (at) => ladder.querySelectorAll("li").forEach((li, i) => {
    li.classList.toggle("done", i < at);
    li.classList.toggle("now", i === at);
  });

  let banked = 0; // value of the highest rung reached
  let final = 0;
  let outcome = "";
  for (let i = 0; i < RUNGS.length && life.alive; i++) {
    paint(i);
    ui.hud("Holding", banked);
    ui.hud("Rung", `${i + 1}/10`);
    const bar = timerBar();
    const stage = h("div");
    ui.body.replaceChildren(h("div", { class: "ladder-layout" },
      h("div", { class: "panel" }, bar.el, stage),
      h("div", { class: "panel" }, ladder)));
    const q = draw(difficultyFor(i));
    const ask = askChoice(stage, q, { meta: `For ${RUNGS[i].toLocaleString()} · ${subjectName(q.s)}` });
    const t = life.track(countdown(MS, (left) => bar.set(left / MS), () => ask.stop()));
    const r = await ask;
    t.stop();
    if (!life.alive) return;
    if (!r.correct) {
      final = i > SAFE ? RUNGS[SAFE] : 0;
      outcome = final ? `You fell to the safe rung and keep ${final}.` : "You fell off the ladder.";
      break;
    }
    banked = RUNGS[i];
    ui.hud("Holding", banked);
    if (i === RUNGS.length - 1) { final = banked; outcome = "You reached the top of the ladder!"; break; }
    // Bank or climb
    const choice = await new Promise((res) => {
      stage.append(h("div", { class: "btn-row" },
        h("button", { class: "btn", onclick: () => res("climb") }, `Climb for ${RUNGS[i + 1].toLocaleString()}`),
        h("button", { class: "btn secondary", onclick: () => res("bank") }, `Bank ${banked.toLocaleString()}`)));
    });
    if (!life.alive) return;
    if (choice === "bank") { final = banked; outcome = `You banked on rung ${i + 1}.`; break; }
  }
  if (!life.alive) return;
  results(ui.body, game, final, { lines: [outcome], onAgain: () => play(root, game) });
}
