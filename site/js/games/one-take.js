// One Take: rapid-fire questions against the clock. One wrong answer (or running out of time) ends your run.
// 10 seconds per question. Points: 10 + a speed bonus up to 20, and the run multiplier grows every 5 in a row.
// Party: everyone answers on their phone; a wrong answer knocks you out. Last one standing wins the run.
import { h, timerBar, lifecycle, sleep, tens } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish, scoreHud, nextOrAuto } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait } from "../lib/party.js";
import { choiceRound } from "../lib/rounds.js";
import { bank } from "../data/questions.js";
import { lookFelt } from "../lib/looks.js";
import { subjectName, subjectMeta } from "../data/subjects.js";

const MS = 20_000;

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("onetake");
  const ui = shell(root, game);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["Rapid questions, 10 seconds each.", "One wrong answer ends your run. So does the clock.", "Faster answers score more, and every 5 in a row raises your multiplier."],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  players.forEach((p) => { p.run = 0; p.out = false; });
  const inRun = () => players.filter((p) => !p.out);
  // Easy first, then harder as the run goes on.
  const all = fresh("q", bank(subject));
  const deck = [1, 2, 3].flatMap((d) => all.filter((q) => q.d === d));
  let n = 0;
  scoreHud(ui, players);

  while (deck.length && inRun().length && life.alive) {
    const q = deck.shift();
    markSeen("q", q);
    n++;
    const playing = inRun();
    const mult = 1 + Math.floor((n - 1) / 5);
    ui.hud(party ? "Still in" : "Run", party ? playing.length : n - 1, mult > 1);
    const bar = timerBar();
    const stage = h("div");
    ui.body.replaceChildren(h("div", { class: "panel" }, bar.el, stage));
    const res = await choiceRound(playing, stage, q, { meta: subjectMeta(q.s, `Question ${n}${mult > 1 ? ` · ×${mult}` : ""}`), ms: MS, bar, life, look: { id: "one-take", scene: subjectName(q.s), n, mult }, phone: { look: "rapid", meta: `Question ${n}`, mult } });
    if (!life.alive) return;
    const line = new Map();
    for (const p of playing) {
      const r = res.get(p.id);
      const pts = r.ok ? tens((10 + 20 * (r.left / MS)) * mult) : 0;
      if (r.ok) { p.score += pts; p.run++; } else p.out = true;
      line.set(p.id, { ok: r.ok, pts });
    }
    scoreHud(ui, players);
    if (party) {
      stage.append(roundLine(playing, line));
      const out = playing.filter((p) => p.out);
      if (out.length) stage.append(h("p", { class: "explain" }, `Out: ${out.map((p) => p.name).join(", ")}.`));
      phoneWait(inRun().length ? "Next question…" : "That's the end of the run!");
      await nextOrAuto(stage, players, inRun().length ? "Next" : "Final scores");
    } else {
      if (res.get(players[0].id).ok) stage.querySelector(".feedback").firstChild.textContent = `Correct! +${line.get(players[0].id).pts}`;
      await nextOrAuto(stage, players, players[0].out ? "Final scores" : "Next");
    }
  }
  if (!life.alive) return;
  const lines = party
    ? [players.slice().sort((a, b) => b.run - a.run).map((p) => `${p.name}: ${p.run} in a row`).join(" · ")]
    : [deck.length ? `Your run: ${players[0].run} in a row.` : `You answered every question! A perfect run of ${players[0].run}.`];
  finish(ui.body, game, players, { lines, onAgain: () => play(root, game) });
}
