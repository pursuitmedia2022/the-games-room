// True or False: 15 statements, 8 seconds each. Right answers score 10 to 50 depending on speed.
import { h, shuffle, countdown, timerBar, lifecycle, sleep, tens } from "../lib/util.js";
import { shell, intro, results, nextButton } from "../lib/ui.js";
import { statements } from "../data/truefalse.js";
import { subjectName } from "../data/subjects.js";

const ROUNDS = 15;
const MS = 8_000;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["15 statements, 8 seconds each.", "Answer fast for up to 50 points. Wrong answers score nothing."],
  });
  if (!life.alive) return;
  const deck = shuffle(statements(subject)).slice(0, ROUNDS);
  let score = 0, right = 0;
  ui.hud("Score", 0);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const st = deck[i];
    ui.hud("Round", `${i + 1}/${deck.length}`);
    const bar = timerBar();
    const fb = h("div", { class: "feedback" });
    const yes = h("button", { class: "answer" }, "True");
    const no = h("button", { class: "answer" }, "False");
    ui.body.replaceChildren(h("div", { class: "panel" },
      bar.el,
      h("div", { class: "meta" }, subjectName(st.sub)),
      h("p", { class: "question" }, st.s),
      h("div", { class: "answers big" }, yes, no),
      fb));

    const answer = await new Promise((resolve) => {
      const t = life.track(countdown(MS, (left) => bar.set(left / MS), () => resolve({ timeout: true })));
      const go = (v) => { const left = t.left(); t.stop(); resolve({ v, left }); };
      yes.onclick = () => go(true);
      no.onclick = () => go(false);
    });
    if (!life.alive) return;
    [yes, no].forEach((b) => (b.disabled = true));
    (st.t ? yes : no).classList.add("correct");
    const correct = !answer.timeout && answer.v === st.t;
    if (!answer.timeout && !correct) (answer.v ? yes : no).classList.add("wrong");
    if (correct) {
      const pts = tens(10 + 40 * (answer.left / MS));
      score += pts; right++;
      fb.className = "feedback good"; fb.textContent = `Correct! +${pts}`;
    } else {
      fb.className = "feedback bad";
      fb.textContent = answer.timeout ? `Time's up. It's ${st.t ? "true" : "false"}.` : `Nope, it's ${st.t ? "true" : "false"}.`;
    }
    if (st.why) fb.append(h("div", { class: "explain" }, st.why));
    ui.hud("Score", score);
    if (st.why) await nextButton(fb.parentElement, i + 1 < deck.length ? "Next" : "See score");
    else await sleep(1100);
  }
  if (!life.alive) return;
  results(ui.body, game, score, { lines: [`${right} of ${deck.length} right.`], onAgain: () => play(root, game) });
}
