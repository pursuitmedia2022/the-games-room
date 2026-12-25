// Kings Cup: players take turns drawing a card and the room follows its rule. Whoever draws the fourth King
// finishes the King's Cup and the game ends. Every card you draw scores 10.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { lookFelt } from "../../lib/looks.js";
import { RING, kcFace, kcBack, chalice } from "../../lib/kingscup.js";
import { isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { deck, SUITS, RANK_NAME } from "../../lib/cards.js";
import { drinkLobby, seated, softMode, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { KINGS } from "../../data/drinking.js";
import { play as sound } from "../../lib/fx.js";

/** The drawn card flies out of the ring and turns over as it lands. */
function flyOut(slot, big) {
  const a = slot.getBoundingClientRect(), b = big.getBoundingClientRect();
  const dx = a.left + a.width / 2 - (b.left + b.width / 2), dy = a.top + a.height / 2 - (b.top + b.height / 2);
  const k = slot.offsetWidth / big.offsetWidth, turn = parseFloat(slot.style.getPropertyValue("--a")) + 90;
  big.animate([
    { transform: `translate(${dx}px, ${dy}px) rotate(${turn > 180 ? turn - 360 : turn}deg) scale(${k}) rotateY(180deg)` },
    { transform: `translate(${dx * 0.35}px, ${dy * 0.35 - 40}px) rotate(-8deg) scale(1.08) rotateY(150deg)`, offset: 0.55 },
    { transform: "rotate(-3deg)" },
  ], { duration: 700, easing: "cubic-bezier(.3,.7,.3,1)" });
}

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("kings");
  const opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["Take turns drawing a card. Each card has a rule, shown on the TV.", "Kings: add a splash of your drink to the King's Cup.", "Whoever draws the fourth King finishes the cup and ends the game."] });
  if (!life.alive) return;
  const players = await seated(ui.body, 2);
  if (!life.alive) return;
  const party = isParty(players);
  const cards = deck();
  let kings = 0, t = 0, last = null;
  // The ring: a card leaves it with every second draw, so it thins out as the deck does.
  const slots = Array.from({ length: RING }, (_, i) => h("div", { class: "kc-slot", style: { "--a": (i * 360) / RING + "deg", "--t": ((i * 7) % 5) - 2 + "deg" } }, kcBack()));
  const order = shuffle(slots.slice());
  const cup = chalice();
  const side = h("div", { class: "kc-side", "aria-live": "polite" });
  const acts = h("div", { class: "kc-acts" });
  const pips = h("div", { class: "kc-pips" });
  const drawPips = (fresh = false) => {
    pips.setAttribute("aria-label", `${kings} of 4 Kings drawn`);
    pips.replaceChildren(...SUITS.map((s, i) => (i < kings ? h("span", { class: "kc-pip" + (fresh && i === kings - 1 ? " new" : "") }, kcFace({ r: 13, s: kingSuits[i] })) : h("span", { class: "kc-pip empty" }))), h("b", {}, `${kings} of 4 Kings`));
  };
  const kingSuits = [];
  drawPips();
  const stage = h("div", { class: "dk-stage kc-stage" }, h("div", { class: "kc-ring" }, slots, cup), side, acts, pips);
  ui.body.replaceChildren(h("div", { class: "panel dk-panel" }, stage));
  const who = (p, text) => h("div", { class: "kc-who" }, chipEl(p, "kc-chip"), h("div", {}, h("b", {}, p.name), h("span", {}, text)));

  while (cards.length && kings < 4 && life.alive) {
    const p = players[t++ % players.length];
    ui.hud("Cards left", cards.length);
    side.className = "kc-side turn";
    side.replaceChildren(who(p, "draw a card"),
      last ? h("div", { class: "kc-last" }, h("small", {}, "Last card"), h("div", {}, kcFace(last), h("p", {}, h("b", {}, KINGS[last.r][0]), KINGS[last.r][1])))
        : h("p", { class: "kc-hint" }, "Every card has a rule. Every King adds to the cup, and the fourth King drinks it."));
    acts.replaceChildren();
    if (party) phoneWait(`${p.name} is drawing…`);
    await choose([p], acts, { q: "Your turn", buttons: [{ id: "draw", label: "Draw a card" }], phone: () => ({ look: "ring", left: cards.length, kings }) });
    if (!life.alive) return;
    const c = cards.pop();
    last = c;
    p.score += 10;
    const king = c.r === 13, slot = order[Math.floor(cards.length / 2)];
    if (king) { kings++; kingSuits.push(c.s); }
    const [name, text] = KINGS[c.r];
    const fourth = king && kings === 4;
    if (p.remote) phoneTell(p.id, { t: "reveal", look: "kings", card: c, title: fourth ? "The fourth King!" : name, text: fourth ? "Finish the King's Cup. Game over!" : text });
    acts.replaceChildren();
    ui.hud("Cards left", cards.length);
    const big = h("div", { class: "kc-big" }, kcFace(c), kcBack());
    side.className = "kc-side drawn";
    side.replaceChildren(big, h("div", { class: "kc-rule" }, h("h3", {}, fourth ? "The fourth King!" : name),
      h("p", {}, fourth ? `${p.name} finishes the King's Cup${softMode() ? " (soft drinks only!)" : ""}. Game over!` : text)), who(p, `drew the ${RANK_NAME[c.r] || c.r}`));
    flyOut(slot, big); sound("dealt", { vol: 2 }); sound("click", { delay: .45 });
    slot.classList.toggle("gone", cards.length % 2 === 0);
    await wait(750);
    if (!life.alive) return;
    if (king) { sound("splash", { vol: .3 }); cup.set(kings, true); drawPips(true); await wait(900); }
    await nextOrAuto(acts, players, fourth ? "Final scores" : "Next player", 9000);
  }
  if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["10 points for every card you drew.", SAFE], onAgain: () => play(root, game) });
}
