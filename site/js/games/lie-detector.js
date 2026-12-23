// Lie Detector: call each claim truth or lie before your three lives run out. 8 seconds each; faster right answers score more.
// Party: everyone answers on their phone; each player has their own three lives. Last ones standing keep scoring.
import { h, timerBar, lifecycle, tens } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait } from "../lib/party.js";
import { binaryRound, statusRow } from "../lib/rounds.js";
import { dress, lookFelt } from "../lib/looks.js";
import { livesEl } from "../lib/lives.js";
import { statements } from "../data/truefalse.js";
import { subjectName, subjectMeta } from "../data/subjects.js";
import { addArt } from "../lib/comic.js";
import { quizSide } from "../lib/qside.js";
import { revealFor } from "../lib/reveal.js";

const LIVES = 3;
const MS = 15_000;

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("lie");
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["Is each claim the truth or a lie? 8 seconds each, ← for Truth and → for Lie on a remote.", "You have three lives. A wrong answer or running out of time costs one.", "Answer fast for up to 50 points."],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  players.forEach((p) => { p.lives = LIVES; p.lamps = true; });
  const alive = () => players.filter((p) => p.lives > 0);
  const deck = fresh("tf", statements(subject));
  let claims = 0;
  scoreHud(ui, players);
  if (!party) ui.hud("Lives", livesEl(LIVES));

  for (let i = 0; i < deck.length && alive().length && life.alive; i++) {
    const st = deck[i];
    markSeen("tf", st);
    claims++;
    ui.hud("Claim", claims);
    const bar = timerBar();
    const fb = h("div", { class: "feedback" });
    const yes = h("button", { class: "answer" }, "✓ Truth");
    const no = h("button", { class: "answer" }, "✗ Lie");
    const status = statusRow();
    const panel = h("div", { class: "panel" },
      bar.el,
      h("div", { class: "meta" }, subjectMeta(st.sub)),
      h("p", { class: "question" }, st.s),
      h("div", { class: "answers big" }, yes, no),
      party ? status : null,
      fb);
    addArt(panel, st.s, st.sub);
    quizSide(panel, players);
    revealFor(panel, { answer: st.t ? "It's the truth" : "It's a lie", question: st.s, why: st.why });
    ui.body.replaceChildren(panel);
    const playing = alive();
    dress(panel, "lie-detector", { players: playing, no: claims, truth: st.t, why: st.why });
    const res = await binaryRound(playing, { kind: "tf", left: yes, right: no, ms: MS, bar, life, status, q: st.s });
    if (!life.alive) return;
    [yes, no].forEach((b) => (b.disabled = true));
    (st.t ? yes : no).classList.add("correct");
    const line = new Map();
    for (const p of playing) {
      const r = res.get(p.id);
      const ok = r.value === st.t;
      const pts = ok ? tens(10 + 40 * (r.left / MS)) : 0;
      if (ok) p.score += pts; else p.lives--;
      line.set(p.id, { ok, pts });
    }
    if (party) {
      fb.textContent = `That was ${st.t ? "the truth" : "a lie"}.`;
      panel.append(roundLine(playing, line));
      const out = playing.filter((p) => p.lives === 0);
      if (out.length) panel.append(h("p", { class: "explain" }, `Caught by the lie detector: ${out.map((p) => p.name).join(", ")}.`));
      ui.hud("Still in", alive().length);
    } else {
      const me = players[0], r = res.get(me.id), ok = line.get(me.id).ok;
      if (!ok && r.value != null) (r.value ? yes : no).classList.add("wrong");
      fb.className = "feedback " + (ok ? "good" : "bad");
      fb.textContent = ok ? `Correct! +${line.get(me.id).pts}` : r.value == null ? `Time's up. That was ${st.t ? "the truth" : "a lie"}.` : `Wrong. That was ${st.t ? "the truth" : "a lie"}.`;
      ui.hud("Lives", livesEl(me.lives), !ok);
    }
    if (st.why) fb.append(h("div", { class: "explain" }, st.why));
    scoreHud(ui, players);
    phoneWait(alive().length ? "Next claim coming up…" : "Game over!");
    await nextOrAuto(panel, players, alive().length && i + 1 < deck.length ? "Next" : "Final scores", st.why ? 6000 : 3500, st.why ? 0 : 1100);
  }
  if (!life.alive) return;
  const lines = party ? [`${claims} claims.`]
    : [players[0].lives > 0 ? `You got through every claim with ${players[0].lives} ${players[0].lives === 1 ? "life" : "lives"} left!` : `${claims - LIVES} claims called right before the lie detector caught you.`];
  finish(ui.body, game, players, { lines, onAgain: () => play(root, game) });
}
