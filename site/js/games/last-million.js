// The Last Million (redesigned with Kevin 2026-12-29: "a game where you can build up and up and up to get as high a score as possible"): a money quiz with no top score.
// Everybody starts with $10,000 and sits on it. Before each of the fifteen questions the TV shows its subject and how hard it is, and everybody chooses in secret how much to go for:
// a tenth of their pile, half of it, or the whole lot again. Then the question. Right adds that much, wrong loses half of it. Nobody ever goes out; the biggest pile at the end wins.
// Big moments get a cut scene in the same room (lib/lmscenes.js). Party: up to 8, choices and answers on the phones. One person on their own presses Play and meets people in other homes
// (Kevin 2026-12-29, lib/homes.js): nothing here may use Math.random or a clock to decide anything, only net.luck and the net steps.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/lastmillion.css).
import { h, shuffle, clock, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn, tally } from "../lib/trophies.js";
import { gamePlayers, isParty, party, phoneWait } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { bank } from "../data/questions.js";
import { subjectName } from "../data/subjects.js";
import { factsFor } from "../data/facts.js";
import { playFilm, warm } from "../lib/film.js";
import { GOLDIE_FILM, winFilm } from "../lib/lmfilm.js";
import { musicStart, loadSong } from "../lib/music.js";
import { heap, vaultReady, vaultSfx as sfx, cash, shower } from "../lib/vault.js";
import { playScene, warmScenes } from "../lib/lmscenes.js";
import { seatFinder } from "../lib/homes.js";
import { knows, slip } from "../lib/rivals.js";

const RULES = 1; // change this whenever the way the game is worked out changes (lib/homes.js)
const ROUNDS = 15, START = 10_000, MS = 20_000, SOLO_MS = 30_000, CHOOSE_MS = 14_000;
const LEVELS = [1, 1, 2, 1, 2, 2, 3, 1, 2, 3, 2, 1, 3, 2, 3], HARD = ["", "An easy one", "A tricky one", "A hard one"]; // how hard each question is
const down = (n) => Math.max(100, Math.floor(n / 100) * 100); // money moves in hundreds
/** How much somebody with this pile can go for. */
const STAKES = [{ id: "tenth", label: "A bit more", of: (n) => down(n / 10) }, { id: "half", label: "Half as much again", of: (n) => down(n / 2) }, { id: "double", label: "Double it", of: (n) => n }];
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const SAYS = {
  delivery: [["Just pop it next", "to the other one."], ["Do you do", "gift wrapping?"], ["I’m going to need", "a bigger floor."]],
  clean: [["Not the", "good notes!"], ["That was my", "boat money!"], ["I just had", "that stacked!"]],
  lamp: [["What a lovely view", "of all of you."], ["Hello down there!"], ["Do look up."]],
  gavel: [["Sold.", "To the floor."], ["Going, going,", "flat."], ["Any more bids?", "No? Lovely."]],
  rare: [["One cent,", "one careless owner."], ["Very rare.", "Very sad."], ["Do I hear", "two cents?"]],
  nobody: [[]],
};

let filmShown = false; // the intro film plays before the first game each time the app is opened

/** A real auction paddle, cut from one white board: rounded corners and a neck that curves into the handle (Kevin's photo, 2026-12-29). Its edge is the player's colour. */
const PADDLE = "M22 2H164A20 20 0 0 1 184 22V62A20 20 0 0 1 164 82H134C118 82 108 92 107 108L111 176A18 18 0 0 1 75 176L79 108C78 92 68 82 52 82H22A20 20 0 0 1 2 62V22A20 20 0 0 1 22 2Z";
function paddleShape() {
  const b = h("i"); b.innerHTML = `<svg viewBox="0 0 186 196" aria-hidden="true"><defs><linearGradient id="lm-pd" x2=".35" y2="1"><stop stop-color="#fff"/><stop offset=".45" stop-color="#f6f5f1"/><stop offset="1" stop-color="#d9d6cd"/></linearGradient></defs><path d="${PADDLE}" transform="translate(1.5 3)" fill="#8d8a80"/><path d="${PADDLE}" fill="url(#lm-pd)" stroke="var(--c)" stroke-width="4"/><path d="M8 58V22A14 14 0 0 1 22 8H96L58 78H22A14 14 0 0 1 8 62Z" fill="#fff" opacity=".55"/></svg>`;
  return b;
}

/** The how to play page (Kevin's pick, 2026-12-30): the auctioneer and three lots, each on a paddle. Words: data/briefs.js. */
function lotsPage(b, rules, go) {
  const el = h("div", { class: "ltp" }, h("div", { class: "ltp-man" }, h("p", { class: "br-say" }, b.say.replace(". ", ".\n")), h("div", { class: "br-host" }, h("img", { src: `/brand/last-million/gallery/auct.webp`, alt: "", draggable: "false" }))),
    h("div", { class: "ltp-lots" }, h("h2", { class: "br-title" }, b.title), h("ul", { class: "br-rules" }, rules.map((li, i) => { li.prepend(h("div", { class: "ltp-pad", style: { "--c": ["#e2272e", "#1a9d4b", "#1f6fe0"][i] } }, paddleShape(), h("em", {}, `Lot ${i + 1}`))); li.append(h("img", { src: `/brand/last-million/gallery/pile${[2, 5, 1][i]}.webp`, alt: "", draggable: "false" })); return li; })), go));
  return { el, fit() { const top = document.querySelector(".topbar")?.getBoundingClientRect().bottom || 0, H = innerHeight - top, k = Math.min(innerWidth * .93 / 1480, H * .94 / 760); el.style.cssText = `transform: translate(${(innerWidth - 1480 * k) / 2}px, ${top + (H - 760 * k) / 2}px) scale(${k})`; } };
}

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("vault");
  const loading = vaultReady(), ui = shell(root, game), EVERY = bank(), seat = seatFinder(game, `${RULES}-${EVERY.length}`); let film = !filmShown;
  if (film) warm(GOLDIE_FILM);
  const subject = await intro(ui.body, game, {
    subjects: true, find: seat.find,
    rules: [`Everyone starts with ${cash(START)} and sits on it. The higher the pile, the higher you go.`, "Before each question you see its subject and how hard it is. Then choose in secret how much to go for.",
      "Go for a tenth of your pile, half of it, or double the lot.", "Right and you win it. Wrong, or no answer, and you lose half of what you went for.", "Fifteen questions and no top score. The biggest pile wins.", "On your own? Press Play and we find people to play against."],
  });
  if (!life.alive) return;
  const net = seat.sit(gamePlayers), { players } = net;
  film = await net.film(film); if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // before the film: the lounge music plays for as long as a lobby is on the page
  if (film) {
    filmShown = true; if (party.room) phoneWait("Eyes on the TV. One last million is up for auction!");
    await playFilm(GOLDIE_FILM, players); if (!life.alive) return;
  } else warm(GOLDIE_FILM);
  musicStart("lastmillion");
  await net.brief(game, { page: lotsPage }); if (!life.alive) return;
  loadSong("goldieslunch"); // somebody is bound to need it
  await loading;
  if (!life.alive) return;

  warmScenes(() => life.alive);

  const remote = isParty(players), me = net.me || players[0];
  players.forEach((p) => { p.score = START; });
  const all = fresh("q", bank(subject)); let byLevel = [1, 2, 3].map((d) => all.filter((q) => q.d === d));
  if (net.on) { // every home brings questions from the subject it picked, and they take turns
    const number = new Map(EVERY.map((q, i) => [q.q, i]).reverse());
    const deck = await net.agree("deck", byLevel.map((l) => l.slice(0, ROUNDS).map((q) => number.get(q.q))), (l) => l.filter((x) => Array.isArray(x) && x.length === 3 && x.every(Array.isArray)), 9000); if (!life.alive) return;
    const used = new Set(); byLevel = [1, 2, 3].map((d, k) => { const out = []; for (let i = 0; i < ROUNDS; i++) for (const x of deck) { const q = EVERY[x[k][i]]; if (q?.d === d && !used.has(q.q)) { used.add(q.q); out.push(q); } } return out; });
  }
  const deal = (i) => { const d = LEVELS[i] - 1; for (const l of [d, 1, 0, 2]) if (byLevel[l].length) return byLevel[l].shift(); return null; };
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "lm", ...msg });
  const place = (p) => 1 + players.filter((x) => x.score > p.score).length;
  let no = 0;

  /* ---------- the room ---------- */
  const n = players.length, gap = Math.min(260, 1504 / n), size = n > 6 ? 66 : n > 4 ? 74 : 82, spot = new Map(), row = h("div", { class: "lm-row" }), hands = h("div", { class: "lm-hands" });
  players.forEach((p, i) => {
    const pile = heap(chipEl(p, "lm-chip"), size), sum = h("span", { class: "lm-sum" }, cash(p.score)), tag = h("span", { class: "lm-tag" });
    const el = h("div", { class: "lm-p", "data-pid": String(p.id), style: { left: `${800 + (i - (n - 1) / 2) * gap}px`, "--s": `${size}px`, "--w": `${gap - 10}px` } }, pile.el);
    // their name and money on an auction paddle, bobbing behind the frame along the bottom (Kevin 2026-12-29); it goes up when they lock in
    const paddle = h("div", { class: "lm-paddle", style: { left: el.style.left, "--w": `${Math.min(186, gap - 10)}px`, "--c": p.color.startsWith("--") ? `var(${p.color})` : p.color, "--d": `${(-i * 1.37 % 4).toFixed(2)}s` } }, h("div", { class: "lm-face" }, paddleShape(), h("b", {}, p.name), h("div", {}, sum, tag)));
    row.append(el); hands.append(paddle); pile.set(p.score); spot.set(p.id, { el, tag, sum, pile, paddle, shown: p.score });
  });
  const secs = h("span", {}, "Get ready"), qno = h("span", {}, `${ROUNDS} questions`), plaque = (cls, t) => h("div", { class: "lm-plaque " + cls }, h("i"), t, h("i"));
  const subj = h("div", { class: "lm-subj" });
  const foot = h("div", { class: "lm-foot" }, plaque("l", qno), subj, plaque("r", secs)), box = h("div", { class: "lm-box", "aria-live": "polite" });
  const stage = h("div", { class: "lm-stage", id: "lm" }, h("div", { class: "lm-room" }, h("div", { class: "lm-bg" }), row), hands, box), ticks = timerBar();
  /** The clock on the right-hand plaque. */
  const bar = { set(f) { ticks.set(f); const s = Math.ceil(clock.left / 1000); secs.textContent = s > 0 ? `${s} second${s === 1 ? "" : "s"}` : "Time’s up"; } }, quiet = (t) => { secs.textContent = t; };
  let placed = false;
  const lay = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", lay); return; }
    const lp = document.documentElement.matches(".lphone:not(.duo)"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0, k = lp ? Math.min(w / 1540, innerHeight / 836) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight - 900 * k}px) scale(${k})`; // it stands on the bottom of the screen; the wall goes on above
    const wide = Math.max(1600, w / k + 2); stage.style.setProperty("--wide", `${wide}px`); foot.style.cssText = `left:${x0}px;height:${95 * k}px;--k:${k}`;
    const y = lp ? 92 : 118 - Math.min(110, Math.max(0, innerHeight / k - 900) * .3); box.style.top = `${y}px`;
  };
  ui.body.replaceChildren(ticks.el, stage, foot); lay(); placed = true;
  window.addEventListener("resize", lay);

  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const tag = (p, text = "", cls = "") => { const t = spot.get(p.id).tag; t.textContent = text; t.className = `lm-tag ${text ? "on" : ""} ${cls}`; spot.get(p.id).paddle.classList.toggle("bid", !!text); };
  const clearTags = () => players.forEach((p) => tag(p));
  const show = (cls, ...kids) => { const d = h("div", { class: `lm-in ${cls}` }, kids.flat().filter(Boolean)); box.replaceChildren(d); return d; };
  const line = (t, c = "") => (t ? h("p", { class: c }, t) : null), big = (t) => h("div", { class: "lm-big" }, t);
  /** Somebody's money changes: their paddle goes up with how much, the piles grow or shrink, and then the amount counts to where it is now. */
  function pay(p, to) {
    const s = spot.get(p.id), from = s.shown, up = to > from; s.shown = to; s.pile.set(to); tag(p, `${up ? "+" : "−"}${cash(Math.abs(to - from))}`, up ? "good" : "bad"); s.el.classList.remove("up", "down"); void s.el.offsetWidth; s.el.classList.add(up ? "up" : "down");
    setTimeout(() => {
      if (!s.sum.isConnected) return; tag(p); const t0 = performance.now();
      const step = () => { if (s.shown !== to) return; const f = Math.min(1, (performance.now() - t0) / 900), e = 1 - (1 - f) ** 3; s.sum.classList.toggle("long", to >= 1e8); s.sum.textContent = cash(f === 1 ? to : Math.round((from + (to - from) * e) / 100) * 100); if (f < 1 && s.sum.isConnected) requestAnimationFrame(step); }; step();
    }, 1700);
  }

  /** The subject on a brass plate in the middle of the frame, from the choice until the question is over (Kevin 2026-12-30: "the brass plate on the frame"). */
  function hangUp(q) { subj.replaceChildren(h("i"), h("i"), h("b", {}, subjectName(q.s)), h("small", {}, HARD[q.d])); void subj.offsetWidth; subj.classList.add("on"); }
  const takeDown = () => { subj.classList.remove("on"); };

  /* ---------- how much? Map(player id -> stake) ---------- */
  async function choose(q) {
    const local = !remote, top = () => [big(local ? "How much will you go for?" : "How much will everyone go for?")];
    clearTags(); sfx("choose"); hangUp(q);
    // computer players: the good ones are braver, and so is anybody a long way behind
    const best = Math.max(...players.map((p) => p.score)), cpu = (p) => { const r = Math.random(), brave = .1 + p.skill * .35 + (p.score * 4 < best ? .25 : 0) - (q.d - 1) * .08; return r < brave ? "double" : r < brave + .45 ? "half" : "tenth"; };
    const decided = (pid) => { tag(players.find((x) => x.id === pid), "Decided", "gold"); sfx("lock"); }, picks = new Map(), stakeOf = (p) => STAKES.find((s) => s.id === picks.get(p.id)) || STAKES[0];
    const card = (s, on) => h(on ? "button" : "div", { class: `lm-stake ${s.id}`, type: on ? "button" : null, onclick: on }, h("b", {}, s.label), h("span", {}, local ? `+${cash(s.of(me.score))}` : { tenth: "A tenth of your pile", half: "Half of your pile", double: "Your whole pile" }[s.id]));
    const rule = line("Get it wrong and you lose half of what you went for.");
    if (local) {
      const bots = net.think(`stake${no}`, players, CHOOSE_MS, cpu, { onAnswer: decided, to: .5 }), mine = await new Promise((done) => {
        const t = net.together() ? life.track(countdown(CHOOSE_MS, (l) => bar.set(l / CHOOSE_MS), () => end("tenth"))) : null; // people in other homes are waiting
        const onKey = (e) => { const i = "123".indexOf(e.key); if (i >= 0 && e.key) { e.preventDefault(); end(STAKES[i].id); } }, bye = () => end("tenth");
        function end(v) { t?.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); cards.forEach((c) => (c.disabled = true)); done(v); }
        window.addEventListener("keydown", onKey); window.addEventListener("gamesroom:leave", bye);
        const cards = STAKES.map((s) => card(s, (e) => { e.stopPropagation(); end(s.id); })); if (!t) quiet("No rush"); show("choose", top(), h("div", { class: "lm-stakes" }, cards), rule); cards[1].focus({ preventScroll: true });
      });
      decided(me.id); for (const [pid, a] of await bots.done({ value: mine })) picks.set(pid, a.value); picks.set(me.id, mine);
    } else {
      show("choose", top(), h("div", { class: "lm-stakes" }, STAKES.map((s) => card(s))), rule);
      const got = await net.ask(`stake${no}`, players, (p) => ({ kind: "buttons", look: "vault", skin: "lk-vault", pile: p.score, subject: q.s, hard: HARD[q.d], buttons: STAKES.map((s) => ({ id: s.id, label: s.label, add: s.of(p.score) })) }), { ms: CHOOSE_MS, bar, cpu, onAnswer: decided });
      for (const [pid, a] of got) picks.set(pid, a.value);
    }
    return new Map(players.map((p) => { const s = stakeOf(p); return [p.id, { id: s.id, add: s.of(p.score) }]; }));
  }

  /* ---------- one question: Map(player id -> { value, ok }) ---------- */
  async function ask(q, stakes) {
    markSeen("q", q);
    const opts = net.luck(`order${no}`, () => shuffle([q.a, ...q.w])), local = !remote, ms = remote || net.on ? MS : SOLO_MS, cpu = (p) => (knows(p, (q.d - 1) * .4) ? q.a : slip(opts, q.a));
    const btns = opts.map((o, i) => { const b = h(local ? "button" : "div", { class: "lm-ans" }, h("i", { class: "lm-gem", "aria-hidden": "true", style: { backgroundImage: `url(/brand/last-million/gallery/jewel-${"abcd"[i]}.webp)` } }, "ABCD"[i]), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q); show("ask", text, h("div", { class: "lm-answers" }, btns));
    fit(text, 42, 24); btns.forEach((b) => fit(b.lastChild, 25, 14)); clearTags(); sfx("ask");
    const res = new Map(), lock = (pid) => { tag(players.find((x) => x.id === pid), "Locked in", "gold"); sfx("lock"); };
    if (local) {
      const bots = net.think(`q${no}`, players, ms, cpu, { onAnswer: lock }), value = await new Promise((done) => {
        const t = life.track(countdown(ms, (l) => bar.set(l / ms), () => end(null)));
        const onKey = (e) => { if (e.key.length !== 1) return; const i = Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())); if (btns[i]) { e.preventDefault(); end(opts[i]); } };
        const bye = () => end(null);
        function end(v) { t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(v); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(opts[i]); }));
        btns[0].focus({ preventScroll: true });
      });
      if (value !== null) lock(me.id); const got = await bots.done({ value });
      players.forEach((p) => { const v = p === me ? value : got.get(p.id)?.value ?? null; res.set(p.id, { value: v, ok: v === q.a }); });
    } else {
      const ans = await net.ask(`q${no}`, players, (p) => ({ kind: "choice", q: q.q, options: opts, skin: "lk-vault", look: "rapid", meta: `Going for ${cash(stakes.get(p.id).add)}` }), { ms, bar, cpu, onAnswer: lock });
      players.forEach((p) => { const a = ans.get(p.id); res.set(p.id, { value: a ? a.value : null, ok: !!a && a.value === q.a }); });
    }
    if (!life.alive) return res;
    btns.forEach((b) => { const right = b.dataset.value === q.a; b.classList.add(right ? "correct" : "off"); if (local && !right && res.get(me.id).value === b.dataset.value) b.classList.add("wrong"); });
    quiet("Answers in"); players.forEach((p) => { const r = res.get(p.id), i = opts.indexOf(r.value); tally(p, r.ok); tag(p, i < 0 ? "No answer" : `Said ${"ABCD"[i]}`, r.ok ? "good" : "bad"); });
    sfx(players.some((p) => res.get(p.id).ok) ? "right" : "wrong");
    await hold(1300);
    return res;
  }

  /* ---------- the cut scenes: at most one after a question, and never two questions running ---------- */
  let ahead = null, last = -2; const shown = { nobody: 0, gavel: 0, lamp: 0, delivery: 0, clean: 0, rare: 0 }, bags = {}, poor = new Set();
  const pickSay = (k) => { if (!bags[k]?.length) bags[k] = shuffle([...SAYS[k]]); return bags[k].pop(); };
  async function scene(moves) {
    const order = [...players].sort((a, b) => b.score - a.score), lead = order.length > 1 && order[0].score > order[1].score ? order[0] : null, was = ahead; if (lead) ahead = lead;
    if (last === no - 1 && no < ROUNDS) return;
    const most = (l) => [...l].sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from))[0], can = [], rest = (p) => shuffle(players.filter((x) => x !== p)), now = (m) => `${cash(m.from)} is now ${cash(m.to)}`;
    const up = most(moves.filter((m) => m.ok && m.id === "double")), lost = most(moves.filter((m) => !m.ok && m.id !== "tenth" && m.from - m.to >= 1000)), broke = moves.find((m) => !m.ok && m.to <= 1000 && !poor.has(m.p.id)), old = lead && was && was !== lead ? moves.find((m) => m.p === was) : null;
    if (n > 1 && moves.every((m) => !m.ok) && shown.nobody < 2) can.push(["nobody", { others: players, title: "Do I hear anything?", sum: "Nobody got it right" }]);
    if (old && shown.gavel < 2) can.push(["gavel", { who: old.p, from: old.from, to: old.to, title: "Going, going, gone", sum: `${old.p.name} loses the lead to ${lead.name}` }]);
    if (lead && lead !== was && no > 1 && shown.lamp < 2) can.push(["lamp", { who: lead, others: rest(lead), from: lead.score, to: lead.score, title: "Going up in the world", sum: `${lead.name} takes the lead with ${cash(lead.score)}` }]);
    if (up && no > 1 && shown.delivery < 2) can.push(["delivery", { who: up.p, from: up.from, to: up.to, title: "Special delivery", sum: `${up.p.name} doubles up: ${now(up)}` }]);
    if (lost && shown.clean < 2) can.push(["clean", { who: lost.p, from: lost.from, to: lost.to, title: "The big clean", sum: `${lost.p.name} loses ${cash(lost.from - lost.to)}` }]);
    if (broke && shown.rare < 2) can.push(["rare", { who: broke.p, title: "A very rare piece", sum: `${broke.p.name} is down to ${cash(broke.to)}` }]);
    if (!can.length) return;
    can.sort((a, b) => shown[a[0]] - shown[b[0]]); const [kind, cast] = can[0]; shown[kind]++; last = no; if (kind === "rare") poor.add(cast.who.id);
    box.replaceChildren(); clearTags(); quiet({ nobody: "Crickets", gavel: "Going, going...", lamp: "Do look up", delivery: "Mind your backs", clean: "Hold on tight", rare: "Do not touch" }[kind]); players.forEach((p) => tell(p, { step: "wait", big: cast.title, text: "Eyes on the TV." }));
    await playScene(kind, { ...cast, say: pickSay(kind) }, { stage, go: sfx, alive: () => life.alive }); if (life.alive) await hold(500);
  }

  /* ---------- the game ---------- */
  show("title", big("The Last Million"), line(`${names(players.map((p) => p.name))}. You each have ${cash(START)}. Make it grow.`));
  players.forEach((p) => tell(p, { step: "wait", big: "Get ready", text: `You have ${cash(START)}. Make it grow.` }));
  await Promise.all([hold(3400), net.step("ready")]); // the curtain is still opening for the first second or so
  while (life.alive && no < ROUNDS) {
    const q = deal(no); if (!q) break;
    no++; qno.textContent = no === ROUNDS ? "Last question" : `Question ${no} of ${ROUNDS}`;
    const stakes = await choose(q); if (!life.alive) return;
    await hold(remote ? 700 : 300); if (!life.alive) return;
    const res = await ask(q, stakes); if (!life.alive) return;
    const moves = players.map((p) => { const r = res.get(p.id), { id, add } = stakes.get(p.id), from = p.score, to = r.ok ? from + add : down(from - add / 2); p.score = to; return { p, id, ok: r.ok, from, to, late: r.value === null }; });
    clearTags(); moves.forEach((m) => { if (m.to !== m.from) pay(m.p, m.to); });
    if (moves.some((m) => m.ok)) sfx("up"); if (moves.some((m) => !m.ok)) sfx("down");
    const f = factsFor(q.key || q.q, q.why)[0]; if (f) box.firstChild?.append(line(f, "lm-fact"));
    moves.forEach((m) => tell(m.p, { step: m.ok ? "up" : "down", by: Math.abs(m.to - m.from), pile: m.to, place: place(m.p), of: n, a: q.a, late: m.late }));
    await hold(f ? 5200 : 3600, true); if (!life.alive) return;
    takeDown(); box.replaceChildren(); await hold(420); if (!life.alive) return;
    await scene(moves); if (!life.alive) return;
  }
  if (!life.alive) return;

  /* ---------- the money ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  clearTags(); best.forEach((p) => { spot.get(p.id).el.classList.add("win"); spot.get(p.id).paddle.classList.add("bid"); }); quiet("Sold!");
  const rain = shower(); stage.append(rain); sfx(top >= 1_000_000 ? "million" : "win");
  show("final", big(best.length > 1 ? `${names(best.map((p) => p.name))}!` : `${best[0].name} wins!`), line(`${cash(top)}${best.length > 1 ? " each" : ""}`, "lm-total"));
  players.forEach((p) => tell(p, { step: best.includes(p) ? "won" : "over", pile: p.score, who: names(best.map((x) => x.name)), top, place: place(p), of: n }));
  await hold(4600, true); if (!life.alive) return;
  await playFilm(winFilm(best, top), players); if (!life.alive) return; // the winner goes shopping
  rain.remove(); foot.remove(); window.removeEventListener("resize", lay);
  net.close(); players.forEach((p) => { if (net.mine(p) && p.score >= 1_000_000) earn("million", p); });
  finish(ui.body, game, players, {
    online: net.me,
    lines: [best.length > 1 ? `${names(best.map((p) => p.name))} finished on ${cash(top)} each.` : `${best[0].name} finished on ${cash(top)}.`],
    onAgain: () => play(root, game),
  });
}
