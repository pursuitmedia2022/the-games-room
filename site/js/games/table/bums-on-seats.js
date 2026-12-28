// BUMS ON SEATS. Kevin 2026-12-28 wanted a crowd guessing game, then: "Ok lets change this to a jeopardy style game. Same format, same look and style." So it is our own quiz board, in Dickie
// Velour's studio, with two sides and a hundred empty seats to fill:
//   The Cheap Seats      five categories, four clues each. Somebody picks a square, everybody can buzz, the first one answers. Right: that many people sit down on your side. Wrong: they
//                        walk out, and the other side gets a go. When the studio is full, right answers take people off the other side.
//   The Posh Seats       the same, with bigger numbers.
//   Standing Room Only   one last question. Everybody risks some seats, and everybody answers, in secret.
// A Golden Seat is hidden behind some squares: only the player who found it answers, and they choose how many seats to risk.
// There are always two even sides of at least two: computer players fill the gaps. On a phone you type your answer; at the TV you choose from four.
// The stage: lib/bumsstage.js. The rules: lib/bumsrules.js. The clues: data/bumsquestions.js. Phones: phone/bums.js. What Dickie says: data/bumslines.js.
import { shuffle, lifecycle, sleep, countdown, clock } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneTell, phoneWait, party as P } from "../../lib/party.js";
import { lookFelt } from "../../lib/looks.js";
import { musicStart } from "../../lib/music.js";
import { brief } from "../../lib/brief.js";
import { deal } from "../../lib/fresh.js";
import { fillUp, knows } from "../../lib/rivals.js";
import { BOARD, LAST } from "../../data/bumsquestions.js";
import { DICKIE } from "../../data/bumslines.js";
import { BOARDS, COLS, RISK, TIME, reading, lastRisks, win, lose, right } from "../../lib/bumsrules.js";
import { bumsStage, studioReady } from "../../lib/bumsstage.js";

const SIDE = { L: "Stage Left", R: "Stage Right" }, other = (s) => (s === "L" ? "R" : "L"), one = (a) => a[Math.floor(Math.random() * a.length)];

export default async function play(root, game) {
  const life = lifecycle(); delete document.body.dataset.felt; // the lobby keeps its usual look
  const loading = studioReady(), ui = shell(root, game);
  await intro(ui.body, game, { rules: ["Two sides, and a hundred empty seats to fill.", "Pick a category and a number. The first to buzz answers.", "Right: that many people sit down on your side. Wrong: they walk out.", "Studio full? Then they come from the other side.", "Find a Golden Seat and choose how much to risk.", "In the last round everybody risks some seats on one question."] });
  if (!life.alive) return; await Promise.race([loading, sleep(9000)]); if (!life.alive) return;
  lookFelt("bums"); musicStart("thegossip"); await brief(game); if (!life.alive) return;

  /* ---------- two even sides ---------- */
  const people = gamePlayers().slice(0, 8), phones = isParty(people), want = Math.max(4, people.length + people.length % 2); if (people.length === 1 && people[0].name === "You") people[0].name = "Player 1";
  const mixed = shuffle(people), sides = { L: mixed.filter((_, i) => i % 2 === 0), R: mixed.filter((_, i) => i % 2) }; fillUp(people, want - people.length).filter((p) => p.cpu).forEach((p) => sides[sides.L.length <= sides.R.length ? "L" : "R"].push(p));
  const seats = ["L", "R"].flatMap((side) => sides[side].map((p) => ({ p, id: p.id, name: p.name, side, kind: p.cpu ? "cpu" : p.remote ? "phone" : "local", skill: p.skill, gone: p.remote ? () => !P.online().some((x) => x.pid === p.id) : () => false })));
  const N = seats.length, me = seats.findIndex((s) => s.kind === "local"), S = bumsStage(ui, seats, { solo: me >= 0 }), now = { L: 0, R: 0 };
  const alive = () => life.alive && S.alive, nap = async (ms) => { await sleep(ms); while (clock.paused && alive()) await sleep(200); };
  const used = {}, quip = (kind, o = {}) => { const all = DICKIE[kind].filter((l) => !used[l] || DICKIE[kind].every((x) => used[x])), l = one(all); used[l] = 1; S.say(l.replace(/\{(\w)\}/g, (_, k) => o[k] ?? "")); };
  const put = () => { S.score("L", now.L); S.score("R", now.R); S.crowd(now.L, now.R); }, tidy = () => { S.light(); seats.forEach((_, i) => S.note(i)); };

  /* ---------- the phones ---------- */
  let title = "", asking = null; const tell = (i, m) => seats[i].kind === "phone" && phoneTell(seats[i].id, { t: "bums", title, side: seats[i].side, L: now.L, R: now.R, ...m }), all = (m) => seats.forEach((_, i) => tell(i, typeof m === "function" ? m(i) : m));
  const watch = (big, text = "") => all({ step: "watch", big, text });
  const from = (e) => { const { pid, msg } = e.detail || {}, i = seats.findIndex((s) => s.id === pid); if (i >= 0 && msg?.t === "bumsa" && asking && msg.id === asking.id) asking.got(i, msg.v); };
  P.room?.addEventListener("from", from); const over = () => { P.room?.removeEventListener("from", from); asking?.end(); S.stop(); }; window.addEventListener("gamesroom:leave", over, { once: true });

  /**
   * Asks some of the players (who), all at the same time, until the time is up or they have all answered. page(i): what goes to their phone; the others get rest(i).
   * local(got): what the person at the TV does. bot(i): [when in ms, what they give], or null. take(i, v): true when it counts, "end" when nobody else is needed.
   */
  function gather(ms, who, { page, rest, local, bot, take }) {
    if (!alive()) return Promise.resolve(); const id = Math.random().toString(36).slice(2, 8), done = new Set();
    return new Promise((ok) => {
      const plan = who.filter((i) => seats[i].kind === "cpu").map((i) => { const b = bot(i); return b && [b[0], i, b[1]]; }).filter(Boolean).sort((a, b) => a[0] - b[0]); let timer = null;
      const end = () => { if (asking !== mine) return; asking = null; timer?.stop(); S.take(); S.clock(null); ok(); };
      const got = (i, v) => { if (asking !== mine || done.has(i) || !who.includes(i)) return; const r = take(i, v); if (r) done.add(i); if (r === "end") end(); else if (who.every((k) => done.has(k) || (seats[k].kind === "cpu" && !plan.some((x) => x[1] === k)) || seats[k].gone())) setTimeout(end, 400); };
      const mine = asking = { id, got, end }; seats.forEach((_, i) => { if (who.includes(i)) tell(i, { ...page(i), id, ms }); else if (rest) tell(i, { step: "watch", ...rest(i) }); }); if (who.includes(me)) local((v) => got(me, v));
      timer = countdown(ms, (left) => { S.clock(left); while (plan.length && ms - left >= plan[0][0]) { const [, i, v] = plan.shift(); got(i, v); } if (!plan.length && ms - left > 2500 && who.every((i) => seats[i].kind === "cpu")) end(); }, () => { S.hear("time"); end(); });
    });
  }
  const everyone = seats.map((_, i) => i), text = (v) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 40), four = (q) => shuffle([q.a[0].text, ...q.no]).map((t) => [t, t]), after = (from, to) => from + Math.random() * (to - from);
  const withPerson = { L: sides.L.some((p) => !p.cpu), R: sides.R.some((p) => !p.cpu) };
  /** The round's name in big letters, then Dickie. */
  async function open(name, how, line) { title = name; S.question(""); S.say(""); S.clear(); tidy(); watch(name, how); S.hear("start"); await S.shout(name, how, 2600); if (alive()) quip(line); }

  /** One player answers one clue. Gives back what they said, "" when the time ran out. brains: whether a computer player knows it. */
  async function answer(i, q, brains, tried = []) {
    let said = ""; S.light(i); S.note(i, "Thinking…");
    await gather(seats[i].kind === "local" ? TIME.choose : TIME.type, [i], { page: () => ({ step: "type", q: q.q, note: "Spelling doesn’t matter much." }), rest: () => ({ big: `${seats[i].name} is answering`, text: "Eyes on the TV" }),
      local: (got) => S.choose("Which is it?", four(q).filter(([t]) => !tried.includes(t)), got), bot: () => [after(1300, 2400), brains ? q.a[0].text : one(q.no.filter((t) => !tried.includes(t)))], take: (_, v) => { said = text(v); return !!said; } });
    return said;
  }
  /** Right or wrong: the seats, the badge, the noise and Dickie. */
  async function judge(i, q, said, n) {
    const s = seats[i], ok = right(q, said); S.light(i);
    if (ok) { const taken = win(now, s.side, n); S.show(q.a[0].text, { badge: `+${n}`, s: s.side, answer: true }); S.note(i, `+${n}`, "hit"); S.hop(i); put(); S.hear(n >= 10 ? "big" : "some"); if (taken) S.hear("push"); quip(taken ? "steal" : n >= 15 ? "big" : "right", { n: s.name, a: q.a[0].text, k: taken || n }); }
    else { const k = lose(now, s.side, n); S.note(i, said || "No answer", "miss"); put(); S.hear(said ? "daft" : "none"); quip(said ? "wrong" : "slow", { n: s.name, a: said, k: k || "No" }); }
    all((k) => ({ step: "watch", big: ok ? `${s.name} is right!` : `${s.name} is wrong`, text: ok ? q.a[0].text : "", ...(k === i ? { good: ok } : {}) })); await nap(ok ? 2700 : 2300); return ok;
  }

  /* ---------- a board ---------- */
  const turn = { L: 0, R: 0 }; let boss = Math.random() < .5 ? "L" : "R"; // whose side picks; its players take turns
  function picker() { const l = everyone.filter((i) => seats[i].side === boss && !seats[i].gone()); return l.length ? l[turn[boss]++ % l.length] : everyone.find((i) => seats[i].kind === "cpu" || !seats[i].gone()) ?? 0; }
  async function boardRound({ name, pay, gold }, cats, first) {
    await open(name, first ? "Pick a square, buzz first, fill the seats" : "The same again, with bigger numbers", first ? "board" : "posh"); if (!alive()) return;
    const names = cats.map((c) => c.name), left = cats.map(() => pay.map(() => true)), squares = () => left.flatMap((l, c) => l.flatMap((x, r) => (x ? [[c, r]] : []))), special = shuffle(squares().filter(([, r]) => r > 0)).slice(0, gold).map(String); S.board(names, pay); S.wallUp(); const t0 = performance.now(); await nap(1700);
    while (squares().length && alive()) {
      if (performance.now() - t0 > TIME.board) { S.hear("time"); quip("bell"); await nap(2200); return; }
      tidy(); put(); S.wallUp(); const who = picker(); S.light(who); S.note(who, "Picking…"); quip("pick", { n: seats[who].name }); let at = one(squares());
      await gather(TIME.pick, [who], { page: () => ({ step: "board", cats: names, pay, left }), rest: () => ({ big: `${seats[who].name} is picking`, text: "Get ready to buzz" }), local: (got) => S.pickTile(got), bot: () => [after(900, 1900), at], take: (_, v) => { if (!Array.isArray(v) || !left[v[0]]?.[v[1]]) return false; at = [+v[0], +v[1]]; return "end"; } });
      if (!alive()) return; const [c, r] = at, q = cats[c].clues[r], n = pay[r]; left[c][r] = false; S.hear("lit"); await S.flash(c, r); if (!alive()) return; tidy();
      await (special.includes(String(at)) ? golden(who, names[c], q) : clue(names[c], q, n, r)); if (!alive()) return;
    }
  }
  async function clue(cat, q, n, r) {
    S.question(`${cat}, for ${n}`); S.show(q.q); if (Math.random() < .4) quip("read", { c: cat, k: n }); else S.say(""); const brains = seats.map((s) => s.kind === "cpu" && knows(s.p, .1 + r * .25)), out = [], tried = [];
    for (let go = 0; go < 2; go++) {
      const who = everyone.filter((i) => !out.includes(seats[i].side)), wait = go ? 500 : reading(q.q); let first = -1; if (go) quip("over", { s: SIDE[seats[who[0]].side] });
      await gather((go ? TIME.again : TIME.buzz) + wait, who, { page: () => ({ step: "buzz", q: q.q, wait }), rest: () => ({ big: "The other side can try now", text: "Eyes on the TV" }), local: (got) => { const wake = S.buzzer(got); sleep(wait).then(wake); },
        bot: (i) => { if (!brains[i] && Math.random() > .16) return null; const mate = withPerson[seats[i].side], span = go ? TIME.again : TIME.buzz; return [wait + span * (mate ? after(.6, .95) : after(.3, .85)), 1]; }, take: (i) => { first = i; return "end"; } });
      if (!alive()) return; if (first < 0) { if (go || !who.length) break; await nap(100); break; }
      tidy(); S.hear("buzz"); S.hop(first); quip("buzz", { n: seats[first].name }); const said = await answer(first, q, brains[first], tried); if (!alive()) return;
      if (await judge(first, q, said, n)) { boss = seats[first].side; return; } if (!alive()) return; tried.push(said); out.push(seats[first].side);
    }
    tidy(); S.show(q.a[0].text, { answer: true }); if (!out.length) { S.hear("none"); quip("nobody", { a: q.a[0].text }); } else S.say(`It was “${q.a[0].text}”.`); watch(q.a[0].text, "That was the answer"); await nap(2600);
  }
  async function golden(i, cat, q) {
    S.clear(); S.hear("gold"); quip("gold", { n: seats[i].name }); S.light(i); watch("The Golden Seat!", `Only ${seats[i].name} can answer`); await S.shout("The Golden Seat!", `Only ${seats[i].name} can answer`, 2300); if (!alive()) return;
    S.question(cat); let n = RISK[0]; S.note(i, "How many?"); const ways = RISK.map((k) => [k, `${k} seats`]);
    await gather(TIME.risk, [i], { page: () => ({ step: "pick", head: `${cat}. How many seats will you risk?`, list: ways }), rest: () => ({ big: "The Golden Seat!", text: `${seats[i].name} is choosing how much to risk` }), local: (got) => S.choose("How many seats will you risk?", ways, got), bot: () => [after(1000, 1900), one(RISK)], take: (_, v) => { if (!RISK.includes(v)) return false; n = v; return "end"; } });
    if (!alive()) return; S.question(`${cat}, for ${n}`); S.show(q.q); S.say(`${n} seats on this one.`); await nap(reading(q.q) * .6); if (!alive()) return;
    const said = await answer(i, q, seats[i].kind === "cpu" && knows(seats[i].p, .4)); if (!alive()) return; if (await judge(i, q, said, n)) { boss = seats[i].side; return; }
    if (!alive()) return; S.show(q.a[0].text, { answer: true }); S.say(`It was “${q.a[0].text}”.`); await nap(2300);
  }
  /* ---------- the last question ---------- */
  async function lastRound(q) {
    await open("Standing Room Only", "One question. Everybody answers", "last"); await nap(1800); if (!alive()) return; const risks = lastRisks(N / 2), bet = seats.map(() => risks[0]), said = seats.map(() => ""), ways = risks.map((k) => [k, `${k} seats`]);
    S.question(q.name); quip("risk", { c: q.name }); await gather(TIME.risk, everyone, { page: () => ({ step: "pick", head: `${q.name}. How many seats will you risk?`, list: ways }), local: (got) => S.choose("How many seats will you risk?", ways, got), bot: () => [after(1200, 4500), one(risks)], take: (i, v) => { if (!risks.includes(v)) return false; bet[i] = v; S.note(i, "Ready"); S.hop(i); return true; } });
    if (!alive()) return; tidy(); S.show(q.q); S.say(""); S.hear("drum"); await gather(TIME.last, everyone, { page: () => ({ step: "type", q: q.q, note: "Nobody can see your answer yet." }), local: (got) => S.choose("Which is it?", four(q), got), bot: (i) => [after(4000, 9000), knows(seats[i].p, .5) ? q.a[0].text : one(q.no)], take: (i, v) => { v = text(v); if (!v) return false; said[i] = v; S.note(i, "Answered"); S.hop(i); return true; } });
    if (!alive()) return; watch("Eyes on the TV", "Here come the answers"); tidy(); quip("reveal"); S.hear("drum"); await nap(1700); const ok = seats.map((_, i) => right(q, said[i])); // the wrong ones first, so nobody loses the seats somebody has just won
    for (const i of everyone.filter((i) => !ok[i])) { if (!alive()) return; const k = lose(now, seats[i].side, bet[i]); S.light(i); S.note(i, said[i] || "No answer", "miss"); put(); S.hear("daft"); S.say(`“${said[i] || "Nothing"}”. ${k ? `${k} people walk out.` : "Nobody left to walk out."}`); tell(i, { step: "watch", big: "Not this time", text: `It was ${q.a[0].text}`, good: false }); await nap(1500); }
    if (!alive()) return; S.light(); S.show(q.a[0].text, { answer: true }); S.say(`The answer is “${q.a[0].text}”.`); S.hear("score"); await nap(2000);
    for (const i of everyone.filter((i) => ok[i])) { if (!alive()) return; win(now, seats[i].side, bet[i]); S.light(i); S.note(i, `+${bet[i]}`, "hit"); S.hop(i); put(); S.hear("some"); S.say(`${seats[i].name} knew it! ${bet[i]} more for ${SIDE[seats[i].side]}.`); tell(i, { step: "watch", big: "You knew it!", text: `${bet[i]} seats for your side`, good: true }); await nap(1500); }
    await nap(900); S.light();
  }

  const cats = deal("bumsboard", BOARD, COLS * 2, (x) => x.name), [last] = deal("bumslast", LAST, 1, (x) => x.q); put(); quip("hello"); watch("Welcome to the studio", "Eyes on the TV"); await nap(2600);
  for (const [k, b] of BOARDS.entries()) { if (!alive()) return; await boardRound(b, cats.slice(k * COLS, (k + 1) * COLS), !k); if (!alive()) return; await nap(300); }
  await lastRound(last); if (!alive()) return;
  const won = now.L === now.R ? "" : now.L > now.R ? "L" : "R", lo = Math.min(now.L, now.R), hi = Math.max(now.L, now.R); seats.forEach((s) => { s.p.score = now[s.side]; });
  tidy(); S.question(""); S.clear(); S.win(won); S.hear("win"); quip(won ? "win" : "draw", { s: SIDE[won] }); all((i) => ({ step: "watch", big: !won ? "It’s a draw!" : seats[i].side === won ? "Your side wins!" : `${SIDE[won]} wins`, text: `${now.L} to ${now.R}`, good: !won || seats[i].side === won }));
  await S.shout(won ? `${SIDE[won]} wins!` : "It’s a draw!", `${hi} seats to ${lo}`, 4200); if (!alive()) return;
  window.removeEventListener("gamesroom:leave", over); over(); if (phones) phoneWait("That’s our show. Eyes on the TV.");
  finish(ui.body, game, seats.map((s) => s.p), { lines: [won ? `${SIDE[won]} won, ${hi} seats to ${lo}.` : `A draw, ${hi} seats each.`], onAgain: () => play(root, game) });
}
