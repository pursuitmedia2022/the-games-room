// Kings Cup: players take turns drawing a card and the room follows its rule. Whoever draws the fourth King
// drinks the King's bathwater and the game ends. Every card you draw scores 10.
// The King's Bathwater (Kevin's pick 2026-12-26): on a wide screen the King sits in his golden bath with the cards round it (lib/bathstage.js).
// Small screens have the plain ring and a smaller bath.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { lookFelt } from "../../lib/looks.js";
import { RING, kcFace, kcBack, bathCup } from "../../lib/kingscup.js";
import { railOn } from "../../lib/rail.js";
import { bathStage, bathReady } from "../../lib/bathstage.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { PUNCH_FILM } from "../../lib/kbfilm.js";
import { discoFilm } from "../../lib/kbdisco.js";
import { isParty, phoneWait, phoneTell } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { deck, SUITS, RANK_NAME } from "../../lib/cards.js";
import { drinkLobby, seated, softMode, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { KINGS } from "../../data/drinking.js";
import { play as sound } from "../../lib/fx.js";
import { brief } from "../../lib/brief.js";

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

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("kings"); // the lobby keeps its usual look (Kevin 2026-12-25)
  const film = !filmShown;
  if (film) warm(PUNCH_FILM); else themeSong("drinkingthetub", "rubberduck"); // sung on the start screen, unless the film is about to sing it
  const loading = bathReady();
  const opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["Take turns drawing a card. Each card has a rule, shown on the TV.", "The King is in the bath. Draw a King and you add a splash of your drink to it.", "Whoever draws the fourth King drinks the bathwater and ends the game."] });
  if (!life.alive) return;
  if (film) musicStop();
  const players = await seated(ui.body, 2);
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("bath");
  if (film) {
    filmShown = true; if (isParty(players)) phoneWait("Eyes on the TV. Somebody has dropped the punch.");
    await playFilm(PUNCH_FILM, players); if (!life.alive) return;
  }
  warm(discoFilm([])); // for the end
  musicStart("rubberduck");
  await brief(game); if (!life.alive) return;
  players.forEach((p) => { p.score = 0; });
  const party = isParty(players);
  const cards = deck();
  let kings = 0, t = 0, last = null;
  // The ring: a card leaves it with every second draw, so it thins out as the deck does.
  const slots = Array.from({ length: RING }, (_, i) => h("div", { class: "kc-slot", style: { "--a": (i * 360) / RING + "deg", "--t": ((i * 7) % 5) - 2 + "deg" } }, kcBack()));
  const places = shuffle(slots.map((_, i) => i)), order = places.map((i) => slots[i]);
  const cup = bathCup();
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
  let tv = null;
  /** The bathroom on a wide screen, or null for the plain ring. Checked every turn, in case the window changed. */
  const bath = () => {
    if (!railOn() || document.documentElement.classList.contains("lphone")) {
      if (!stage.isConnected) { ui.body.replaceChildren(h("div", { class: "panel dk-panel" }, stage)); cup.set(kings); drawPips(); slots.forEach((s) => s.classList.remove("gone")); for (let i = Math.ceil(cards.length / 2); i < RING; i++) order[i].classList.add("gone"); }
      return (tv = null);
    }
    if (!tv?.live()) { const first = !last; tv = bathStage(ui.body, players, places); tv.ring(cards.length); tv.kings(kingSuits); if (first) tv.hello(); }
    return tv;
  };
  /** What a card says. The Kings are about the bath. */
  const told = (c, p) => {
    if (c.r !== 13) return KINGS[c.r];
    if (kings === 4) return ["The fourth King!", `${p.name} drinks the bathwater${softMode() ? " (soft drinks only!)" : ""}. Game over!`];
    return [`The ${["first", "second", "third"][kings - 1]} King!`, `${p.name} pours a splash into the bath. ${kings === 3 ? "The next King drinks the bathwater." : `${4 - kings} Kings to go.`}`];
  };
  let lastTold = null;
  const who = (p, text) => h("div", { class: "kc-who" }, chipEl(p, "kc-chip"), h("div", {}, h("b", {}, p.name), h("span", {}, text)));

  while (cards.length && kings < 4 && life.alive) {
    const p = players[t++ % players.length];
    const S = bath(), where = S ? S.acts : acts;
    ui.hud("Cards left", cards.length);
    if (S) S.turn(p, last && { card: last, title: lastTold[0], text: lastTold[1] }, "Pull a card out from under the King’s nose.");
    side.className = "kc-side turn";
    side.replaceChildren(who(p, "draw a card"),
      last ? h("div", { class: "kc-last" }, h("small", {}, "Last card"), h("div", {}, kcFace(last), h("p", {}, h("b", {}, lastTold[0]), lastTold[1])))
        : h("p", { class: "kc-hint" }, "Every card has a rule. Every King adds a splash to the bath, and the fourth King drinks the bathwater."));
    acts.replaceChildren();
    if (party) phoneWait(`${p.name} is drawing…`);
    await choose([p], party && S ? S.off : where, { q: "Your turn", buttons: [{ id: "draw", label: "Draw a card" }], phone: () => ({ look: "ring", left: cards.length, kings }) });
    if (!life.alive) return;
    const c = cards.pop();
    last = c;
    p.score += 10;
    const king = c.r === 13, slot = order[Math.floor(cards.length / 2)];
    if (king) { kings++; kingSuits.push(c.s); }
    const [name, text] = (lastTold = told(c, p));
    const fourth = king && kings === 4;
    if (p.remote) phoneTell(p.id, { t: "reveal", look: "kings", card: c, title: name, text: fourth ? "Drink the bathwater. Game over!" : king ? `Pour a splash of your drink into the bath. ${text.split(". ").pop()}` : text });
    ui.hud("Cards left", cards.length);
    if (S) {
      await S.draw(p, c, name, text, cards.length);
      if (!life.alive) return;
      if (king) { await S.king(p, kingSuits); if (!life.alive) return; }
      await nextOrAuto(S.acts, players, fourth ? "Drink up" : "Next player", 9000);
      if (!life.alive) return;
      S.acts.replaceChildren();
      if (fourth) await S.finish(p);
      continue;
    }
    acts.replaceChildren();
    const big = h("div", { class: "kc-big" }, kcFace(c), kcBack());
    side.className = "kc-side drawn";
    side.replaceChildren(big, h("div", { class: "kc-rule" }, h("h3", {}, name), h("p", {}, text)), who(p, `drew the ${RANK_NAME[c.r] || c.r}`));
    flyOut(slot, big); sound("dealt", { vol: 2 }); sound("click", { delay: .45 });
    slot.classList.toggle("gone", cards.length % 2 === 0);
    await wait(750);
    if (!life.alive) return;
    if (king) { sound("splash", { vol: .3 }); cup.set(kings, true); drawPips(true); await wait(900); }
    await nextOrAuto(acts, players, fourth ? "Final scores" : "Next player", 9000);
  }
  if (!life.alive) return;
  const top = Math.max(...players.map((p) => p.score)); // whoever drew the most cards gets the King's crown
  if (party) phoneWait("Eyes on the TV! The King is giving away his crown.");
  await playFilm(discoFilm(players.filter((p) => p.score === top)), players); if (!life.alive) return;
  finish(ui.body, game, players, { lines: ["10 points for every card you drew.", SAFE], onAgain: () => play(root, game) });
}
