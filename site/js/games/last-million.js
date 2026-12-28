// The Last Million (Kevin 2026-12-25, it replaced The Ladder): a money quiz where one wrong answer and you're out.
// Everybody gets the same question. Each right answer drops its share of that question's money in the glass tank, and a wrong answer
// (or no answer) sends you out with nothing. After every question whoever is left chooses in secret: walk now with an equal share of
// the tank, or stay. The last one left can take the lot. Ten questions with every answer right put exactly a million in the tank.
// Party: up to 8, answers and choices on the phones; anyone out or gone can still answer along for fun. One person on their own plays computer players (lib/rivals.js).
// The stage is drawn at 1600 x 900 and scaled to the screen (css/lastmillion.css).
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn, tally } from "../lib/trophies.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { bank } from "../data/questions.js";
import { factsFor } from "../data/facts.js";
import { playFilm, warm } from "../lib/film.js";
import { GOLDIE_FILM, winFilm } from "../lib/lmfilm.js";
import { themeSong, musicStart, loadSong } from "../lib/music.js";
import { tank, vaultReady, vaultSfx as sfx, money, shower } from "../lib/vault.js";
import { brief } from "../lib/brief.js";
import { withRivals, think, knows, slip } from "../lib/rivals.js";

const PRIZES = [20_000, 30_000, 50_000, 60_000, 80_000, 100_000, 120_000, 150_000, 180_000, 210_000]; // adds up to a million
const MS = 20_000, SOLO_MS = 30_000, CHOOSE_MS = 12_000;
const down = (n) => Math.floor(n / 100) * 100; // money moves in hundreds
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const stop = (s) => (/[.!?]$/.test(s) ? "" : ".");
const COUNT = ["", "one", "two", "three", "four", "five", "six", "seven", "eight"];

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("vault");
  const loading = vaultReady(), ui = shell(root, game), film = !filmShown;
  if (film) warm(GOLDIE_FILM);
  themeSong(film ? "lastmillion" : "onelastmillion", "lastmillion"); // the film is about to sing the song
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["Everyone gets the same question, and every right answer drops money in the tank.", "One wrong answer, or no answer, and you’re out with nothing.",
      "After each question, choose in secret: walk now with your share of the tank, or stay in for more.",
      "When somebody goes out, their share stays in the tank for whoever is left.", "Ten questions, a million at most. The biggest haul wins."],
  });
  if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // before the film: the lounge music plays for as long as a lobby is on the page
  if (film) {
    filmShown = true; if (party.room) phoneWait("Eyes on the TV. The family is very upset!");
    await playFilm(GOLDIE_FILM, gamePlayers()); if (!life.alive) return;
  } else warm(GOLDIE_FILM);
  musicStart("lastmillion");
  await brief(game); if (!life.alive) return;
  loadSong("goldieslunch"); // somebody is bound to need it
  await loading;
  if (!life.alive) return;

  const players = withRivals(gamePlayers()), remote = isParty(players), me = players[0];
  players.forEach((p) => { p.state = "in"; p.score = 0; });
  const still = () => players.filter((p) => p.state === "in");
  const all = fresh("q", bank(subject)), byLevel = [1, 2, 3].map((d) => all.filter((q) => q.d === d));
  const deal = (i) => { for (const l of [i < 3 ? 0 : i < 7 ? 1 : 2, 1, 2, 0]) if (byLevel[l].length) return byLevel[l].shift(); return null; }; // they get harder
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "lm", ...msg });
  let pot = 0, no = 0;
  const share = () => down(pot / Math.max(1, still().length));

  /* ---------- the vault ---------- */
  const n = players.length, gap = Math.min(228, 912 / n), size = n > 6 ? 92 : n > 4 ? 104 : 118; // eight fit between the left edge and the tank
  const bar = timerBar(), box = h("div", { class: "lm-box", "aria-live": "polite" }), vault = tank(), row = h("div", { class: "lm-row" }), spot = new Map();
  players.forEach((p, i) => {
    const chip = chipEl(p, "lm-chip"), tag = h("span", { class: "lm-tag" });
    const el = h("div", { class: "lm-p", "data-pid": String(p.id), style: { left: `${529 + (i - (n - 1) / 2) * gap}px`, "--s": `${size}px`, "--w": `${gap - 8}px` } }, chip, h("b", {}, p.name), tag);
    row.append(el); spot.set(p.id, { el, tag });
  });
  const stage = h("div", { class: "lm-stage", id: "lm" }, h("div", { class: "lm-bg" }), vault.el, box, row);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1540, innerHeight / 720) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 446 : 450) * k}px) scale(${k})`;
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);

  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const tag = (p, text = "", cls = "") => { const t = spot.get(p.id).tag; t.textContent = text; t.className = `lm-tag ${text ? "on" : ""} ${cls}`; };
  /** Everybody's place in the game: still in, walked (with their money) or out. */
  const paint = () => players.forEach((p) => { spot.get(p.id).el.className = `lm-p ${p.state}`; if (p.state === "walked") tag(p, money(p.score), "gold"); else tag(p, p.state === "out" ? "Out" : "", "bad"); });
  const show = (cls, ...kids) => { const d = h("div", { class: `lm-in ${cls}` }, kids.flat().filter(Boolean)); box.replaceChildren(d); if (d.scrollHeight > d.clientHeight + 4) d.classList.add("tight"); return d; };
  const kick = (t) => h("div", { class: "lm-k" }, t), big = (t) => h("div", { class: "lm-big" }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null);
  const hud = () => { ui.hud("Question", `${Math.max(1, no)} of ${PRIZES.length}`); ui.hud("Still in", still().length); };

  /* ---------- one question: Map(player id -> { value, ok }) ---------- */
  async function ask(q, prize) {
    markSeen("q", q);
    const opts = shuffle([q.a, ...q.w]), playing = still(), local = !remote && me.state === "in", ms = remote ? MS : SOLO_MS;
    const cpu = (p) => (p.state !== "in" ? undefined : knows(p, no * .06) ? q.a : slip(opts, q.a));
    const btns = opts.map((o, i) => { const b = h(local ? "button" : "div", { class: "lm-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q);
    show("ask", kick(`Worth ${money(prize)} if everyone’s right`), text, h("div", { class: "lm-answers" }, btns));
    fit(text, 40, 22); btns.forEach((b) => fit(b.lastChild, 26, 14));
    paint(); sfx("ask");
    const res = new Map();
    const lock = (pid) => { tag(players.find((x) => x.id === pid), "Locked in", "gold"); sfx("lock"); };
    if (local) {
      const bots = think(players, ms, cpu, { onAnswer: lock }), value = await new Promise((done) => {
        const t = life.track(countdown(ms, (l) => bar.set(l / ms), () => end(null)));
        const onKey = (e) => { if (e.key.length !== 1) return; const i = Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())); if (btns[i]) { e.preventDefault(); end(opts[i]); } };
        const bye = () => end(null);
        function end(v) { t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(v); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(opts[i]); }));
        btns[0].focus({ preventScroll: true });
      });
      res.set(me.id, { value, ok: value === q.a });
      for (const [pid, a] of bots.done()) res.set(pid, { value: a.value, ok: a.value === q.a });
    } else if (!remote) { // the person at the TV is out or has walked: watch the others, quickly
      const bots = think(players, 9000, cpu, { onAnswer: lock, from: .15, to: .4 }); await hold(4400, true); if (!life.alive) return res;
      for (const [pid, a] of bots.done()) res.set(pid, { value: a.value, ok: a.value === q.a });
      res.set(me.id, { value: null, ok: false });
    } else {
      // everyone gets the question, but only the players still in hold it up
      let allIn; const waiting = new Set(playing.map((p) => p.id)), until = new Promise((r) => (allIn = r));
      const ans = await collect(players, (p) => ({ kind: "choice", q: q.q, options: opts, skin: "lk-vault", look: "rapid", meta: p.state === "in" ? `Worth ${money(prize)}` : "Just for fun" }),
        { ms, bar, until, cpu, pace: me.cpu || me.state === "in" ? {} : { from: .1, to: .3 }, onAnswer: (pid) => { if (!waiting.delete(pid)) return; lock(pid); if (!waiting.size) allIn(); } });
      players.forEach((p) => { const a = ans.get(p.id); res.set(p.id, { value: a ? a.value : null, ok: !!a && a.value === q.a }); });
    }
    if (!life.alive) return res;
    for (const p of players) if (!res.has(p.id)) res.set(p.id, { value: null, ok: false }); // computer players who are out don't answer
    btns.forEach((b) => { const right = b.dataset.value === q.a; b.classList.add(right ? "correct" : "off"); if (local && !right && res.get(me.id).value === b.dataset.value) b.classList.add("wrong"); });
    playing.forEach((p) => tally(p, res.get(p.id).ok)); playing.forEach((p) => { const r = res.get(p.id), i = opts.indexOf(r.value); tag(p, i < 0 ? "No answer" : `Said ${"ABCD"[i]}`, r.ok ? "good" : "bad"); });
    sfx(playing.some((p) => res.get(p.id).ok) ? "right" : "wrong");
    await hold(1400);
    return res;
  }

  /* ---------- walk or stay: returns the players who walk ---------- */
  async function choose() {
    const inn = still(), each = share(), alone = inn.length === 1, next = PRIZES[no];
    const walkSays = alone ? "Take the lot" : "Walk now with your share", staySays = alone ? "Stay, and play for" : "Stay, with this in the tank";
    const stayFor = alone ? pot + next : pot;
    const card = (id, small, n, on) => h(on ? "button" : "div", { class: `lm-btn ${id}`, type: on ? "button" : null, onclick: on }, h("small", {}, small), h("b", {}, money(n)));
    paint(); sfx("choose");
    // the later it gets, the more of the computer players take the money and run; the good ones hang on longer
    const cpu = (p) => (Math.random() < (no - 2) * .09 * (1.4 - p.skill) * (alone ? .7 : 1) ? "walk" : "stay"), decided = (pid) => { tag(players.find((x) => x.id === pid), "Decided", "gold"); sfx("lock"); };
    if (!remote && me.state === "in") {
      const bots = think(inn, CHOOSE_MS, cpu, { onAnswer: decided }); inn.forEach((p) => p !== me && tag(p, "Deciding"));
      const mine = await new Promise((done) => {
        const end = (v) => { window.removeEventListener("gamesroom:leave", bye); done(v); }, bye = () => end(false);
        const walk = card("walk", walkSays, each, (e) => { e.stopPropagation(); end(true); }), stay = card("stay", staySays, stayFor, (e) => { e.stopPropagation(); end(false); });
        window.addEventListener("gamesroom:leave", bye);
        show("choose", kick("One wrong answer and it’s gone"), big("Walk or stay?"), h("div", { class: "lm-btns" }, walk, stay));
        stay.focus({ preventScroll: true });
      });
      const said = bots.done(); return inn.filter((p) => (p === me ? mine : said.get(p.id)?.value === "walk"));
    }
    show("choose", kick(alone ? `Only ${inn[0].name} is left` : `${COUNT[inn.length]} still in, choosing in secret`), big(alone ? "Take it all?" : "Who’s walking?"), h("div", { class: "lm-btns" }, card("walk", walkSays, each), card("stay", staySays, stayFor)));
    inn.forEach((p) => tag(p, "Deciding"));
    if (!remote) { const bots = think(inn, 5000, cpu, { onAnswer: decided, to: .5 }); await hold(2600, true); const said = bots.done(); return inn.filter((p) => said.get(p.id)?.value === "walk"); }
    players.filter((p) => p.state !== "in").forEach((p) => tell(p, { step: "wait", big: "Walk or stay?", text: `${alone ? `${inn[0].name} is` : "They’re"} deciding now.` }));
    const got = await collect(inn, { kind: "buttons", look: "vault", skin: "lk-vault", left: inn.length, pot, share: each, stay: stayFor, alone, buttons: [{ id: "walk", label: "Walk" }, { id: "stay", label: "Stay" }] },
      { ms: CHOOSE_MS, bar, cpu, pace: me.state === "in" ? {} : { from: .1, to: .3 }, onAnswer: decided });
    return inn.filter((p) => got.get(p.id)?.value === "walk");
  }

  /* ---------- the game ---------- */
  let quiet = 0, end = "";
  hud(); paint();
  show("title", big("The Last Million"), line(`${names(players.map((p) => p.name))}. One wrong answer and you’re out.`));
  players.forEach((p) => tell(p, { step: "wait", big: "Get ready", text: "One wrong answer and you’re out with nothing." }));
  await hold(3400); // the curtain is still opening for the first second or so

  while (life.alive && !end) {
    const q = deal(no); if (!q) { end = "dry"; break; }
    const prize = PRIZES[no]; no++; hud();
    const playing = still(), res = await ask(q, prize); if (!life.alive) return;
    const good = playing.filter((p) => res.get(p.id).ok), bad = playing.filter((p) => !res.get(p.id).ok);
    quiet = playing.every((p) => !p.cpu && res.get(p.id).value === null) ? quiet + 1 : 0;
    const add = good.length === playing.length ? prize : down((prize * good.length) / playing.length);
    bad.forEach((p) => { p.state = "out"; }); hud(); paint();
    pot += add; if (add) { vault.set(pot); sfx("cash"); }
    if (bad.length) sfx("out");
    const it = `It was ${q.a}${stop(q.a)}`, fact = line(factsFor(q.key || q.q, q.why)[0], "lm-fact"), v = (p) => res.get(p.id).value;
    if (!good.length) show("say", kick(it), big(playing.length > 1 ? "Everybody’s out!" : `${playing[0].name} is out!`), line(pot ? `The vault keeps the last ${money(pot)}.` : "And the tank is still empty."), fact);
    else if (bad.length) show("say", kick(it), big(bad.length === 1 ? `${bad[0].name} is out!` : bad.length < 4 ? `${names(bad.map((p) => p.name))} are out!` : `${bad.length} players are out!`), line(bad.length === 1 ? (v(bad[0]) === null ? `${bad[0].name} ran out of time.` : `${bad[0].name} said ${v(bad[0])}${stop(v(bad[0]))}`) : `${money(add)} more in the tank.`), fact);
    else show("say", kick(it), big(playing.length === 1 ? `${playing[0].name} is right!` : "Everyone’s right!"), line(`${money(add)} more in the tank.`), fact);
    for (const p of players) { const r = res.get(p.id);
      if (playing.includes(p)) tell(p, r.ok ? { step: "safe", add: down(prize / playing.length), pot } : { step: "out", a: q.a, late: r.value === null });
      else tell(p, { step: "fun", ok: r.ok, a: q.a, none: r.value === null, won: p.score }); }
    await hold(fact ? 6000 : 4400, true); if (!life.alive) return;
    if (!good.length) { end = "bust"; break; }
    if (no === PRIZES.length) { // made it through all ten: whoever is left splits the tank
      const each = share(); good.forEach((p) => { p.state = "walked"; p.score = each; }); end = "top"; break;
    }
    const inn = still(), each = share(), walkers = await choose(); if (!life.alive) return;
    if (!walkers.length) {
      { sfx("stay"); show("say", kick("Nobody’s walking"), big(inn.length === 1 ? `${inn[0].name} stays!` : "They all stay!"), line(`Next question: ${money(PRIZES[no])}.`)); paint(); await hold(2200, true); }
      continue;
    }
    walkers.forEach((p) => { p.state = "walked"; p.score = each; });
    pot = walkers.length === inn.length ? 0 : pot - each * walkers.length;
    vault.set(pot); sfx("walk"); hud(); paint();
    walkers.forEach((p) => tell(p, { step: "walked", won: each }));
    const rest = still();
    show("say", kick(rest.length ? `${money(pot)} left in the tank` : "The tank is empty"), big(walkers.length < 4 ? `${names(walkers.map((p) => p.name))} ${walkers.length > 1 ? "walk" : "walks"}!` : `${walkers.length} players walk!`),
      line(`${walkers.length > 1 ? `${money(each)} each.` : `${money(each)}, safe and sound.`}`), rest.length ? line(`${names(rest.map((p) => p.name))} ${rest.length > 1 ? "stay" : "stays"} in.`) : null);
    await hold(4200, true); if (!life.alive) return;
    if (!rest.length) end = "walked";
  }
  if (!life.alive) return;

  /* ---------- the money ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  let rain = null;
  if (top) {
    paint(); players.forEach((p) => { if (best.includes(p)) spot.get(p.id).el.classList.add("win"); });
    const mil = top === 1_000_000;
    if (end === "top" || top >= 100_000) { rain = shower(); stage.append(rain); }
    sfx(mil ? "million" : "win");
    show("say final", kick(end === "top" ? "All ten questions" : "The biggest haul"), big(mil ? "One million!" : best.length > 1 ? `${names(best.map((p) => p.name))}!` : `${best[0].name} wins!`),
      line(`${money(top)}${best.length > 1 ? " each" : ""}`));
    players.forEach((p) => tell(p, { step: best.includes(p) ? "won" : "over", won: p.score, who: names(best.map((x) => x.name)), top }));
    await hold(mil ? 5600 : 3600, true); if (!life.alive) return;
  } else { sfx("empty"); show("say", kick("Final result"), big("The vault wins!"), line("Nobody walked out with a cent.")); await hold(3200, true); if (!life.alive) return; }
  if (top) { await playFilm(winFilm(best, top), players); if (!life.alive) return; } // the winner goes shopping
  rain?.remove(); vault.stop();
  window.removeEventListener("resize", place);
  if (top === 1_000_000) best.forEach((p) => earn("million", p));
  finish(ui.body, game, players, {
    lines: top ? [best.length > 1 ? `${names(best.map((p) => p.name))} walked out with ${money(top)} each.` : `${best[0].name} walked out with ${money(top)}.`] : ["Nobody walked out with a cent."],
    onAgain: () => play(root, game),
  });
}
