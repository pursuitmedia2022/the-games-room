// Double Bill: 12 head-to-heads. Pick left or right (← / → keys work too). 8 seconds each, faster scores more.
import { h, timerBar, lifecycle, tens } from "../lib/util.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait } from "../lib/party.js";
import { binaryRound, statusRow } from "../lib/rounds.js";
import { revealFor } from "../lib/reveal.js";
import { addArt } from "../lib/comic.js";
import { quizSide } from "../lib/qside.js";
import { answerChip } from "../lib/chips.js";
import { dress, lookFelt } from "../lib/looks.js";
import { pairs } from "../data/doublebill.js";
import { subjectName, subjectMeta } from "../data/subjects.js";

const ROUNDS = 12;
const MS = 15_000;

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("bill");
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["12 head-to-heads, 8 seconds each.", "Pick left or right. On a keyboard or remote, use the arrow keys.", "Quick right answers score up to 30."],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const deck = pairs(ROUNDS);
  scoreHud(ui, players);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const p = deck[i];
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    const bar = timerBar();
    const fb = h("div", { class: "feedback" });
    // Kevin 2026-12-08: the same A / B chip answers as the other quizzes (the ← / → keys still pick them).
    const L = h("button", { class: "answer" }, answerChip(0, "key"), h("span", { class: "label" }, p.l));
    const R = h("button", { class: "answer" }, answerChip(1, "key"), h("span", { class: "label" }, p.r));
    const status = statusRow();
    const panel = h("div", { class: "panel" },
      bar.el,
      h("div", { class: "meta" }, subjectMeta(p.s)),
      h("p", { class: "question" }, p.q),
      h("div", { class: "answers" }, L, R),
      party ? status : null,
      fb);
    addArt(panel, p.q, p.s); quizSide(panel, players);
    revealFor(panel, { answer: p.a == null ? `Both: ${p.l} and ${p.r}` : p.a === "l" ? p.l : p.r, question: p.q, why: p.why });
    ui.body.replaceChildren(panel);
    dress(panel, "double-bill", { players, l: p.l, r: p.r });

    const res = await binaryRound(players, { kind: "lr", left: L, right: R, labels: [p.l, p.r], ms: MS, bar, life, status, q: p.q });
    if (!life.alive) return;
    [L, R].forEach((b) => (b.disabled = true));
    const trick = p.a == null;
    if (!trick) (p.a === "l" ? L : R).classList.add("correct");
    else [L, R].forEach((b) => b.classList.add("correct"));
    const line = new Map();
    for (const pl of players) {
      const r = res.get(pl.id);
      const ok = r.value != null && (trick || r.value === p.a);
      const pts = ok ? tens(10 + 20 * (r.left / MS)) : 0;
      pl.score += pts;
      line.set(pl.id, { ok, pts });
    }
    if (party) panel.insertBefore(roundLine(players, line), fb.nextSibling);
    else {
      const r = res.get(players[0].id), ok = line.get(players[0].id).ok;
      if (!ok && r.value) (r.value === "l" ? L : R).classList.add("wrong");
      fb.className = "feedback " + (ok ? "good" : "bad");
      fb.textContent = ok ? `Correct! +${line.get(players[0].id).pts}` : r.value == null ? "Time's up." : "Not this time.";
    }
    if (p.why) fb.append(h("div", { class: "explain" }, p.why));
    scoreHud(ui, players);
    phoneWait("Next face-off coming up…");
    await nextOrAuto(panel, players, i + 1 < deck.length ? "Next" : "Final scores", p.why ? 5000 : 3000, p.why ? 0 : 1100);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { onAgain: () => play(root, game) });
}
