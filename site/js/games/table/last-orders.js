// Last Orders: a pub quiz with pub rules. Four rounds of five questions; get one wrong, take a sip.
// Right answers score 10 plus up to 20 for speed.
import { h, lifecycle, timerBar, tens } from "../../lib/util.js";
import { deal } from "../../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait } from "../../lib/party.js";
import { choiceRound } from "../../lib/rounds.js";
import { bank } from "../../data/questions.js";
import { subjectName, subjectMeta } from "../../data/subjects.js";
import { drinkLobby, sipLine, SAFE } from "../../lib/drinks.js";
import { wait } from "../../lib/tablegame.js";
import { lookFelt } from "../../lib/looks.js";
import { dkStage } from "../../lib/dkstage.js";

const ROUNDS = ["general", "history", "music", "screen"];
const PER = 5, MS = 20_000;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("orders");
  const opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["Four rounds of five questions: General, History, Music, then Film & TV.", "Answer on your phone (or the remote) within 20 seconds. Fast right answers score more.", "Get it wrong and take a sip. Last orders at the end!"] });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const tab = new Map(players.map((p) => [p.id, 0])); // sips so far, printed on the bar bill
  scoreHud(ui, players);
  for (let r = 0; r < ROUNDS.length && life.alive; r++) {
    const sub = ROUNDS[r];
    dkStage(ui.body, "lo-stage", h("div", { class: "lo-bill" }, h("small", {}, `Round ${r + 1} of ${ROUNDS.length}`), h("b", {}, subjectName(sub)), h("small", {}, `${PER} questions`)));
    phoneWait(`Round ${r + 1}: ${subjectName(sub)}`);
    await wait(2200);
    const qs = deal("q", bank(sub), PER);
    for (let i = 0; i < qs.length && life.alive; i++) {
      ui.hud("Round", `${r + 1} · Q${i + 1}`);
      const bar = timerBar();
      const panel = h("div", { class: "panel" }, bar.el);
      ui.body.replaceChildren(panel);
      const res = await choiceRound(players, panel, qs[i], { meta: subjectMeta(sub), ms: MS, bar, life, look: { id: "last-orders", tab, no: `Round ${r + 1}, Q${i + 1}` }, phone: { look: "tab", sub: subjectName(sub), round: r + 1 } });
      if (!life.alive) return;
      const line = new Map(), wrong = [];
      for (const p of players) {
        const a = res.get(p.id);
        const pts = a.ok ? tens(10 + 20 * (a.left / MS)) : 0;
        p.score += pts;
        if (!a.ok) { wrong.push(p); tab.set(p.id, tab.get(p.id) + 1); }
        line.set(p.id, { ok: a.ok, pts });
      }
      if (party) panel.append(roundLine(players, line));
      panel.append(sipLine(wrong, 1, ""));
      scoreHud(ui, players);
      await nextOrAuto(panel, players, "Next", 5000);
    }
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["Last orders! Thanks for playing.", SAFE], onAgain: () => play(root, game) });
}
