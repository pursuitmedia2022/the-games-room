// One Take: "Live at Eight" (Kevin 2026-12-25). A live quiz show where everybody stands on a trapdoor. One question for all, and one wrong
// answer (or running out of time) opens your trapdoor. Every question brings in more viewers, and the more people are watching, the
// more a right answer is worth. A party plays three rounds, and the last one standing in a round wins its bonus; anyone who has fallen sits
// in the crowd and flicks tomatoes from their phone to blur a rival's answers. Solo: one run, and your score is your biggest audience.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/live.css).
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait, COLORS } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { themeSong, musicStart } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { LIVE_FILM } from "../lib/laefilm.js";
import { boogieFilm } from "../lib/laewin.js";
import { bank } from "../data/questions.js";
import { factsFor } from "../data/facts.js";
import { TOMATO, SPLAT, people, laeSfx } from "../lib/live.js";
import { brief } from "../lib/brief.js";

const MS = 15_000, ROUNDS = 3, MAX_Q = 14; // a round with nobody falling ends after MAX_Q questions
const STAR_RUN = 5; // right answers in a row that earn the winner's film when you play on your own
const TOMATOES = 3, BLUR = 3000;
const FLOOR = 731; // where the chips stand
const svg = (cls, html) => { const e = h("div", { class: cls, "aria-hidden": "true" }); e.innerHTML = html; return e; };
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const stop = (s) => (/[.!?]$/.test(s) ? "" : ".");
const art = () => Promise.all(["stage", "traps"].map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `/brand/one-take/${n}.webp`; })));

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the first question

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("onetake"); // the lobby keeps its usual blue (Kevin 2026-12-25: a redesign leaves the lobby alone)
  const loading = art(), ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(LIVE_FILM);
  // When the intro film is about to play, the start screen has the house band and leaves the song to the film, so nobody hears it twice in a row.
  themeSong(film ? "houseband" : "liveateight", "houseband");
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["You are live on TV and standing on a trapdoor. Everyone gets the same question.", "A wrong answer, or no answer in 15 seconds, opens your trapdoor.",
      "Quick answers bring in more viewers. The more people watching, the more a right answer is worth.",
      "Fallen? You’re in the crowd now. Flick tomatoes from your phone to blur somebody’s answers.",
      "Last one standing wins the round. Three rounds, and the best score wins the show.", "On your own, it’s one run: your score is your biggest audience."],
  });
  if (!life.alive) return;
  // The studio starts here. The lobby has to go before the film: the lounge music plays for as long as a lobby is on the page.
  ui.body.querySelector(".lobby3")?.remove();
  lookFelt("live");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. We’re live in five!");
    await playFilm(LIVE_FILM, gamePlayers());
    if (!life.alive) return;
  }
  const music = musicStart("houseband");
  await brief(game); if (!life.alive) return;
  await loading;
  if (!life.alive) return;

  const players = gamePlayers(), remote = isParty(players), solo = players.length === 1, me = players[0];
  players.forEach((p) => { p.out = false; p.tomatoes = 0; });
  const inPlay = () => players.filter((p) => !p.out), crowd = () => players.filter((p) => p.out);
  const all = fresh("q", bank(subject)), byLevel = [1, 2, 3].map((d) => all.filter((q) => q.d === d));
  /** The next question: easy ones open a round, then they get harder. */
  const deal = (n) => { const want = solo ? (n < 4 ? 0 : n < 10 ? 1 : 2) : n < 2 ? 0 : n < 5 ? 1 : 2; for (const l of [want, 1, 2, 0]) if (byLevel[l].length) return byLevel[l].shift(); return null; };
  let viewers = 1_000_000, live = false; // live: a question is open, so tomatoes count
  const worth = () => Math.round(viewers / 10_000);
  const tell = (p, msg, keep = true) => p.remote && party.room?.to(p.id, { t: "lae", ...msg }, keep);
  const card = (p) => ({ id: p.id, name: p.name, icon: p.icon, color: p.color });

  /* ---------- the studio ---------- */
  const n = players.length, gap = Math.min(277, 1240 / n), size = n > 6 ? 0.8 : n > 4 ? 0.9 : 1;
  const bar = timerBar(), scr = h("div", { class: "ls-scr", "aria-live": "polite" }), count = h("b", {}, people(viewers)), more = h("i", { class: "ls-more" });
  const seats = h("div", { class: "ls-seats" }), box = h("div", { class: "ls-box ls-crowd" }, h("small", {}, "In the crowd"), seats); box.hidden = true;
  const beams = h("div", { class: "ls-beams", "aria-hidden": "true" }), row = h("div", { class: "ls-row" }), spot = new Map();
  players.forEach((p, i) => {
    const x = 800 + (i - (n - 1) / 2) * gap, c = Math.max(0, COLORS.indexOf(p.color)), chip = chipEl(p, "ls-chip"), tag = h("span", { class: "ls-tag" }), pts = h("span", { class: "ls-pts" });
    const beam = h("div", { class: "ls-beam", style: { left: `${x - 120 + (800 - x) * 0.06}px`, "--c": `var(${p.color})` } });
    const el = h("div", { class: "ls-p", style: { left: `${x}px`, "--c": `var(${p.color})`, "--trap": String(c), "--k": String(size), "--w": `${gap - 12}px` } },
      h("div", { class: "ls-trap", "aria-hidden": "true" }), h("div", { class: "ls-well" }, chip), tag, h("div", { class: "ls-name" }, h("b", {}, p.name), solo ? null : pts));
    beams.append(beam); row.append(el); spot.set(p.id, { x, el, chip, tag, pts, beam });
  });
  const heads = svg("ls-heads", `<svg viewBox="0 0 2000 200" fill="#0c0628">${Array.from({ length: 34 }, (_, i) => `<circle cx="${i * 62 - 20 + (i % 3) * 9}" cy="${58 + (i * 13) % 14}" r="${30 + (i * 7) % 9}"/>`).join("")}</svg>`);
  const air = h("div", { class: "ls-box ls-air" }, h("em", {}, "Live"), count, h("span", {}, "people watching"), more);
  const stage = h("div", { class: "ls-stage", id: "ls" }, h("div", { class: "ls-bg" }), beams, scr, air, box, row, heads);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1540, innerHeight / 720) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 456 : 450) * k}px) scale(${k})`;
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
  const paint = () => players.forEach((p) => { const s = spot.get(p.id); s.pts.textContent = p.score.toLocaleString(); s.el.classList.toggle("out", p.out); s.beam.classList.toggle("off", p.out); });
  const tag = (p, text = "", cls = "") => { const t = spot.get(p.id).tag; t.textContent = text; t.className = `ls-tag ${text ? "on" : ""} ${cls}`; };
  let roll = null;
  function audience(add) {
    const from = viewers; viewers = Math.max(500_000, Math.min(99_000_000, viewers + add)); const to = viewers;
    more.textContent = `+${people(to - from)}`; more.classList.remove("go"); void more.offsetWidth; more.classList.add("go");
    roll?.stop(); roll = life.track(countdown(1200, (l) => { count.textContent = people(to - (to - from) * (l / 1200) ** 2); }, () => { count.textContent = people(to); }));
    fit(count, 50, 34);
  }
  function show(...kids) { scr.replaceChildren(h("div", { class: "ls-in" }, kids.flat())); return scr.firstChild; }
  const seat = () => { box.hidden = solo || !crowd().length; seats.replaceChildren(...crowd().map((p) => { const s = h("div", { class: "ls-seat", "data-pid": String(p.id) }, chipEl(p, "ls-mini"), h("span", {}, String(p.tomatoes)), svg("ls-t", TOMATO)); s.setAttribute("aria-label", `${p.name}, ${p.tomatoes} tomatoes`); return s; })); };
  const sendCrowd = (open) => crowd().forEach((p) => tell(p, { step: "crowd", open, left: p.tomatoes, on: inPlay().map(card) }));
  let q_n = 0;

  /* ---------- trapdoors ---------- */
  async function rise(list) {
    laeSfx("rise");
    list.forEach((p) => { const s = spot.get(p.id); p.out = false; s.el.classList.remove("fell"); s.el.classList.add("open", "clip"); s.chip.animate([{ transform: "translateY(230px)" }, { transform: "translateY(-46px)", offset: 0.75 }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.3,.8,.4,1)", fill: "both" }); });
    paint(); seat();
    await hold(780);
    list.forEach((p) => spot.get(p.id).el.classList.remove("open", "clip"));
  }
  async function drop(list) {
    list.forEach((p) => { p.out = true; const s = spot.get(p.id); s.el.classList.add("shake"); });
    await hold(620);
    laeSfx("doors");
    list.forEach((p, i) => { const s = spot.get(p.id); s.el.classList.remove("shake"); s.el.classList.add("open", "clip"); tag(p);
      s.chip.animate([{ transform: "none" }, { transform: "translateY(-26px) rotate(-6deg)", offset: 0.22, easing: "cubic-bezier(.6,0,.9,.5)" }, { transform: "translateY(260px) rotate(-38deg)" }], { duration: 760, delay: i * 90, fill: "both" }); });
    await hold(800 + list.length * 90);
    list.forEach((p) => { p.tomatoes = TOMATOES - 1; spot.get(p.id).el.classList.add("fell"); }); // topped up to three when the next question opens
    paint(); seat();
  }

  /* ---------- tomatoes ---------- */
  const answered = new Set(), hits = new Map();
  function onTomato(e) {
    const { pid, msg } = e.detail; if (msg?.t !== "lae-tom") return;
    const from = players.find((p) => p.id === pid), to = players.find((p) => p.id === msg.to);
    if (!from?.out || !to || from.tomatoes < 1) return;
    const late = !live || to.out || answered.has(to.id), busy = !late && (hits.get(to.id)?.until > performance.now() || hits.get(to.id)?.n >= 2);
    if (late || busy) return tell(from, { step: "miss", left: from.tomatoes, why: busy ? `${to.name} is already covered in tomato` : `Too late, ${to.name} has answered` }, false);
    from.tomatoes--; hits.set(to.id, { n: (hits.get(to.id)?.n || 0) + 1, until: performance.now() + BLUR + 700 });
    tell(from, { step: "threw", left: from.tomatoes, name: to.name }, false);
    const a = seats.querySelector(`[data-pid="${CSS.escape(String(pid))}"]`), i = crowd().indexOf(from), s = spot.get(to.id), x0 = 1290 + (i % 4) * 72, y0 = 210 + Math.floor(i / 4) * 72, x1 = s.x, y1 = FLOOR - 60;
    if (a) a.children[1].textContent = from.tomatoes;
    const fly = svg("ls-fly", TOMATO), up = Math.min(y0, y1) - 90; stage.append(fly); laeSfx("throw");
    fly.animate(Array.from({ length: 9 }, (_, j) => { const t = j / 8, u = 1 - t; return { transform: `translate(${u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1}px, ${u * u * y0 + 2 * u * t * up + t * t * y1}px) rotate(${-t * 540}deg)` }; }), { duration: 620, fill: "both" }).finished.catch(() => {}).then(() => {
      fly.remove(); if (!life.alive) return;
      laeSfx("splat"); const sp = svg("ls-splat", SPLAT); s.el.append(sp); setTimeout(() => sp.remove(), BLUR);
      if (live && !answered.has(to.id)) tell(to, { step: "hit", by: from.name, ms: BLUR }, false);
    });
  }
  if (!solo) { party.room?.addEventListener("from", onTomato); window.addEventListener("gamesroom:leave", () => party.room?.removeEventListener("from", onTomato), { once: true }); }

  /* ---------- one question: Map(player id -> { value, left, ok }) ---------- */
  async function ask(q, opts) {
    markSeen("q", q); answered.clear(); hits.clear();
    const playing = inPlay(), local = !remote;
    const btns = opts.map((o, i) => { const b = h(local ? "button" : "div", { class: "ls-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q);
    show(text, h("div", { class: "ls-answers" }, btns)); fit(text, 36, 20); btns.forEach((b) => fit(b.lastChild, 23, 13));
    laeSfx("ask"); playing.forEach((p) => tag(p)); live = true;
    const res = new Map();
    if (local) {
      const r = await new Promise((done) => {
        const t = life.track(countdown(MS, (l) => bar.set(l / MS), () => end(null)));
        const onKey = (e) => { if (e.key.length !== 1) return; const i = Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())); if (btns[i]) { e.preventDefault(); end(opts[i]); } };
        const bye = () => end(null);
        function end(value) { const left = t.left(); t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done({ value, left }); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(opts[i]); }));
        btns[0].focus({ preventScroll: true });
      });
      res.set(me.id, { ...r, ok: r.value === q.a });
    } else {
      sendCrowd(true);
      const ans = await collect(playing, { kind: "choice", q: q.q, options: opts, skin: "lk-live", look: "rapid", meta: `Worth ${worth()}` },
        { ms: MS, bar, onAnswer: (pid) => { answered.add(pid); const p = players.find((x) => x.id === pid); if (p) tag(p, "Locked in"); laeSfx("lock"); } });
      playing.forEach((p) => { const a = ans.get(p.id); res.set(p.id, a ? { value: a.value, left: a.left, ok: a.value === q.a } : { value: null, left: 0, ok: false }); });
    }
    live = false;
    if (!life.alive) return res;
    btns.forEach((b) => { const right = b.dataset.value === q.a; b.classList.add(right ? "correct" : "off"); if (local && !right && res.get(me.id).value === b.dataset.value) b.classList.add("wrong"); });
    playing.forEach((p) => { const r = res.get(p.id), i = opts.indexOf(r.value); tag(p, i < 0 ? "No answer" : `Said ${"ABCD"[i]}`, r.ok ? "good" : "bad"); });
    laeSfx(playing.some((p) => res.get(p.id).ok) ? "right" : "wrong");
    await hold(1300);
    return res;
  }

  /* ---------- the show ---------- */
  const title = (big, ...lines) => show(h("div", { class: "ls-big" }, big), lines.filter(Boolean).map((l) => (l instanceof Node ? l : h("p", {}, l))));
  const hud = () => { if (!solo) ui.hud("Round", `${round} of ${ROUNDS}`); ui.hud("Question", Math.max(1, q_n)); if (solo) ui.hud("Right in a row", run); else ui.hud("Worth", worth()); };
  let round = 1, quiet = 0, run = 0, dry = false;
  players.forEach((p) => { p.out = true; spot.get(p.id).el.classList.add("fell"); }); paint(); box.hidden = true;
  title("Live at Eight", solo ? "Tonight, one player and one trapdoor." : `Tonight’s players: ${names(players.map((p) => p.name))}.`).classList.add("intro");
  players.forEach((p) => tell(p, { step: "stand", text: "You’re on in a moment" }));
  await hold(3200); // the curtain is still opening for the first second or so

  for (; round <= (solo ? 1 : ROUNDS) && life.alive && !dry && quiet < 3; round++) {
    q_n = 0; hud();
    if (round > 1) { title(`Round ${round}`, `${people(viewers)} people are watching.`); players.forEach((p) => tell(p, { step: "stand", text: `Round ${round}. Back on your trapdoor!` })); }
    await rise(players); if (!life.alive) return;
    await hold(round > 1 ? 900 : 500);
    for (const c of ["3", "2", "1"]) { if (!life.alive) return; show(h("div", { class: "ls-count" }, c)); laeSfx("count"); await hold(700); }
    if (!life.alive) return;
    laeSfx("onair");
    while (life.alive && q_n < (solo ? Infinity : MAX_Q)) {
      const q = deal(q_n); if (!q) { dry = true; break; }
      q_n++; crowd().forEach((p) => { p.tomatoes = Math.min(TOMATOES, p.tomatoes + 1); }); seat(); hud();
      const playing = inPlay(), prize = worth(), res = await ask(q, shuffle([q.a, ...q.w])); if (!life.alive) return;
      const good = playing.filter((p) => res.get(p.id).ok), bad = playing.filter((p) => !res.get(p.id).ok), jam = !solo && !good.length;
      quiet = playing.every((p) => res.get(p.id).value === null) ? quiet + 1 : 0;
      const quick = good.length ? good.reduce((s, p) => s + res.get(p.id).left / MS, 0) / good.length : 0;
      good.forEach((p) => { p.score += solo ? 0 : prize; }); if (solo && good.length) run++;
      const fall = jam ? [] : bad, gain = (good.length ? 150_000 + 40_000 * q_n + 250_000 * quick : 0) + (solo ? 0 : fall.length * 300_000) + (jam ? 100_000 : 0);
      if (fall.length) await drop(fall); if (!life.alive) return;
      if (gain) audience(gain);
      if (solo) me.score = Math.round(viewers / 1000);
      paint(); hud(); playing.forEach((p) => tag(p));
      const left = inPlay(), fact = factsFor(q.key || q.q, q.why)[0], says = (p) => { const v = res.get(p.id).value; return v === null ? `${p.name} ran out of time.` : `${p.name} said ${v}${stop(v)}`; };
      const tail = h("p", { class: "ls-fact" }, fact || "");
      const page = solo ? (good.length ? title("Still on air!", `It was ${q.a}${stop(q.a)}`, tail) : title("Off the air!", res.get(me.id).value === null ? "Time ran out." : `You said ${res.get(me.id).value}${stop(res.get(me.id).value)}`, `It was ${q.a}${stop(q.a)}`, tail))
        : jam ? title("The doors jammed!", `Nobody got it, so everyone stays. It was ${q.a}${stop(q.a)}`, tail)
        : fall.length ? title("Off the air!", fall.length === 1 ? says(fall[0]) : `Down go ${names(fall.map((p) => p.name))}.`, `It was ${q.a}${stop(q.a)}`, tail)
        : title("All still standing!", `It was ${q.a}${stop(q.a)}`, tail);
      if (page.scrollHeight > page.clientHeight + 4) page.classList.add("tight");
      if (jam) laeSfx("jam"); else if (!fall.length) laeSfx("cheer");
      for (const p of playing) { const r = res.get(p.id); tell(p, { step: r.ok ? "safe" : jam ? "jam" : "out", pts: prize, score: p.score, a: q.a, late: r.value === null }); }
      crowd().filter((p) => !fall.includes(p)).forEach((p) => tell(p, { step: "crowd", open: false, left: p.tomatoes, on: left.map(card) }));
      await hold(fact ? 6000 : 4200, true); if (!life.alive) return;
      if (solo ? !good.length : left.length < 2 || quiet >= 3) break;
    }
    if (solo || !life.alive) break;
    if (quiet >= 3) break; // everyone has wandered off
    const won = inPlay(), bonus = worth() * 3; won.forEach((p) => { p.score += bonus; }); paint();
    laeSfx("win"); won.forEach((p) => spot.get(p.id).el.classList.add("win"));
    title(won.length === 1 ? `${won[0].name} wins the round!` : "The round is shared!", `${won.length === 1 ? "Last one standing" : names(won.map((p) => p.name))}: ${bonus.toLocaleString()} bonus points${won.length > 1 ? " each" : ""}.`);
    players.forEach((p) => tell(p, { step: won.includes(p) ? "won" : "lost", pts: bonus, score: p.score, who: names(won.map((x) => x.name)) }));
    await hold(4200, true); won.forEach((p) => spot.get(p.id).el.classList.remove("win"));
  }
  if (!life.alive) return;
  window.removeEventListener("resize", place); party.room?.removeEventListener("from", onTomato);
  music();
  players.forEach((p) => { p.out = false; });
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  if (solo ? run >= STAR_RUN : top) { // the winner's film: not when nobody scored, and on your own it has to be earned
    if (party.room) phoneWait("Eyes on the TV! Mind the trapdoor.");
    await playFilm(boogieFilm(best), players); if (!life.alive) return;
  }
  finish(ui.body, game, players, {
    lines: solo ? [`${people(viewers)} people were watching at the end. You got ${run} right in a row.`] : top ? [best.length > 1 ? `${names(best.map((p) => p.name))} tie on ${top.toLocaleString()}.` : `${best[0].name} wins the show with ${top.toLocaleString()} points.`] : ["Nobody scored tonight."],
    onAgain: () => play(root, game),
  });
}
