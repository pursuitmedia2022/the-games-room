// Double Bill: 12 head-to-heads. Pick left or right (← / → keys work too). 8 seconds each, faster scores more.
import { h, countdown, timerBar, lifecycle, sleep, tens } from "../lib/util.js";
import { shell, intro, results, nextButton } from "../lib/ui.js";
import { pairs } from "../data/doublebill.js";
import { subjectName } from "../data/subjects.js";

const ROUNDS = 12;
const MS = 8_000;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["12 head-to-heads, 8 seconds each.", "Pick left or right. On a keyboard or remote, use the arrow keys.", "Quick right answers score up to 30."],
  });
  if (!life.alive) return;
  const deck = pairs(ROUNDS);
  let score = 0, right = 0;
  ui.hud("Score", 0);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const p = deck[i];
    ui.hud("Round", `${i + 1}/${deck.length}`);
    const bar = timerBar();
    const fb = h("div", { class: "feedback" });
    const L = h("button", { class: "answer side left" }, h("span", { class: "arrow", "aria-hidden": "true" }, "←"), h("span", { class: "label" }, p.l));
    const R = h("button", { class: "answer side right" }, h("span", { class: "label" }, p.r), h("span", { class: "arrow", "aria-hidden": "true" }, "→"));
    const panel = h("div", { class: "panel" },
      bar.el,
      h("div", { class: "meta" }, subjectName(p.s)),
      h("p", { class: "question center" }, p.q),
      h("div", { class: "versus" }, L, h("span", { class: "vs", "aria-hidden": "true" }, "or"), R),
      fb);
    ui.body.replaceChildren(panel);

    const pick = await new Promise((resolve) => {
      const t = life.track(countdown(MS, (left) => bar.set(left / MS), () => done({ timeout: true })));
      function done(v) { t.stop(); window.removeEventListener("keydown", key); resolve(v); }
      function key(e) {
        if (e.key === "ArrowLeft") { e.preventDefault(); done({ side: "l", left: t.left() }); }
        if (e.key === "ArrowRight") { e.preventDefault(); done({ side: "r", left: t.left() }); }
      }
      window.addEventListener("keydown", key);
      L.onclick = () => done({ side: "l", left: t.left() });
      R.onclick = () => done({ side: "r", left: t.left() });
    });
    if (!life.alive) return;
    [L, R].forEach((b) => (b.disabled = true));
    const trick = p.a == null;
    const correct = !pick.timeout && (trick || pick.side === p.a);
    if (!trick) (p.a === "l" ? L : R).classList.add("correct");
    else [L, R].forEach((b) => b.classList.add("correct"));
    if (!pick.timeout && !correct) (pick.side === "l" ? L : R).classList.add("wrong");
    if (correct) {
      const pts = tens(10 + 20 * (pick.left / MS));
      score += pts; right++;
      fb.className = "feedback good"; fb.textContent = `Correct! +${pts}`;
    } else {
      fb.className = "feedback bad";
      fb.textContent = pick.timeout ? "Time's up." : "Not this time.";
    }
    if (p.why) fb.append(h("div", { class: "explain" }, p.why));
    ui.hud("Score", score);
    if (p.why) await nextButton(panel, i + 1 < deck.length ? "Next" : "See score");
    else await sleep(1100);
  }
  if (!life.alive) return;
  results(ui.body, game, score, { lines: [`${right} of ${deck.length} right.`], onAgain: () => play(root, game) });
}
