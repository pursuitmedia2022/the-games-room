// One Take: rapid-fire questions against the clock. One wrong answer (or running out of time) ends your run.
// 10 seconds per question. Points: 10 + a speed bonus up to 20, and the run multiplier grows every 5 in a row.
import { h, shuffle, countdown, timerBar, lifecycle, sleep, tens } from "../lib/util.js";
import { shell, intro, results, askChoice } from "../lib/ui.js";
import { bank } from "../data/questions.js";
import { subjectName } from "../data/subjects.js";

const MS = 10_000;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["Rapid questions, 10 seconds each.", "One wrong answer ends your run. So does the clock.", "Faster answers score more, and every 5 in a row raises your multiplier."],
  });
  if (!life.alive) return;

  let score = 0, run = 0;
  // Easy first, then harder as the run goes on.
  const all = shuffle(bank(subject));
  const deck = [1, 2, 3].flatMap((d) => all.filter((q) => q.d === d));
  ui.hud("Score", 0);
  ui.hud("Run", 0);

  while (deck.length && life.alive) {
    const q = deck.shift();
    const mult = 1 + Math.floor(run / 5);
    const bar = timerBar();
    const stage = h("div");
    ui.body.replaceChildren(h("div", { class: "panel" }, bar.el, stage));
    const ask = askChoice(stage, q, { meta: `${subjectName(q.s)} · question ${run + 1}${mult > 1 ? ` · ×${mult}` : ""}` });
    const t = life.track(countdown(MS, (l) => bar.set(l / MS), () => ask.stop()));
    const r = await ask;
    const left = t.left();
    t.stop();
    if (!life.alive) return;
    if (!r.correct) { await sleep(1800); break; }
    run++;
    const pts = tens((10 + 20 * (left / MS)) * mult);
    score += pts;
    stage.querySelector(".feedback").firstChild.textContent = `Correct! +${pts}`;
    ui.hud("Score", score, mult > 1);
    ui.hud("Run", run, run >= 5);
    await sleep(600);
  }
  if (!life.alive) return;
  results(ui.body, game, score, {
    lines: [deck.length ? `Your run: ${run} in a row.` : `You answered every question! A perfect run of ${run}.`],
    onAgain: () => play(root, game),
  });
}
