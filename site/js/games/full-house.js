// Full House: bingo with trivia in between (Kevin 2026-12-24). Everyone has a 4 x 4 card of numbers from 1 to 24.
// One multiple choice question, then one number drops from the cage. Only players who got the question right can dab it;
// a number somebody missed goes back in the cage. A row scores 50 and a full card wins.
// Party: cards and dabbing are on the phones, tiny copies of the cards sit in Leaders. Solo: your card is on the TV.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/fullhouse.css).
import { h, shuffle, countdown, lifecycle, timerBar, getPref, setPref } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, ladder } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { bank } from "../data/questions.js";
import { subjectMeta } from "../data/subjects.js";
import { ballCage, ballEl, cageReady, LAND } from "../lib/ballcage.js";
import { newCard, NUMBERS, rowsDone, cardEl, miniCard } from "../lib/fhcard.js";
import { fhLoad, fhSfx } from "../lib/fhsfx.js";

const DAB = 10, LINE = 50, SHORT_WIN = 200;
const houseFor = (questions) => Math.max(100, 800 - questions * 10); // quicker full cards are worth more
const colorOf = (p) => (p.color.startsWith("--") ? `var(${p.color})` : p.color);
const names = (list) => (list.length < 2 ? list.map((p) => p.name).join("") : list.slice(0, -1).map((p) => p.name).join(", ") + " and " + list.at(-1).name);

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("house");
  fhLoad();
  const loading = cageReady();
  const ui = shell(root, game);
  let mode = getPref("fh-mode", "full") === "line" ? "line" : "full";
  const row = h("div", { class: "dd-mode fh-mode", role: "group", "aria-label": "How long a game?" });
  const paint = () => row.replaceChildren(...[["full", "Full house", "Fill your whole card"], ["line", "First line", "A shorter game"]].map(([id, t, s]) =>
    h("button", { type: "button", class: "dd-mopt", "aria-pressed": String(mode === id), onclick: () => { mode = id; setPref("fh-mode", id); paint(); } }, h("b", {}, t), h("small", {}, s))));
  paint();
  await intro(ui.body, game, {
    extra: h("div", {}, h("div", { class: "lbl" }, "How long a game?"), row),
    rules: ["Everyone gets a bingo card with 16 of the numbers from 1 to 24.",
      "Answer the question, then one number drops. Only a right answer lets you dab it.",
      "Got it wrong and the number was on your card? It goes back in the cage for another day.",
      "Each dab scores 10 and each row scores 50. A full card wins, and fewer questions means a bigger bonus."],
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  const hold = (ms) => new Promise((r) => life.track(countdown(ms, null, r))); // waits, and stands still while the game is paused

  const players = gamePlayers(), solo = !isParty(players), me = players[0];
  for (const p of players) { p.card = newCard(); p.got = new Set(); p.rows = 0; p.mini = () => miniCard(p.got); }
  const deck = fresh("q", bank("mixed")), inCage = new Set(NUMBERS), cage = ballCage(NUMBERS);

  /* ---------- the stage ---------- */
  const bar = timerBar(), left = h("div", { class: "fh-left" }), moment = h("div", { class: "fh-moment" }), meta = h("div", { class: "meta" });
  const stage = h("div", { class: "fh-stage" + (solo ? " solo" : ""), id: "fh" }, meta, h("i", { class: "fh-glow" }), cage.el, left, moment);
  const mine = solo ? cardEl(me.card, me.got, colorOf(me)) : null;
  if (solo) stage.append(h("div", { class: "fh-mine" }, h("small", {}, "Your card"), mine.el));
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1540, innerHeight / 700) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 446 : 450) * k}px) scale(${k})`;
  };
  let placed = false;
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);
  cage.draw();
  const hudNow = (no) => { ui.hud("Question", no); if (solo) ui.hud("Score", me.score); };

  /* ---------- phones ---------- */
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "fh", card: p.card, got: [...p.got], ...msg });
  const tellAll = (fn) => players.forEach((p) => { const m = fn(p); if (m) tell(p, m); });
  if (!solo) ladder.show(players);

  /* ---------- one question: Map(player id -> right or wrong); .silent when nobody answered ---------- */
  async function question(q, no) {
    const opts = shuffle([q.a, ...q.w]);
    const make = (o, i) => { const b = h(solo ? "button" : "div", { class: "fh-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; };
    const btns = opts.map(make), text = h("p", { class: "question" }, q.q);
    meta.replaceChildren(...subjectMeta(q.s).filter(Boolean));
    left.className = "fh-left ask";
    left.replaceChildren(h("div", { class: "fh-k" }, `Question ${no}`), text, h("div", { class: "fh-answers" }, btns));
    fit(text, 42, 24); btns.forEach((b) => fit(b.lastChild, 28, 15));
    hudNow(no); fhSfx("deal");
    const res = new Map(); let silent = false;
    if (solo) {
      const picked = await new Promise((done) => {
        const t = life.track(countdown(20_000, (l) => bar.set(l / 20_000), () => end(null)));
        const key = (e) => { const i = "1234".indexOf(e.key) >= 0 ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && btns[i]) { e.preventDefault(); end(opts[i]); } };
        function end(v) { t.stop(); window.removeEventListener("keydown", key); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(v); }
        const bye = () => end(null);
        window.addEventListener("gamesroom:leave", bye);
        window.addEventListener("keydown", key);
        btns.forEach((b, i) => (b.onclick = () => end(opts[i])));
        btns[0].focus({ preventScroll: true });
      });
      res.set(me.id, { ok: picked === q.a }); silent = picked === null;
      btns.forEach((b) => picked && b.dataset.value === picked && picked !== q.a && b.classList.add("wrong"));
    } else {
      const ans = await collect(players, { kind: "choice", q: q.q, options: opts, skin: "lk-house" }, { ms: 15_000, bar });
      players.forEach((p) => res.set(p.id, { ok: ans.get(p.id)?.value === q.a })); silent = !ans.size;
    }
    if (!life.alive) return res;
    btns.forEach((b) => b.classList.add(b.dataset.value === q.a ? "correct" : "off"));
    const good = players.filter((p) => res.get(p.id).ok);
    fhSfx(good.length ? "right" : "wrong");
    if (!solo) {
      ladder.show(players, res);
      tellAll((p) => ({ step: "card", head: res.get(p.id).ok ? "Right!" : "Not quite", ok: res.get(p.id).ok, note: res.get(p.id).ok ? "Get ready to dab." : `It was ${q.a}. You miss this number.` }));
    }
    res.silent = silent;
    return res;
  }

  /* ---------- the next number: it drops, then whoever got the question right has a few seconds to dab ---------- */
  async function call(n, right) {
    const has = (p) => { const i = p.card.indexOf(n); return i >= 0 && !p.got.has(i); };
    const dabbers = right.filter(has), missed = players.filter((p) => !right.includes(p) && has(p));
    const hole = h("div", { class: "fh-hole" }), kick = h("div", { class: "fh-k" }, "Next number"), who = h("div", { class: "fh-who" }), line = h("p", { class: "fh-line" });
    left.className = "fh-left call"; left.replaceChildren(kick, hole, who, line);
    if (solo) line.textContent = right.length ? "Here it comes…" : "You miss this one.";
    fhSfx("cage");
    await cage.spin(n, () => fhSfx("drop"));
    if (!life.alive) return;
    cage.take(); inCage.delete(n);
    const ball = ballEl(n); hole.append(ball);
    // fly from the gold ring to the circle on the left
    const c = cage.el, s = 270, bx = c.offsetLeft + LAND[0] * c.offsetWidth - (left.offsetLeft + hole.offsetLeft + s / 2), by = c.offsetTop + LAND[1] * c.offsetHeight - (left.offsetTop + hole.offsetTop + s / 2), k = (LAND[2] * c.offsetWidth) / s;
    ball.animate([{ transform: `translate(${bx}px, ${by}px) scale(${k})` }, { transform: `translate(${bx * 0.45}px, ${by * 0.5 - 90}px) scale(${(k + 1) / 2})`, offset: 0.5 }, { transform: "none" }], { duration: 480, easing: "ease-in-out" });
    await hold(420);
    if (!life.alive) return;
    kick.textContent = `It’s ${n}!`;
    const chips = new Map(dabbers.map((p) => [p.id, chipEl(p, "fh-chip")]));
    if (!solo) {
      who.replaceChildren(...chips.values());
      line.textContent = dabbers.length ? `${names(dabbers)} can dab it.` : missed.length ? "" : "Not on anyone’s card.";
    } else line.textContent = dabbers.length ? "Find it on your card and dab it." : missed.length ? `You had ${n}! It goes back in the cage.` : `${n} isn’t on your card.`;
    if (solo && missed.length) mine.cells[me.card.indexOf(n)].classList.add("miss");

    const marks = new Map(), T = solo ? 12_000 : 8_000;
    const mark = (p) => { if (marks.has(p.id)) return; const i = p.card.indexOf(n); p.got.add(i); p.score += DAB; marks.set(p.id, i); chips.get(p.id)?.classList.add("in"); fhSfx("dab"); };
    const id = Math.random().toString(36).slice(2, 9);
    let allIn; const all = new Promise((r) => (allIn = r));
    const onMsg = (e) => { const { pid, msg } = e.detail; if (msg?.t !== "fh-dab" || msg.id !== id) return; const p = dabbers.find((x) => x.id === pid); if (!p) return; mark(p); if (marks.size === dabbers.length) allIn(); };
    party.room?.addEventListener("from", onMsg);
    tellAll((p) => dabbers.includes(p) ? { step: "dab", id, n, ms: T, head: `It’s ${n}!`, note: "Find it and dab it!" }
      : { step: "card", n, miss: missed.includes(p), head: `It’s ${n}!`, note: missed.includes(p) ? `You had ${n}! It goes back in the cage.` : right.includes(p) ? "Not on your card." : "You had to get the question right." });
    let hint = 0;
    if (solo && dabbers.length) {
      mine.open(n, () => { mark(me); allIn(); });
      const col = me.card.indexOf(n) % 4, first = [0, 1, 2, 3].map((r) => mine.cells[r * 4 + col]).find((b) => !b.disabled);
      first?.focus({ preventScroll: true });
      hint = life.track(countdown(4500, null, () => mine.cells[me.card.indexOf(n)].classList.add("hint")));
    }
    if (dabbers.length) {
      const t = life.track(countdown(T, (l) => bar.set(l / T), allIn));
      await all; t.stop(); hint && hint.stop();
      if (!life.alive) return;
      dabbers.forEach(mark); // too slow to find it: it's dabbed for them
      if (solo) { mine.close(); mine.dab(me.card.indexOf(n)); }
    }
    party.room?.removeEventListener("from", onMsg);
    if (missed.length) { inCage.add(n); cage.put(n); if (!solo) line.textContent = `${names(missed)} had it, but missed the question. Back in the cage!`; }
    await hold(missed.length || !dabbers.length ? 1700 : 500);
    if (solo) mine.cells.forEach((b) => b.classList.remove("miss"));
  }

  /* ---------- LINE! and FULL HOUSE! ---------- */
  async function celebrate(p, n, full, sub) {
    const big = cardEl(p.card, p.got, colorOf(p)); big.light(full ? [0, 1, 2, 3] : rowsDone(p.got));
    const bits = full ? h("div", { class: "fh-bits", "aria-hidden": "true" }, Array.from({ length: 70 }, (_, i) => h("i", { style: { left: `${Math.random() * 100}%`, background: ["#ffe08a", "#fff", "#c79bff", "#ff8f8f"][i % 4], animationDelay: `${(Math.random() * 1.6).toFixed(2)}s`, animationDuration: `${(2.2 + Math.random() * 1.8).toFixed(2)}s` } }))) : null;
    moment.replaceChildren(...[h("i", { class: "fh-glow" }), h("div", { class: "fh-say" }, h("div", { class: "fh-k" }, `Number ${n}`), h("div", { class: "fh-big" + (full ? " full" : "") }, full ? ["Full", h("br"), "house!"] : "Line!"), h("p", {}, sub)),
      h("div", { class: "fh-show" }, big.el, chipEl(p, "fh-star")), bits].filter(Boolean));
    stage.classList.add("said"); fhSfx(full ? "house" : "line");
    await hold(full ? 5200 : 3200);
    stage.classList.remove("said"); moment.replaceChildren();
  }

  /* ---------- the game ---------- */
  let no = 0, quiet = 0, lines = 0, winners = [];
  while (life.alive && !winners.length) {
    const q = deck[no++ % deck.length]; markSeen("q", q);
    const res = await question(q, no);
    if (!life.alive) return;
    await hold(1900);
    if (!life.alive) return;
    quiet = res.silent ? quiet + 1 : 0;
    if (quiet >= 6) break; // everyone has wandered off
    const right = players.filter((p) => res.get(p.id).ok);
    if (!right.length) { // nobody can dab, so no number drops
      if (!solo) { left.className = "fh-left call"; left.replaceChildren(h("div", { class: "fh-k" }, "No number"), h("div", { class: "fh-big small" }, "Nobody got it!"), h("p", { class: "fh-line" }, "On to the next question.")); await hold(1500); }
      continue;
    }
    const pool = [...inCage], n = pool[Math.floor(Math.random() * pool.length)];
    await call(n, right);
    if (!life.alive) return;
    const fresh_ = [];
    for (const p of players) { const r = rowsDone(p.got).length; if (r > p.rows) { p.score += (r - p.rows) * LINE; p.rows = r; fresh_.push(p); } }
    const full = players.filter((p) => p.got.size === 16);
    winners = full.length ? full : mode === "line" ? fresh_ : [];
    winners.forEach((p) => (p.score += full.length ? houseFor(no) : SHORT_WIN));
    if (!solo) ladder.show(players);
    hudNow(no);
    if (solo && fresh_.length) mine.light(rowsDone(me.got));
    const tail = (p) => (solo ? "" : ` to ${p.name}`);
    if (winners.length) {
      tellAll((p) => ({ step: "card", hl: rowsDone(p.got), ok: winners.includes(p), head: winners.includes(p) ? "You win!" : `${names(winners)} ${winners.length > 1 ? "win" : "wins"}!`, note: full.length ? "Full house!" : "First line!" }));
      for (const p of winners) { await celebrate(p, n, !!full.length, solo ? `Done in ${no} questions` : `${p.name} ${winners.length > 1 ? "shares the win" : "wins the game"}`); if (!life.alive) return; }
    } else if (fresh_.length) {
      tellAll((p) => fresh_.includes(p) && { step: "card", hl: rowsDone(p.got), ok: true, head: "Line!", note: `${LINE} points` });
      // the first line of the game gets the whole screen, later ones stay quick
      if (!lines) { await celebrate(fresh_[0], n, false, `${LINE} points${fresh_.length > 1 ? ` each to ${names(fresh_)}` : tail(fresh_[0])}`); }
      else { left.className = "fh-left call"; left.replaceChildren(h("div", { class: "fh-k" }, `Number ${n}`), h("div", { class: "fh-big" }, "Line!"), h("p", { class: "fh-line" }, `${LINE} points${fresh_.length > 1 ? " each" : ""}${solo ? "" : ` to ${names(fresh_)}`}`)); fhSfx("line"); await hold(1900); }
      lines += fresh_.length;
    }
  }
  if (!life.alive) return;
  window.removeEventListener("resize", place);
  finish(ui.body, game, players, {
    lines: !winners.length ? ["Nobody filled their card this time."] : solo ? [mode === "line" ? `Your first line took ${no} questions.` : `Full house in ${no} questions.`] : [`${names(winners)} got ${mode === "line" ? "the first line" : "the full house"} on question ${no}.`],
    onAgain: () => play(root, game),
  });
}
