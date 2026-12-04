// Lie Detector: call each claim truth or lie before your three lives run out. 8 seconds each; faster right answers score more.
import { h, shuffle, countdown, timerBar, lifecycle, sleep, tens } from "../lib/util.js";
import { shell, intro, results, nextButton } from "../lib/ui.js";
import { statements } from "../data/truefalse.js";
import { subjectName } from "../data/subjects.js";

const LIVES = 3;
const MS = 8_000;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["Is each claim the truth, or a lie? 8 seconds each.", "You have three lives. A wrong answer or running out of time costs one.", "Answer fast for up to 50 points.", "On a keyboard or remote: ← for Truth, → for Lie."],
  });
  if (!life.alive) return;
  const deck = shuffle(statements(subject));
  let score = 0, right = 0, lives = LIVES;
  const hearts = () => "❤️".repeat(lives) + "🖤".repeat(LIVES - lives);
  ui.hud("Score", 0);
  ui.hud("Lives", hearts());

  for (let i = 0; i < deck.length && lives > 0 && life.alive; i++) {
    const st = deck[i];
    ui.hud("Claim", i + 1);
    const bar = timerBar();
    const fb = h("div", { class: "feedback" });
    const yes = h("button", { class: "answer" }, "✓ Truth");
    const no = h("button", { class: "answer" }, "✗ Lie");
    ui.body.replaceChildren(h("div", { class: "panel" },
      bar.el,
      h("div", { class: "meta" }, subjectName(st.sub)),
      h("p", { class: "question" }, st.s),
      h("div", { class: "answers big" }, yes, no),
      fb));

    const answer = await new Promise((resolve) => {
      const t = life.track(countdown(MS, (left) => bar.set(left / MS), () => { window.removeEventListener("keydown", key); resolve({ timeout: true }); }));
      const key = (e) => {
        if (e.key === "ArrowLeft") { e.preventDefault(); go(true); }
        if (e.key === "ArrowRight") { e.preventDefault(); go(false); }
      };
      window.addEventListener("keydown", key);
      const go = (v) => { window.removeEventListener("keydown", key); const left = t.left(); t.stop(); resolve({ v, left }); };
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
      lives--;
      ui.hud("Lives", hearts(), true);
      fb.className = "feedback bad";
      fb.textContent = answer.timeout ? `Time's up. That was ${st.t ? "the truth" : "a lie"}.` : `Wrong. That was ${st.t ? "the truth" : "a lie"}.`;
    }
    if (st.why) fb.append(h("div", { class: "explain" }, st.why));
    ui.hud("Score", score);
    if (st.why) await nextButton(fb.parentElement, lives > 0 && i + 1 < deck.length ? "Next" : "See score");
    else await sleep(1100);
  }
  if (!life.alive) return;
  results(ui.body, game, score, { lines: [lives > 0 ? `You got through every claim with ${lives} ${lives === 1 ? "life" : "lives"} left!` : `${right} claims called right before the lie detector caught you.`], onAgain: () => play(root, game) });
}
