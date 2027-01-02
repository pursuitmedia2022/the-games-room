// Uphill Battle (Kevin 2026-12-26, a rebuild of his climbing quiz: "it should just be about climbing the mountain. 20 steps... a score based game. More points for answering quickly.
// Deduct points for a wrong answer... dangerous checkpoints along the way, where wrong answers do go back a step. If the leader gets three wrong in a row, they slip down the mountain to
// the back. Also every third turn insert a random skill based test on your phone... where the winner can also move someone they choose back two spots").
// Everybody gets the same question. Right is one step up and 100 points, plus up to 100 more for being quick. Wrong, or no answer, is 50 points off, and one step back on a danger step.
// First to the flag wins the game: 500 points for them, 250 for second place and 100 for third, by height, then points (his numbers). One person on their own plays computer players (lib/rivals.js), and a skill test
// earns up to 100 points. Between questions there is a cut scene of the climbers: lib/slopechat.js. The stage: lib/slopestage.js, the skill tests: lib/hikes.js, the phone: phone/slope.js, the films: lib/slopefilm.js, css/slope.css.
import { h, shuffle, countdown, lifecycle, timerBar, tens } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn, tally } from "../lib/trophies.js";
import { gamePlayers, isParty, collect, phoneWait, party } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { bank } from "../data/questions.js";
import { factsFor } from "../data/facts.js";
import { slopeStage, slopeReady, slopeSfx as sfx, TOP, DANGER } from "../lib/slopestage.js";
import { HIKES, HIKE_MS, READY_MS, hike, warmHike } from "../lib/hikes.js";
import { withRivals, think, knows, slip } from "../lib/rivals.js";
import { musicStart, musicStop } from "../lib/music.js";
import { sceneFor } from "../lib/slopechat.js";
import { playFilm, warm } from "../lib/film.js";
import { ARRIVE_FILM, SUMMIT_FILM, summitFilm } from "../lib/slopefilm.js";

const MS = 16_000, SOLO_MS = 30_000, LAST = 45, PICK_MS = 20_000, PRIZES = [500, 250, 100];
const stop = (s) => (/[.!?]$/.test(s) ? "" : ".");
const mid = (s) => s.replace(/^(A|An|The) (?=[a-z])/, (w) => w.toLowerCase()); // "It was a crocodile"
const steps = (n) => `${n} step${n === 1 ? "" : "s"}`, list = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

// who stands on the trail before the start, where, which side of them their words are, and what they say
const GUIDES = [["ted", 662, 770, "r", "Right? Up you go, one step."], ["phil", 1500, 700, "l", "Wrong? Lose 50 points."], ["chum", 1024, 618, "l", "Wrong at a danger sign? Back a step."],
  ["flo", 757, 476, "r", "Win a skill test, push somebody back."], ["mabel", 1407, 352, "l", "In front? 3 wrong and you’re last."], ["bea", 1361, 168, "l", "First to the flag gets 500!"]];

let filmShown = false; // the intro film plays before the first game only

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("slope");
  const loading = slopeReady(), ui = shell(root, game), film = !filmShown;
  if (film) warm(ARRIVE_FILM);
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["Everyone gets the same question. Right, and you climb one step.", "Quick answers score more. Wrong ones cost you 50 points.", "Steps 5, 9, 13 and 17 are dangerous: get one wrong there and you go back a step.",
      "Leading, and three wrong in a row? You slide down to last place.", "After every third question there’s a skill test on your phone. The winner sends somebody back two steps.", "First of the twenty steps to the flag wins 500 points, then 250 and 100."],
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;

  const players = withRivals(gamePlayers()), remote = isParty(players), me = players[0], last = LAST;
  if (film) musicStop(); else musicStart("mountainpath");
  if (film) {
    filmShown = true; if (remote) phoneWait("Eyes on the TV.");
    await playFilm(ARRIVE_FILM, players); if (!life.alive) return;
    musicStart("mountainpath");
  }
  warm(SUMMIT_FILM);
  players.forEach((p) => { p.step = 0; p.score = 0; p.miss = 0; });
  const all = fresh("q", bank(subject)), byLevel = [1, 2, 3].map((d) => all.filter((q) => q.d === d));
  const high = () => Math.max(...players.map((p) => p.step)), low = () => Math.min(...players.map((p) => p.step));
  const deal = () => { for (const l of [high() < 8 ? 0 : high() < 15 ? 1 : 2, 1, 0, 2]) if (byLevel[l].length) return byLevel[l].shift(); return null; }; // the higher the leader, the harder they get
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "ss", of: TOP, at: p.step, score: p.score, ...msg });
  const gain = (p, n) => { p.score = Math.max(0, p.score + n); };
  let tests = [], no = 0, off = null;
  const nextTest = () => { if (!tests.length) tests = shuffle(Object.keys(HIKES)); return tests.pop(); };

  const bar = timerBar(), set = slopeStage(ui.body, players, bar), { stage } = set;
  window.addEventListener("gamesroom:leave", () => off?.(), { once: true });
  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    let armed = 0;
    function end() { clearTimeout(armed); t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) armed = setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const show = (cls, ...kids) => { const d = h("div", { class: `ss-in ${cls}` }, kids.flat().filter(Boolean)); set.sign.replaceChildren(d); if (d.scrollHeight > d.clientHeight + 4) d.classList.add("tight"); return d; };
  const kick = (t) => h("div", { class: "ss-k" }, t), big = (t) => h("div", { class: "ss-big" }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null);
  const move = () => { const go = set.place(); set.scores(); return go; };

  /* ---------- one question: Map(player id -> { value, ok, left }) ---------- */
  async function ask(q) {
    markSeen("q", q);
    const opts = shuffle([q.a, ...q.w]), local = !remote, ms = local ? SOLO_MS : MS;
    const btns = opts.map((o, i) => { const b = h(local ? "button" : "div", { class: "ss-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q);
    show("ask", text, h("div", { class: "ss-answers" }, btns));
    fit(text, 36, 18); btns.forEach((b) => fit(b.lastChild, 28, 15));
    set.untag(); set.clock(true); sfx("ask");
    const res = new Map();
    const cpu = (p) => (knows(p, .15 + q.d * .15) ? q.a : slip(opts, q.a)), sent = (pid) => { const p = players.find((x) => x.id === pid); if (p) set.tag(p, "in"); sfx("lock"); };
    if (local) {
      let left = 0; const bots = think(players, ms, cpu, { onAnswer: sent, from: .15, to: .6 });
      const value = await new Promise((done) => {
        const t = life.track(countdown(ms, (l) => bar.set((left = l) / ms), () => end(null)));
        const onKey = (e) => { if (e.key.length !== 1) return; const i = Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())); if (btns[i]) { e.preventDefault(); end(opts[i]); } };
        const bye = () => end(null);
        function end(v) { t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(v); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(opts[i]); }));
        btns[0].focus({ preventScroll: true });
      });
      res.set(me.id, { value, ok: value === q.a, left });
      for (const [pid, a] of bots.done()) res.set(pid, { value: a.value, ok: a.value === q.a, left: a.left });
    } else {
      const ans = await collect(players, (p) => ({ kind: "choice", q: q.q, options: opts, skin: "lk-slope", look: "rapid", meta: DANGER.has(p.step) ? `Step ${p.step}. Danger!` : p.step ? `Step ${p.step} of ${TOP}` : "At the bottom" }),
        { ms, bar, cpu, onAnswer: sent });
      players.forEach((p) => { const a = ans.get(p.id); res.set(p.id, { value: a ? a.value : null, ok: !!a && a.value === q.a, left: a ? a.left : 0 }); });
    }
    set.clock(false);
    if (!life.alive) return res;
    players.forEach((p) => tally(p, !!res.get(p.id)?.ok));
    for (const r of res.values()) r.pts = r.ok ? 100 + tens(Math.min(1, r.left / (ms * .9)) * 100) : -50; // the first moments, spent reading, cost nothing
    btns.forEach((b) => { const right = b.dataset.value === q.a; b.classList.add(right ? "correct" : "off"); if (local && !right && res.get(me.id).value === b.dataset.value) b.classList.add("wrong"); });
    players.forEach((p) => set.tag(p, res.get(p.id).ok ? "good" : "bad"));
    sfx([...res.values()].some((r) => r.ok) ? "right" : "wrong");
    await hold(1100);
    return res;
  }

  /* ---------- every third question: a skill test ---------- */
  async function test() {
    const kind = nextTest(), t = HIKES[kind]; warmHike(kind);
    set.untag(); set.turn("Skill test"); sfx("test");
    show("test", kick("After every third question"), big("Skill test!"), line(remote ? "Look at your phone." : "Get your hands ready."), h("div", { class: "ss-big two" }, t.name), line(`${t.rule} The winner sends somebody back two steps.`));
    if (remote) players.forEach((p) => tell(p, { step: "wait", big: "Skill test!", text: `${t.name}. Get ready!` }));
    await hold(remote ? 2600 : 3000); if (!life.alive) return;
    // a computer player gets there more often the better they are, and is seldom as quick as a person who knows how
    const cpu = (p) => (knows(p, .4) ? { s: 420 + Math.round(Math.random() * 330 + p.skill * 120), t: "Nicely done" } : { s: Math.round(Math.random() * 300), t: "A good try" });
    let res;
    if (remote) {
      const ans = await collect(players, () => ({ t: "ss", step: "hike", kind }), { ms: READY_MS + HIKE_MS + 4000, cpu, onAnswer: (pid) => { const p = players.find((x) => x.id === pid); if (p) set.tag(p, "in"); sfx("lock"); } });
      res = players.map((p) => ({ p, s: Number(ans.get(p.id)?.value?.s) || 0, t: String(ans.get(p.id)?.value?.t || "") }));
    } else {
      const r = await new Promise((done) => { off = hike(document.body, kind, { chip: chipEl(me), keys: !matchMedia("(pointer: coarse)").matches || document.documentElement.classList.contains("tv"), feel: { tick: () => sfx("tick"), thunk: () => sfx("thunk"), good: () => sfx("good"), bad: () => sfx("bad") }, done }); window.addEventListener("gamesroom:leave", () => done(null), { once: true }); });
      off?.(); off = null; if (!life.alive || !r) return;
      res = players.map((p) => ({ p, ...(p.cpu ? cpu(p) : r) }));
    }
    if (!life.alive) return;
    set.untag(); res.sort((a, b) => b.s - a.s);
    const best = res[0], won = best.s > 0;
    const targets = players.filter((p) => p !== best.p && p.step > 0).sort((a, b) => b.step - a.step || b.score - a.score);
    if (!won || !targets.length) {
      players.forEach((p) => tell(p, { step: "tested", won: won && p === best.p, who: won ? best.p.name : "", none: true }));
      show("say", kick(t.name), big(won ? `${best.p.name} wins!` : "Nobody did it!"), line(won ? `${best.t}. There’s nobody to send back yet.` : "Everybody stays where they are.")); if (won) sfx("right"); else sfx("wrong");
      await hold(3400, true); return;
    }
    sfx("right"); set.tag(best.p, "good");
    show("say", kick(`${t.name}: ${best.t.toLowerCase()}`), big(`${best.p.name} wins!`), line(`${best.p.name} is choosing who goes back two steps.`));
    const yours = best.p === me && !remote;
    players.forEach((p) => p !== best.p && tell(p, { step: "tested", who: best.p.name }));
    let out = best.p.cpu ? targets[Math.random() < .6 ? 0 : Math.floor(Math.random() * targets.length)] : targets[0];
    if (best.p.cpu) { await hold(2200); if (!life.alive) return; }
    if (yours) { // the same choice, on the sign
      await hold(1500); if (!life.alive) return;
      const btns = targets.map((p) => h("button", { class: "ss-ans", type: "button" }, chipEl(p, "ss-pick"), h("span", { class: "label" }, `${p.name}, step ${p.step}`)));
      show("ask", h("p", { class: "question" }, "Who goes back two steps?"), h("div", { class: "ss-answers" }, btns)); set.clock(true);
      out = await new Promise((done) => {
        const t = life.track(countdown(PICK_MS, (l) => bar.set(l / PICK_MS), () => end(out))), bye = () => end(out);
        function end(p) { t.stop(); bar.set(0); window.removeEventListener("gamesroom:leave", bye); done(p); }
        window.addEventListener("gamesroom:leave", bye); btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(targets[i]); })); btns[0].focus({ preventScroll: true });
      });
      set.clock(false); if (!life.alive) return;
    }
    if (best.p.remote) {
      set.clock(true);
      const got = await collect([best.p], () => ({ t: "ss", step: "pick", list: targets.map((p) => ({ id: p.id, name: p.name, at: p.step, color: p.color, icon: p.icon })) }), { ms: PICK_MS, bar });
      set.clock(false); if (!life.alive) return;
      out = targets.find((p) => p.id === got.get(best.p.id)?.value) || out; // no answer: whoever is highest
    }
    const back = Math.min(2, out.step); out.step -= back; set.tag(out, "bad"); sfx("sent");
    show("say", kick(t.name), big(`Down you go, ${out.name}!`), line(`${best.p.name} sends ${out.name} back ${steps(back)}.`));
    tell(out, { step: "sent", who: best.p.name, back }); tell(best.p, { step: "wait", big: "Done!", text: `${out.name} goes back ${steps(back)}.` });
    await move(); if (!life.alive) return;
    await hold(2200, true); set.untag();
  }

  /** The rules: characters standing up the mountain tell you one each (Kevin 2027-01-03, his go-ahead on the drawing). Nothing starts until somebody says so, here or on a phone (Kevin 2026-12-27: "pause here, you have to hit lets go"). */
  function rules() {
    const go = h("button", { type: "button", class: "ss-go" }, "Let’s go!");
    show("rules", big("First to the top wins"), line("No pushing. Actually, push."), go);
    const crowd = h("div", { class: "ss-guides" }, GUIDES.map(([who, x, y, side, text], i) => h("div", { class: `ss-guide ${side}`, style: { left: `${x}px`, top: `${y}px`, "--i": i } }, h("img", { src: `/img/chips/${who}-${i + 1}.webp`, alt: "" }), h("p", {}, text))));
    stage.append(crowd);
    return new Promise((done) => {
      let over = false, pressed = null; const until = new Promise((r) => { pressed = r; });
      const key = (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) { e.preventDefault(); end(); } };
      const leave = () => end();
      function end() {
        if (over) return; over = true; crowd.remove(); window.removeEventListener("gamesroom:leave", leave); window.removeEventListener("keydown", key); go.disabled = true; pressed(); if (life.alive) sfx("good");
        setTimeout(() => { if (life.alive) players.forEach((p) => tell(p, { step: "wait", big: "Get ready", text: "Here comes the first question." })); done(); }, 350);
      }
      window.addEventListener("gamesroom:leave", leave); window.addEventListener("keydown", key); go.onclick = (e) => { e.stopPropagation(); end(); };
      go.focus({ preventScroll: true });
      if (remote) collect(players, () => ({ t: "ss", step: "go" }), { until, onAnswer: end });
    });
  }

  /* ---------- the climb ---------- */
  let winner = null, scene = sceneFor(players); // the next cut scene, fetched ahead of time (lib/slopechat.js)
  await rules(); if (!life.alive) return;

  while (life.alive && !winner && no < last) {
    const q = deal(); if (!q) break;
    no++; set.turn(no === last ? "Last question" : `Question ${no}`);
    const res = await ask(q); if (!life.alive) return;
    const good = players.filter((p) => res.get(p.id).ok), bad = players.filter((p) => !res.get(p.id).ok), top = high(), bottom = low();
    const there = good.filter((p) => p.step === TOP - 1).sort((a, b) => res.get(b.id).left - res.get(a.id).left); // the quickest first
    winner = there[0] || null;
    const said = new Map(); // what each phone hears
    good.forEach((p) => { p.miss = 0; gain(p, res.get(p.id).pts); if (!there.includes(p) || p === winner) { p.step++; said.set(p, { step: "up", pts: res.get(p.id).pts }); } else said.set(p, { step: "late", who: winner.name }); });
    let slid = null; const slipped = [];
    bad.forEach((p) => {
      const before = p.score, none = res.get(p.id).value === null; gain(p, -50); p.miss++;
      const pts = p.score - before;
      if (p.miss >= 3 && p.step === top && p.step > bottom) { slid = p; p.miss = 0; said.set(p, { step: "slide", pts, a: q.a, none }); }
      else if (DANGER.has(p.step)) { p.step--; slipped.push(p); said.set(p, { step: "slip", pts, a: q.a, none }); }
      else said.set(p, { step: "stay", pts, a: q.a, none });
    });
    if (slid) slid.step = Math.min(...players.filter((p) => p !== slid).map((p) => p.step)); // level with whoever is last by now
    for (const p of players) if (p !== winner) tell(p, said.get(p));
    if (good.length) sfx("climb"); if (slid) sfx("slide"); else if (slipped.length) sfx("slip");
    const it = `It was ${mid(q.a)}${stop(q.a)}`, fact = line(factsFor(q.key || q.q, q.why)[0], "ss-fact");
    if (!winner) {
      if (slid) show("say", kick(it), big(`${slid.name} slides!`), line("Three wrong in a row, all the way down to last place."), fact);
      else show("say", kick(it), big(!bad.length ? "Everybody climbs!" : !good.length ? "Nobody got it!" : good.length === 1 ? `${good[0].name} climbs!` : `${good.length} climb!`), slipped.length ? line(`${list(slipped.map((p) => p.name))} ${slipped.length > 1 ? "slip" : "slips"} back a step.`) : null, fact);
    }
    await move(); if (!life.alive) return;
    if (winner) break;
    await hold(fact ? 4600 : 2800, true); if (!life.alive) return;
    if (no % 3 === 0 && no < last) { await test(); if (!life.alive) return; }
    if (no % 3 === 1) { const s = scene; scene = null; set.untag(); await s.play(stage); if (!life.alive) return; } // after the first question and the one after every skill test: a cut scene from somewhere on the way up
    else if (no % 3 === 0) { scene = sceneFor(players); }
  }
  scene?.drop();
  if (!life.alive) return;

  /* ---------- the flag, or out of questions ---------- */
  const order = players.slice().sort((a, b) => (b === winner) - (a === winner) || b.step - a.step || b.score - a.score), flag = winner; // by height, then points
  if (!winner && order[0].step > 0) winner = order[0];
  const prizes = order.slice(0, 3).filter((p) => p === winner || p.step > 0).map((p, i) => [p, PRIZES[i]]);
  set.untag(); set.turn("");
  if (winner) set.win(winner); sfx(winner ? "flag" : "lose");
  show("say final", kick(flag ? `Question ${no}` : "Out of questions"), big(winner ? `${winner.name} wins!` : "Nobody wins!"),
    line(flag ? "First to the flag." : winner ? `Highest on the mountain, on step ${winner.step}.` : "Nobody left the bottom."),
    prizes.length ? h("ol", { class: "ss-prizes" }, prizes.map(([p, n]) => h("li", {}, h("span", {}, p.name), h("b", {}, `+${n}`)))) : null);
  await hold(900); if (!life.alive) return;
  prizes.forEach(([p, n]) => gain(p, n)); set.scores();
  players.forEach((p) => tell(p, p === winner ? { step: "won", flag: !!flag } : { step: "over", who: winner ? winner.name : "The mountain", pts: prizes.find(([x]) => x === p)?.[1] || 0 }));
  await hold(4800, true); if (!life.alive) return;
  set.stop();
  if (winner) { await playFilm(summitFilm(winner), players); if (!life.alive) return; }
  if (winner && flag) earn("peak", winner);
  finish(ui.body, game, players, {
    lines: [winner ? (flag ? `${winner.name} reached the flag in ${no} questions.` : `${winner.name} got highest, on step ${winner.step}.`) : "Nobody left the bottom."],
    onAgain: () => play(root, game), end: { winners: winner ? [winner] : [] },
  });
}
