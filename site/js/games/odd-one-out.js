// Odd One Out: 10 sets of four, 20 seconds each. Right answers score 20 to 50 depending on speed.
import { h, shuffle, countdown, timerBar, lifecycle, tens } from "../lib/util.js";
import { shell, intro, results, askChoice, nextButton } from "../lib/ui.js";
import { SETS } from "../data/oddoneout.js";
import { subjectName } from "../data/subjects.js";

const ROUNDS = 10;
const MS = 20_000;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["10 sets of four, 20 seconds each.", "Three share a link. Find the one that doesn't.", "Faster answers score more, up to 50 points."],
  });
  if (!life.alive) return;
  const deck = shuffle(SETS).slice(0, ROUNDS);
  let score = 0, right = 0;
  ui.hud("Score", 0);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const set = deck[i];
    ui.hud("Round", `${i + 1}/${deck.length}`);
    const bar = timerBar();
    const stage = h("div");
    const panel = h("div", { class: "panel" }, bar.el, stage);
    ui.body.replaceChildren(panel);
    const q = { q: "Which one doesn't belong?", a: set.odd, w: set.items.filter((x) => x !== set.odd), why: set.why };
    const ask = askChoice(stage, q, { meta: subjectName(set.s), options: shuffle(set.items) });
    const t = life.track(countdown(MS, (left) => bar.set(left / MS), () => ask.stop()));
    const r = await ask;
    const left = t.left();
    t.stop();
    if (!life.alive) return;
    if (r.correct) {
      const pts = tens(20 + 30 * (left / MS));
      score += pts; right++;
      stage.querySelector(".feedback").firstChild.textContent = `Correct! +${pts}`;
    }
    ui.hud("Score", score);
    await nextButton(panel, i + 1 < deck.length ? "Next" : "See score");
  }
  if (!life.alive) return;
  results(ui.body, game, score, { lines: [`${right} of ${deck.length} spotted.`], onAgain: () => play(root, game) });
}
