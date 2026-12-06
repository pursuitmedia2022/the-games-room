// Most Likely To: everyone votes on their phone for who's most likely to... Most votes takes a sip.
// Voting with the room scores 10. Without phones: point on three, then pick who the room chose with the remote.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { drinkLobby, sipLine, seated, SAFE } from "../../lib/drinks.js";
import { badge } from "../../lib/players.js";
import { LIKELY, levelOf } from "../../data/drinking.js";

const ROUNDS = 12;
export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const opts = drinkLobby({ levels: true, key: game.id });
  await intro(ui.body, game, { extra: opts,
    rules: ["A 'who's most likely to' comes up on the TV.", "Everyone votes on their phone (no phones? point on three and pick on the remote).", "Most votes sips. Voting with the room scores 10."] });
  if (!life.alive) return;
  const players = await seated(ui.body, 3);
  if (!life.alive) return;
  const party = isParty(players);
  const deck = shuffle(levelOf(LIKELY, opts.level())).slice(0, ROUNDS);
  for (let i = 0; i < deck.length && life.alive; i++) {
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    const panel = h("div", { class: "panel tg-table tg-center" }, h("p", { class: "tg-big" }, deck[i]));
    const acts = h("div", { class: "tg-actbar" }); panel.append(acts);
    ui.body.replaceChildren(panel);
    const names = players.map((p) => ({ id: p.id, label: p.name }));
    let picked = [];
    if (party) {
      const bar = timerBar(); acts.append(bar.el);
      const votes = await choose(players, acts, { q: deck[i], ms: 30_000, bar, buttons: names, phone: () => ({ look: "point", people: players.map((x) => ({ id: x.id, name: x.name, icon: x.icon, color: x.color })) }) });
      if (!life.alive) return;
      const count = new Map();
      for (const v of votes.values()) if (v) count.set(v, (count.get(v) || 0) + 1);
      const most = Math.max(0, ...count.values());
      picked = players.filter((p) => most && count.get(p.id) === most);
      const line = new Map(players.filter((p) => votes.get(p.id)).map((p) => {
        const ok = picked.some((x) => x.id === votes.get(p.id));
        if (ok) p.score += 10;
        return [p.id, { ok, pts: ok ? 10 : 0 }];
      }));
      acts.replaceChildren(h("div", { class: "vote-row" }, players.filter((p) => count.get(p.id)).sort((a, b) => count.get(b.id) - count.get(a.id)).map((p) => badge(p, "", `${count.get(p.id)} vote${count.get(p.id) > 1 ? "s" : ""}`))), roundLine(players, line));
    } else {
      for (const n of ["3", "2", "1", "Point!"]) { acts.replaceChildren(h("p", { class: "tg-big" }, n)); await wait(800); if (!life.alive) return; }
      acts.replaceChildren();
      const res = await choose([{ id: "tv", remote: false }], acts, { q: "Who got the most fingers?", buttons: names });
      picked = players.filter((p) => p.id === res.get("tv"));
      picked.forEach((p) => (p.score += 10));
    }
    acts.append(sipLine(picked, 1));
    phoneWait("Next one coming up…");
    await nextOrAuto(acts, players, i + 1 < deck.length ? "Next" : "Final scores", 5000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: [party ? "10 points every time you voted with the room." : "10 points every time the room picked you.", SAFE], onAgain: () => play(root, game) });
}
