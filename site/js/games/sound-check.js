// Sound Check, "The Phantom's Last Act" (Kevin picked it 2026-12-25): a music quiz in an opera house. Everyone has a box and three candles.
// Everybody gets the same question. A wrong answer, or none, and the Phantom blows out one of your candles. When your last one goes you're a
// ghost: you still answer, and every time you're right you choose somebody and blow out one of theirs. Blow out somebody's last candle and
// you're back in the game with one. Three right in a row lights a candle again, and so does the start of a new act (it keeps most games going to act three).
// Act one is music trivia, act two is name the decade, act three is who's that, with a new clue every 8 seconds.
// Party: the last one with a candle burning wins; if several make it to the final curtain, points decide it. One person on their own plays computer players (lib/rivals.js).
// Points: 20 a right answer in acts one and two, 60 / 40 / 20 in act three, 100 for every candle still lit at the end.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/opera.css).
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn, tally } from "../lib/trophies.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { QUESTIONS } from "../data/questions.js";
import { DECADES, ARTISTS } from "../data/music.js";
import { factsFor } from "../data/facts.js";
import { boxes, phantom, operaReady, operaSfx as sfx, says } from "../lib/phantom.js";
import { themeSong, musicStart } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { OPERA_FILM } from "../lib/opfilm.js";
import { swingFilm } from "../lib/opwin.js";
import { brief } from "../lib/brief.js";
import { withRivals, think, knows, slip } from "../lib/rivals.js";

const MS = 20_000, SOLO_MS = 25_000, CLUE_MS = 8_000, HAUNT_MS = 12_000, CANDLES = 3, PER_ACT = 5, LAST_ONE = 200;
const ACTS = [["One", "Music Trivia"], ["Two", "Name the Decade"], ["Three", "Who’s That?"]];
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`), called = (l) => names(l.map((p) => p.name));
const stop = (s) => (/[.!?]$/.test(s) ? "" : ".");
const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight"], lit = (n) => `${COUNT[n].toLowerCase()} ${n === 1 ? "candle" : "candles"}`;

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the first question

export default async function play(root, game) {
  const life = lifecycle(), loading = operaReady(), ui = shell(root, game), film = !filmShown;
  if (film) warm(OPERA_FILM);
  // When the film is about to play, the start screen has the background tune and leaves the song to the film.
  themeSong(film ? "soundcheck" : "phantomsong", "soundcheck");
  await intro(ui.body, game, {
    rules: ["Everyone has a box at the opera and three candles.", "Get a question wrong and the Phantom blows one of yours out.",
      "Lose all three and you’re a ghost. Keep answering: every one you get right lets you blow out somebody else’s candle.",
      "Blow out somebody’s last candle and you’re back in the game.", "Three right in a row lights one of your candles again. So does the start of a new act.", "The last candle burning wins."],
  });
  if (!life.alive) return;
  // The lobby has to go before the film: the lounge music plays for as long as a lobby is on the page.
  ui.body.querySelector(".lobby3")?.remove(); lookFelt("opera");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("The show is starting on the TV");
    await playFilm(OPERA_FILM, gamePlayers());
    if (!life.alive) return;
  }
  musicStart("soundcheck"); // the end page's song takes over from it
  await brief(game); if (!life.alive) return;
  await loading;
  if (!life.alive) return;

  const players = withRivals(gamePlayers()), remote = isParty(players), me = players[0];
  players.forEach((p) => { p.state = "in"; p.candles = CANDLES; p.score = 0; p.run = 0; });
  const seated = () => players.filter((p) => p.state === "in"), ghosts = () => players.filter((p) => p.state === "ghost");
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "op", n: p.candles, ...msg });
  const decks = [
    fresh("q", QUESTIONS.music).slice(0, PER_ACT).map((q) => ({ kind: "q", item: q, q: q.q, a: q.a, opts: shuffle([q.a, ...q.w]), fact: factsFor(q.key || q.q, q.why)[0] })),
    fresh("decade", DECADES).slice(0, PER_ACT).map((s) => { const d = Math.floor(s.y / 10) * 10, lo = Math.max(1950, Math.min(d - 10 * Math.floor(Math.random() * 4), 1990)); return { kind: "decade", item: s, q: s.q, a: d + "s", opts: [0, 10, 20, 30].map((x) => lo + x + "s"), fact: `Released in ${s.y}.` }; }),
    fresh("artist", ARTISTS, (x) => x.a).slice(0, PER_ACT).map((x) => ({ kind: "artist", item: x, q: "Who is it?", a: x.a, opts: shuffle([x.a, ...x.w]), clues: x.clues })),
  ];

  /* ---------- the opera house ---------- */
  const bar = timerBar(), box = h("div", { class: "op-box", "aria-live": "polite" }), house = boxes(players), ph = phantom();
  const stage = h("div", { class: "op-stage", id: "op" }, h("div", { class: "op-bg" }), house.el, ph.el, box);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    // the boxes run from y 100 to 790: fit them, and centre them, between the header and the bottom row
    const top = lp ? 0 : 56, foot = lp ? 0 : document.querySelector(".nr-bot")?.offsetHeight || 104, tall = innerHeight - top - foot;
    const k = lp ? Math.min(w / 1540, innerHeight / 740) : Math.min(w / 1660, tall / 712);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${lp ? innerHeight / 2 - 440 * k : top + tall / 2 - 447 * k}px) scale(${k})`;
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);
  requestAnimationFrame(place); setTimeout(place, 400); // the bottom row can arrive just after the stage does

  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const show = (cls, ...kids) => { const d = h("div", { class: `op-in ${cls}` }, kids.flat().filter(Boolean)); box.className = `op-box ${cls}`; box.replaceChildren(d); if (d.scrollHeight > d.clientHeight + 4) d.classList.add("tight"); return d; };
  const kick = (t) => h("div", { class: "op-k" }, t), big = (t) => h("div", { class: "op-big" }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null);
  const clearTags = () => players.forEach((p) => house.tag(p));
  let act = 0, no = 0;
  const hud = () => { ui.hud("Act", act + 1); ui.hud("Question", `${Math.max(1, no)} of ${PER_ACT}`); ui.hud("Candles lit", seated().reduce((n, p) => n + p.candles, 0)); };

  /* ---------- one question: Map(player id -> { value, ok, pts }) ---------- */
  async function ask(q) {
    markSeen(q.kind, q.item, q.kind === "artist" ? (x) => x.a : undefined);
    const who = q.kind === "artist", local = !remote, ms = who ? CLUE_MS * 3 : local ? SOLO_MS : MS, worth = () => (who ? [60, 40, 20][shown - 1] : 20);
    const btns = q.opts.map((o, i) => { const b = h(local ? "button" : "div", { class: "op-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    let shown = 1;
    const top = kick(who ? "Who’s that? Worth 60" : q.kind === "decade" ? "Which decade is it from?" : `Act ${ACTS[act][0]}, ${ACTS[act][1]}`), text = who ? null : h("p", { class: "question" }, q.q);
    const clues = who ? q.clues.map((c, i) => h("li", { class: i ? "" : "on" }, c)) : [];
    show("ask" + (who ? " guess" : ""), top, text, who ? h("ol", { class: "op-clues" }, clues) : null, h("div", { class: "op-answers" }, btns));
    if (text) fit(text, 38, 20); btns.forEach((b) => fit(b.lastChild, 24, 13)); clues.forEach((c) => fit(c, 21, 14));
    house.paint(); clearTags(); ph.say(""); sfx("ask");
    const res = new Map(), upTo = (n) => { if (n <= shown) return; while (shown < n) clues[shown++].classList.add("on"); };
    const tick = (l) => { bar.set(l / ms); if (!who) return; const n = Math.min(3, 1 + Math.floor((ms - l) / CLUE_MS)); if (n > shown) { upTo(n); top.textContent = `Who’s that? Worth ${worth()}`; sfx("clue"); } };
    const got = new Map(); // what an act three answer was worth when it came in
    const cpu = (p) => (knows(p, .35 + act * .15) ? q.a : slip(q.opts, q.a)), sent = (pid) => { const p = players.find((x) => x.id === pid); if (!p) return; got.set(pid, worth()); house.tag(p, "Locked in", "gold"); sfx("lock"); };
    if (local) {
      const bots = think(players, ms, cpu, { onAnswer: sent }), value = await new Promise((done) => {
        const t = life.track(countdown(ms, tick, () => end(null)));
        const onKey = (e) => { if (e.key.length !== 1) return; const i = Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())); if (btns[i]) { e.preventDefault(); end(q.opts[i]); } };
        const bye = () => end(null);
        function end(v) { t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(v); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(q.opts[i]); }));
        btns[0].focus({ preventScroll: true });
      });
      res.set(me.id, { value, ok: value === q.a, pts: worth() });
      for (const [pid, a] of bots.done()) res.set(pid, { value: a.value, ok: a.value === q.a, pts: got.get(pid) });
    } else {
      const ans = await collect(players, (p) => ({ kind: "choice", q: who ? "Who is it?" : q.q, options: q.opts, skin: "lk-opera", look: "rapid", sub: who ? "The clues are on the TV" : "", meta: p.state === "in" ? `${COUNT[p.candles]} ${p.candles === 1 ? "candle" : "candles"} left` : "Get it right to haunt somebody" }),
        { ms, bar: { set: (f) => tick(f * ms) }, cpu, onAnswer: sent });
      players.forEach((p) => { const a = ans.get(p.id); res.set(p.id, { value: a ? a.value : null, ok: !!a && a.value === q.a, pts: got.get(p.id) || 20 }); });
    }
    if (!life.alive) return res;
    upTo(clues.length);
    players.forEach((p) => res.has(p.id) && tally(p, res.get(p.id).ok));
    btns.forEach((b) => { const right = b.dataset.value === q.a; b.classList.add(right ? "correct" : "off"); if (local && !right && res.get(me.id).value === b.dataset.value) b.classList.add("wrong"); });
    players.forEach((p) => { const r = res.get(p.id), i = q.opts.indexOf(r.value); house.tag(p, i < 0 ? "No answer" : `Said ${"ABCD"[i]}`, r.ok ? "good" : "bad"); });
    sfx(players.some((p) => res.get(p.id).ok) ? "right" : "wrong");
    await hold(1500);
    return res;
  }

  /* ---------- the ghosts who got it right each choose somebody ---------- */
  async function haunting(who) {
    const alive = seated(), sees = alive.map((p) => ({ id: p.id, name: p.name, color: p.color, icon: p.icon, n: p.candles }));
    const mine = !remote && who.includes(me), cpu = () => alive[Math.random() < .5 ? 0 : Math.floor(Math.random() * alive.length)].id, sent = (pid) => { const p = who.find((x) => x.id === pid); if (p) house.tag(p, "Decided", "gold"); sfx("lock"); };
    const picks = mine ? sees.map((s) => h("button", { class: "op-ans", type: "button" }, chipEl(s, "op-pick"), h("span", { class: "label" }, s.name))) : [];
    if (mine) show("ask", kick("You got it right"), h("p", { class: "question" }, "Whose candle do you blow out?"), h("div", { class: "op-answers" }, picks));
    else show("say", kick("Something’s moving in the dark"), big(who.length === 1 ? `${who[0].name} is choosing` : "The ghosts are choosing"), line(`${called(who)} got it right, so ${who.length === 1 ? "one candle is" : `${lit(who.length)} are`} about to go out.`));
    ph.say(""); clearTags(); who.forEach((p) => house.tag(p, "Choosing")); sfx("choose");
    players.filter((p) => !who.includes(p)).forEach((p) => tell(p, { step: "wait", big: p.state === "in" ? "Hold your breath" : "Watch the TV", text: p.state === "in" ? "The ghosts are choosing whose candle to blow out." : "Another ghost is choosing." }));
    const bots = remote ? null : think(who, HAUNT_MS, cpu, { onAnswer: sent, from: .1, to: .3 });
    const choice = mine ? await new Promise((done) => {
      const t = life.track(countdown(HAUNT_MS * 1.5, (l) => bar.set(l / (HAUNT_MS * 1.5)), () => end(null))), bye = () => end(null);
      function end(v) { t.stop(); bar.set(0); window.removeEventListener("gamesroom:leave", bye); done(v); }
      window.addEventListener("gamesroom:leave", bye); picks.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(sees[i].id); })); picks[0].focus({ preventScroll: true });
    }) : null;
    if (!remote && !mine) await hold(1800);
    const got = bots ? new Map([...bots.done(), [me.id, { value: choice }]]) : await collect(who, { kind: "buttons", look: "haunt", skin: "lk-opera", seats: sees, buttons: sees.map((s) => ({ id: s.id, label: s.name })) }, { ms: HAUNT_MS, bar, cpu, onAnswer: sent });
    if (!life.alive) return;
    clearTags();
    for (const g of shuffle(who)) {
      const v = alive.find((p) => String(p.id) === String(got.get(g.id)?.value));
      if (!v || v.state !== "in") { tell(g, { step: "missed", late: !v, who: v?.name }); continue; } // no choice made, or another ghost got there first
      sfx("haunt"); const last = v.candles === 1;
      show("mini", kick("A cold draught"), big(`${g.name} haunts ${v.name}`));
      await house.haunt(g, v, () => {
        v.candles--; v.run = 0; sfx("puff");
        if (last) { v.state = "ghost"; g.state = "in"; g.candles = 1; g.run = 0; }
        house.paint(); hud();
      });
      if (!life.alive) return;
      if (last) { sfx("back"); ph.say(says("back")); show("say", kick(`${v.name}’s last candle`), big(`${g.name} is back!`), line(`${v.name} is a ghost now, and probably wants a word.`)); }
      tell(v, { step: "haunted", by: g.name, out: last }); tell(g, last ? { step: "back", who: v.name } : { step: "haunts", who: v.name, left: v.candles });
      await hold(last ? 3400 : 1100, true); if (!life.alive) return;
    }
  }

  /* ---------- the show ---------- */
  hud(); house.paint();
  let over = "";
  while (life.alive && !over) {
    const deck = decks[act], q = deck[no];
    if (!q) { act++; no = 0; if (!decks[act]) { act--; no = PER_ACT; over = "curtain"; break; } continue; }
    if (!no) { // a new act
      const [n, t] = ACTS[act], words = says(`act${act + 1}`);
      const fresh1 = act ? seated().filter((p) => p.candles < CANDLES) : []; fresh1.forEach((p) => p.candles++); house.paint();
      hud(); clearTags(); show("title", kick(`Act ${n}`), big(t), line(words, "op-quote"), line(fresh1.length ? ("New act, so everyone still in gets a candle lit again.") : "", "op-fact")); ph.say(""); sfx("act");
      players.forEach((p) => tell(p, { step: "wait", big: `Act ${n}`, text: p.state === "in" ? `${t}. ${p.candles === 1 ? "One candle left." : `You have ${lit(p.candles)}.`}` : `${t}. Get one right and you can haunt somebody.` }));
      await hold(act ? 4800 : 6000, act > 0); if (!life.alive) return;
    }
    no++; hud();
    const playing = seated(), dead = ghosts(), res = await ask(q); if (!life.alive) return;
    const ok = (p) => res.get(p.id).ok, good = playing.filter(ok), bad = playing.filter((p) => !ok(p)), relit = [], out = [];
    // if this would put out every candle in the house, they light themselves again
    const spared = !good.length && bad.every((p) => p.candles === 1);
    for (const p of good) { p.score += res.get(p.id).pts; p.run++; if (p.run >= 3 && p.candles < CANDLES) { p.candles++; p.run = 0; relit.push(p); } }
    for (const p of bad) { p.run = 0; if (spared) continue; if (!--p.candles) { p.state = "ghost"; out.push(p); } }
    const it = `It was ${q.a}${stop(q.a)}`, fact = line(q.fact, "op-fact");
    if (spared) show("say", kick(it), big("They lit themselves!"), line("Every candle in the house went out, and then they all came back. Nobody loses one."), fact);
    else if (out.length) show("say", kick(it), big(out.length < 3 ? `Lights out, ${called(out)}` : `${COUNT[out.length]} new ghosts`), line(`${out.length > 2 ? `${called(out)} are` : out.length > 1 ? "They’re both" : `${out[0].name} is`} out of candles${bad.length > out.length ? `, and ${bad.length - out.length === 1 ? "one more went" : `${bad.length - out.length} more went`} out elsewhere` : ""}.`), fact);
    else if (bad.length) show("say", kick(it), big(good.length ? `${COUNT[bad.length]} ${bad.length === 1 ? "candle goes" : "candles go"} out` : "Nobody knew it!"), line(bad.length < 5 ? `${called(bad)} ${bad.length === 1 ? "loses" : "each lose"} one.` : "It’s getting dark in here."), fact);
    else show("say", kick(it), big(playing.length === 1 ? `${playing[0].name} is right!` : "Everyone’s right!"), line(relit.length ? `Three in a row lights one again for ${called(relit)}.` : "The Phantom gets nothing."), fact);
    if (bad.length) { ph.puff(); sfx("puff"); }
    house.paint(); hud();
    if (spared) { players.forEach((p) => { p.keep = p.candles; if (p.state === "in") p.candles = 0; }); house.paint(); setTimeout(() => { players.forEach((p) => (p.candles = p.keep)); if (life.alive) { house.paint(); sfx("spare"); } }, 1100); }
    if (out.length) sfx("ghost"); else if (relit.length) sfx("relit");
    ph.say(says(spared ? "spare" : out.length ? "ghost" : bad.length > 2 ? "many" : bad.length ? "out1" : relit.length ? "relit" : "good"));
    for (const p of players) { const r = res.get(p.id);
      if (dead.includes(p)) tell(p, { step: "fun", ok: r.ok, a: q.a, none: r.value === null });
      else if (r.ok) tell(p, { step: "safe", pts: r.pts, relit: relit.includes(p) });
      else tell(p, { step: spared ? "spared" : p.state === "ghost" ? "out" : "lost", n: spared ? p.keep : p.candles, a: q.a, late: r.value === null }); }
    await hold(q.fact ? 6200 : 4600, true); if (!life.alive) return;
    if (spared) players.forEach((p) => (p.candles = p.keep));
    if (seated().length <= 1) { over = "last"; break; }
    const sly = dead.filter(ok); if (sly.length) { await haunting(sly); if (!life.alive) return; }
  }
  if (!life.alive) return;

  /* ---------- the bow ---------- */
  const left = seated(); let best;
  left.forEach((p) => (p.score += p.candles * 100));
  if (over === "last") { best = left; const rest = Math.max(0, ...players.filter((p) => !left.includes(p)).map((p) => p.score)); left.forEach((p) => (p.score = Math.max(p.score + LAST_ONE, rest + 20))); } // the last one burning always wins
  else { const top = Math.max(0, ...left.map((p) => p.score)); best = left.filter((p) => p.score === top); const rest = Math.max(0, ...players.filter((p) => !left.includes(p)).map((p) => p.score)); if (top <= rest) best.forEach((p) => (p.score = rest + 20)); }
  const won = best.length > 0; clearTags(); hud(); ph.say("");
  const bows = h("div", { class: "op-bows" + (best.length > 3 ? " many" : "") }, won ? best.map((p) => { const c = chipEl(p, "op-bow"); return c; }) : null);
  if (won) { best.forEach((p) => house.leave(p, true)); ph.set("sulk"); sfx("win"); } else { ph.set("wins"); sfx("lose"); }
  stage.classList.add("bowing"); stage.append(h("div", { class: "op-spot" }), bows);
  show("bow", kick(over === "last" ? "The last candle burning" : "The final curtain"), big(`${called(best)} ${best.length > 1 ? "take" : "takes"} the bow!`));
  players.forEach((p) => tell(p, { step: best.includes(p) ? "won" : "over", score: p.score, who: called(best) }));
  await hold(5600, true); if (!life.alive) return;
  if (won) { if (party.room) phoneWait("Eyes on the TV! Somebody’s on the chandelier."); await playFilm(swingFilm(best), players); if (!life.alive) return; } // not when the Phantom gets everybody
  ph.stop(); window.removeEventListener("resize", place);
  best.forEach((p) => p.candles === CANDLES && earn("candles", p));
  finish(ui.body, game, players, {
    lines: [over === "last" ? `${called(best)} had the last candle burning.` : `${called(best)} made it to the final curtain.`],
    onAgain: () => play(root, game), end: { winners: best },
  });
}
