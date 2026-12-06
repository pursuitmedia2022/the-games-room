// Baccarat: back the Player, the Banker or a Tie. The cards are drawn by the usual fixed rules; closest to 9 wins.
// Player pays 1 to 1, Banker 1 to 1 less 5%, Tie 8 to 1 (Player and Banker bets push on a tie). Play chips only.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar } from "../../lib/party.js";
import { shoe, cardEl } from "../../lib/cards.js";
import { choose, wait } from "../../lib/tablegame.js";
import { sitDown, inPlay, placeBets, casinoHud, seat, settle, casinoLines, ROUNDS, FREE } from "../../lib/casino.js";

const pts = (hand) => hand.reduce((t, c) => t + (c.r >= 10 ? 0 : c.r), 0) % 10;
const SIDES = { player: "Player", banker: "Banker", tie: "Tie" };

/** Deal a coup by the standard drawing rules. Returns { P, B }. draw() gives the next card; step(P, B) redraws. */
export async function coup(draw, step) {
  const P = [draw()], B = [draw()]; await step(P, B); P.push(draw()); await step(P, B); B.push(draw()); await step(P, B);
  if (pts(P) >= 8 || pts(B) >= 8) return { P, B };
  let third = null;
  if (pts(P) <= 5) { third = draw(); P.push(third); await step(P, B); }
  const b = pts(B), t = third ? (third.r >= 10 ? 0 : third.r) : null;
  const bankerDraws = third === null ? b <= 5
    : b <= 2 || (b === 3 && t !== 8) || (b === 4 && t >= 2 && t <= 7) || (b === 5 && t >= 4 && t <= 7) || (b === 6 && (t === 6 || t === 7));
  if (bankerDraws) { B.push(draw()); await step(P, B); }
  return { P, B };
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Back the Player, the Banker or a Tie, then choose your stake.", "Two hands are dealt by fixed rules. Closest to 9 wins (tens and picture cards count 0).", "Player pays evens, Banker evens less 5%, Tie pays 8 to 1. " + FREE],
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const party = isParty(players);
  sitDown(players);
  const cards = shoe(6, 20);
  const ms = party ? 30_000 : 0;
  let round = 0;
  while (round < ROUNDS && inPlay(players).length && life.alive) {
    round++;
    casinoHud(ui, players, round);
    const table = inPlay(players);
    table.forEach((p) => { p.side = ""; p.bet = 0; });
    const panel = h("div", { class: "panel tg-table" });
    const area = h("div"), acts = h("div", { class: "tg-actbar" });
    panel.append(area, acts);
    ui.body.replaceChildren(panel);
    let P = [], B = [];
    const draw = () => area.replaceChildren(
      h("div", { class: "dealer-row bac" },
        h("div", { class: "c8-mid" },
          h("div", { class: "tg-center" }, h("div", { class: "lbl" }, "Player"), h("div", { class: "hand" }, P.map((c) => cardEl(c, { size: "lg" }))), P.length ? h("div", { class: "total" }, String(pts(P))) : null),
          h("div", { class: "tg-center" }, h("div", { class: "lbl" }, "Banker"), h("div", { class: "hand" }, B.map((c) => cardEl(c, { size: "lg" }))), B.length ? h("div", { class: "total" }, String(pts(B))) : null))),
      h("div", { class: "seats" }, table.map((p) => seat(p, null, p.side ? `On ${SIDES[p.side]}` : ""))));
    draw();
    const b1 = ms ? timerBar() : null; acts.append(b1 ? b1.el : h("span"));
    const sides = await choose(table, acts, { q: "Who are you backing?", ms, bar: b1, phone: () => ({ look: "layout" }),
      buttons: [{ id: "player", label: "Player" }, { id: "banker", label: "Banker" }, { id: "tie", label: "Tie (8 to 1)", style: "alt" }] });
    if (!life.alive) return;
    table.forEach((p) => (p.side = sides.get(p.id) || "banker"));
    draw();
    acts.replaceChildren();
    const b2 = ms ? timerBar() : null; acts.append(b2 ? b2.el : h("span"));
    await placeBets(table, acts, { ms, q: "Your stake" });
    if (!life.alive) return;
    acts.replaceChildren();
    phoneWait("Watch the cards…");
    const res = await coup(() => cards.draw(), async (p, b) => { P = p; B = b; draw(); await wait(650); });
    if (!life.alive) return;
    const pp = pts(res.P), bp = pts(res.B);
    const win = pp > bp ? "player" : bp > pp ? "banker" : "tie";
    const wins = new Map();
    for (const p of table) {
      let w;
      if (win === "tie") w = p.side === "tie" ? p.bet * 8 : 0;
      else w = p.side === win ? (win === "banker" ? Math.floor(p.bet * 0.95) : p.bet) : -p.bet;
      wins.set(p.id, w);
    }
    const head = win === "tie" ? `It's a tie, ${pp} all.` : `${SIDES[win]} wins, ${Math.max(pp, bp)} to ${Math.min(pp, bp)}.`;
    const mw = wins.get(table[0].id);
    if (party) acts.append(h("p", { class: "tg-sub" }, head));
    settle(table, acts, wins, party ? "" : mw > 0 ? `${head} You win ${mw} chips!` : mw < 0 ? `${head} You lose ${-mw} chips.` : `${head} Your bet comes back.`);
    casinoHud(ui, players, round);
    await nextOrAuto(acts, players, round < ROUNDS ? "Next coup" : "Final scores", 6000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: casinoLines(players, round), onAgain: () => play(root, game) });
}
