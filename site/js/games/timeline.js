// Timeline: You Broke History (Kevin 2026-12-25). Everybody is in 2560 BC, twelve stops from home, and the light at the end of the
// tunnel is today. Each round: four moments from history, put them in order, oldest first. All four right takes you two stops, two right one stop, one right holds your place,
// none and you slip back one (Kevin 2026-12-25: a stop for every right one was "too fast", four good rounds and it was over). The last jump, out of 1989, takes a perfect round. First one home wins (a tie is a tie); after twelve rounds, whoever is
// closest. Solo: the same twelve rounds to get home in. The stage is drawn at 1600 x 900 and scaled to the screen (css/timeline.css); the scenery is lib/tunnel.js.
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { musicStart, themeSong } from "../lib/music.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, party, collect, phoneWait } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { playFilm, warm } from "../lib/film.js";
import { PAST_FILM, HOME_FILM } from "../lib/tlfilm.js";
import { EVENTS, fmtYear } from "../data/timeline.js";
import { tunnel, tunnelReady, tunnelSfx as sfx, STOPS, HOME } from "../lib/tunnel.js";
import { brief } from "../lib/brief.js";

const ROUNDS = 12, MS = 45_000, LAST = HOME - 1;
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const COUNT = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"], cap = (t) => t[0].toUpperCase() + t.slice(1);
const year = (y) => (y > 0 && y < 1000 ? `AD ${y}` : fmtYear(y));
/** Stops moved for how many were in the right place (three is impossible). */
const STEP = [-1, 0, 1, 1, 2];
const togo = (n) => `${n} ${n === 1 ? "stop" : "stops"} from home`;

function drawFour(pool) {
  // The first four events in the pool (freshest first) whose years are at least 3 apart, so it's fair.
  const four = [];
  for (const e of pool) {
    if (four.every((x) => Math.abs(x.y - e.y) >= 3)) four.push(e);
    if (four.length === 4) return shuffle(four);
  }
  return shuffle(pool).slice(0, 4);
}

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the pyramids

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("time"); // the lobby keeps its usual look (Kevin 2026-12-25)
  const loading = tunnelReady(), ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(PAST_FILM);
  // When the intro film is about to play, the start screen has the background tune and leaves the song to the film, so nobody hears it twice in a row.
  themeSong(film ? "timeline" : "backtotoday", "timeline");
  await intro(ui.body, game, {
    rules: ["You broke history, and now you’re stuck in 2560 BC, twelve stops from home.", "Each round, put four moments from history in order, oldest first. Then pull the lever.",
      "All four in the right place takes you two stops closer to today, and two takes you one. One right holds your place, and none slips you back.", "The last jump, out of 1989, takes a perfect round.",
      "First one home wins. If nobody’s home after twelve rounds, the closest wins.", "On your own, you have twelve rounds to get home."],
  });
  if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // before the film: the lounge music plays for as long as a lobby is on the page
  lookFelt("past");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV, and don’t touch anything.");
    await playFilm(PAST_FILM, gamePlayers());
    if (!life.alive) return;
  }
  musicStart("timeline"); // the Cashier takes over from it at the end
  await brief(game); if (!life.alive) return;
  await loading;
  if (!life.alive) return;

  const players = gamePlayers(), remote = isParty(players), solo = players.length === 1, me = players[0];
  players.forEach((p) => { p.score = 0; p.stop = 0; p.perfect = 0; });
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "tl", ...msg });
  let pool = fresh("time", EVENTS, (e) => e.e);

  /* ---------- the stage ---------- */
  const bar = timerBar(), world = tunnel(players, solo), box = h("div", { class: "tl-box", "aria-live": "polite" });
  const stage = h("div", { class: "tl-stage", id: "tl" }, world.el, h("div", { class: "tl-shade" }), box);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    stage.classList.toggle("tall", !lp && w < innerHeight * .8); // a phone held upright: the question goes above the line, and big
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
  const show = (cls, ...kids) => { const d = h("div", { class: `tl-in ${cls}` }, kids.flat().filter(Boolean)); box.replaceChildren(d); return d; };
  const kick = (t) => h("div", { class: "tl-k" }, t), line = (t) => (t ? h("p", {}, t) : null);
  const big = (t) => h("div", { class: "tl-big" }, t);
  const say = (title, text, cls = "") => { const d = show(`say ${cls}`, big(title), line(text)); fit(d.firstChild, cls ? 74 : 52, 34); return d; };

  /* ---------- one question ---------- */
  /** Resolves with Map(player id -> the four events in the order they chose, or []). */
  async function ask(four, r) {
    const picked = [], ready = new Set();
    const tiles = four.map((ev, n) => h(remote ? "div" : "button", { class: "tl-tile", type: remote ? null : "button" }, answerChip(n, "key"), h("span", { class: "label" }, ev.e), h("b", { class: "tl-n" })));
    const lock = remote ? null : h("button", { class: "tl-lever", type: "button", disabled: true }, "Pull the lever");
    show("ask", kick(`Round ${r + 1} of ${ROUNDS} · ${remote ? "Oldest first, on your phone" : "Pick them oldest first"}`), h("p", { class: "tl-big question" }, "Which came first?"), h("div", { class: "tl-tiles" }, tiles), lock);
    tiles.forEach((t) => fit(t.querySelector(".label"), 18, 13)); sfx("ask");
    const orders = new Map();
    if (remote) {
      const ans = await collect(players, (p) => ({ kind: "order", look: "past", skin: "lk-past", q: "Oldest first", meta: `You’re stuck in ${STOPS[p.stop]} · ${togo(HOME - p.stop)}`, items: four.map((e) => e.e) }),
        { ms: MS, bar, onAnswer: (pid) => { const p = players.find((x) => x.id === pid); ready.add(pid); world.tag(p, "Ready", "ready"); sfx("lever"); } });
      for (const p of players) { const a = ans.get(p.id)?.value; orders.set(p.id, Array.isArray(a) && a.length === 4 && new Set(a).size === 4 && a.every((k) => four[k]) ? a.map((k) => four[k]) : []); }
      return orders;
    }
    await new Promise((done) => {
      const t = life.track(countdown(MS, (l) => bar.set(l / MS), end));
      const paint = () => { tiles.forEach((el, n) => { const at = picked.indexOf(n); el.classList.toggle("placed", at >= 0); el.querySelector(".tl-n").textContent = at >= 0 ? at + 1 : ""; }); lock.disabled = picked.length !== 4; };
      const pick = (n) => { const at = picked.indexOf(n); if (at >= 0) { picked.splice(at, 1); sfx("unpick"); } else { picked.push(n); sfx("pick"); } if (picked.length === 3 && at < 0) picked.push([0, 1, 2, 3].find((x) => !picked.includes(x))); paint(); if (picked.length === 4) lock.focus({ preventScroll: true }); };
      const key = (e) => { const n = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase()); if (n >= 0 && e.key.length === 1) { e.preventDefault(); pick(n); } };
      function end() { t.stop(); window.removeEventListener("keydown", key); window.removeEventListener("gamesroom:leave", end); tiles.forEach((el) => { el.disabled = true; }); lock.disabled = true; done(); }
      window.addEventListener("gamesroom:leave", end); window.addEventListener("keydown", key);
      tiles.forEach((el, n) => { el.onclick = (e) => { e.stopPropagation(); pick(n); }; }); lock.onclick = (e) => { e.stopPropagation(); sfx("lever"); end(); };
    });
    orders.set(me.id, picked.length === 4 ? picked.map((n) => four[n]) : []);
    return orders;
  }

  /* ---------- the game ---------- */
  world.seat(); ui.hud("Round", `1 of ${ROUNDS}`); sfx("start");
  say("You broke history", solo ? "It’s 2560 BC, and everything’s out of order. Put it back to get home, twelve stops away." : "It’s 2560 BC, and everything’s out of order. Put it back, and the first one home to today wins.");
  players.forEach((p) => tell(p, { step: "wait", big: "Hold on tight", text: "You’re stuck in 2560 BC, twelve stops from home." }));
  await hold(4600, true); // the curtain is still opening for the first second or so

  let quiet = 0, round = 0, home = [];
  for (let r = 0; r < ROUNDS && life.alive; r++) {
    round = r + 1; ui.hud("Round", `${round} of ${ROUNDS}`); world.clear(); world.names(true);
    if (pool.length < 4) pool = fresh("time", EVENTS, (e) => e.e);
    const four = drawFour(pool), truth = four.slice().sort((a, b) => a.y - b.y);
    markSeen("time", four, (e) => e.e); pool = pool.filter((e) => !four.includes(e));
    const orders = await ask(four, r); if (!life.alive) return;
    quiet = [...orders.values()].every((o) => !o.length) ? quiet + 1 : 0;

    // the right order
    const got = new Map(players.map((p) => [p.id, orders.get(p.id).filter((e, k) => truth[k] === e).length])), mine = orders.get(me.id);
    const from = new Map(players.map((p) => [p.id, p.stop])), full = players.filter((p) => got.get(p.id) === 4), none = players.filter((p) => !got.get(p.id));
    const list = show("sorted", kick("Oldest to newest"), h("div", { class: "tl-list" }, truth.map((ev, k) => h("div", { class: `tl-tile ${solo && mine.length ? (mine[k] === ev ? "good" : "bad") : ""}`, style: { "--i": k } }, h("b", { class: "tl-y" }, year(ev.y)), h("span", { class: "label" }, ev.e), solo && mine.length ? h("i", { "aria-label": mine[k] === ev ? "Right" : "Wrong" }, mine[k] === ev ? "✓" : "✗") : null))));
    list.querySelectorAll(".label").forEach((l) => fit(l, 19, 13)); sfx("sort");
    players.forEach((p) => { const n = got.get(p.id); world.tag(p, n === 4 ? "Perfect" : n ? `${n} right` : "None right", n === 4 ? "good" : n ? "" : "bad"); });
    setTimeout(() => life.alive && sfx(full.length ? "perfect" : solo && none.length ? "wrong" : "right"), 500);
    await hold(solo ? 4200 : 5000, true); if (!life.alive) return;

    // and off they go
    players.forEach((p) => { const n = got.get(p.id); if (n === 4) p.perfect++; p.stop = n === 4 && p.stop === LAST ? HOME : Math.max(0, Math.min(LAST, p.stop + STEP[n])); p.score = p.stop >= HOME ? 1000 + 100 * (ROUNDS - round) : p.stop * 50; });
    home = players.filter((p) => p.stop >= HOME);
    world.clear(); world.names(false);
    const ms = world.seat(from), lead = Math.max(...players.map((p) => p.stop)), first = players.filter((p) => p.stop === lead), brink = players.filter((p) => p.stop === LAST && from.get(p.id) !== LAST), stay = players.filter((p) => p.stop === LAST && from.get(p.id) === LAST), slid = players.filter((p) => p.stop < from.get(p.id));
    const list3 = (l) => (l.length > 3 ? `${cap(COUNT[l.length])} players` : names(l.map((p) => p.name)));
    let title, text;
    if (solo) {
      const n = me.stop - from.get(me.id), left = HOME - me.stop;
      title = home.length ? "You’re going home" : brink.length ? "One stop from home" : n > 0 ? `${cap(COUNT[n])} ${n === 1 ? "stop" : "stops"} closer` : stay.length ? "So close" : n < 0 ? "Back one stop" : me.stop ? `Still in ${STOPS[me.stop]}` : "Still at the pyramids";
      text = home.length ? "A perfect round, right when you needed it." : me.stop === LAST ? "You can see the light. The last jump takes a perfect round." : `You’re in ${STOPS[me.stop]}, ${COUNT[left]} stops from home${round < ROUNDS ? `, with ${COUNT[ROUNDS - round]} ${ROUNDS - round === 1 ? "round" : "rounds"} left` : ""}.`;
    } else {
      title = home.length ? `${names(home.map((p) => p.name))} ${home.length > 1 ? "are" : "is"} going home` : brink.length ? (brink.length > 2 ? `${cap(COUNT[brink.length])} players are one stop from home` : brink.length > 1 ? `${names(brink.map((p) => p.name))} are one stop from home` : `${brink[0].name}’s one stop from home`)
        : !lead ? "Nobody’s going anywhere" : full.length && full.length < 3 ? `A perfect round for ${names(full.map((p) => p.name))}` : first.length === 1 ? `${first[0].name}’s out in front` : first.length < 3 ? `${names(first.map((p) => p.name))} lead the way` : `It’s close in ${STOPS[lead]}`;
      text = [home.length ? "" : brink.length || stay.length ? "The last jump takes a perfect round." : full.length ? "A perfect round is worth two stops." : lead ? `The front is in ${STOPS[lead]}, ${COUNT[HOME - lead]} stops from home.` : "", slid.length ? `${list3(slid)} got nothing right and slipped back one.` : none.length && !lead ? "Not one in the right place." : ""].filter(Boolean).join(" ");
    }
    say(title, text);
    players.forEach((p) => tell(p, { step: "res", got: got.get(p.id), late: !orders.get(p.id).length, from: STOPS[from.get(p.id)], now: STOPS[p.stop] || "today", back: p.stop < from.get(p.id), same: p.stop === from.get(p.id), left: HOME - p.stop, truth: truth.map((e) => [year(e.y), e.e]) }));
    await hold(ms + 250); if (!life.alive) return;
    if (home.length) break;
    world.names(true); if (brink.length) sfx("close");
    if (quiet >= 3) break; // everybody has wandered off
    await hold(3800, true);
  }
  if (!life.alive) return;

  /* ---------- home, or not ---------- */
  const best = Math.max(...players.map((p) => p.stop)), won = home.length ? home : solo || !best ? [] : players.filter((p) => p.stop === best), who = names(won.map((p) => p.name));
  world.clear();
  if (home.length) {
    world.home(); stage.classList.add("home"); sfx("home");
    stage.append(h("div", { class: `tl-heroes n${Math.min(home.length, 5)}` }, home.map((p) => h("div", { class: "tl-hero" }, chipEl(p, "tl-chip"), h("b", {}, solo ? "Today" : p.name)))));
    say(solo ? "You’re home" : `${who} ${home.length > 1 ? "are" : "is"} home`, solo ? `Out of the past in ${COUNT[round]} rounds, with history back in one piece.` : `Out of the past in ${COUNT[round]} rounds, with history back in one piece. ${players.length > home.length ? "Everyone else is still back there." : "Nobody left behind."}`, "final");
  } else { sfx("stuck"); say(solo ? `Stuck in ${STOPS[me.stop]}` : won.length ? `${who} got closest` : "Stuck at the pyramids", solo ? "That’s twelve rounds. You’ll have to make a life here." : won.length ? `Nobody made it all the way, but ${STOPS[best]} is the nearest to home.` : "Nobody got anywhere at all."); }
  players.forEach((p) => tell(p, { step: home.includes(p) ? "home" : won.includes(p) ? "closest" : "over", now: STOPS[p.stop] || "today", left: HOME - p.stop, who, many: won.length > 1, some: !!home.length }));
  if (home.length) warm(HOME_FILM);
  await hold(home.length ? 2600 : 4600, true); if (!life.alive) return;
  if (home.length) { // the homecoming, with whoever made it in the museum and everybody else in the painting
    await playFilm(HOME_FILM, players.map((p) => ({ color: p.color, icon: p.icon, name: solo ? "" : p.name, home: home.includes(p) })));
    if (!life.alive) return;
  }
  window.removeEventListener("resize", place);
  finish(ui.body, game, players, {
    lines: solo ? [home.length ? `Home in ${round} rounds.` : `You got as far as ${STOPS[me.stop]}, ${togo(HOME - me.stop)}.`] : [home.length ? `${who} got home in ${round} rounds.` : won.length ? `${who} got as far as ${STOPS[best]}.` : "Nobody got out of 2560 BC."],
    end: { winners: won, title: home.length || !won.length ? "" : `${solo ? "You" : who} got closest to home` },
    onAgain: () => play(root, game),
  });
}
