// One Take: 60-second quickfire. +10 per right answer, +10 bonus on every 3-in-a-row, a wrong answer costs 3 seconds.
import { h, shuffle, countdown, timerBar, lifecycle, sleep } from "../lib/util.js";
import { shell, intro, results, askChoice } from "../lib/ui.js";
import { bank } from "../data/questions.js";
import { subjectName } from "../data/subjects.js";

const ROUND_MS = 60_000;
const PENALTY_MS = 3_000;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["You have 60 seconds.", "10 points per right answer, plus a 10 point bonus every 3 in a row.", "A wrong answer costs you 3 seconds."],
  });
  if (!life.alive) return;

  let score = 0, streak = 0, right = 0, asked = 0;
  const deck = shuffle(bank(subject));
  const bar = timerBar();
  const stage = h("div");
  ui.body.replaceChildren(h("div", { class: "panel" }, bar.el, stage));
  ui.hud("Score", 0);
  ui.hud("Time", 60);

  let current = null;
  let finished = false;
  const clock = life.track(countdown(ROUND_MS, (left) => {
    bar.set(left / ROUND_MS);
    ui.hud("Time", Math.ceil(left / 1000), left < 10_000);
  }, () => { finished = true; current && current.stop(); }));

  while (!finished && life.alive) {
    if (!deck.length) deck.push(...shuffle(bank(subject)));
    const q = deck.pop();
    stage.replaceChildren();
    asked++;
    current = askChoice(stage, q, { meta: subject === "mixed" ? subjectName(q.s) : `Question ${asked}` });
    const r = await current;
    if (!life.alive) return;
    if (r.timeout) break;
    if (r.correct) {
      right++; streak++;
      score += 10 + (streak % 3 === 0 ? 10 : 0);
    } else {
      streak = 0;
      clock.add(-PENALTY_MS);
    }
    ui.hud("Score", score, streak >= 3);
    if (streak >= 3) ui.hud("Streak", "🔥" + streak, true);
    await sleep(r.correct ? 450 : 1100);
  }
  clock.stop();
  if (!life.alive) return;
  await sleep(1200);
  results(ui.body, game, score, {
    lines: [`${right} right out of ${asked} in ${subjectName(subject).toLowerCase()}.`],
    onAgain: () => play(root, game),
  });
}
