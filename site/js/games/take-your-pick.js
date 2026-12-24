// Take Your Pick: music trivia on a festival stage (Kevin 2026-12-24, "Festival" look). Five banners, one for each kind of music, with
// four guitar picks on each worth 100 to 400. Players take turns choosing a pick, everybody answers its question, and whoever chose it
// scores double. All 20 picks get played. Solo: clear the board yourself. Choosing and answering are on the phones in a party.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/takeyourpick.css).
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, ladder } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { QUESTIONS } from "../data/questions.js";
import { PICKS } from "../data/takeyourpick.js";
import { KINDS, pickEl, sway, artReady, tpLoad, tpSfx } from "../lib/typ.js";

const PICK_MS = 20_000, ASK_MS = 15_000, SOLO_MS = 20_000;
const MID = 439, SCALE = 0.93; // the middle of the space between the header and the bottom rail, and the board's size
const at = (c, v) => [660 + (c - 2) * 236, 256 + v * 94]; // where a pick hangs on the 1310 x 650 board

/** One question for every pick: ones this device hasn't seen lately, and never the same answer twice in a game. */
function deal() {
  const bank = new Map(QUESTIONS.music.map((q) => [q.q, q])), used = new Set();
  return KINDS.map((k) => PICKS[k.id].map((list) => {
    const qs = fresh("q", list.map((t) => bank.get(t)).filter(Boolean)), q = qs.find((x) => !used.has(x.a)) || qs[0];
    used.add(q.a); return q;
  }));
}

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("fest");
  tpLoad();
  const loading = artReady();
  const ui = shell(root, game);
  await intro(ui.body, game, {
    rules: ["Five kinds of music, with four guitar picks each. 100 is the easiest and 400 is the hardest.",
      "Take turns choosing a pick on your phone. Everybody answers the question.",
      "Get it right to score the points on the pick. If you chose it, you score double.",
      "The game ends when all 20 picks are gone. The best score wins."],
  });
  if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("festday");
  const hold = (ms) => new Promise((r) => life.track(countdown(ms, null, r))); // waits, and stands still while the game is paused

  const players = gamePlayers(), solo = !isParty(players), me = players[0];
  const board = deal(), left = new Set(KINDS.flatMap((_, c) => [0, 1, 2, 3].map((v) => `${c}${v}`)));
  const order = shuffle(players), even = Math.floor(20 / players.length) * players.length;

  /* ---------- the stage ---------- */
  const bar = timerBar(), title = h("h3", { class: "tp-title" }), flags = sway("banners", 1240, 590), picks = new Map();
  const boardEl = h("div", { class: "tp-board" }, title, h("div", { class: "tp-flags" }, flags),
    KINDS.map((k, c) => h("div", { class: "tp-kind" + (k.name.length > 12 ? " long" : ""), style: { left: `${555 + (c - 2) * 236}px` } }, k.name)));
  for (const key of left) {
    const [c, v] = [+key[0], +key[1]], el = pickEl(c, v, solo ? "button" : "div"), [x, y] = at(c, v);
    el.style.left = `${x - 47}px`; el.style.top = `${y - 47}px`; el.style.animationDelay = `${(0.9 + c * 0.14 + v * 0.06).toFixed(2)}s`;
    if (solo) el.disabled = true;
    picks.set(key, el); boardEl.append(el);
  }
  const ask = h("div", { class: "tp-ask" }), inner = h("div", { class: "tp-in" }, boardEl, ask);
  const stage = h("div", { class: "tp-stage" + (solo ? " solo" : ""), id: "tp" }, inner);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1360, innerHeight / 690) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? MID + 4 : 450) * k}px) scale(${k})`;
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);
  const hud = (worth) => { ui.hud("Picks left", left.size); ui.hud("Worth", worth || "–"); if (solo) ui.hud("Score", me.score.toLocaleString()); };
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "typ", ...msg });
  if (!solo) ladder.show(players);
  const slide = (el, from, to, ms, easing) => el.animate([{ transform: from }, { transform: to }], { duration: ms, easing, fill: "both" });

  /* ---------- choosing: resolves with "cv", e.g. "23" for Soul & Jazz 400 ---------- */
  async function choose(p, first) {
    const last = left.size === 1, scale = `scale(${SCALE})`;
    title.textContent = `${solo ? "" : `${p.name}, `}${solo ? (last ? "Take the last pick" : "Take your pick") : last ? "take the last pick" : "take your pick"}`;
    bar.set(1); hud(); boardEl.hidden = false;
    fit(title, 44, 26);
    slide(boardEl, first ? `translateY(0) ${scale}` : `translateY(-780px) ${scale}`, `translateY(0) ${scale}`, first ? 1 : 560, "cubic-bezier(.2,.9,.3,1)");
    tpSfx(first ? "open" : "drop");
    if (first) { stage.classList.add("fresh"); await hold(2300); stage.classList.remove("fresh"); } else await hold(500);
    if (!life.alive) return null;
    const random = () => { const l = [...left]; return l[Math.floor(Math.random() * l.length)]; };
    if (solo) return new Promise((done) => {
      const end = (key) => { window.removeEventListener("gamesroom:leave", bye); picks.forEach((b) => (b.disabled = true)); done(key); };
      const bye = () => end(null);
      window.addEventListener("gamesroom:leave", bye);
      for (const key of left) { const b = picks.get(key); b.disabled = false; b.onclick = () => end(key); }
      picks.get([...left][0]).focus({ preventScroll: true });
    });
    const id = Math.random().toString(36).slice(2, 9);
    for (const o of players) if (o !== p) tell(o, { step: "wait", who: { name: p.name, icon: p.icon, color: p.color }, left: left.size });
    tell(p, { step: "pick", id, left: [...left], ms: PICK_MS });
    return new Promise((done) => {
      let t = null;
      const end = (key) => { t?.stop(); party.room?.removeEventListener("from", onMsg); done(key); };
      const onMsg = (e) => { const { pid, msg } = e.detail; if (pid === p.id && msg?.t === "typ-pick" && msg.id === id && left.has(msg.key)) end(msg.key); };
      party.room?.addEventListener("from", onMsg);
      t = life.track(countdown(PICK_MS, (l) => bar.set(l / PICK_MS), () => end(random()))); // too slow: one is chosen for them
    });
  }

  /* ---------- the chosen pick flies to its own big banner while the board lifts away ---------- */
  async function lift(key, who) {
    const [c, v] = [+key[0], +key[1]], el = picks.get(key), kind = KINDS[c];
    el.classList.add("hit"); tpSfx("pick");
    await hold(380);
    if (!life.alive) return;
    const [bx, by] = at(c, v), sx = 655 + (bx - 655) * SCALE, sy = MID + (by - 325) * SCALE, k = (94 * SCALE * 1.14) / 365;
    const flyer = pickEl(c, v), banner = h("div", { class: "tp-banner" }, sway(kind.id, 640, 630)), text = h("div", { class: "tp-text" });
    flyer.classList.add("big"); el.remove(); picks.delete(key); left.delete(key);
    ask.replaceChildren(banner, text, flyer);
    slide(boardEl, `translateY(0) scale(${SCALE})`, `translateY(-860px) scale(${SCALE})`, 620, "cubic-bezier(.6,0,.8,.4)");
    slide(banner, "translateY(-800px)", "none", 760, "cubic-bezier(.2,.9,.3,1)").currentTime = -180;
    flyer.animate([{ transform: `translate(${sx - 945}px, ${sy - MID - 36}px) scale(${k}) rotate(-5deg)` },
      { transform: `translate(${(sx - 945) / 2}px, ${(sy - MID - 36) / 2 - 70}px) scale(${(k + 1) / 2}) rotate(20deg)`, offset: 0.5 }, { transform: "rotate(-6deg)" }], { duration: 820, easing: "ease-in-out", fill: "backwards" });
    tpSfx("fly");
    text.append(h("div", { class: "tp-k" }, solo ? `${kind.name} for ${(v + 1) * 100}` : `${who.name} picked ${kind.name}`));
    await hold(860);
    boardEl.hidden = true;
  }

  /* ---------- the question: Map(player id -> { ok, pts, value }); .silent when nobody answered ---------- */
  async function question(key, who) {
    const [c, v] = [+key[0], +key[1]], q = board[c][v], worth = (v + 1) * 100, opts = shuffle([q.a, ...q.w]);
    markSeen("q", q);
    const btns = opts.map((o, i) => { const b = h(solo ? "button" : "div", { class: "tp-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q), col = ask.querySelector(".tp-text");
    col.append(text, h("div", { class: "tp-answers" }, btns)); col.classList.add("on");
    fit(text, 42, 24); btns.forEach((b) => fit(b.lastChild, 28, 15));
    hud(worth); tpSfx("ask");
    const res = new Map(); let silent = false;
    const score = (p, value) => { const ok = value === q.a, pts = ok ? worth * (!solo && p === who ? 2 : 1) : 0; p.score += pts; res.set(p.id, { ok, pts, value }); };
    if (solo) {
      const picked = await new Promise((done) => {
        const t = life.track(countdown(SOLO_MS, (l) => bar.set(l / SOLO_MS), () => end(null)));
        const onKey = (e) => { const i = "1234".indexOf(e.key) >= 0 ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && btns[i]) { e.preventDefault(); end(opts[i]); } };
        function end(val) { t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(val); }
        const bye = () => end(null);
        window.addEventListener("gamesroom:leave", bye);
        window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = () => end(opts[i])));
        btns[0].focus({ preventScroll: true });
      });
      if (!life.alive) return res;
      score(me, picked); silent = picked === null;
      if (picked && picked !== q.a) btns[opts.indexOf(picked)].classList.add("wrong");
    } else {
      const ans = await collect(players, (p) => ({ kind: "choice", q: q.q, options: opts, skin: "lk-fest", meta: `${KINDS[c].name} for ${worth}`, sub: p === who ? "You chose it, so it’s double" : "" }),
        { ms: ASK_MS, bar, onAnswer: () => tpSfx("lock") });
      if (!life.alive) return res;
      players.forEach((p) => score(p, ans.get(p.id)?.value)); silent = !ans.size;
    }
    btns.forEach((b) => b.classList.add(b.dataset.value === q.a ? "correct" : "off"));
    tpSfx(players.some((p) => res.get(p.id).ok) ? "right" : "wrong");
    if (!solo) {
      // everyone's chip beside the answer they gave
      btns.forEach((b, i) => {
        const here = players.filter((p) => res.get(p.id).value === opts[i]); if (!here.length) return;
        const gap = Math.min(40, 124 / Math.max(1, here.length - 1));
        b.append(h("div", { class: "tp-who" }, here.map((p, n) => { const x = chipEl(p, "tp-chip"); x.style.left = `${n * gap}px`; x.style.animationDelay = `${n * 0.08}s`; return x; })));
      });
      ladder.show(players, res);
      document.querySelectorAll(".ladder .rung").forEach((r) => { const g = players.find((p) => String(p.id) === r.dataset.pid && res.get(p.id).pts); if (g) { r.append(h("span", { class: "tp-gain" }, `+${res.get(g.id).pts}`)); } });
      for (const p of players) { const r = res.get(p.id); tell(p, { step: "res", ok: r.ok, pts: r.pts, dbl: p === who, a: q.a, score: p.score, late: r.value === undefined }); }
    } else ask.querySelector(".tp-k").textContent = res.get(me.id).ok ? `Right! ${worth} points` : silent ? "Too slow" : "Not quite";
    hud(worth);
    await hold(3400);
    document.querySelectorAll(".tp-gain").forEach((x) => x.remove());
    res.silent = silent;
    return res;
  }

  /* ---------- the game: everyone gets the same number of turns, then whoever is behind takes what's left ---------- */
  let quiet = 0, right = 0;
  for (let n = 0; left.size && life.alive; n++) {
    const who = n < even ? order[n % order.length] : players.slice().sort((a, b) => a.score - b.score)[0];
    const key = await choose(who, n === 0);
    if (!life.alive || !key) return;
    await lift(key, who);
    if (!life.alive) return;
    const res = await question(key, who);
    if (!life.alive) return;
    if (solo && res.get(me.id).ok) right++;
    quiet = res.silent ? quiet + 1 : 0;
    if (quiet >= 6) break; // everyone has wandered off
    await ask.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }).finished.catch(() => {});
    ask.replaceChildren(); ask.getAnimations().forEach((a) => a.cancel());
  }
  if (!life.alive) return;
  window.removeEventListener("resize", place);
  lookFelt("fest");
  tpSfx("end");
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  finish(ui.body, game, players, {
    lines: solo ? [`${right} right out of ${20 - left.size}.`] : top ? [best.length > 1 ? `A tie on ${top.toLocaleString()} points!` : `${best[0].name} wins with ${top.toLocaleString()} points.`] : ["Nobody scored this time."],
    onAgain: () => play(root, game),
  });
}
