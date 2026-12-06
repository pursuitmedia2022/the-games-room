// Kings Cup: players take turns drawing a card and the room follows its rule. Whoever draws the fourth King
// finishes the King's Cup and the game ends. Every card you draw scores 10.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { deck, cardEl, rankText } from "../../lib/cards.js";
import { drinkLobby, seated, softMode, SAFE } from "../../lib/drinks.js";
import { badge } from "../../lib/players.js";
import { KINGS } from "../../data/drinking.js";

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["Take turns drawing a card. Each card has a rule, shown on the TV.", "Kings: add a splash of your drink to the King's Cup.", "Whoever draws the fourth King finishes the cup and ends the game."] });
  if (!life.alive) return;
  const players = await seated(ui.body, 2);
  if (!life.alive) return;
  const party = isParty(players);
  const cards = deck();
  let kings = 0, t = 0, last = null;
  while (cards.length && kings < 4 && life.alive) {
    const p = players[t++ % players.length];
    ui.hud("Cards left", cards.length);
    ui.hud("Kings", `${kings} of 4`);
    const slot = h("div", { class: "tg-center" }, last ? cardEl(last, { size: "xl" }) : cardEl(null, { down: true, size: "xl" }));
    const rule = h("div", { class: "kc-rule" }, h("div", { class: "tg-sub" }, badge(p), " to draw"));
    const acts = h("div", { class: "tg-actbar" });
    const kingRow = h("div", { class: "kc-kings", "aria-label": `${kings} kings drawn` }, Array.from({ length: 4 }, (_, i) => cardEl(i < kings ? { r: 13, s: ["♠", "♥", "♦", "♣"][i] } : null, { down: i >= kings })));
    ui.body.replaceChildren(h("div", { class: "panel kc-wrap" }, slot, h("div", { class: "tg-table" }, rule, kingRow, acts)));
    if (party) phoneWait(`${p.name} is drawing…`);
    await choose([p], acts, { q: "Your turn", buttons: [{ id: "draw", label: "Draw a card" }], phone: () => ({ look: "ring", left: cards.length }) });
    if (!life.alive) return;
    const c = cards.pop();
    last = c;
    p.score += 10;
    if (c.r === 13) kings++;
    slot.replaceChildren(cardEl(c, { size: "xl", deal: true }));
    await wait(350);
    const [name, text] = KINGS[c.r];
    const fourth = c.r === 13 && kings === 4;
    if (p.remote) phoneTell(p.id, { t: "reveal", card: c, title: fourth ? "The fourth King!" : name, text: fourth ? "Finish the King's Cup. Game over!" : text });
    rule.replaceChildren(h("div", { class: "tg-sub" }, badge(p), ` drew the ${rankText(c.r)}`), h("h3", {}, fourth ? "The fourth King!" : name),
      h("p", {}, fourth ? `${p.name} finishes the King's Cup${softMode() ? " (soft drinks only!)" : ""}. Game over!` : text));
    kingRow.replaceChildren(...Array.from({ length: 4 }, (_, i) => cardEl(i < kings ? { r: 13, s: ["♠", "♥", "♦", "♣"][i] } : null, { down: i >= kings })));
    acts.replaceChildren();
    await nextOrAuto(acts, players, fourth ? "Final scores" : "Next player", 9000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["10 points for every card you drew.", SAFE], onAgain: () => play(root, game) });
}
