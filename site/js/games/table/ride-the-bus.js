// Ride the Bus: four cards, four guesses. Red or black? Higher or lower? Inside or outside? Which suit?
// Everyone guesses on the same cards. Right answers score 10, 20, 30, 40; wrong ones sip 1, 2, 3, 4.
// Party: after four rounds, the lowest scorer rides the bus: four right in a row to get off (three tries).
// Cliffhanger (Kevin's pick 2026-12-26): on a wide screen the bus hangs off a cliff, and a wrong guess slides you towards the drop (lib/busstage.js).
// Small screens keep the four tickets.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, timerBar, roundLine } from "../../lib/party.js";
import { choose, wait } from "../../lib/tablegame.js";
import { shoe, RED, SUIT_NAME, RANK_NAME } from "../../lib/cards.js";
import { drinkLobby, SAFE } from "../../lib/drinks.js";
import { chipEl } from "../../lib/players.js";
import { lookFelt } from "../../lib/looks.js";
import { dkStage, fitU, flipCard } from "../../lib/dkstage.js";
import { railOn } from "../../lib/rail.js";
import { busStage, cliffReady } from "../../lib/busstage.js";
import { play as sound } from "../../lib/fx.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { SHOTGUN_FILM, parachuteFilm } from "../../lib/rbfilm.js";
import { brief } from "../../lib/brief.js";

let filmShown = false; // the intro film plays before the first game each time the app is opened

const ROUNDS = 4, HALF = 200; // on your own, half of the 400 points gets you off the bus before it falls
const v = (c) => (c.r === 1 ? 14 : c.r);
const STAGES = [
  { q: "Red or black?", buttons: [{ id: "red", label: "Red", style: "red" }, { id: "black", label: "Black", style: "black" }], ok: (a, c) => (RED(c[0].s) ? "red" : "black") === a },
  { q: "Higher or lower?", buttons: [{ id: "hi", label: "Higher" }, { id: "lo", label: "Lower" }], ok: (a, c) => (a === "hi" ? v(c[1]) > v(c[0]) : v(c[1]) < v(c[0])) },
  { q: "Inside or outside?", buttons: [{ id: "in", label: "Inside" }, { id: "out", label: "Outside" }], ok: (a, c) => { const lo = Math.min(v(c[0]), v(c[1])), hi = Math.max(v(c[0]), v(c[1])); const x = v(c[2]); return a === "in" ? x > lo && x < hi : x < lo || x > hi; } },
  { q: "Which suit?", buttons: ["♠", "♥", "♦", "♣"].map((s) => ({ id: s, label: `${s} ${SUIT_NAME[s]}`, style: RED(s) ? "red" : "black" })), ok: (a, c) => c[3].s === a },
];

const NAMES = ["Red or black", "Higher or lower", "Inside or outside", "Pick the suit"];
const rank = (c) => RANK_NAME[c.r] || String(c.r);
const aCard = (c) => `${/^(Ace|8)$/.test(rank(c)) ? "an" : "a"} ${rank(c)}`;
/** The question for step s, with the cards already on the tickets. */
const ask = (s, c) => {
  if (s === 1) return `Higher or lower than ${aCard(c[0])}?`;
  if (s === 2) { const [lo, hi] = [c[0], c[1]].sort((a, b) => v(a) - v(b)); return v(lo) === v(hi) ? "Inside or outside a pair?" : `Inside or outside ${rank(lo)} and ${rank(hi)}?`; }
  return STAGES[s].q;
};
/** What the turned card did. */
const told = (s, c) => {
  const x = c[s];
  if (s === 0) return `${RED(x.s) ? "Red" : "Black"}! It's ${aCard(x)}`;
  if (s === 1) return v(x) === v(c[0]) ? `Neither! Another ${rank(x)}` : `${v(x) > v(c[0]) ? "Higher" : "Lower"}! It's ${aCard(x)}`;
  if (s === 2) { const lo = Math.min(v(c[0]), v(c[1])), hi = Math.max(v(c[0]), v(c[1])); return v(x) === lo || v(x) === hi ? `Neither! Another ${rank(x)}` : `${v(x) > lo && v(x) < hi ? "Inside" : "Outside"}! It's ${aCard(x)}`; }
  return `${SUIT_NAME[x.s]}!`;
};

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("bus"); // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = cliffReady();
  const film = !filmShown;
  if (film) warm(SHOTGUN_FILM); else themeSong("nextstopdown", "cliffroad"); // sung on the start screen, unless the film is about to sing it
  const opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["Four cards, four guesses: red or black, higher or lower, inside or outside, then the suit.", "Right guesses score 10, 20, 30 and 40. Wrong ones sip 1, 2, 3 and 4.", "With phones, the lowest scorer rides the bus at the end."] });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("cliff");
  if (film) musicStop(); else musicStart("cliffroad");
  const players = gamePlayers();
  const party = isParty(players);
  if (film) {
    filmShown = true; if (party) phoneWait("Eyes on the TV. The tour bus is here.");
    await playFilm(SHOTGUN_FILM, players); if (!life.alive) return;
    musicStart("cliffroad");
  }
  await brief(game); if (!life.alive) return;
  const cards = shoe(1, 8);
  const ms = party ? 20_000 : 0;

  const crew = (list, text, cls = "") => (list.length ? h("div", { class: "bt-crew " + cls }, list.map((p) => chipEl(p, "dk-chip")), h("b", {}, text)) : null);

  let tv = null;
  /** The cliff on a wide screen, or null for the tickets. Checked every round, in case the window changed. */
  const cliff = () => {
    if (!railOn() || document.documentElement.classList.contains("lphone")) return (tv = null);
    if (!tv?.live()) { tv = busStage(ui.body, players); if (!party) tv.say(""); }
    return tv;
  };
  /** One round on the cliff: the same questions and scores as the tickets. bus = { t: the try, from 1 } when the last one is riding alone. */
  async function cliffRound(who, r, bus) {
    const dealt = [], S = tv, few = (n) => (n === 1 ? "1 sip" : `${n} sips`);
    S.deal(bus ? ["1st", "2nd", "3rd", "4th"] : [1, 2, 3, 4].map((n) => `${n * 10} points`));
    let allRight = true;
    for (let s = 0; s < 4 && life.alive; s++) {
      const st = STAGES[s], pts = bus ? 0 : 10 * (s + 1);
      S.cases(bus ? ["Try", bus.t, "of 3"] : ["Round", r + 1, `of ${ROUNDS}`], ["Wrong?", s + 1, s ? "sips" : "sip"]);
      S.now(s); S.say(ask(s, dealt)); dealt.push(cards.draw()); S.acts.replaceChildren();
      const bar = ms ? S.timer(timerBar()) : null;
      const res = await choose(who, party ? S.off : S.acts, { q: st.q, ms, bar, buttons: st.buttons, phone: () => ({ look: "bus", step: s, cards: dealt.slice(0, s) }), onIn: (p) => S.ready(p) });
      if (!life.alive) return false;
      S.noTimer(); S.acts.replaceChildren(); S.turn(s, dealt[s], told(s, dealt).replace(/!.*/, "")); await wait(700); if (!life.alive) return false;
      S.say(told(s, dealt));
      const line = new Map(), marks = new Map(); let wrong = 0;
      for (const p of who) {
        const ok = !!res.get(p.id) && st.ok(res.get(p.id), dealt);
        if (ok) p.score += pts; else { wrong++; allRight = false; }
        line.set(p.id, { ok, pts: ok ? pts : 0 }); marks.set(p, { ok, text: ok ? (bus ? "Phew" : `+${pts}`) : few(s + 1) });
      }
      if (party) roundLine(who, line); // tells each phone; the stage does the rest
      scoreHud(ui, players); phoneWait("Watch the TV…");
      await S.told(marks, bus ? (wrong ? bus.t / 3 : (bus.t - 1) / 3) : (wrong / who.length) * .5);
      if (!life.alive) return false;
      const more = !(bus && (wrong || s === 3)) && !(s === 3 && r === ROUNDS - 1);
      await nextOrAuto(S.acts, players, more ? (s === 3 ? "Next round" : "Next card") : "Carry on", 4000);
      if (!life.alive) return false;
      S.acts.replaceChildren(); if (!bus) S.settle();
      if (bus && wrong) return false;
    }
    return allRight;
  }
  const bye = (saved) => tv.cases(saved ? ["Not a", "soul", "on board"] : ["It was", "nice", "knowing you"], ["Next stop", "down", "below"]);
  /** Last place alone on the bus: three tries at four in a row, or it goes over the edge with them in it. */
  async function lastRide(low) {
    const S = tv; S.cases(["Try", 1, "of 3"], ["Get", 4, "in a row"]); S.say("Everybody off!"); await S.everybodyOff(low); if (!life.alive) return;
    S.say(`${low.name} rides the bus`); S.acts.replaceChildren(h("span", { class: "bs-sub" }, "Four right in a row to get off. Three tries.")); await wait(3500);
    for (let t = 1; t <= 3 && life.alive; t++) if (await cliffRound([low], 0, { t })) { S.say("Off the bus!"); bye(true); await S.end(low, true); return; }
    if (!life.alive) return;
    S.say("Hold on tight!"); bye(false); await S.end(low, false); if (life.alive) S.say(`Mind the step, ${low.name}`); await wait(900);
  }

  async function stageRound(who, title, { scoring = true } = {}) {
    const dealt = [];
    const q = h("p", { class: "bt-q" });
    const flips = [0, 1, 2, 3].map(() => flipCard());
    sound("riffle");
    const tickets = flips.map((f, i) => h("div", { class: "bt-ticket t" + i }, h("div", { class: "bt-paper" }, h("div", { class: "bt-head" }, NAMES[i]), f,
      h("div", { class: "bt-pts" }, h("b", {}, scoring ? String(10 * (i + 1)) : String(i + 1)), scoring ? "points" : `of 4 to get off`)), h("i", { class: "bt-hole" })));
    const acts = h("div", { class: "bt-foot" });
    const { off } = dkStage(ui.body, "bt-stage", title ? h("div", { class: "bt-over" }, title) : null, q, h("div", { class: "bt-row" }, tickets), acts);
    let allRight = true;
    for (let s = 0; s < 4 && life.alive; s++) {
      const st = STAGES[s];
      q.textContent = ask(s, dealt); fitU(q, 88, 40);
      dealt.push(cards.draw());
      tickets.forEach((t, i) => { t.classList.toggle("now", i === s); t.classList.toggle("later", i > s); });
      acts.replaceChildren(); off.replaceChildren();
      const bar = ms ? timerBar() : null; if (bar) off.append(bar.el);
      if (party) {
        const waiting = h("div", { class: "bt-crew" }, who.map((p) => { const c = chipEl(p, "dk-chip"); c.dataset.pid = p.id; return c; }), h("b", {}, `Wrong guess, ${s ? s + 1 + " sips" : "1 sip"}`));
        acts.append(waiting);
      }
      const res = await choose(who, party ? off : acts, { q: st.q, ms, bar, buttons: st.buttons, phone: () => ({ look: "bus", step: s, cards: dealt.slice(0, s) }), onIn: (p) => acts.querySelector(`[data-pid="${CSS.escape(String(p.id))}"]`)?.classList.add("in") });
      if (!life.alive) return false;
      flips[s].open(dealt[s]); sound("click");
      await wait(650);
      q.textContent = told(s, dealt); fitU(q, 88, 40);
      tickets[s].classList.add("done"); tickets[s].classList.remove("now");
      const line = new Map();
      const right = [], wrong = [];
      for (const p of who) {
        const ok = !!res.get(p.id) && st.ok(res.get(p.id), dealt);
        if (ok && scoring) p.score += 10 * (s + 1);
        (ok ? right : wrong).push(p);
        if (!ok) allRight = false;
        line.set(p.id, { ok, pts: ok && scoring ? 10 * (s + 1) : 0 });
      }
      const sip = `Take ${s ? s + 1 + " sips" : "a sip"}`;
      acts.replaceChildren();
      if (party) { off.append(roundLine(who, line)); acts.append(...[crew(right, scoring ? `+${10 * (s + 1)}` : "Still on", "good"), crew(wrong, sip, "bad")].filter(Boolean)); }
      else { off.append(h("div", { class: "feedback " + (wrong.length ? "bad" : "good") }, wrong.length ? "Wrong!" : "Right!")); acts.append(h("div", { class: "bt-crew " + (wrong.length ? "bad" : "good") }, h("b", {}, wrong.length ? `Wrong! ${sip}` : `Right! +${10 * (s + 1)}`))); }
      scoreHud(ui, players);
      phoneWait("Watch the TV…");
      await nextOrAuto(acts, players, "Next card", 4000);
      if (!scoring && wrong.length) return false;
    }
    return allRight;
  }

  let r = 0;
  for (; r < ROUNDS && life.alive; r++) {
    ui.hud("Round", `${r + 1} of ${ROUNDS}`);
    if (cliff()) await cliffRound(players, r); else await stageRound(players, null);
  }
  if (!life.alive) return;
  if (party && players.length > 1 && cliff()) await lastRide(players.slice().sort((a, b) => a.score - b.score)[0]);
  else if (!party && tv?.live()) { const off = players[0].score >= HALF; tv.say(off ? "You got off in time!" : "Hold on tight!"); bye(off); await tv.end(players[0], off); }
  else if (party && players.length > 1) {
    const low = players.slice().sort((a, b) => a.score - b.score)[0];
    const solo = (title, text) => dkStage(ui.body, "bt-stage bt-solo", h("div", { class: "bt-one" }, chipEl(low, "dk-chip"), h("p", { class: "bt-q" }, title), h("p", {}, text)));
    solo("All aboard!", `${low.name} rides the bus. Four right in a row to get off. Three tries.`);
    await wait(3500);
    for (let k = 0; k < 3 && life.alive; k++) {
      if (await stageRound([low], `${low.name} rides the bus · Try ${k + 1} of 3`, { scoring: false })) {
        solo("Off the bus!", `${low.name} got four in a row.`).off.append(h("div", { class: "feedback good" }, "Off the bus!"));
        await wait(2500);
        break;
      }
    }
  }
  if (!life.alive) return;
  const best = Math.max(...players.map((p) => p.score)), won = players.filter((p) => p.score === best); // the winner's film: on your own, only if you got off in time
  if (party ? best : best >= HALF) {
    const last = players.slice().sort((a, b) => a.score - b.score)[0]; if (party) phoneWait("Eyes on the TV!");
    await playFilm(parachuteFilm(won, won.includes(last) ? null : last), players); if (!life.alive) return;
  }
  finish(ui.body, game, players, { lines: ["Right guesses score 10, 20, 30 and 40.", SAFE], onAgain: () => play(root, game) });
}
