// Five Dice: roll five dice up to three times a turn, holding the ones you like, then score them in one box
// of your card. Thirteen turns fill the card. 35 bonus points for 63 or more in the top half.
// Party: players take turns; the player whose turn it is holds and rolls on their phone.
// Wanted! (Kevin's pick 2026-12-25): a Wild West saloon where your score is the bounty on your wanted poster. A wide screen gets the saloon
// (lib/fivestage.js); small screens keep the plain dice and score card.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneWait, ladder } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { dieEl, roll, DIE_FACE } from "../../lib/cards.js";
import { badge } from "../../lib/players.js";
import { lobbyWithSave, saver } from "../../lib/save.js";
import { lookFelt } from "../../lib/looks.js";
import { railOn } from "../../lib/rail.js";
import { fiveStage, handName, saloonReady } from "../../lib/fivestage.js";
import { preloadDice } from "../../lib/rolldice.js";
import { play as sound } from "../../lib/fx.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { TACHE_FILM, rideFilm } from "../../lib/fdfilm.js";
import { brief } from "../../lib/brief.js";
import { withRivals } from "../../lib/rivals.js";
import { bestBox, keepers, quickTurn } from "../../lib/dicebot.js";

const count = (d) => { const c = [0, 0, 0, 0, 0, 0, 0]; d.forEach((x) => c[x]++); return c; };
const sum = (d) => d.reduce((a, b) => a + b, 0);
const run = (d, n) => { const s = new Set(d); for (let a = 1; a <= 7 - n; a++) { let ok = true; for (let k = 0; k < n; k++) if (!s.has(a + k)) ok = false; if (ok) return true; } return false; };
export const CATS = [
  { id: "1", name: "Ones", top: true, score: (d) => count(d)[1] * 1 },
  { id: "2", name: "Twos", top: true, score: (d) => count(d)[2] * 2 },
  { id: "3", name: "Threes", top: true, score: (d) => count(d)[3] * 3 },
  { id: "4", name: "Fours", top: true, score: (d) => count(d)[4] * 4 },
  { id: "5", name: "Fives", top: true, score: (d) => count(d)[5] * 5 },
  { id: "6", name: "Sixes", top: true, score: (d) => count(d)[6] * 6 },
  { id: "3k", name: "Three of a kind", score: (d) => (Math.max(...count(d)) >= 3 ? sum(d) : 0) },
  { id: "4k", name: "Four of a kind", score: (d) => (Math.max(...count(d)) >= 4 ? sum(d) : 0) },
  { id: "fh", name: "Full house", score: (d) => { const c = count(d).filter(Boolean).sort(); return c.length === 2 && c[0] === 2 ? 25 : 0; } },
  { id: "ss", name: "Small straight", score: (d) => (run(d, 4) ? 30 : 0) },
  { id: "ls", name: "Large straight", score: (d) => (run(d, 5) ? 40 : 0) },
  { id: "5k", name: "Five of a kind", score: (d) => (Math.max(...count(d)) === 5 ? 50 : 0) },
  { id: "ch", name: "Chance", score: (d) => sum(d) },
];
const topSum = (card) => CATS.filter((c) => c.top).reduce((t, c) => t + (card[c.id] || 0), 0);
export const total = (card) => Object.values(card).reduce((a, b) => a + b, 0) + (topSum(card) >= 63 ? 35 : 0);

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("dice"); // the lobby keeps its usual look (Kevin 2026-12-25)
  preloadDice();
  const loading = saloonReady();
  const ui = shell(root, game), film = !filmShown;
  if (film) warm(TACHE_FILM); else themeSong("priceonmysoul", "uprightpiano"); // the film is about to sing the song
  const saved = await lobbyWithSave(ui.body, game, {
    rules: ["Roll five dice. Hold any you like and roll the rest, up to three rolls a turn.", "Then score the dice in one empty box on your card: ones to sixes, kinds, a full house, straights or chance.", "Thirteen turns fill the card. Score 63+ in the top half for a 35 point bonus.", "Your score is the bounty on your wanted poster. The most wanted wins."],
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("saloon");
  let players = withRivals(gamePlayers(), 2);
  if (saved?.rivals) players = [players[0], ...saved.rivals.map((r) => ({ ...r }))]; // the same computer players as before
  if (film && !saved) { // a saved game carries straight on
    filmShown = true; if (isParty(players)) phoneWait("Eyes on the TV. Somebody has robbed the Sheriff!");
    await playFilm(TACHE_FILM, players); if (!life.alive) return;
  } else { musicStop(); warm(TACHE_FILM); }
  musicStart("uprightpiano");
  if (!saved) { await brief(game); if (!life.alive) return; }
  const party = isParty(players);
  players.forEach((p) => { p.card = {}; p.score = 0; });
  let dice = [1, 2, 3, 4, 5], held = [false, false, false, false, false], rolls = 0, cur = null, rolled = new Set();
  // solo games save as they go: the card, the turn, and the dice mid-turn (so leaving can't buy a fresh roll)
  const store = saver(game, !party);
  let firstTurn = 0, mid = null;
  if (saved) {
    players[0].card = saved.card; firstTurn = saved.turn; mid = saved.mid;
    for (const p of players.slice(1)) if (saved.rivals) p.card = saved.rivals.find((r) => r.id === p.id).card; else for (let t = 0; t < firstTurn; t++) quickTurn(CATS, p); // a game saved before there were computer players
    players.forEach((p) => { p.score = total(p.card); });
  }
  const keep = (turn) => { if (!cur?.cpu) store.save({ card: players[0].card, turn, mid: rolls ? { dice, held, rolls } : null, rivals: players.slice(1).map(({ id, name, icon, color, cpu, skill, card }) => ({ id, name, icon, color, cpu, skill, card, remote: false, score: 0 })) }); };

  const sheet = h("div");
  const diceBox = h("div", { class: "dice-row" });
  const acts = h("div", { class: "tg-actbar" });
  const head = h("div", { class: "tg-sub" });
  let tv = null;
  /** Sets the table: the big stage on a wide screen, the plain one elsewhere. Checked every turn, in case the window changed. */
  function setTable() {
    const wide = railOn() && !document.documentElement.classList.contains("lphone");
    if (wide && !tv?.live()) { tv = fiveStage(ui.body, CATS, players, { bonus: topSum, total }); tv.off.append(acts); }
    if (!wide && (tv || !sheet.isConnected)) { tv = null; ui.body.replaceChildren(h("div", { class: "panel fd-wrap" }, h("div", { class: "tg-table" }, head, diceBox, acts), h("div", {}, sheet))); }
  }
  setTable();
  const LEFT = ["", "Last roll done", "One roll left", "Two rolls left"];
  const headline = () => { const t = rolls ? handName(dice) : null; return t ? `${t}, ${cur.name}` : `${cur.name}'s roll`; };
  const say = (sub) => tv.say(cur, headline(), sub);

  const drawSheet = () => tv ? tv.board(cur, rolls ? dice : null) : sheet.replaceChildren(h("table", { class: "fd-card" },
    h("thead", {}, h("tr", {}, h("th", {}, "Score card"), players.map((p) => h("th", {}, players.length > 1 ? p.name.slice(0, 8) : "Points")))),
    h("tbody", {}, [
      ...CATS.slice(0, 6).map((c) => row(c)),
      h("tr", { class: "sum" }, h("td", {}, "Top bonus (63+)"), players.map((p) => h("td", {}, topSum(p.card) >= 63 ? "35" : `${topSum(p.card)}/63`))),
      ...CATS.slice(6).map((c) => row(c)),
      h("tr", { class: "sum" }, h("td", {}, "Total"), players.map((p) => h("td", {}, total(p.card)))),
    ])));
  function row(c) {
    return h("tr", {}, h("td", {}, c.name), players.map((p) => {
      if (p.card[c.id] != null) return h("td", { class: p === cur ? "me" : "" }, p.card[c.id]);
      return h("td", { class: "pot" }, p === cur && rolls ? c.score(dice) : "");
    }));
  }
  const drawDice = (pick) => tv ? tv.dice.show(dice, held, { hidden: !rolls, pick: pick ? (i) => pick("d" + i) : null }) : diceBox.replaceChildren(...dice.map((n, i) => dieEl(n, { held: held[i], roll: rolled.has(i),
    onPick: pick ? () => pick("d" + i) : null, label: rolls ? `Die ${i + 1} showing ${n}${held[i] ? ", held" : ""}` : "Die, not rolled yet" })));

  /** A computer player's move, a little later: keep a die or let one go, Roll, or the box to score. */
  let plan = null;
  async function cpuMove(p, q) {
    drawDice(null);
    if (!rolls) { plan = null; await wait(700); return "roll"; }
    if (q === "box") { await wait(900); return bestBox(CATS, p.card, dice).id; }
    if (!plan) { await wait(500); plan = keepers(CATS, p.card, dice, p.skill); }
    const i = plan.findIndex((k, j) => k !== held[j]); // held dice stay held until the turn is over, so this is what is left to change
    if (plan.every(Boolean)) { plan = null; return "score"; }
    await wait(i < 0 ? 350 : 260);
    if (i >= 0) return "d" + i;
    plan = null; return "roll";
  }

  let touched = null; // the die just tapped keeps the focus
  /** One action from the player whose turn it is: a die to hold, Roll, or a score box. */
  function act(p, buttons, canHold, q) {
    if (p.cpu) return cpuMove(p, q === "Pick a box to score" ? "box" : "");
    if (p.remote) {
      drawDice(null);
      // Score boxes carry a little points element on the TV; the phone gets plain text plus a score sheet.
      const plain = buttons.map((b) => ({ ...b, label: [].concat(b.label).map((x) => (typeof x === "string" ? x : x.textContent)).join(" ") }));
      const sheet = buttons.some((b) => Array.isArray(b.label)) ? CATS.filter((c) => buttons.some((b) => b.id === c.id)).map((c) => ({ id: c.id, name: c.name, pts: c.score(dice) })) : null;
      const job = choose([p], acts, { q, buttons: plain, phone: () => ({ look: "dice5", dice, held, rolls, sheet, tapDice: canHold, text: canHold ? "Tap a die to keep it." : "" }) }).then((m) => m.get(p.id));
      ladder.show(players); // asking one phone would leave only that player in Leaders
      return job;
    }
    if (tv) return new Promise((resolve) => {
      const go = (v) => { tv.clear(); resolve(v); };
      drawDice(canHold ? go : null);
      if (rolls) tv.board(p, dice, { pick: (id) => go("box:" + id) }); // any box can be taken after any roll
      else tv.board(p, null);
      const b = buttons.find((x) => x.id === "roll") && tv.button(rolls ? "Roll again" : "Roll the dice", rolls ? `${3 - rolls} left` : "", () => go("roll"));
      if (touched != null) tv.dice.focus(touched); else (b || document.querySelector(".fw-row.best") || document.querySelector(".fw-row.open"))?.focus({ preventScroll: true });
      window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
    });
    return new Promise((resolve) => {
      const done = (v) => { row.remove(); resolve(v); };
      drawDice(canHold ? done : null);
      const row = h("div", { class: "tg-actions" + (buttons.length > 4 ? " fd-cats" : ""), role: "group", "aria-label": q },
        buttons.map((b) => h("button", { class: "btn tg-btn" + (b.style ? " " + b.style : ""), onclick: () => done(b.id) }, ...[].concat(b.label))));
      acts.append(row);
      row.querySelector("button").focus({ preventScroll: true });
      window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
    });
  }

  for (let turn = firstTurn; turn < CATS.length && life.alive; turn++) {
    for (const p of players) {
      if (!life.alive) return;
      setTable();
      cur = p; rolls = 0; touched = null; held = held.map(() => false); rolled = new Set();
      if (mid) { ({ dice, held, rolls } = mid); mid = null; }
      keep(turn);
      ui.hud("Turn", `${turn + 1} of ${CATS.length}`);
      ui.hud("Top bonus", topSum(p.card) >= 63 ? "+35" : `${topSum(p.card)} of 63`);
      head.replaceChildren(players.length > 1 ? badge(p) : h("span"), h("span", {}, players.length > 1 ? "to roll" : "Your roll"));
      if (party) phoneWait(`${p.name} is rolling…`);
      drawSheet();
      acts.replaceChildren();
      if (tv) { tv.clear(); drawDice(null); }
      let took = null;
      // Roll, hold, roll again...
      for (;;) {
        const can = rolls > 0 && rolls < 3;
        const btns = rolls === 0 ? [{ id: "roll", label: "Roll the dice" }]
          : rolls < 3 ? [{ id: "roll", label: `Roll again (${3 - rolls} left)` }, { id: "score", label: "Score it", style: "alt" }]
          : [{ id: "score", label: "Score it" }];
        if (rolls === 3) break;
        if (tv) say(p.cpu ? (rolls ? LEFT[4 - rolls] : "") : !rolls ? (p.remote ? "Shake your phone to roll" : "Three rolls to make your best hand") : `Tap the dice to keep. ${LEFT[4 - rolls]}`);
        const a = await act(p, btns, can, rolls ? "Hold dice, roll again or score" : "Roll");
        if (!life.alive || a == null) return;
        if (a.startsWith("d")) { const i = Number(a.slice(1)); held[i] = !held[i]; touched = i; rolled = new Set(); keep(turn); continue; }
        if (a === "score") break;
        if (a.startsWith("box:")) { took = a.slice(4); break; }
        touched = null;
        rolled = new Set();
        dice = dice.map((n, i) => (held[i] && rolls ? n : (rolled.add(i), roll())));
        rolls++;
        keep(turn);
        if (rolled.size) sound("cup");
        if (tv) {
          const which = rolled.size ? rolled : [];
          tv.say(p, `${p.name}'s roll`, ["First roll", "Second roll", "Last roll"][rolls - 1]);
          tv.board(p, null);
          await tv.dice.roll(dice, which, { first: rolls === 1, slow: rolls === 3 && rolled.size === 1 });
          if (!life.alive) return;
          drawDice(null); drawSheet();
          if (handName(dice).startsWith("Five")) tv.party();
          rolled = new Set();
          if (rolls === 3) await wait(500);
          continue;
        }
        drawDice(null); drawSheet();
        rolled = new Set();
        await wait(450);
      }
      // Pick a box.
      rolled = new Set();
      if (tv) { held = held.map(() => false); drawDice(null); say(p.cpu ? "" : "Pick a box to score"); }
      drawSheet();
      const open = CATS.filter((c) => p.card[c.id] == null);
      const pickBox = took || await act(p, open.map((c) => ({ id: c.id, label: [c.name, h("b", {}, String(c.score(dice)))] })), false, "Pick a box to score");
      if (!life.alive || pickBox == null) return;
      const c = CATS.find((x) => x.id === pickBox.replace("box:", "")) || open[0];
      const pts = c.score(dice);
      if (new Set(dice).size === 1) earn("dice", p);
      p.card[c.id] = pts;
      p.score = total(p.card);
      if (tv) { tv.clear(); drawDice(null); if (pts) tv.points(p, pts); else tv.out(p); tv.say(p, pts ? headline() : `Out you go, ${p.name}!`, pts ? `${c.name} for ${pts}` : `Nothing for ${c.name.toLowerCase()}`); tv.board(p, null, { just: c.id }); }
      rolls = 0; keep(turn + 1);
      if (!tv) drawSheet();
      acts.replaceChildren(h("div", { class: "feedback tg-verdict " + (pts >= 25 ? "good" : "") }, pts ? `${c.name}: ${pts} points ${dice.map((n) => DIE_FACE[n]).join("")}` : `${c.name}: scratched for 0.`));
      if (party) ladder.show(players);
      await wait(tv ? (pts >= 25 || !pts ? 2600 : 1900) : pts >= 25 ? 1800 : 1100);
    }
  }
  if (!life.alive) return;
  store.done();
  acts.replaceChildren();
  if (tv && !party) await new Promise((r) => { tv.button("Final scores", "", r).focus({ preventScroll: true }); window.addEventListener("gamesroom:leave", r, { once: true }); });
  else await nextOrAuto(acts, players, "Final scores", 4000);
  const top = Math.max(...players.map((p) => p.score));
  if (top) { if (party) phoneWait("Eyes on the TV!"); await playFilm(rideFilm(players.filter((p) => p.score === top), top), players); if (!life.alive) return; } // the most wanted ride off
  finish(ui.body, game, players, { onAgain: () => play(root, game) });
}
