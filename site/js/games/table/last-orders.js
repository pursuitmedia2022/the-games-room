// Last Orders: Beer Flood (Kevin 2026-12-26). A pub quiz in a pub that is filling up with beer, because Leaky Len turned the wrong tap. Four rounds of five
// questions, 1 to 8 players. Right answers score 10 plus up to 20 for speed and your stool goes up; get one wrong and it's a sip, your stool goes down, and so
// does the beer in your tankard. On your own, every wrong answer puts you deeper in the beer and every right one gets you out a bit. What it looks like is lib/flood.js; the phones are phone/flood.js.
import { h, lifecycle, countdown, shuffle, tens } from "../../lib/util.js";
import { deal } from "../../lib/fresh.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../../lib/party.js";
import { bank } from "../../data/questions.js";
import { factsFor } from "../../data/facts.js";
import { subjectName } from "../../data/subjects.js";
import { drinkLobby, SAFE } from "../../lib/drinks.js";
import { lookFelt } from "../../lib/looks.js";
import { navBar } from "../../lib/remote.js";
import { musicStart, musicStop, themeSong } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { PUB_FILM, winFilm } from "../../lib/lofilm.js";
import { LEN } from "../../data/lenlines.js";
import { floodStage, floodSfx as sfx, pubReady, PINT } from "../../lib/flood.js";
import { brief } from "../../lib/brief.js";

const ROUNDS = ["general", "history", "music", "screen"];
const HIGHEST = 474; // where the winner’s stool ends up
const PER = 5, MS = 20_000, PAR = 13; // PAR: what the beer comes up by with every question
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const turn = {}; // Len goes through his lines in order, and carries on from there in the next game
const line = (list, key, name = "") => { turn[key] = ((turn[key] ?? Math.floor(Math.random() * list.length)) + 1) % list.length; return list[turn[key]].replace("{n}", name); };

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game), film = !filmShown;
  lookFelt("orders"); // the lobby keeps its usual look
  if (film) warm(PUB_FILM); else themeSong("crazypub", "pubsession"); // the film is about to sing the song
  const loading = pubReady(), opts = drinkLobby();
  await intro(ui.body, game, { extra: opts,
    rules: ["The beer tank has burst and the pub is filling up. Four rounds of five questions: General, History, Music, then Film & TV.", "Get it right and your bar stool goes up. The quicker you are, the higher you go.", "Get it wrong and take a sip. Your stool goes down, and so does your pint.", "Highest stool at last orders wins."] });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("flood");
  const players = gamePlayers(), remote = isParty(players), solo = players.length === 1, me = players[0];
  if (film) {
    filmShown = true; if (remote) phoneWait("Eyes on the TV. Somebody only wants one quiet beer.");
    await playFilm(PUB_FILM, players); if (!life.alive) return;
  } else { musicStop(); warm(PUB_FILM); }
  musicStart("pubsession");
  await brief(game); if (!life.alive) return;
  players.forEach((p) => { p.score = 0; });
  const st = floodStage(players), sips = new Map(players.map((p) => [p.id, 0])), [L, M, R] = st.cells;
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "bf", score: p.score, sips: sips.get(p.id), ...msg });
  ui.body.replaceChildren(st.el); st.mount(); st.names(); document.fonts?.ready.then(() => st.el.isConnected && st.names());
  let gone = false; const leave = () => { gone = true; }; window.addEventListener("gamesroom:leave", leave, { once: true });
  const alive = () => life.alive && !gone && st.el.isConnected;

  /** Waits, standing still while the game is paused. next: a button at the end of the barrel (and on the host's phone) moves on early. */
  const hold = (ms, next = "") => new Promise((done) => {
    let btn = null, off = null;
    const paint = (l) => { if (btn) btn.lastChild.textContent = ` (${Math.ceil(l / 1000)})`; }, t = life.track(countdown(ms, paint, () => end()));
    function end() { t.stop(); off?.(); window.removeEventListener("gamesroom:leave", end); if (btn) R.replaceChildren(); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (next) { btn = h("button", { type: "button", class: "bf-next", onclick: end }, next, h("span", {}, "")); paint(ms); R.replaceChildren(btn); off = navBar([{ id: "next", label: next }], end); btn.focus({ preventScroll: true }); }
  });
  const seconds = (l) => { const s = `${Math.ceil(l / 1000)} ${Math.ceil(l / 1000) === 1 ? "second" : "seconds"}`; if (R.textContent !== s) R.textContent = s; R.classList.toggle("low", l > 0 && l <= 5000); };

  /* ---------- one question: Map(player id -> { value, left }) ---------- */
  async function ask(q, sub, r) {
    const options = shuffle([q.a, ...q.w]); st.seats.forEach((s) => st.note(s)); sfx("ask");
    if (remote) {
      const page = st.ask(q.q, options), res = await collect(players, (p) => ({ kind: "choice", look: "flood", skin: "lk-flood", q: q.q, options, sub: subjectName(sub), round: r + 1, score: p.score, sips: sips.get(p.id) }),
        { ms: MS, bar: { set: (f) => seconds(f * MS) }, onAnswer: (pid) => { const s = st.by.get(pid); if (s) { st.note(s, "Locked in", "in"); sfx("in"); } } });
      return { page, res };
    }
    let page; const got = await new Promise((done) => {
      const t = life.track(countdown(MS, seconds, () => end(null)));
      const key = (e) => { const i = e.key.length === 1 ? Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())) : -1; if (i >= 0 && options[i]) end(options[i]); }, bye = () => end(null);
      function end(value) { const left = t.left(); t.stop(); window.removeEventListener("keydown", key); window.removeEventListener("gamesroom:leave", bye); if (value !== null) sfx("lock"); done({ value, left }); }
      window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", key); page = st.ask(q.q, options, end); page.btns[0].focus({ preventScroll: true });
    });
    return { page, res: new Map([[me.id, got]]) };
  }

  /* ---------- the game ---------- */
  L.textContent = `Round 1 of ${ROUNDS.length}`; M.textContent = "Mind the beer"; st.settle(0, true); sfx("on");
  st.words("The tank has burst!", solo ? "Every right answer sends your stool up. Every wrong one is a sip, and down you go." : "Every right answer sends your stool up. Highest stool wins."); st.talk(line(LEN.start, "start"));
  players.forEach((p) => tell(p, { step: "wait", big: "The tank has burst!", text: "Get it right and your stool goes up. Get it wrong and take a sip." }));
  await hold(5200); if (!alive()) return; // the curtain is still opening for the first second or so
  let asked = 0, deep = 0; // deep: on your own, how far under you are (0 to 1)
  for (let r = 0; r < ROUNDS.length; r++) {
    const sub = ROUNDS[r], name = subjectName(sub); L.textContent = `Round ${r + 1} of ${ROUNDS.length}`; M.textContent = name; R.replaceChildren(); R.classList.remove("low"); st.seats.forEach((s) => st.note(s));
    st.words(name, r === 3 ? "Last orders! Five questions to go." : `${PER} questions${r ? ", and the beer’s coming up." : "."}`, `Round ${r + 1}`); st.talk(line(LEN.round[r + 1], "round" + r));
    st.round(r); if (r) { sfx("rise"); st.pour(); }
    players.forEach((p) => tell(p, { step: "wait", big: name, text: `Round ${r + 1} of ${ROUNDS.length}` }));
    await hold(3400); if (!alive()) return;
    const qs = deal("q", bank(sub), PER);
    for (let i = 0; i < qs.length; i++) {
      const q = qs[i]; M.textContent = `${name}, question ${i + 1} of ${qs.length}`; st.talk();
      const { page, res } = await ask(q, sub, r); if (!alive()) return; asked++;
      const good = [], bad = [], fresh = [];
      for (const s of st.seats) {
        const p = s.p, a = res.get(p.id), ok = !!a && a.value === q.a, none = !a || a.value === null, pts = ok ? tens(10 + 20 * (a.left / MS)) : 0;
        if (ok) { good.push(s); p.score += pts; st.note(s, `+${pts}`, "good"); }
        else {
          bad.push(s); const k = sips.get(p.id) + 1; sips.set(p.id, k); st.note(s, none ? "Too slow! Sip" : "Take a sip", "bad"); s.mug.el.classList.remove("drink"); void s.mug.el.offsetWidth; s.mug.el.classList.add("drink");
          if (k % PINT) setTimeout(() => s.mug.set(k), 500); else { fresh.push(s); s.mug.set(k - 1); setTimeout(() => { s.mug.set(k); sfx("pour"); }, 2600); }
        }
        tell(p, { step: ok ? "ok" : "no", pts, none, a: q.a });
      }
      page.reveal(q.a, solo ? res.get(me.id)?.value : null); R.replaceChildren(); R.classList.remove("low");
      sfx(good.length ? "right" : "wrong"); if (bad.length) sfx("sip");
      st.seats.forEach((s) => st.score(s)); if (solo) { deep = Math.max(0, Math.min(1, deep + (good.length ? -.22 : .36))); st.depth(deep); } else st.settle(asked * PAR);
      const who = bad.length === 1 ? bad[0].p.name : "";
      st.talk(fresh.length && !solo ? line(LEN.pint, "pint", fresh[0].p.name) : solo ? line(good.length ? LEN.right : LEN.wrong, good.length ? "right" : "wrong") : !bad.length ? line(LEN.all, "all") : !good.length ? line(LEN.none, "none") : who ? line(LEN.some, "some", who) : line(LEN.many, "many"));
      const facts = factsFor(q.key || q.q, q.why).slice(0, 2);
      if (facts.length) { await hold(3200); if (!alive()) return; st.facts(q.a, facts); }
      await hold(facts.length ? 9000 : 6000, "Next"); if (!alive()) return;
    }
  }

  /* ---------- last orders ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top && top > 0), total = sips.get(me.id), sipped = (k) => (k ? `${k} ${k === 1 ? "sip" : "sips"}` : "not a single sip");
  const dry = solo && top > 0 && deep < .3;
  L.textContent = "Last orders!"; M.textContent = "Drink up, please"; R.replaceChildren(); st.seats.forEach((s) => { st.note(s, best.includes(s.p) && !solo ? "Winner!" : "", "good"); st.lift(s, (solo ? dry : best.includes(s.p)) ? HIGHEST : 616); });
  st.seats.forEach((s) => s.stool.classList.toggle("win", solo ? dry : best.includes(s.p)));
  if (solo) st.words(dry ? "You stayed dry!" : "You’re soaked!", `${top.toLocaleString()} points and ${sipped(total)}.`, "Last orders");
  else st.words(!best.length ? "Everybody’s soaked!" : best.length > 3 ? `${best.length} players win!` : `${names(best.map((p) => p.name))} ${best.length > 1 ? "win" : "wins"}!`, best.length ? `${top.toLocaleString()} points${best.length > 1 ? " each" : `, and ${sipped(sips.get(best[0].id))}`}.` : "Nobody got one right. Len is very proud of you.", "Last orders");
  st.talk(line(LEN.end, "end")); sfx((solo ? dry : best.length) ? "win" : "none");
  players.forEach((p) => tell(p, { step: "wait", big: solo ? "Last orders!" : best.includes(p) ? "You win!" : "Last orders!", text: `You had ${sipped(sips.get(p.id))}.`, end: true }));
  await hold(6500, "Final scores"); if (!alive()) return;
  if (solo ? dry : best.length) { if (remote) phoneWait("Eyes on the TV. The drinks are on the winner!"); await playFilm(winFilm(best), players); if (!alive()) return; } // through the roof
  window.removeEventListener("gamesroom:leave", leave); st.destroy();
  finish(ui.body, game, players, { lines: ["Last orders! Thanks for playing.", SAFE], onAgain: () => play(root, game), end: { winners: solo ? (dry ? players : []) : best } });
}
