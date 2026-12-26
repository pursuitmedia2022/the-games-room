// Lie Detector: The Truth Machine (Kevin 2026-12-25). The Professor's machine makes a claim and you call it, truth or lie.
// Everybody stands in a glass tank. A wrong call (or none) pours gunge in, and the third fills it: the lot lands on your head.
// Party: twelve tests, up to 8 players on their phones; being gunged costs half your points and you start again with an empty tank.
// Solo: one tank, as many tests as you can pass before it's full. Quick right answers score up to 50.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/truthmachine.css).
import { h, timerBar, lifecycle, countdown, tens } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { statements } from "../data/truefalse.js";
import { subjectName } from "../data/subjects.js";
import { factsFor } from "../data/facts.js";
import { musicStart, themeSong } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { GUNGE_FILM } from "../lib/tmfilm.js";
import { profFilm } from "../lib/tmwin.js";
import { tub, labReady, labSfx as sfx, FULL } from "../lib/truthlab.js";
import { brief } from "../lib/brief.js";

const TESTS = 12, MS = 15_000;
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the first test

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("lie");
  const loading = labReady(), ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(GUNGE_FILM);
  // When the music video is about to play, the start screen has the background tune and leaves the song to the video.
  themeSong(film ? "liedetector" : "gungesong", "liedetector");
  const subject = await intro(ui.body, game, {
    subjects: true,
    rules: ["The machine makes a claim. Call it truth or lie before the clock runs out.", "A wrong call, or no call, pours gunge into your tank.",
      "Three of those and the tank’s full. The lot lands on your head.", "With friends, getting gunged costs you half your points. Highest score after twelve tests wins.", "On your own, see how many tests you pass before your tank is full.", "Quick right answers score up to 50."],
  });
  if (!life.alive) return;
  // The lobby has to go before the video: the lounge music plays for as long as a lobby is on the page.
  ui.body.querySelector(".lobby3")?.remove();
  lookFelt("lab");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. Here comes the gunge!");
    await playFilm(GUNGE_FILM, gamePlayers());
    if (!life.alive) return;
  }
  await loading;
  if (!life.alive) return;
  musicStart("liedetector"); // the end page's song takes over from it
  await brief(game); if (!life.alive) return;

  const players = gamePlayers(), remote = isParty(players), solo = players.length === 1, me = players[0];
  players.forEach((p) => { p.score = 0; p.wrong = 0; });
  const deck = fresh("tf", statements(subject)), last = solo ? deck.length : Math.min(TESTS, deck.length);
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "tm", ...msg });
  let no = 0, passed = 0;

  /* ---------- the laboratory ---------- */
  const n = players.length, gap = Math.min(260, 1240 / n), size = n > 4 ? 72 : 78; // stage units for one unit of the 3D tank
  const bar = timerBar(), box = h("div", { class: "tm-screen", "aria-live": "polite" }), needle = h("div", { class: "tm-needle" }), row = h("div", { class: "tm-row" }), spot = new Map();
  players.forEach((p, i) => {
    const t = tub(chipEl(p, "tm-face")), tag = h("span", { class: "tm-tag" });
    row.append(h("div", { class: "tm-p", "data-pid": String(p.id), style: { left: `${800 + (i - (n - 1) / 2) * gap}px`, "--u": `${size}px`, "--w": `${gap - 10}px` } }, t.el, h("b", {}, p.name), tag));
    spot.set(p.id, { el: row.lastChild, t, tag });
  });
  const stage = h("div", { class: "tm-stage", id: "tm" }, h("div", { class: "tm-bg" }), h("div", { class: "tm-lamps", "aria-hidden": "true" }), needle, box, row);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const foot = lp ? 0 : document.querySelector(".nr-bot")?.offsetHeight || 0, y1 = innerHeight - foot; // the score tags end at 786: keep them above the bottom row
    const k = lp ? Math.min(w / 1480, innerHeight / 740) : Math.min(w / 1600, innerHeight / 900, y1 / 794);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${Math.min(innerHeight / 2 - 450 * k, foot ? y1 - 794 * k : 1e4)}px) scale(${k})`;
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
  const tag = (p, text = "", cls = "") => { const t = spot.get(p.id).tag; t.textContent = text; t.className = `tm-tag ${text ? "on" : ""} ${cls}`; };
  const scores = () => players.forEach((p) => tag(p, p.score.toLocaleString()));
  const show = (cls, ...kids) => { const d = h("div", { class: `tm-in ${cls}` }, kids.flat().filter(Boolean)); box.replaceChildren(d); if (d.scrollHeight > d.clientHeight + 2) d.classList.add("tight"); return d; };
  const kick = (t) => h("div", { class: "tm-k" }, t), big = (t, c = "") => h("div", { class: `tm-big ${c}` }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null);
  const prof = () => h("img", { class: "tm-prof", src: "/brand/truth-machine/prof.webp", alt: "" });
  const hud = () => { ui.hud("Test", solo ? Math.max(1, no) : `${Math.max(1, no)} of ${last}`); if (solo) ui.hud("Score", me.score.toLocaleString()); };

  /* ---------- one claim: Map(player id -> { value, left }) ---------- */
  async function ask(st) {
    markSeen("tf", st); place();
    const text = h("p", { class: "question" }, st.s), btn = (v, label) => h("button", { class: `tm-btn ${v ? "truth" : "lie"}`, type: "button" }, label);
    const btns = remote ? [] : [btn(true, "Truth"), btn(false, "Lie")];
    show("ask", prof(), h("div", { class: "tm-claim" }, kick(st.sub ? subjectName(st.sub) : "The machine says"), text, btns.length ? h("div", { class: "tm-btns" }, btns) : null));
    fit(text, remote ? 42 : 36, 20);
    needle.className = "tm-needle think"; scores(); sfx("ask");
    if (!remote) {
      const r = await new Promise((done) => {
        const t = life.track(countdown(MS, (l) => bar.set(l / MS), () => end(null)));
        const onKey = (e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); end(e.key === "ArrowLeft"); } }, bye = () => end(null);
        function end(value) { const left = t.left(); t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done({ value, left }); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(!i); }));
      });
      return new Map([[me.id, r]]);
    }
    return collect(players, (p) => ({ kind: "tf", look: "truthlab", skin: "lk-lab", q: st.s, wrong: p.wrong }),
      { ms: MS, bar, onAnswer: (pid) => { const p = players.find((x) => x.id === pid); if (p) tag(p, "Locked in", "gold"); sfx("lock"); } });
  }

  /* ---------- the game ---------- */
  hud(); scores(); sfx("on"); requestAnimationFrame(() => requestAnimationFrame(place)); // again, now that the scores have given the bottom row its full height
  show("title", prof(), h("div", { class: "tm-claim" }, big("The Truth Machine"), line(solo ? "Three wrong calls and your tank is full." : "Three wrong calls and you’re wearing it.")));
  players.forEach((p) => tell(p, { step: "wait", big: "Get ready", text: "Keep your tank empty.", wrong: 0 }));
  await hold(3400); // the curtain is still opening for the first second or so

  while (life.alive && no < last && !(solo && me.wrong >= FULL)) {
    const st = deck[no]; no++; hud();
    players.forEach((p) => { const s = spot.get(p.id); s.t.drain(); s.el.classList.remove("good", "bad"); });
    const got = await ask(st); if (!life.alive) return;
    needle.className = `tm-needle ${st.t ? "truth" : "lie"}`;
    const good = [], bad = [], gunged = [];
    for (const p of players) {
      const r = got.get(p.id), ok = !!r && r.value === st.t, s = spot.get(p.id), pts = ok ? tens(10 + 40 * (r.left / MS)) : 0;
      s.el.classList.add(ok ? "good" : "bad");
      if (ok) { good.push(p); p.score += pts; tag(p, `+${pts}`, "good"); tell(p, { step: "ok", truth: st.t, pts, wrong: p.wrong, score: p.score }); continue; }
      bad.push(p); p.wrong++;
      const none = !r || r.value === null, full = p.wrong >= FULL;
      if (full) { gunged.push(p); s.t.gunge(); if (!solo) { p.score = tens(p.score / 2); p.wrong = 0; } } else s.t.fill(p.wrong);
      tag(p, full ? "Gunged!" : none ? "No answer" : "Wrong", full ? "slime" : "bad");
      tell(p, { step: full ? "gunged" : "no", truth: st.t, none, wrong: full ? FULL : p.wrong, score: p.score, solo });
    }
    passed += solo ? good.length : 0; hud();
    sfx(good.length ? "right" : "wrong"); if (gunged.length) sfx("gunge"); else if (bad.length) sfx("pour");
    const why = st.why || factsFor(st.s)[0];
    const who = gunged.length ? (solo ? "Your tank’s full, and it’s all over you." : gunged.length < 4 ? `${names(gunged.map((p) => p.name))} ${gunged.length > 1 ? "lose" : "loses"} half their points.` : `${gunged.length} players lose half their points.`)
      : solo ? (bad.length ? `${me.wrong === 1 ? "Two more" : "One more"} like that and you’re wearing it.` : "") : !bad.length ? "Nobody fell for it." : !good.length ? "And everybody fell for it." : "";
    show("say", big(st.t ? "It’s the truth!" : "It’s a lie!", st.t ? "t" : "f"), line(why), line(who, "tm-who"));
    if (gunged.length) setTimeout(() => { stage.classList.add("shake"); setTimeout(() => stage.classList.remove("shake"), 500); }, 1250);
    await hold(gunged.length ? 6400 : why ? 5200 : 3800, true); if (!life.alive) return;
  }
  if (!life.alive) return;

  /* ---------- the end ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  if (!solo) {
    players.forEach((p) => spot.get(p.id).t.drain()); scores(); needle.className = "tm-needle truth";
    if (top) best.forEach((p) => spot.get(p.id).el.classList.add("win"));
    sfx(top ? "win" : "wrong");
    show("say final", kick("The machine has spoken"), big(!top ? "Nobody wins!" : best.length > 1 ? `${names(best.map((p) => p.name))}!` : `${best[0].name} wins!`, "t"), line(top ? `${top.toLocaleString()} points${best.length > 1 ? " each" : ""}, and that’s the truth.` : "Not a single point between you."));
    players.forEach((p) => tell(p, { step: "wait", big: best.includes(p) && top ? "You win!" : "All done", text: `${p.score.toLocaleString()} points.`, wrong: 0 }));
    await hold(4600, true); if (!life.alive) return;
  }
  if (top && (!solo || me.wrong < FULL)) { if (party.room) phoneWait("Eyes on the TV! It’s the Professor’s turn."); await playFilm(profFilm(best), players); if (!life.alive) return; } // alone: only if you stayed out of the gunge
  spot.forEach((s) => s.t.stop());
  window.removeEventListener("resize", place);
  finish(ui.body, game, players, {
    lines: solo ? [me.wrong < FULL ? `You passed ${passed} of ${no} tests, and the claims ran out before your tank filled up.` : `You passed ${passed} ${passed === 1 ? "test" : "tests"} before your tank was full.`] : [`${last} tests.`],
    onAgain: () => play(root, game), end: solo && me.wrong >= FULL ? { winners: [] } : {}, // alone with a full tank: gunged, whatever the score
  });
}
