// Get Off My Mountain! (Kevin 2026-12-26: "a mountain climbing quiz game... it can be questions right or wrong. First to the top wins"; he picked the goat out of
// four mountains). Everybody gets the same question. Right is one step up. Wrong, or no answer, and the goat headbutts you one step down. Eight steps to the
// flag. If more than one gets there on the same question, the quickest answer has it. The sun goes down after 25 questions (20 on your own): then whoever is
// highest wins, and on your own the goat does. Party: up to 8, answers on the phones. The stage: lib/goatstage.js, css/goat.css.
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, phoneWait, party } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { lookFelt, fit } from "../lib/looks.js";
import { bank } from "../data/questions.js";
import { factsFor } from "../data/facts.js";
import { goatStage, mountainReady, goatSfx as sfx, TOP } from "../lib/goatstage.js";
import { GOAT } from "../data/goatlines.js";
import { musicStop, themeSong } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { TURN_FILM, rodeoFilm } from "../lib/goatfilm.js";

const MS = 20_000, SOLO_MS = 30_000, DUSK = 25, SOLO_DUSK = 20;
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const stop = (s) => (/[.!?]$/.test(s) ? "" : ".");
const steps = (n) => `${n} step${n === 1 ? "" : "s"}`;

let filmShown = false; // the intro film plays before the first game only

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("goat");
  const loading = mountainReady(), ui = shell(root, game), film = !filmShown;
  if (film) warm(TURN_FILM); else themeSong("offmymountain", "menu"); // sung on the start screen, unless the film is about to sing it
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["Everyone gets the same question.", "Right, and you climb one step.", "Wrong, or no answer, and the goat headbutts you down one.", "Eight steps up, the first to the flag wins. If two get there together, the quicker answer has it.",
      "The sun goes down after 25 questions. Then whoever is highest wins.", "On your own, you have 20 questions to beat the goat."],
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;

  const players = gamePlayers(), remote = isParty(players), solo = players.length === 1, me = players[0], last = solo ? SOLO_DUSK : DUSK;
  musicStop(); // no tune under the climb yet
  if (film) {
    filmShown = true; if (remote) phoneWait("Eyes on the TV. The goat is about to sing.");
    await playFilm(TURN_FILM, players); if (!life.alive) return;
  }
  rodeoFilm([me]).load();
  players.forEach((p) => { p.step = 0; p.score = 0; });
  const all = fresh("q", bank(subject)), byLevel = [1, 2, 3].map((d) => all.filter((q) => q.d === d));
  const high = () => Math.max(...players.map((p) => p.step));
  const deal = () => { for (const l of [high() < 3 ? 0 : high() < 6 ? 1 : 2, 1, 0, 2]) if (byLevel[l].length) return byLevel[l].shift(); return null; }; // the higher the leader, the harder they get
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "gm", of: TOP, at: p.step, ...msg });
  const lines = Object.fromEntries(Object.entries(GOAT).map(([k, l]) => [k, []])), says = (k, name = "") => { if (!lines[k].length) lines[k] = shuffle([...GOAT[k]]); set.says(lines[k].pop().replace("{name}", name)); };
  let no = 0;

  const bar = timerBar(), set = goatStage(ui.body, players, bar), { stage } = set;
  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    let armed = 0;
    function end() { clearTimeout(armed); t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) armed = setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const show = (cls, ...kids) => { const d = h("div", { class: `gm-in ${cls}` }, kids.flat().filter(Boolean)); set.sign.replaceChildren(d); if (d.scrollHeight > d.clientHeight + 4) d.classList.add("tight"); return d; };
  const kick = (t) => h("div", { class: "gm-k" }, t), big = (t) => h("div", { class: "gm-big" }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null);
  /** The planks along the bottom: which question it is, and who is in front. */
  const planks = () => {
    set.left(`Question ${Math.max(1, no)}`, no > last - 5 ? (no === last ? "The last one before dark" : `${last - no} more before dark`) : solo ? "Right is up, wrong is down" : "First to the flag wins");
    const top = high(), lead = players.filter((p) => p.step === top), go = top === TOP ? "At the flag" : `${steps(TOP - top)} to go`;
    if (solo) set.right(top ? `Step ${top}` : "At the bottom", go);
    else if (!top) set.right("All at the bottom", `${steps(TOP)} to go`);
    else set.right(lead.length === 1 ? `${lead[0].name} ${top === TOP ? "wins" : "leads"}` : lead.length === players.length ? "All level" : `${lead.length} share the lead`, go);
  };

  /* ---------- one question: Map(player id -> { value, ok, left }) ---------- */
  async function ask(q) {
    markSeen("q", q);
    const opts = shuffle([q.a, ...q.w]), local = !remote, ms = local ? SOLO_MS : MS;
    const btns = opts.map((o, i) => { const b = h(local ? "button" : "div", { class: "gm-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q);
    show("ask", text, h("div", { class: "gm-answers" }, btns));
    fit(text, 31, 17); btns.forEach((b) => fit(b.lastChild, 25, 14));
    set.untag(); set.mood("scowl"); says(solo ? "askSolo" : "ask"); set.clock(true); sfx("ask");
    const res = new Map();
    if (local) {
      const value = await new Promise((done) => {
        const t = life.track(countdown(ms, (l) => bar.set(l / ms), () => end(null)));
        const onKey = (e) => { if (e.key.length !== 1) return; const i = Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())); if (btns[i]) { e.preventDefault(); end(opts[i]); } };
        const bye = () => end(null);
        function end(v) { t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(v); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(opts[i]); }));
        btns[0].focus({ preventScroll: true });
      });
      res.set(me.id, { value, ok: value === q.a, left: 0 });
    } else {
      const ans = await collect(players, (p) => ({ kind: "choice", q: q.q, options: opts, skin: "lk-goat", look: "rapid", meta: p.step ? `Step ${p.step} of ${TOP}` : "At the bottom" }),
        { ms, bar, onAnswer: (pid) => { const p = players.find((x) => x.id === pid); if (p) set.tag(p, "in"); sfx("lock"); } });
      players.forEach((p) => { const a = ans.get(p.id); res.set(p.id, { value: a ? a.value : null, ok: !!a && a.value === q.a, left: a ? a.left : 0 }); });
    }
    set.clock(false);
    if (!life.alive) return res;
    btns.forEach((b) => { const right = b.dataset.value === q.a; b.classList.add(right ? "correct" : "off"); if (local && !right && res.get(me.id).value === b.dataset.value) b.classList.add("wrong"); });
    players.forEach((p) => set.tag(p, res.get(p.id).ok ? "good" : "bad"));
    sfx([...res.values()].some((r) => r.ok) ? "right" : "wrong");
    await hold(1100);
    return res;
  }

  /* ---------- the climb ---------- */
  let winner = null, late = [];
  show("title", big("Get off my mountain!"), line(solo ? "Eight steps to the flag. The goat would rather you didn’t." : "Eight steps to the flag, and one goat who’d rather you didn’t."));
  set.mood("shout"); says("start"); planks();
  players.forEach((p) => tell(p, { step: "wait", big: "Get ready", text: "Right is up. Wrong is a goat." }));
  await hold(3600); // the curtain is still opening for the first second or so

  while (life.alive && !winner && no < last) {
    const q = deal(); if (!q) break;
    no++; planks(); set.dusk(Math.max(0, no - last + 5) / 6);
    const res = await ask(q); if (!life.alive) return;
    const good = players.filter((p) => res.get(p.id).ok), bad = players.filter((p) => !res.get(p.id).ok);
    const there = good.filter((p) => p.step === TOP - 1).sort((a, b) => res.get(b.id).left - res.get(a.id).left); // the quickest first
    winner = there[0] || null;
    late = there.slice(1);
    const fell = bad.filter((p) => p.step > 0);
    good.forEach((p) => { if (!late.includes(p)) p.step++; });
    if (good.length) { sfx("climb"); set.place(); await hold(750); if (!life.alive) return; }
    bad.forEach((p) => { p.step = Math.max(0, p.step - 1); });
    const it = `It was ${q.a}${stop(q.a)}`;
    for (const p of players) { const r = res.get(p.id); if (p !== winner) tell(p, late.includes(p) ? { step: "late", who: winner.name } : r.ok ? { step: "up" } : { step: "down", a: q.a, none: r.value === null, foot: !fell.includes(p) }); }
    if (winner) break;
    await set.butt(bad); if (!life.alive) return;
    planks();
    if (!bad.length) { set.mood("shock"); says("allRight"); } else if (!good.length) { set.mood("laugh"); sfx("laugh"); says("allWrong"); } else { set.mood(bad.length > good.length ? "laugh" : "shout"); says("some", bad[Math.floor(Math.random() * bad.length)].name); }
    const fact = line(factsFor(q.key || q.q, q.why)[0], "gm-fact"), said = res.get(me.id).value;
    if (solo) good.length ? show("say", kick("Right!"), big("Up you go!"), line(it), fact) : show("say", kick(it), big(fell.length ? "Down you go!" : "Still at the bottom!"), line(said === null ? "You ran out of time." : `You said ${said}${stop(said)}`), fact);
    else show("say", kick(it), big(!bad.length ? "Everybody climbs!" : !good.length ? "Nobody got it!" : good.length === 1 ? `${good[0].name} climbs!` : `${good.length} climb!`), fact);
    await hold(fact ? 5200 : 3400, true); if (!life.alive) return;
  }
  if (!life.alive) return;

  /* ---------- the flag, or the sunset ---------- */
  const top = high(), won = winner ? [winner] : solo ? [] : players.filter((p) => p.step === top && top > 0);
  players.forEach((p) => { p.score = p.step * 100 + (p === winner ? (last - no) * 50 : 0); });
  set.untag(); planks();
  if (winner) {
    set.win(won); set.mood("shock"); says("beaten"); sfx("win");
    show("say final", kick(`Question ${no}`), big(solo ? "You made it!" : `${winner.name} wins!`), line(solo ? `Top of the mountain in ${no} questions.` : "First to the flag."));
  } else {
    if (won.length) { set.win(won); set.mood("sulk"); sfx("sulk"); } else { set.mood("laugh"); sfx("lose"); }
    says(won.length ? "beaten" : "goatWins");
    show("say final", kick("The sun has gone down"), big(won.length ? `${names(won.map((p) => p.name))} ${won.length > 1 ? "win" : "wins"}!` : "The goat wins!"), line(won.length ? `Highest on the mountain, on step ${top}.` : solo ? (top ? `You got to step ${top}.` : "You never left the bottom.") : "Nobody left the bottom."));
  }
  if (!winner) set.dusk(1);
  players.forEach((p) => !late.includes(p) && tell(p, won.includes(p) ? { step: "won", flag: !!winner } : { step: "over", who: won.length ? names(won.map((x) => x.name)) : "The goat" }));
  await hold(winner ? 5200 : 4600, true); if (!life.alive) return;
  set.stop();
  if (won.length) { // down the mountain, the quick way
    if (remote) phoneWait("Eyes on the TV. Somebody is taking the goat home.");
    await playFilm(rodeoFilm(won), players); if (!life.alive) return;
  }
  finish(ui.body, game, players, {
    lines: solo ? [winner ? `You reached the flag in ${no} questions.` : `The goat won. You got to step ${top}.`] : won.length ? [winner ? `${winner.name} reached the flag in ${no} questions.` : `${names(won.map((p) => p.name))} got highest, on step ${top}.`] : ["The goat won. Nobody left the bottom."],
    onAgain: () => play(root, game),
  });
}
