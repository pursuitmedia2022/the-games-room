// RICH PICKINGS, the quiz board (first called Bums on Seats, so its other files are still named bums; Kevin 2026-12-28: "please just redesign it as a simple jeporady style game", "traditional jeporady"). In our own words and Dickie Velour's studio:
//   Round One    six categories, five questions each, $200 to $1,000. Somebody picks a square, everybody can buzz, the first one answers. Right: you win the money and pick next. Wrong: you
//                lose it, and the others can try. Behind one square is Double Money: only whoever picked it answers, for twice as much.
//   Round Two    six more categories, everything worth double.
//   The last question: you see the category, bet some of your money, and everybody answers in secret.
// Everybody plays for themselves. One person on their own plays against two computer players. On a phone you type your answer; at the TV you choose from four.
// It starts like a game show: titles, an announcer, every player introduced, Dickie's entrance (lib/bumsopen.js), then Dickie shows everybody round the screen (TOUR). Both can be skipped and are left out
// of "Play again"; `?nobrief` in the address leaves them out too, `?tour` brings the tour back and `?opening` the opening.
// The stage: lib/bumsstage.js. The rules: lib/bumsrules.js. The questions: data/bumsquestions.js. Phones: phone/bums.js. What Dickie says: data/bumslines.js.
import { shuffle, lifecycle, sleep, countdown, clock } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { earn, tally } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneTell, phoneWait, party as P } from "../../lib/party.js";
import { lookFelt } from "../../lib/looks.js";
import { musicStart } from "../../lib/music.js";
import { brief } from "../../lib/brief.js";
import { deal } from "../../lib/fresh.js";
import { withRivals, knows } from "../../lib/rivals.js";
import { BOARD, LAST } from "../../data/bumsquestions.js";
import { DICKIE, TOUR } from "../../data/bumslines.js";
import { BOARDS, COLS, TIME, TRIES, reading, money, bets, right } from "../../lib/bumsrules.js";
import { bumsStage, bumsBrief, studioReady } from "../../lib/bumsstage.js";
import { opening } from "../../lib/bumsopen.js";

const one = (a) => a[Math.floor(Math.random() * a.length)];

export default async function play(root, game, again = false) {
  const life = lifecycle(); delete document.body.dataset.felt; // the lobby keeps its usual look
  const loading = studioReady(), ui = shell(root, game);
  await intro(ui.body, game, { rules: ["Six categories. The more money a square is worth, the harder the question.", "Pick a square, and the first to buzz answers.", "Get it right and you win the money. Get it wrong and you lose it.", "Round two is worth double.", "Bet your money on one last question.", "The most money wins."] });
  if (!life.alive) return; await Promise.race([loading, sleep(9000)]); if (!life.alive) return;
  lookFelt("bums"); musicStart("thegossip"); await brief(game, undefined, { page: bumsBrief }); if (!life.alive) return;

  const people = withRivals(gamePlayers().slice(0, 8), 2), phones = isParty(people); // three podiums when you're on your own
  const seats = people.map((p) => ({ p, id: p.id, name: p.name, kind: p.cpu ? "cpu" : p.remote ? "phone" : "local", cash: 0, gone: p.remote ? () => !P.online().some((x) => x.pid === p.id) : () => false }));
  const me = seats.findIndex((s) => s.kind === "local"), S = bumsStage(ui, seats, { solo: me >= 0 });
  const alive = () => life.alive && S.alive, nap = async (ms) => { await sleep(ms); while (clock.paused && alive()) await sleep(200); };
  const used = {}, quip = (kind, o = {}) => { const all = DICKIE[kind].filter((l) => !used[l] || DICKIE[kind].every((x) => used[x])), l = one(all), id = `${kind}-${DICKIE[kind].indexOf(l) + 1}`, [named, spoken = named] = l.split("|"); used[l] = 1; S.say((S.aloud(id) ? spoken : named).replace(/\{(\w)\}/g, (_, k) => o[k] ?? ""), id); };
  const heard = (ms = 0) => nap(Math.max(ms, S.left() + 150)); // long enough for him to finish what he is saying
  const tidy = () => { S.light(); seats.forEach((s, i) => S.cash(i, s.cash)); }, pay = (i, n) => { seats[i].cash += n; S.cash(i, seats[i].cash, n > 0 ? "hit" : n < 0 ? "miss" : ""); };

  /* ---------- the phones ---------- */
  let title = "", asking = null; const tell = (i, m) => seats[i].kind === "phone" && phoneTell(seats[i].id, { t: "bums", title, cash: seats[i].cash, ...m }), all = (m) => seats.forEach((_, i) => tell(i, typeof m === "function" ? m(i) : m));
  const watch = (big, text = "") => all({ step: "watch", big, text });
  const from = (e) => { const { pid, msg } = e.detail || {}, i = seats.findIndex((s) => s.id === pid); if (i >= 0 && msg?.t === "bumsa" && asking && msg.id === asking.id) asking.got(i, msg.v); };
  P.room?.addEventListener("from", from); const over = () => { P.room?.removeEventListener("from", from); asking?.end(); S.stop(); }; window.addEventListener("gamesroom:leave", over, { once: true });

  /**
   * Asks some of the players (who), all at the same time, until the time is up or they have all answered. page(i): what goes to their phone; the others get rest(i).
   * local(got): what the person at the TV does. bot(i): [when in ms, what they give], or null. take(i, v): true when it counts, "end" when nobody else is needed. quiet: no clock on the screen.
   */
  function gather(ms, who, { page, rest, local, bot = () => null, take, quiet = false }) {
    if (!alive()) return Promise.resolve(); let hurry = !quiet && ms >= 8000 && Math.random() < .6; const id = Math.random().toString(36).slice(2, 8), done = new Set();
    return new Promise((ok) => {
      const plan = who.filter((i) => seats[i].kind === "cpu").map((i) => { const b = bot(i); return b && [b[0], i, b[1]]; }).filter(Boolean).sort((a, b) => a[0] - b[0]); let timer = null;
      const end = () => { if (asking !== mine) return; asking = null; timer?.stop(); S.take(); S.clock(null); ok(); };
      const got = (i, v) => { if (asking !== mine || done.has(i) || !who.includes(i)) return; const r = take(i, v); if (r) done.add(i); if (r === "end") end(); else if (who.every((k) => done.has(k) || (seats[k].kind === "cpu" && !plan.some((x) => x[1] === k)) || seats[k].gone())) setTimeout(end, 400); };
      const mine = asking = { id, got, end }; seats.forEach((_, i) => { if (who.includes(i)) tell(i, { ...page(i), id, ms }); else if (rest) tell(i, { step: "watch", ...rest(i) }); }); if (who.includes(me)) local((v) => got(me, v));
      timer = countdown(ms, (left) => { if (!quiet) { S.clock(left); if (hurry && left < 3600) { hurry = false; quip("hurry"); } } while (plan.length && ms - left >= plan[0][0]) { const [, i, v] = plan.shift(); got(i, v); } if (!plan.length && ms - left > 2500 && who.every((i) => seats[i].kind === "cpu")) end(); }, () => { if (!quiet) S.hear("time"); end(); });
    });
  }
  const everyone = seats.map((_, i) => i), text = (v) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 40), four = (q) => shuffle([q.a[0].text, ...q.no]).map((t) => [t, t]), after = (from, to) => from + Math.random() * (to - from);
  /** The round's name in big letters, then Dickie. */
  async function open(name, how, line) { title = name; S.question(""); S.say(""); S.clear(); tidy(); watch(name, how); S.hear("start"); await S.shout(name, how, 2600); if (alive()) { quip(line); await heard(); } }

  /** One player answers one clue. Gives back what they said, "" when the time ran out. brains: whether a computer player knows it. */
  async function answer(i, q, brains, tried = []) {
    let said = ""; S.light(i);
    await gather(seats[i].kind === "local" ? TIME.choose : TIME.type, [i], { page: () => ({ step: "type", q: q.q, note: "Spelling doesn’t matter much." }), rest: () => ({ big: `${seats[i].name} is answering`, text: "Eyes on the TV" }),
      local: (got) => S.choose("", four(q).filter(([t]) => !tried.includes(t)), got), bot: () => [after(1300, 2400), brains ? q.a[0].text : one(q.no.filter((t) => !tried.includes(t)))], take: (_, v) => { said = text(v); return !!said; } });
    return said;
  }
  let boasted = -1; // who Dickie last said was in front
  /** Right or wrong: the money, the noise and Dickie. */
  async function judge(i, q, said, n, lose = n) {
    const s = seats[i], ok = right(q, said), header = !ok && said ? S.question() : ""; if (header) S.question(`${s.name} said “${said}”`); pay(i, ok ? n : -lose); tally(s.p, ok); S.light(i);
    if (ok) { S.show(q.a[0].text, { badge: `+${money(n)}`, won: true, answer: true }); S.hop(i); if (n >= 1000) S.sparkle(30); S.hear(n >= 1000 ? "big" : "some"); quip(n >= 1600 ? "big" : "right", { n: s.name, a: q.a[0].text, k: money(n) }); }
    else { S.hear(said ? "daft" : "none"); quip(said ? "wrong" : "slow", { n: s.name, a: said, k: money(lose) }); }
    seats.forEach((_, k) => tell(k, { step: "watch", big: k === i ? (ok ? "Correct!" : "Wrong!") : `${s.name} is ${ok ? "right" : "wrong"}`, text: ok ? q.a[0].text : k === i ? `You lose ${money(lose)}` : "", ...(k === i ? { good: ok } : {}) })); await heard(ok ? 2600 : 2100); if (!alive()) return ok; if (header) S.question(header);
    const top = Math.max(...seats.map((x) => x.cash)), lead = seats.filter((x) => x.cash === top), kind = ok && lead.length === 1 && lead[0] === s && boasted !== i ? "lead" : !ok && s.cash < 0 && s.cash + lose >= 0 ? "minus" : ""; if (kind) { if (kind === "lead") boasted = i; quip(kind, { n: s.name, k: money(s.cash) }); await heard(1700); } return ok;
  }

  /* ---------- a board ---------- */
  let boss = Math.floor(Math.random() * seats.length); // who picks: whoever was right last
  async function boardRound({ name, pay: worth, doubles }, cats, first) {
    await open(name, first ? "The first to buzz answers" : "Everything is worth double", first ? "one" : "two"); if (!alive()) return;
    const names = cats.map((c) => c.name), left = cats.map(() => worth.map(() => true)), squares = () => left.flatMap((l, c) => l.flatMap((x, r) => (x ? [[c, r]] : []))), special = shuffle(squares().filter(([, r]) => r > 1)).slice(0, doubles).map(String); S.board(names, worth); S.wallUp(); const t0 = performance.now(); await nap(1500);
    while (squares().length && alive()) {
      if (performance.now() - t0 > TIME.board) { S.hear("time"); quip("bell"); await heard(2200); return; }
      if (seats[boss].gone()) boss = Math.max(0, seats.findIndex((s) => !s.gone())); tidy(); S.wallUp(); const who = boss; S.light(who); quip("pick", { n: seats[who].name }); let at = one(squares());
      await gather(TIME.pick, [who], { page: () => ({ step: "board", cats: names, pay: worth, left }), rest: () => ({ big: `${seats[who].name} is picking`, text: "Get ready to buzz" }), local: (got) => S.pickTile(got), bot: () => [after(900, 1900), at], take: (_, v) => { if (!Array.isArray(v) || !left[v[0]]?.[v[1]]) return false; at = [+v[0], +v[1]]; return "end"; } });
      if (!alive()) return; const [c, r] = at, q = cats[c].clues[r], n = worth[r]; left[c][r] = false; S.hear("lit"); await S.flash(c, r); if (!alive()) return; tidy();
      await (special.includes(String(at)) ? doubleMoney(who, names[c], q, n) : clue(names[c], q, n, r)); if (!alive()) return;
    }
  }
  async function clue(cat, q, n, r) {
    S.question(`${cat}, for ${money(n)}`); S.show(q.q); quip("read"); const brains = seats.map((s) => s.kind === "cpu" && knows(s.p, .1 + r * .2)), out = [], tried = [];
    for (let go = 0; go < Math.min(TRIES, seats.length); go++) {
      const who = everyone.filter((i) => !out.includes(i)), wait = go ? 400 : reading(q.q), span = go ? TIME.again : TIME.buzz; let first = -1; if (go) { S.light(); quip("over"); }
      await gather(span + wait, who, { page: () => ({ step: "buzz", q: q.q, wait }), rest: () => ({ big: "You’ve had your go", text: "The others can try now" }), local: (got) => { const wake = S.buzzer(got); sleep(wait).then(wake); },
        bot: (i) => (!brains[i] && Math.random() > .14 ? null : [wait + span * after(.35, .92), 1]), take: (i) => { first = i; return "end"; } });
      if (!alive()) return; if (first < 0) break;
      tidy(); S.hear("buzz"); S.hop(first); quip("buzz", { n: seats[first].name }); const said = await answer(first, q, brains[first], tried); if (!alive()) return;
      if (await judge(first, q, said, n)) { boss = first; return; } if (!alive()) return; tried.push(said); out.push(first);
    }
    await reveal(q, out.length);
  }
  async function reveal(q, tried) { tidy(); S.show(q.a[0].text, { answer: true }); if (!tried) { S.hear("none"); quip("nobody", { a: q.a[0].text }); } else S.say(`It was “${q.a[0].text}”.`); watch(q.a[0].text, "That was the answer"); await heard(2500); }
  async function doubleMoney(i, cat, q, n) {
    S.clear(); S.hear("gold"); S.light(i); quip("double", { n: seats[i].name, k: money(n * 2) }); watch("Double Money!", `Only ${seats[i].name} can answer`); await S.shout("Double Money!", `Only ${seats[i].name} can answer`, 2600); await heard(); if (!alive()) return;
    S.question(`${cat}, for ${money(n * 2)}`); S.show(q.q); quip("read"); await nap(reading(q.q) * .6); if (!alive()) return;
    const said = await answer(i, q, seats[i].kind === "cpu" && knows(seats[i].p, .4)); if (!alive() || await judge(i, q, said, n * 2, n) || !alive()) return; await reveal(q, 1);
  }
  /* ---------- the last question ---------- */
  async function lastRound(q) {
    await open("The Last Question", "Bet your money. Everybody answers", "last"); await nap(1700); if (!alive()) return; const ways = seats.map((s) => bets(s.cash)), bet = ways.map((w) => w[0][0]), said = seats.map(() => "");
    S.question("The Last Question"); S.show(q.name); quip("bet", { c: q.name }); await gather(TIME.bet, everyone, { page: (i) => ({ step: "pick", head: `The subject is ${q.name}. How much will you bet?`, list: ways[i] }), local: (got) => S.choose("How much will you bet?", ways[me], got), bot: (i) => [after(1200, 4500), one(ways[i])[0]], take: (i, v) => { if (!ways[i].some(([k]) => k === v)) return false; bet[i] = v; S.note(i, "Ready"); S.hop(i); return true; } });
    if (!alive()) return; tidy(); S.show(q.q); quip("think"); S.hear("drum"); await gather(TIME.last, everyone, { page: () => ({ step: "type", q: q.q, note: "Nobody can see your answer yet." }), local: (got) => S.choose("", four(q), got), bot: (i) => [after(4000, 9000), knows(seats[i].p, .5) ? q.a[0].text : one(q.no)], take: (i, v) => { v = text(v); if (!v) return false; said[i] = v; S.note(i, "Ready"); S.hop(i); return true; } });
    if (!alive()) return; watch("Eyes on the TV", "Here come the answers"); tidy(); quip("reveal"); S.hear("drum"); await heard(2200);
    for (const i of everyone.slice().sort((a, b) => seats[a].cash - seats[b].cash)) {
      if (!alive()) return; const ok = right(q, said[i]), n = seats[i].name; S.light(i); S.note(i, said[i] || "No answer"); S.say(said[i] ? `${n} said “${said[i]}”.` : `${n} said nothing at all.`); await nap(1500); if (!alive()) return;
      pay(i, ok ? bet[i] : -bet[i]); S.hear(ok ? "some" : "daft"); if (ok) { S.hop(i); } if (seats.length < 5 && bet[i]) quip(ok ? "right" : "wrong"); else S.say(ok ? `Correct! ${bet[i] ? `That’s ${money(bet[i])} more.` : "But you bet nothing. Oh dear."}` : bet[i] ? `Wrong! There goes ${money(bet[i])}.` : "Wrong! But you bet nothing. Clever."); tell(i, { step: "watch", big: ok ? "Correct!" : "Wrong!", text: `The answer is ${q.a[0].text}`, good: ok }); await heard(1900);
    }
    if (!alive()) return; S.light(); S.show(q.a[0].text, { answer: true }); S.say(`The answer was “${q.a[0].text}”.`); await nap(2200);
  }
  /* ---------- the opening, and Dickie shows you round ---------- */
  const flags = new URLSearchParams(location.search), wanted = (what) => flags.has(what) || (!again && !flags.has("nobrief"));
  /** Waits, until somebody presses Skip at the TV or on a phone. */
  const skippable = (ms, text) => gather(ms, everyone, { quiet: true, page: () => ({ step: "tour", text }), local: (got) => S.skipper(() => got("skip")), take: (_, v) => v === "skip" && "end" }).then(() => S.skipper(null));
  async function tour(cats) {
    if (!wanted("tour")) return; let skipped = false; S.board(cats.map((c) => c.name), BOARDS[0].pay);
    for (const [k, [part, line, phone]] of TOUR.entries()) {
      if (!alive() || skipped) break; if (k < 2) S.wallUp(); else if (part === "row") { S.question("Space Cadets, for $600"); S.show("This is the biggest planet in our solar system"); } else S.clear(); if (part === "podiums") { S.question(""); seats.forEach((_, i) => S.note(i, i % 2 ? "−$600" : "+$600", i % 2 ? "miss" : "hit")); } else tidy();
      await nap(k > 1 ? 600 : k ? 250 : 800); if (!alive()) return; S.spot(part); S.say(line, `tour-${k + 1}`);
      await gather(Math.max(part === "row" ? 7500 : 6000, S.left() + 900), everyone, { quiet: true, page: () => ({ step: "tour", text: phone, buzz: part === "row" }), local: (got) => S.skipper(() => got("skip")), take: (i, v) => { if (v === "skip") { skipped = true; return "end"; } S.glow(i); S.hop(i); S.hear("buzz"); return false; } }); S.skipper(null);
    }
    S.spot(""); S.question(""); S.clear(); tidy();
  }

  const cats = deal("bumsboard", BOARD, COLS * 2, (x) => x.name), [last] = deal("bumslast", LAST, 1, (x) => x.q); tidy(); if (wanted("opening")) await opening(S, seats, (ms) => skippable(ms, "It’s showtime! Eyes on the TV")); if (!alive()) return;
  quip(again ? "again" : "hello"); watch("Welcome to the studio", "Eyes on the TV"); await heard(2400);
  await tour(cats.slice(0, COLS)); for (const [k, b] of BOARDS.entries()) { if (!alive()) return; await boardRound(b, cats.slice(k * COLS, (k + 1) * COLS), !k); if (!alive()) return; await nap(300); }
  const front = Math.max(...seats.map((s) => s.cash)), led = seats.filter((s) => s.cash === front);
  await lastRound(last); if (!alive()) return;
  const top = Math.max(...seats.map((s) => s.cash)), won = everyone.filter((i) => seats[i].cash === top), who = won.map((i) => seats[i].name).join(" and "); seats.forEach((s) => { s.p.score = Math.max(0, s.cash); });
  tidy(); S.question(""); S.clear(); S.win(won); S.sparkle(90); S.hear("win"); quip(won.length > 1 ? "draw" : "win", { n: who, k: money(top) }); all((i) => ({ step: "watch", big: won.length > 1 && won.includes(i) ? "It’s a draw!" : won.includes(i) ? "You win!" : `${who} wins`, text: "", good: won.includes(i) }));
  await S.shout(won.length > 1 ? "It’s a draw!" : `${who} wins!`, money(top), 4200); await heard(); if (!alive()) return;
  window.removeEventListener("gamesroom:leave", over); over(); if (phones) phoneWait("That’s our show. Eyes on the TV.");
  if (led.length === 1 && won.length === 1 && led[0] === seats[won[0]]) earn("buzzer", led[0].p);
  finish(ui.body, game, seats.map((s) => s.p), { lines: [`${who} won with ${money(top)}.`], onAgain: () => play(root, game, true) });
}
