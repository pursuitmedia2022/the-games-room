// Truth or Sip: players take turns. Your question comes up; answer it honestly (10 points) or take a sip.
// Phones: the question goes to the player whose turn it is. No phones: pass the remote.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait } from "../../lib/party.js";
import { choose } from "../../lib/tablegame.js";
import { drinkLobby, sipLine, seated, SAFE } from "../../lib/drinks.js";
import { badge } from "../../lib/players.js";
import { TRUTHS, levelOf } from "../../data/drinking.js";

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const opts = drinkLobby({ levels: true, key: game.id });
  await intro(ui.body, game, { extra: opts,
    rules: ["Players take turns. Your question comes up on the TV.", "Answer it out loud, honestly, for 10 points, or take a sip and skip it.", "Three turns each. Most answers wins."] });
  if (!life.alive) return;
  const players = await seated(ui.body, 2);
  if (!life.alive) return;
  const party = isParty(players);
  const turns = players.length * 3;
  const deck = shuffle(levelOf(TRUTHS, opts.level()));
  for (let t = 0; t < turns && life.alive; t++) {
    const p = players[t % players.length];
    const q = deck[t % deck.length];
    ui.hud("Turn", `${t + 1} of ${turns}`);
    const panel = h("div", { class: "panel tg-table tg-center" }, h("div", { class: "tg-sub" }, badge(p), " truth or sip?"), h("p", { class: "tg-big" }, q));
    const acts = h("div", { class: "tg-actbar" }); panel.append(acts);
    ui.body.replaceChildren(panel);
    if (party) phoneWait(`${p.name} is in the hot seat…`);
    const res = await choose([p], acts, { q, buttons: [{ id: "truth", label: "I'll answer" }, { id: "sip", label: "Sip instead", style: "alt" }], phone: () => ({ look: "tos" }) });
    if (!life.alive) return;
    acts.replaceChildren();
    if (res.get(p.id) === "sip") acts.append(sipLine([p], 1));
    else { p.score += 10; acts.append(h("div", { class: "feedback tg-verdict good" }, `${p.name} tells the truth! +10`)); }
    await nextOrAuto(acts, players, t + 1 < turns ? "Next turn" : "Final scores", 8000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["10 points for every truth told.", SAFE], onAgain: () => play(root, game) });
}
