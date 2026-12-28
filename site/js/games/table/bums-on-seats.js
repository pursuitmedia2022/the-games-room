// BUMS ON SEATS (Kevin 2026-12-28: "a super version of family feud", then "No i want it like a game show"). Our own game: two sides of a studio, and an audience of a hundred who light up for
// whoever guessed what they were thinking. Four rounds, most seats wins:
//   Everybody Shout   everybody types at once, in secret. The first to say an answer gets its people.
//   Back a Hunch      up to three answers each, then every side backs just one of them, and it counts double.
//   Read the Room     who here would...? Vote for whoever you think the room will pick.
//   The Big Push      the crowd starts half and half, and every good answer drags people off the other side.
// There are always two even sides of at least two: computer players fill the gaps. The audience and its numbers are made up (data/bumsquestions.js).
// The stage: lib/bumsstage.js. The rules: lib/bumsrules.js. Phones: phone/bums.js. What Dickie says: data/bumslines.js.
import { shuffle, lifecycle, sleep, countdown, clock } from "../../lib/util.js";
import { shell, intro, finish } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneTell, phoneWait, party as P } from "../../lib/party.js";
import { lookFelt } from "../../lib/looks.js";
import { musicStart } from "../../lib/music.js";
import { brief } from "../../lib/brief.js";
import { deal } from "../../lib/fresh.js";
import { fillUp } from "../../lib/rivals.js";
import { QUESTIONS, WHO } from "../../data/bumsquestions.js";
import { DICKIE } from "../../data/bumslines.js";
import { SHOUTS, HUNCHES, VOTES, PUSHES, HUNCH_MAX, TIME, ROOM, match, key, pull, picked, seatsFor, cpuSays } from "../../lib/bumsrules.js";
import { bumsStage, studioReady } from "../../lib/bumsstage.js";

const SIDE = { L: "Stage Left", R: "Stage Right" }, other = (s) => (s === "L" ? "R" : "L"), one = (a) => a[Math.floor(Math.random() * a.length)];

export default async function play(root, game) {
  const life = lifecycle(); delete document.body.dataset.felt; // the lobby keeps its usual look
  const loading = studioReady(), ui = shell(root, game);
  await intro(ui.body, game, { rules: ["Two sides, one audience of a hundred. Guess what they’re thinking.", "Everybody types answers at the same time.", "Good answers light up seats for your side.", "Back one answer to count double, then vote about each other.", "In the last round you drag the crowd off the other side.", "The side with the most seats after four rounds wins."] });
  if (!life.alive) return; await Promise.race([loading, sleep(9000)]); if (!life.alive) return;
  lookFelt("bums"); musicStart("thegossip"); await brief(game); if (!life.alive) return;

  /* ---------- two even sides ---------- */
  const people = gamePlayers().slice(0, 8), phones = isParty(people), want = Math.max(4, people.length + people.length % 2); if (people.length === 1 && people[0].name === "You") people[0].name = "Player 1";
  const mixed = shuffle(people), sides = { L: mixed.filter((_, i) => i % 2 === 0), R: mixed.filter((_, i) => i % 2) }; fillUp(people, want - people.length).filter((p) => p.cpu).forEach((p) => sides[sides.L.length <= sides.R.length ? "L" : "R"].push(p));
  const seats = ["L", "R"].flatMap((side) => sides[side].map((p) => ({ p, id: p.id, name: p.name, side, kind: p.cpu ? "cpu" : p.remote ? "phone" : "local", skill: p.skill, gone: p.remote ? () => !P.online().some((x) => x.pid === p.id) : () => false })));
  const N = seats.length, me = seats.findIndex((s) => s.kind === "local"), S = bumsStage(ui, seats, { solo: me >= 0 }), total = { L: 0, R: 0 }, now = { L: 0, R: 0 };
  const alive = () => life.alive && S.alive, nap = async (ms) => { await sleep(ms); while (clock.paused && alive()) await sleep(200); };
  const used = {}, quip = (kind, o = {}) => { const all = DICKIE[kind].filter((l) => !used[l] || DICKIE[kind].every((x) => used[x])), l = one(all); used[l] = 1; S.say(l.replace(/\{(\w)\}/g, (_, k) => o[k] ?? "")); };
  const board = () => ["L", "R"].forEach((s) => S.score(s, now[s], total[s])), fresh = () => { now.L = now.R = 0; board(); S.crowd(0, 0); seats.forEach((_, i) => S.note(i)); }, add = (s, n) => { now[s] += n; total[s] += n; };

  /* ---------- the phones ---------- */
  let round = 0, title = "", asking = null; const tell = (i, m) => seats[i].kind === "phone" && phoneTell(seats[i].id, { t: "bums", round, title, side: seats[i].side, L: total.L, R: total.R, ...m }), all = (m) => seats.forEach((_, i) => tell(i, typeof m === "function" ? m(i) : m));
  const watch = (big, text = "") => all({ step: "watch", big, text });
  const from = (e) => { const { pid, msg } = e.detail || {}, i = seats.findIndex((s) => s.id === pid); if (i >= 0 && msg?.t === "bumsa" && asking && msg.id === asking.id) asking.got(i, msg.v); };
  P.room?.addEventListener("from", from); const over = () => { P.room?.removeEventListener("from", from); asking?.end(); S.stop(); }; window.addEventListener("gamesroom:leave", over, { once: true });

  /**
   * Everybody at the same time, until the time is up or nobody has anything left to give.
   * page(i): what goes to a phone. local(got): what the person at the TV does. bots(i): [[when, 0 to 1], what they give] for a computer player. take(i, v): true when that was their last one.
   */
  function gather(ms, { page, local, bots, take }) {
    if (!alive()) return Promise.resolve(); const id = Math.random().toString(36).slice(2, 8), done = new Set();
    return new Promise((ok) => {
      const plan = seats.flatMap((s, i) => (s.kind === "cpu" ? bots(i).map(([at, v]) => [at * ms, i, v]) : [])).sort((a, b) => a[0] - b[0]); let timer = null;
      const end = () => { if (asking !== mine) return; asking = null; timer?.stop(); S.take(); S.clock(null); ok(); };
      const got = (i, v) => { if (asking !== mine || done.has(i)) return; if (take(i, v)) { done.add(i); if (seats.every((s, k) => done.has(k) || (s.kind === "cpu" && !plan.some((x) => x[1] === k)) || s.gone())) setTimeout(end, 500); } };
      const mine = asking = { id, got, end }; all((i) => ({ ...page(i), id, ms })); if (me >= 0) local((v) => got(me, v));
      timer = countdown(ms, (left) => { S.clock(left); while (plan.length && ms - left >= plan[0][0]) { const [, i, v] = plan.shift(); got(i, v); } }, () => { S.hear("time"); end(); });
    });
  }
  const text = (v) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, 32), times = (list, from = .12, to = .8) => list.map((v, k) => [from + (to - from) * (k + Math.random()) / Math.max(1, list.length), v]);

  /** The round's name in big letters, then Dickie. */
  async function open(name, how, line) { round++; title = name; S.question(""); S.say(""); S.clear(); fresh(); watch(name, how); S.hear("start"); await S.shout(name, how, 2600); if (alive()) quip(line); }

  /* ---------- 1. Everybody Shout ---------- */
  async function shoutRound() {
    await open("Everybody Shout", "All at once! Say it first and those seats are yours", "shout");
    for (const q of qs.splice(0, SHOUTS)) {
      if (!alive()) return; fresh(); S.clear(); S.question(q.q); const said = seats.map(() => []), first = new Map(), daft = [], late = seats.map(() => 0);
      await gather(TIME.shout, { page: () => ({ step: "type", q: q.q, go: "Shout it", max: 8, note: "Keep them coming. Spelling doesn’t matter." }), local: (got) => S.type("Shout it", 8, (v) => { got(v); return true; }), bots: (i) => times(cpuSays(q, seats[i].skill, 3)),
        take(i, v) { v = text(v); if (!v || said[i].includes(key(v))) return false; said[i].push(key(v)); const a = match(q, v); if (a < 0) daft.push([i, v]); else if (!first.has(a)) first.set(a, i); else if (seats[first.get(a)].side !== seats[i].side) late[i]++; S.note(i, `${said[i].length} answer${said[i].length > 1 ? "s" : ""}`); S.hop(i); return said[i].length >= 8; } });
      if (!alive()) return; watch("Eyes on the TV", "Let’s see what they were thinking"); seats.forEach((_, i) => S.note(i)); await nap(600);
      const spots = shuffle(q.a.map((_, k) => k)), found = [...first].sort((a, b) => q.a[a[0]].n - q.a[b[0]].n); S.hang(6); if (found.length) S.hear("drum"); await nap(900);
      for (const [a, i] of found) { if (!alive()) return; const { text: t, n } = q.a[a], s = seats[i]; S.show(spots.indexOf(a), t, n, s.side); add(s.side, n); S.crowd(now.L, now.R); board(); S.note(i, `${t}, ${n}`, "hit"); S.hop(i); S.hear(n > 24 ? "big" : "some"); quip(n > 24 ? "big" : n < 8 ? "few" : "one", { a: t, k: n, n: s.name }); await nap(2300); }
      if (!alive()) return; if (!found.length) { S.hear("none"); quip("none"); await nap(2200); }
      if (daft.length) { const [i, a] = one(daft); S.hear("daft"); S.note(i, a, "miss"); quip("daft", { n: seats[i].name, a }); await nap(2900); }
      if (!alive()) return; if (found.length < 6) { q.a.forEach((a, k) => !first.has(k) && S.show(spots.indexOf(k), a.text, a.n, "", { dim: true })); quip("missed"); await nap(3200); }
    }
  }
  /* ---------- 2. Back a Hunch ---------- */
  async function hunchRound() {
    await open("Back a Hunch", "One answer for your side, and it counts double", "hunch");
    for (const q of qs.splice(0, HUNCHES)) {
      if (!alive()) return; fresh(); S.clear(); S.question(q.q); const list = { L: [], R: [] }, count = seats.map(() => 0);
      await gather(TIME.hunch, { page: () => ({ step: "type", q: q.q, go: "Add it", max: HUNCH_MAX, note: "Up to three. Your side will back one of them." }), local: (got) => S.type("Add it", HUNCH_MAX, (v) => { got(v); return true; }), bots: (i) => times(cpuSays(q, seats[i].skill, 2)),
        take(i, v) { v = text(v); if (!v) return false; const l = list[seats[i].side], a = match(q, v); if (!l.some((x) => (a >= 0 ? x.a === a : key(x.v) === key(v))) && l.length < 6) l.push({ v, a }); count[i]++; S.note(i, `${count[i]} idea${count[i] > 1 ? "s" : ""}`); S.hop(i); return count[i] >= HUNCH_MAX; } });
      if (!alive()) return; quip("pick"); const votes = seats.map(() => -1), mineOf = (i) => list[seats[i].side]; seats.forEach((_, i) => S.note(i)); // you see what your side typed, never whether it is any good
      const opts = (i) => mineOf(i).map((x, k) => [k, x.v]), needed = seats.some((s) => list[s.side].length > 1);
      if (needed) await gather(TIME.pick, { page: (i) => (mineOf(i).length > 1 ? { step: "pick", q: q.q, head: "Which will fill the most seats?", list: opts(i) } : { step: "watch", big: mineOf(i).length ? `Your side is backing “${mineOf(i)[0].v}”` : "Your side has nothing!", text: "" }), local: (got) => (mineOf(me).length > 1 ? S.choose("Which will fill the most seats?", opts(me), got) : got(0)),
        bots: (i) => { const l = mineOf(i), good = l.map((x) => (x.a < 0 ? 0 : q.a[x.a].n)), best = good.indexOf(Math.max(...good)); return l.length ? [[.15 + Math.random() * .3, Math.random() < .35 + seats[i].skill * .6 ? best : Math.floor(Math.random() * l.length)]] : []; },
        take(i, v) { const l = mineOf(i); if (l.length && !l[v]) return false; votes[i] = l.length ? +v : -1; S.note(i, "Decided"); S.hop(i); return true; } });
      if (!alive()) return; watch("Eyes on the TV", "Double, or double nothing?"); const pick = {}; for (const s of ["L", "R"]) { const { top } = picked(votes.filter((_, i) => seats[i].side === s), Math.max(1, list[s].length)); pick[s] = list[s][top.length ? one(top) : 0] || null; }
      S.hang(2, true); quip("back"); S.hear("drum"); await nap(900); ["L", "R"].forEach((s, i) => S.show(i, pick[s] ? (pick[s].a >= 0 ? q.a[pick[s].a].text : pick[s].v) : "Nothing!", "", s)); await nap(1900);
      for (const [i, s] of ["L", "R"].entries()) { if (!alive()) return; const a = pick[s]?.a ?? -1, n = a < 0 ? 0 : q.a[a].n, t = pick[s] ? (a >= 0 ? q.a[a].text : pick[s].v) : "nothing"; S.show(i, pick[s] ? t : "Nothing!", n ? `${n} × 2` : 0, s); add(s, n * 2); S.crowd(...seatsFor(now.L, now.R)); board(); if (n) { S.hear(n > 24 ? "big" : "some"); S.hear("double"); quip(n > 24 ? "big" : "one", { a: t, k: n, n: SIDE[s] }); } else { S.hear("none"); quip("flop", { a: t, s: SIDE[s] }); } await nap(2500); }
      if (!alive()) return; if (pick.L?.a >= 0 && pick.L.a === pick.R?.a) { quip("same"); await nap(2000); } else { const best = q.a[0]; if (![pick.L?.a, pick.R?.a].includes(0)) { S.say(`The best one was “${best.text}”, with ${best.n}.`); await nap(2600); } }
    }
  }
  /* ---------- 3. Read the Room ---------- */
  async function roomRound() {
    await open("Read the Room", "Vote for whoever you think everybody will pick", "vote"); const each = { L: ROOM / sides.L.length, R: ROOM / sides.R.length };
    for (const who of deal("bumswho", WHO, VOTES, (x) => x)) {
      if (!alive()) return; fresh(); S.question(who); S.hang(N); seats.forEach((s, i) => S.show(i, s.name, "", "", { face: s })); const votes = seats.map(() => -1), star = Math.floor(Math.random() * N);
      await gather(TIME.vote, { page: () => ({ step: "vote", q: who, list: seats.map((s) => [s.name, s.p.icon, s.p.color]) }), local: (got) => S.point(got), bots: () => [[.1 + Math.random() * .4, Math.random() < .55 ? star : Math.floor(Math.random() * N)]], take(i, v) { if (!Number.isInteger(v) || !seats[v]) return false; votes[i] = v; S.note(i, "Voted"); S.hop(i); return true; } });
      if (!alive()) return; const { count, top } = picked(votes, N); watch("Eyes on the TV", "Who did they pick?"); S.hear("drum"); await nap(1300);
      seats.forEach((s, i) => { S.show(i, count[i] ? `${count[i]} vote${count[i] > 1 ? "s" : ""}` : "None", "", top.includes(i) ? s.side : "", { face: s, dim: !count[i] }); }); S.hear("vote"); if (!top.length) quip("split"); else if (top.length > 2) quip("split"); else quip("voted", { n: top.map((i) => seats[i].name).join(" and ") }); await nap(1500); if (!alive()) return;
      seats.forEach((s, i) => { const right = top.includes(votes[i]); S.note(i, votes[i] < 0 ? "No vote" : `Said ${seats[votes[i]].name}`, right ? "hit" : "miss"); if (right) { add(s.side, each[s.side]); S.hop(i); } tell(i, { step: "watch", big: right ? "You read the room!" : "Not this time", text: top.length ? `They picked ${top.map((k) => seats[k].name).join(" and ")}` : "", good: right }); }); S.crowd(now.L, now.R); board(); if (now.L + now.R) S.hear("some"); await nap(3300);
    }
  }
  /* ---------- 4. The Big Push ---------- */
  async function pushRound() {
    await open("The Big Push", "Good answers drag the crowd to your side", "push"); let l = 50; const cap = (v) => Math.max(0, Math.min(100, v)), put = () => { now.L = l; now.R = 100 - l; S.crowd(l, 100 - l); ["L", "R"].forEach((s) => S.score(s, now[s], total[s])); }; put(); await nap(900);
    for (const q of qs.splice(0, PUSHES)) {
      if (!alive()) return; S.question(q.q); S.hang(2, true); seats.forEach((_, i) => S.note(i, "Typing…")); const gone = new Map(), tries = seats.map(() => 0);
      const go = (i, v) => { v = text(v); if (!v) return null; const s = seats[i], a = match(q, v); if (a < 0) { S.note(i, v, "miss"); return { ok: false, text: `${v}. Nope!` }; } if (gone.has(a)) { S.note(i, "Too late!", "miss"); return { ok: false, text: `${v}. Somebody’s had that.` }; } gone.set(a, i); const n = pull(q.a[a].n), was = l; l = cap(l + (s.side === "L" ? n : -n)); put(); S.show(s.side === "L" ? 0 : 1, q.a[a].text, `+${Math.abs(l - was)}`, s.side); S.note(i, q.a[a].text, "hit"); S.hop(i); S.hear("push"); if (n > 6) { S.hear("some"); quip("tug", { a: q.a[a].text, k: n }); } return { ok: true, text: `${q.a[a].text}, +${n}`, n }; };
      let reply = null;
      await gather(TIME.push, { page: () => ({ step: "type", q: q.q, go: "Push!", max: 12, live: true, note: "Go, go, go!" }), local: (got) => S.type("Push!", 12, (v) => { reply = null; got(v); return reply || false; }), bots: (i) => times(cpuSays(q, seats[i].skill, 3), .15, .95),
        take(i, v) { reply = go(i, v); if (reply) tell(i, { step: "fb", ...reply }); tries[i]++; return tries[i] >= 12 || gone.size === q.a.length; } });
      if (!alive()) return; watch("Hold on tight!", "Another one is coming"); await nap(1500);
    }
    total.L += now.L; total.R += now.R; board(); S.hear("score"); await nap(1800);
  }

  const qs = deal("bums", QUESTIONS, SHOUTS + HUNCHES + PUSHES, (x) => x.q); quip("hello"); watch("Welcome to the studio", "Eyes on the TV"); await nap(2600);
  for (const r of [shoutRound, hunchRound, roomRound, pushRound]) { if (!alive()) return; await r(); if (!alive()) return; await nap(300); }
  const best = Math.max(total.L, total.R), won = total.L === total.R ? "" : total.L > total.R ? "L" : "R"; seats.forEach((s) => { s.p.score = total[s.side]; });
  S.question(""); S.clear(); if (won) S.crowd(won === "L" ? 100 : 0, won === "R" ? 100 : 0); else S.crowd(50, 50); S.win(won); S.hear("win"); quip(won ? "win" : "draw", { s: SIDE[won] }); all((i) => ({ step: "watch", big: !won ? "It’s a draw!" : seats[i].side === won ? "Your side wins!" : `${SIDE[won]} wins`, text: `${total.L} to ${total.R}`, good: !won || seats[i].side === won }));
  await S.shout(won ? `${SIDE[won]} wins!` : "It’s a draw!", `${best} seats to ${Math.min(total.L, total.R)}`, 4200); if (!alive()) return;
  window.removeEventListener("gamesroom:leave", over); over(); if (phones) phoneWait("That’s our show. Eyes on the TV.");
  finish(ui.body, game, seats.map((s) => s.p), { lines: [won ? `${SIDE[won]} won, ${total.L} to ${total.R}.` : `A draw, ${total.L} each.`], onAgain: () => play(root, game) });
}
