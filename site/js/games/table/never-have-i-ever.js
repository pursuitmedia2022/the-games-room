// Never Have I Ever: a confession comes up on the TV. Everyone taps "I have" or "Never" on their phone.
// Everyone who has, sips. Each "I have" scores 10 (the most experienced player wins). Solo: answer for yourself.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose } from "../../lib/tablegame.js";
import { drinkLobby, sipLine, SAFE } from "../../lib/drinks.js";
import { NEVER, levelOf } from "../../data/drinking.js";

const ROUNDS = 15;
export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const opts = drinkLobby({ levels: true, key: game.id });
  await intro(ui.body, game, { extra: opts,
    rules: ["A 'never have I ever' comes up on the TV.", "Tap I have or Never on your phone. Be honest!", "Everyone who has, takes a sip. Every 'I have' scores 10."] });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  const deck = shuffle(levelOf(NEVER, opts.level())).slice(0, ROUNDS);
  for (let i = 0; i < deck.length && life.alive; i++) {
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    scoreHud(ui, players);
    const panel = h("div", { class: "panel tg-table tg-center" }, h("p", { class: "tg-big" }, deck[i]));
    const acts = h("div", { class: "tg-actbar" }); panel.append(acts);
    ui.body.replaceChildren(panel);
    const bar = party ? timerBar() : null; if (bar) acts.append(bar.el);
    const res = await choose(players, acts, { q: deck[i], ms: party ? 25_000 : 0, bar,
      buttons: [{ id: "have", label: "I have" }, { id: "never", label: "Never", style: "alt" }], phone: (p) => ({ look: "glass", count: p.score / 10 }) });
    if (!life.alive) return;
    acts.replaceChildren();
    const have = players.filter((p) => res.get(p.id) === "have");
    have.forEach((p) => (p.score += 10));
    if (party) acts.append(roundLine(players.filter((p) => res.get(p.id)), new Map(players.map((p) => [p.id, { ok: res.get(p.id) === "have", pts: res.get(p.id) === "have" ? 10 : 0 }])), { phone: false }));
    acts.append(sipLine(have, 1, party ? "Nobody has! Saints, the lot of you." : "Never? Good for you. No sip."));
    scoreHud(ui, players);
    phoneWait("Next one coming up…");
    await nextOrAuto(acts, players, i + 1 < deck.length ? "Next" : "Final scores", 4000);
  }
  if (!life.alive) return;
  const top = players.slice().sort((a, b) => b.score - a.score)[0];
  finish(ui.body, game, players, { lines: [party ? `Most experienced: ${top.name}.` : `You've done ${top.score / 10} of ${deck.length}.`, SAFE], onAgain: () => play(root, game) });
}
