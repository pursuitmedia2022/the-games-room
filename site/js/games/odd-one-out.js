// Odd One Out: 10 sets of four, 20 seconds each. Right answers score 20 to 50 depending on speed.
import { h, shuffle, timerBar, lifecycle, tens } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait } from "../lib/party.js";
import { choiceRound } from "../lib/rounds.js";
import { SETS } from "../data/oddoneout.js";
import { lookFelt } from "../lib/looks.js";
import { subjectName, subjectMeta } from "../data/subjects.js";

const ROUNDS = 10;
const MS = 20_000;

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("odd");
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["10 sets of four, 20 seconds each.", "Three share a link. Find the one that doesn't.", "Faster answers score more, up to 50 points."],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const deck = deal("odd", SETS, ROUNDS);
  scoreHud(ui, players);

  for (let i = 0; i < deck.length && life.alive; i++) {
    const set = deck[i];
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    const bar = timerBar();
    const stage = h("div");
    const panel = h("div", { class: "panel" }, bar.el, stage);
    ui.body.replaceChildren(panel);
    const q = { q: "Which one doesn't belong?", a: set.odd, w: set.items.filter((x) => x !== set.odd), why: set.why };
    const res = await choiceRound(players, stage, q, { meta: subjectMeta(set.s), options: shuffle(set.items), ms: MS, bar, life, art: set.s, artText: set.items.join(" "), look: { id: "odd-one-out", no: i }, phone: { look: "flick" } });
    if (!life.alive) return;
    const line = new Map();
    for (const p of players) {
      const r = res.get(p.id);
      const pts = r.ok ? tens(20 + 30 * (r.left / MS)) : 0;
      p.score += pts;
      line.set(p.id, { ok: r.ok, pts });
    }
    if (party) stage.append(roundLine(players, line));
    else if (res.get(players[0].id).ok) stage.querySelector(".feedback").firstChild.textContent = `Correct! +${line.get(players[0].id).pts}`;
    scoreHud(ui, players);
    phoneWait("Next one coming up…");
    await nextOrAuto(panel, players, i + 1 < deck.length ? "Next" : "Final scores");
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { onAgain: () => play(root, game) });
}
