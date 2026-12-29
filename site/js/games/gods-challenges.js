// The gods' challenges in Sum of the Gods (Kevin 2026-12-26: "face to face with the gods themselves or something with challenges", then "A the gods challenges I like").
// Three gods step up in turn and everybody plays at the same time. There are twelve challenges, drawn afresh each game (lib/sums.js drawGame); eight of them are in gods-trials.js. In here:
//   Hercules' Gym: load the bar to an exact weight, three lifts. Athena's Riddles: the missing number, five times. Poseidon's Flood: quick sums to climb out of the water.
//   Aphrodite's Matchmaking: one board of hearts for everybody, and the first to join two that make 100 gets the points.
// G is what games/sum-of-the-gods.js hands over: the players, the stage and its helpers. The sums are in lib/sums.js, the controls in lib/sumpad.js, the phones in phone/sumgods.js.
import { h, countdown } from "../lib/util.js";
import { collect, party } from "../lib/party.js";
import { PIX, godsSfx as sfx } from "../lib/gods.js";
import { PLATES, weigh, liftFor, riddleFor, floodSums, couples, work } from "../lib/sums.js";
import { think, knows } from "../lib/rivals.js";
import { keyPad, platePad, plateEl, heartPad } from "../lib/sumpad.js";
import { earn } from "../lib/trophies.js";
import { moreTrials } from "./gods-trials.js";

const beat = (p) => { p.hits++; }; // a turn won. Whoever has the most when a challenge ends came out on top of it

const LIFTS = 3, RIDDLES = 4, LIFT_MS = 30_000, RIDDLE_MS = 25_000, FLOOD_MS = 45_000, HEARTS_MS = 50_000, DRY = 5; // DRY: right answers it takes to stay out of the water
const PTS = 100, FIRST = 50, EACH = 20, COUPLE = 50; // a perfect lift or riddle; extra for the first of them; each quick sum in the flood; a couple
const one = (l) => l[Math.floor(Math.random() * l.length)], couple = (n) => `${n} couple${n === 1 ? "" : "s"}`;

/** What the gods say, in speech bubbles. */
const SAYS = {
  hercules: { hello: "I once lifted the sky.\nThen I lifted with my back.", ask: (n) => one([`Exactly ${n} kilos, please.\nMy wrists are delicate.`, `${n} kilos. Not one more.\nI bruise.`, `Make it ${n}. My physio\nis very strict.`, `${n} kilos, please.\nI’ve had a big lunch.`]), good: ["Easy. Don’t look at\nmy trembling legs.", "Light as a feather.\nA very heavy feather.", "Did everybody see that?\nEverybody?"], bad: ["That’s the wrong weight.\nI felt it in my toe.", "I’ve pulled something.\nPossibly everything.", "My mum loads it\nbetter than that."], bye: "Same time tomorrow?\nI’ll bring the towels." },
  athena: { hello: "The owl wrote these.\nHe’s a bit smug about it.", ask: () => one(["The owl got this one\nin two seconds.", "Take your time.\nThe owl didn’t need to.", "It’s a pattern,\nnot a guess. Usually.", "Even Hercules got this.\nEventually.", "The owl is rolling his eyes.\nAll the way round."]), good: ["Correct.\nThe owl is furious.", "Very good. I’ll tell\nthe owl to pack.", "Oh. Clever.\nI wasn’t ready for that."], bad: ["No. The owl is laughing.\nIt’s horrible.", "Not quite.\nPlease don’t tell the owl.", "A brave answer.\nWrong, but brave."], bye: "That was nearly wisdom.\nWell done." },
  poseidon: { hello: "I’m not flooding.\nI’m redecorating.", ask: ["Is it damp in here,\nor is it me?", "Can everybody swim?\nI should have asked.", "Who left the tap on?\nMe. It was me."], good: ["Everybody’s dry?\nI’ve gone off this game."], bad: ["Lovely. Very moist.\nVery me."], some: "You missed a bit.\nSo did I." },
  aphrodite: { hello: "Every number has\na perfect match.", ask: (n) => `${n} is lonely.\nFind it someone nice.`, good: (a, b) => one([`${a} and ${b}!\nI’ll need a hat.`, `${a} and ${b}?\nI gave it a week.`, `Look at ${a} and ${b}.\nGet a room, you two.`, `${a} and ${b}, forever!\nOr until Thursday.`]), bad: (a, b) => one([`${a} and ${b}?\nThey’d never last.`, `${a} and ${b}? It’s like\nme and my first husband.`, `Not ${a} and ${b}.\nThink of the children.`]), bye: "I always cry at sums." },
};

export async function challenges(G, picks) {
  const { life, ui, bar, stage, mid, low, players, remote, me, tell, tellAll, tag, clearTags, move, heights, flood, hold, local, under, news, waitFor, byId, names } = G;
  const at = () => life.alive;
  let who = "", face = null, bubble = null, chatter = 0;
  const say = (t) => { if (!bubble || !t) return; bubble.textContent = t; bubble.classList.remove("on"); void bubble.offsetWidth; bubble.classList.add("on"); };
  const act = (cls) => { face.classList.remove("lift", "flop", "hop"); void face.offsetWidth; face.classList.add(cls); };
  const slab = (cls, ...l) => under(`trial ${cls}`, h("div", { class: "sg-slab" }, h("div", { class: "sg-in" }, l.flat())));
  const big = (t) => h("div", { class: "sg-line" }, t), gold = (n) => h("em", {}, n);
  /** On the TV: the question stands on a slab beside the god, because the controls are underneath. */
  const side = (...l) => { let s = mid.querySelector(".sg-side"); if (!s) mid.append(s = h("div", { class: "sg-slab sg-side" }, h("div", { class: "sg-in" }))); s.firstChild.replaceChildren(...l); };
  const did = (p, ok, t, text, by) => tell(p, { step: "did", ok, big: t, text, by });

  /** Points for everybody who was right, and a bit extra for the first of them. order: who answered when. */
  const pay = (res, order) => { const first = order.map((id) => res.find((r) => r.p.id === id)).find((r) => r?.ok); res.forEach((r) => { r.by = r.ok ? PTS + (r === first ? FIRST : 0) : 0; r.extra = r === first ? ` You were first: ${FIRST} extra.` : ""; }); return first ? h("p", {}, `${/^Player \d$/.test(first.p.name) ? first.p.name : first.p.name.trim().split(/\s+/)[0]} was first: +${FIRST}.`) : null; };
  /** The next god steps up and explains the challenge. */
  async function meet(god, name, rule, phone, hello = SAYS[god].hello) {
    who = god; ui.clearHud(); ui.hud("Challenge", `${G.trialNo} of ${picks.length}`); heights(); clearTags(); clearTimeout(chatter);
    face = h("div", { class: `sg-giant ${god}` }, h("img", { src: `${PIX}big-${god}.webp`, alt: "", draggable: "false" })); bubble = h("div", { class: "sg-bubble" });
    mid.replaceChildren(h("div", { class: "sg-named" }, name), face, bubble); stage.dataset.god = god; slab("rule", h("p", {}, rule)); say(hello); sfx("title");
    tellAll({ step: "wait", face: god, big: name, text: phone }); await hold(6500, true);
  }

  /* ---------- Hercules' Gym ---------- */
  async function gym() {
    await meet("hercules", "Hercules’ Gym", `Load his bar to the exact weight he asks for. A perfect lift is ${PTS} points, and the first gets ${FIRST} extra.`, "Tap the plates that make his weight.");
    const barbell = h("div", { class: "sg-barbell" }, h("i")), used = new Set(); face.append(barbell);
    /** The biggest plates go on first, one each side in turn, so it always looks nearly level. */
    const load = (on) => { barbell.querySelectorAll(".sg-disc").forEach((d) => d.remove()); const n = [0, 0]; on.slice().sort((a, b) => a - b).forEach((i, k) => { const s = k % 2; barbell.append(h("b", { class: "sg-disc", "data-i": i, style: { [s ? "right" : "left"]: `${n[s]++ * 42 - 16}px`, height: `${72 + PLATES[i] * 2.6}px` } }, PLATES[i])); }); };
    for (let t = 0; t < LIFTS && at(); t++) {
      const { target, on } = liftFor(t, used), got = new Map(), order = [], sent = (pid) => { order.push(pid); waitFor(byId(pid)); }, cpu = (p) => { if (knows(p, .3 + t * .2)) return on; for (;;) { const l = PLATES.map((_, i) => i).filter(() => Math.random() < .4); if (l.length && weigh(l) !== target) return l; } }; clearTags(); load([]); face.classList.remove("lift", "flop"); say(SAYS.hercules.ask(target)); sfx("ask"); ui.hud("Lift", `${t + 1} of ${LIFTS}`);
      if (remote) {
        slab("rack", big(["Load the bar to exactly ", gold(target)]), h("div", { class: "sg-plates" }, PLATES.map((_, i) => plateEl(i))));
        const ans = await collect(players, () => ({ look: "sglift", skin: "lk-olympus", target, turn: t + 1, of: LIFTS }), { ms: LIFT_MS, bar, cpu, onAnswer: sent }); players.forEach((p) => got.set(p.id, ans.get(p.id)?.value));
      } else {
        let pad; const bots = think(players, LIFT_MS, cpu, { onAnswer: sent, from: .3, to: .9 }), list = h("p", { class: "sg-onbar" }, "Nothing on the bar"), v = await local(LIFT_MS * 1.5, (end) => {
          pad = platePad({ sound: sfx, onGo: end, onChange: (l) => { load(l); list.textContent = l.map((i) => PLATES[i]).join(" + ") || "Nothing on the bar"; } });
          side(big("Load exactly"), h("div", { class: "sg-want" }, target), list); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true });
        }, () => pad.on()); pad.stop(); got.set(me.id, v); order.push(me.id); for (const [pid, a] of bots.done()) got.set(pid, a.value);
      }
      if (!at()) return; bar.set(0); clearTags();
      const res = players.map((p) => { const w = weigh(got.get(p.id)); return { p, w, on: got.get(p.id), ok: w === target }; }), good = res.filter((r) => r.ok), show = good[0] || (!remote && res[0].w ? res[0] : { on }), quick = pay(res, order);
      load(show.on); act(good.length ? "lift" : "flop"); sfx(good.length ? "lift" : "drop"); say(one(good.length ? SAYS.hercules.good : SAYS.hercules.bad));
      res.forEach((r) => tag(r.p, r.w === null ? "Nothing" : `${r.w} kg`, r.ok ? "good" : "bad"));
      const sum = `${(good[0]?.on || on).slice().sort((a, b) => a - b).map((i) => PLATES[i]).join(" + ")} = ${target}`;
      if (!remote) side(big(res[0].ok ? "Perfect lift!" : res[0].w ? "Wrong weight!" : "Too slow!"), h("p", { class: "sg-onbar" }, sum));
      news(good.length === players.length ? "Everybody’s spot on!" : good.length ? `${good.length > 3 ? `${good.length} of you` : names(good.map((r) => r.p.name))} got it!` : "Nobody got it!", h("p", { class: "sum" }, sum), quick);
      await hold(900); if (!at()) return; good.forEach((r) => { move(r.p, r.by); beat(r.p); }); heights();
      res.forEach((r) => did(r.p, r.ok, r.ok ? "Perfect lift!" : r.w === null ? "Too slow!" : "Wrong weight!", r.ok || r.w === null ? sum + (r.extra && `.${r.extra}`) : `You loaded ${r.w}. ${sum}`, r.by));
      await hold(4200, true); if (t < LIFTS - 1) await G.after(res, order);
    }
  }

  /* ---------- Athena's Riddles ---------- */
  async function riddles() {
    await meet("athena", "Athena’s Riddles", `Find the number that comes next. A right answer is ${PTS} points, and the first gets ${FIRST} extra.`, "Work out which number comes next.");
    const stone = (n, c = "") => h("div", { class: `sg-stone ${c}` }, n);
    for (let t = 0; t < RIDDLES && at(); t++) {
      const { row, a, how } = riddleFor(t), got = new Map(), order = [], sent = (pid) => { order.push(pid); waitFor(byId(pid)); }, cpu = (p) => (knows(p, .1 + t * .2) ? a : a + one([-2, -1, 1, 2, 3])); clearTags(); say(SAYS.athena.ask()); sfx("ask"); ui.hud("Riddle", `${t + 1} of ${RIDDLES}`);
      if (remote) {
        slab("stones", row.map((n) => stone(n)), stone("?", "q")); const ans = await collect(players, () => ({ look: "sgsum", skin: "lk-olympus", head: "What comes next?", sum: `${row.join(", ")}, ?`, long: true }), { ms: RIDDLE_MS, bar, cpu, onAnswer: sent }); players.forEach((p) => got.set(p.id, ans.get(p.id)?.value ?? null));
      } else {
        let pad; const bots = think(players, RIDDLE_MS, cpu, { onAnswer: sent, from: .3, to: .9 }), v = await local(RIDDLE_MS * 1.3, (end) => { pad = keyPad({ sound: sfx, onGo: end }); side(big("What comes next?"), h("div", { class: "sg-seq" }, `${row.join(", ")}, `, pad.out)); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true }); }, () => pad.value()); pad.stop(); got.set(me.id, v); order.push(me.id); for (const [pid, a] of bots.done()) got.set(pid, a.value);
      }
      if (!at()) return; bar.set(0); clearTags();
      const res = players.map((p) => ({ p, v: got.get(p.id), ok: got.get(p.id) === a })), good = res.filter((r) => r.ok), quick = pay(res, order);
      act(good.length ? "hop" : "flop"); sfx(good.length ? "right" : "none"); say(one(good.length ? SAYS.athena.good : SAYS.athena.bad)); res.forEach((r) => tag(r.p, r.v === null ? "Nothing" : r.v.toLocaleString("en-AU"), r.ok ? "good" : "bad"));
      if (remote) slab("stones", row.map((n) => stone(n)), stone(a, "q"), h("p", {}, how, quick ? ` ${quick.textContent}` : "")); else { side(big(res[0].ok ? "Right!" : `It was ${a}!`), h("div", { class: "sg-seq" }, `${row.join(", ")}, `, gold(a)), h("p", {}, how)); news(good.length === players.length ? "The owl is impressed!" : good.length ? `${names(good.map((r) => r.p.name))} got it!` : "The owl saw that coming!", h("p", { class: "sum" }, how), quick); }
      await hold(900); if (!at()) return; good.forEach((r) => { move(r.p, r.by); beat(r.p); }); heights();
      res.forEach((r) => did(r.p, r.ok, r.ok ? "Right!" : r.v === null ? "Too slow!" : "Not quite!", `${row.join(", ")}, ${a}. ${how}${r.extra}`, r.by)); await hold(4600, true); if (t < RIDDLES - 1) await G.after(res, order);
    }
  }

  /** Time for a race: everybody at once until the time runs out, or until end() is called. every(left) runs all the way through. */
  const race = (ms, every, start) => new Promise((done) => {
    let over = false; const t = life.track(countdown(ms, (l) => { bar.set(l / ms); every(l); }, () => end())), bye = () => end();
    function end() { if (over) return; over = true; t.stop(); window.removeEventListener("gamesroom:leave", bye); bar.set(0); done(); } window.addEventListener("gamesroom:leave", bye); start(end);
  });
  const listen = (kind, round, on) => { const from = (e) => { const { pid, msg } = e.detail, p = byId(pid); if (p && msg?.t === kind && msg.round === round) on(p, msg); }; party.room?.addEventListener("from", from); return () => party.room?.removeEventListener("from", from); };
  const fresh = () => Math.random().toString(36).slice(2, 7);

  /* ---------- Poseidon's Flood ---------- */
  async function deep() {
    await meet("poseidon", "Poseidon’s Flood", `Every right answer is ${EACH} points. Get ${DRY} right to stay dry, for 100 extra, and the most right gets another 100. Go under and you lose 100.`, `Quick sums! Get ${DRY} right to stay dry.`);
    const sums = floodSums(60), ask = ([a, op, b]) => `${a} ${op} ${b}`, round = fresh(), st = new Map(players.map((p) => [p.id, { i: 0, right: 0, wet: false }])), up = (n) => 122 + Math.min(n, 9) * 15;
    const water = h("div", { class: "sg-water", html: ['<svg viewBox="0 0 3000 1400"><path d="', "M0 1400L0 30", " q25 -26 50 0t50 0".repeat(30), "L3000 1400Z", '"/><path d="M0 1400L0 56', " q25 24 50 0t50 0".repeat(30), 'L3000 1400Z"/></svg>'].join("") }); mid.append(water);
    let left = FLOOD_MS, level = 0, open = true, pad = null;
    const mark = (p, s) => { const wet = s.right < level; if (wet && !s.wet) sfx("glug"); s.wet = wet; const t = wet ? "Glug" : `${s.right} right`; if (s.said !== t) { s.said = t; tag(p, t, wet ? "bad" : "good"); } };
    const tide = () => { water.style.transform = `translateY(${548 - (up(0) - 26 + (up(DRY) - up(0) + 6) * (1 - left / FLOOD_MS)) - 30}px)`; const l = Math.floor((1 - left / FLOOD_MS) * (DRY + .999)); if (l !== level) { level = l; players.forEach((p) => mark(p, st.get(p.id))); } };
    const sync = (p) => { const s = st.get(p.id); tell(p, { step: "flood", round, sums, at: s.i, right: s.right, need: DRY, ms: left }); };
    const lead = () => { if (remote) { const m = Math.max(...[...st.values()].map((s) => s.right)), l = players.filter((p) => st.get(p.id).right === m); slab("wide", big("Sums on your phones, quick!"), h("p", {}, m ? `${l.length > 2 ? `${l.length} of you lead` : `${names(l.map((p) => p.name))} ${l.length > 1 ? "lead" : "leads"}`} with ${m} right.` : `You need ${DRY} right to stay dry.`)); } };
    /** One answer. It has to be for the sum that player is on, and it is worked out again here. */
    function dive(p, i, v) {
      const s = st.get(p.id); if (!open || !(i >= s.i) || !sums[i]) return; const ok = v === work(...sums[i]); s.i = i + 1; if (ok) { s.right++; if (!p.cpu) sfx("up"); flood.set(p.id, up(s.right)); heights(); lead(); } else if (p === me && !remote) sfx("no");
      mark(p, s); sync(p); return ok;
    }
    // the computer players: each at a speed of their own, about one sum every four to seven seconds
    const bots = players.filter((p) => p.cpu).map((p) => { const pace = 8000 - p.skill * 5000; return { p, pace, next: FLOOD_MS - pace * (.8 + Math.random() * .5) }; });
    players.forEach((p) => flood.set(p.id, up(0))); heights(); clearTags(); players.forEach((p) => mark(p, st.get(p.id))); say(one(SAYS.poseidon.ask)); sfx("wave"); lead();
    const stop = listen("dive", round, (p, m) => dive(p, m.i, m.v));
    chatter = setTimeout(() => open && say(one(SAYS.poseidon.ask)), 20_000);
    await race(FLOOD_MS, (l) => { left = l; tide(); for (const b of bots) if (open && l <= b.next) { const s = st.get(b.p.id), a = work(...sums[s.i]); dive(b.p, s.i, knows(b.p, .15) ? a : a + 1); b.next = l - b.pace * (.7 + Math.random() * .6); } }, () => {
      if (remote) return players.forEach(sync);
      const q = h("span"), tally = h("p"), next = (note) => { const s = st.get(me.id); q.textContent = `${ask(sums[s.i])} = `; tally.textContent = note || `${s.right} right`; pad.clear(); };
      pad = keyPad({ sound: sfx, label: "Go", onGo: (v) => { const was = sums[st.get(me.id).i]; next(dive(me, st.get(me.id).i, v) ? "" : `No, ${ask(was)} = ${work(...was)}`); } });
      side(h("div", { class: "sg-seq" }, q, pad.out), tally); next(`Get ${DRY} right to stay dry`); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true });
    });
    open = false; stop(); clearTimeout(chatter); pad?.stop(); if (!at()) return;
    const best = Math.max(...players.map((p) => st.get(p.id).right)), res = players.map((p) => { const n = st.get(p.id).right; return { p, n, top: n >= DRY && n === best, by: n < DRY ? -100 : n * EACH + (n === best ? 200 : 100) }; }), wet = res.filter((r) => r.by < 0), top = res.filter((r) => r.top);
    clearTags(); res.forEach((r) => tag(r.p, r.by < 0 ? "Glug" : `${r.n} right`, r.by < 0 ? "bad" : r.top ? "gold" : "good")); say(!wet.length ? SAYS.poseidon.good[0] : wet.length === players.length ? SAYS.poseidon.bad[0] : SAYS.poseidon.some); act("hop"); sfx(wet.length ? "glug" : "right"); mid.querySelector(".sg-side")?.remove();
    news(!wet.length ? "Everybody stayed dry!" : wet.length === players.length ? "Everybody got wet!" : `${top.length > 3 ? `${top.length} of you` : names(top.map((r) => r.p.name))} climbed the highest!`, h("p", {}, `${best} right${top.length > 1 ? " each" : ""}.${wet.length && wet.length < 4 && wet.length < players.length ? ` ${names(wet.map((r) => r.p.name))} went under.` : ""}`));
    await hold(1500); if (!at()) return; water.classList.add("out"); water.style.transform = "translateY(900px)"; flood.clear(); heights(); top.forEach((r) => beat(r.p)); res.forEach((r) => move(r.p, r.by)); sfx(wet.length ? "zap" : "up");
    res.forEach((r) => did(r.p, r.by > 0, r.by < 0 ? "Glug!" : r.top ? "Highest of all!" : "Nice and dry!", `You got ${r.n} right.`, r.by)); await hold(4600, true);
  }

  /* ---------- Aphrodite's Matchmaking ---------- */
  async function hearts() {
    await meet("aphrodite", "Aphrodite’s Matchmaking", `Join two hearts that make 100. The first to match a couple gets ${COUPLE} points, and the best matchmaker gets 100 extra. A bad match and you sit out for a moment.`, "Tap two hearts that make 100. Be quick!");
    const total = 6 + 2 * Math.ceil(players.length / 2), deck = couples(total), board = Array(8).fill(null), round = fresh(), st = new Map(players.map((p) => [p.id, { n: 0, out: 0 }])), gone = new Map(); let left = HEARTS_MS, open = true, found = 0, finish = null, pad;
    /** New hearts only ever arrive two couples at a time, or the empty places would give the answer away. */
    const fill = () => { const free = board.map((n, i) => (n === null ? i : -1)).filter((i) => i >= 0).sort(() => Math.random() - .5); while (free.length > 1 && deck.length) for (const n of deck.pop()) board[free.pop()] = n; };
    const sync = (to, extra) => players.forEach((p) => tell(p, { step: "hearts", round, board: board.slice(), n: st.get(p.id).n, ms: left, ...(p === to ? extra : {}) })), hud = () => ui.hud("Couples left", total - found), draw = () => { pad.set(board); hud(); };
    const lonely = () => { const l = board.filter((n) => n !== null); if (open && l.length) say(SAYS.aphrodite.ask(one(l))); };
    function match(p, a, b) {
      const s = st.get(p.id), now = performance.now(); if (!open || !Number.isInteger(a) || !Number.isInteger(b) || a === b || now < s.out) return;
      const i = board.indexOf(a), j = board.indexOf(b); clearTimeout(chatter); chatter = setTimeout(lonely, 4500);
      if (i < 0 || j < 0) { const w = gone.get(a) || gone.get(b); sfx("late"); return sync(p, { said: { late: w?.name || "Somebody", n: i < 0 ? a : b } }); }
      if (a + b === 100) {
        board[i] = board[j] = null; gone.set(a, p).set(b, p); found++; s.n++; draw(); move(p, COUPLE); tag(p, couple(s.n), "good"); sfx("kiss"); act("hop"); say(SAYS.aphrodite.good(a, b)); sync(p, { said: { ok: true, a, b } });
        if (found === total) setTimeout(() => finish?.(), 1200); else if (board.filter((n) => n === null).length >= 4 && deck.length) setTimeout(() => { if (open) { fill(); draw(); sync(); } }, 700);
      } else { s.out = now + 2000; tag(p, `${a + b}`, "bad"); sfx("broken"); act("flop"); say(SAYS.aphrodite.bad(a, b)); if (p === me && !remote) pad.sulk(2000); sync(p, { said: { ok: false, a, b } }); }
    }
    fill(); clearTags(); pad = heartPad({ onPair: remote ? null : (a, b) => match(me, a, b), sound: sfx });
    if (remote) slab("love", big(["Match the couples that make ", gold(100)]), pad.el); else { side(big("Make"), h("div", { class: "sg-want" }, 100), h("p", {}, "Join two hearts")); under("pad love", pad.el); }
    pad.set(board); hud(); lonely(); sfx("ask"); const stop = listen("match", round, (p, m) => match(p, m.a, m.b)); if (!remote) pad.el.querySelector("button").focus({ preventScroll: true });
    // the computer players spot a couple every so often, and sometimes the wrong one
    const bots = players.filter((p) => p.cpu).map((p) => { const pace = 17_000 - p.skill * 9000; return { p, pace, next: HEARTS_MS - 2500 - pace * (.4 + Math.random() * .8) }; });
    const court = (p) => { const l = board.filter((n) => n !== null), pair = l.filter((n) => l.includes(100 - n)); if (l.length < 2) return; if (pair.length && knows(p, .2)) { const a = one(pair); match(p, a, 100 - a); } else { const a = one(l), b = one(l.filter((n) => n !== a && n !== 100 - a)); if (b !== undefined) match(p, a, b); } };
    await race(HEARTS_MS, (l) => { left = l; for (const b of bots) if (open && l <= b.next) { b.next = l - b.pace * (.7 + Math.random() * .6); court(b.p); } }, (end) => { finish = end; sync(); }); open = false; stop(); clearTimeout(chatter); pad.stop(); if (!at()) return;
    const best = Math.max(...players.map((p) => st.get(p.id).n)), top = players.filter((p) => st.get(p.id).n === best); say(SAYS.aphrodite.bye); act("hop"); sfx("over"); mid.querySelector(".sg-side")?.remove();
    news(!best ? "Nobody found love!" : `${top.length > 3 ? `${top.length} of you are` : top.length > 1 ? `${names(top.map((p) => p.name))} are` : `${top[0].name} is`} the best matchmaker${top.length > 1 ? "s" : ""}!`, h("p", {}, found === total ? "Every single number has been taken." : `${couple(best)}${top.length > 1 ? " each" : ""}. ${total - found} never found each other.`));
    if (best) { await hold(1400); if (!at()) return; top.forEach((p) => { move(p, 100); beat(p); }); sfx("up"); }
    players.forEach((p) => { const { n } = st.get(p.id), won = n > 0 && n === best; did(p, n > 0, n ? couple(n) + "!" : "No couples!", won ? "The best matchmaker, for 100 extra!" : n ? "Aphrodite wants you at every wedding." : "Aphrodite says it’s them, not you.", won ? 100 : 0); }); await hold(5000, true);
  }

  const K = { meet, side, slab, pay, did, say, act, big, gold, beat, race, listen, fresh, face: () => face }, all = { gym, riddles, flood: deep, hearts, ...moreTrials(G, K) };
  players.forEach((p) => { p.gods = 0; }); stage.classList.add("trial");
  for (const [i, id] of picks.entries()) {
    if (!at()) return; G.trialNo = i + 1; players.forEach((p) => { p.hits = 0; }); await all[id](); if (!at()) return;
    const top = Math.max(...players.map((p) => p.hits)); players.forEach((p) => { if (top && p.hits === top) p.gods++; });
    if (i < picks.length - 1) await G.after(null, null, "fly");
  }
  clearTimeout(chatter); if (!at()) return; stage.classList.remove("trial"); players.forEach((p) => p.gods === 3 && picks.length === 3 && earn("zeus", p)); delete stage.dataset.god; mid.replaceChildren(); under("");
}
