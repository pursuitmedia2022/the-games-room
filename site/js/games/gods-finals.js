// The last round of Sum of the Gods: one of three, drawn by Zeus (Kevin 29 Dec 2026: "Lets go with all the finals").
//   The Thunder Floor: five gold platforms, one right answer, and lightning for the rest. The Weigh-In: everybody against Zeus on a pair of gold scales.
//   Up for the Throne: right answers raise your platform, and from the top one hard sum wins Zeus's chair.
// G is what games/sum-of-the-gods.js hands over. The sums are in lib/sums.js, the places in lib/godscene.js.
import { h, countdown } from "../lib/util.js";
import { party } from "../lib/party.js";
import { godsSfx as sfx, godEl } from "../lib/gods.js";
import { platforms, sumsFor, floodSums, work } from "../lib/sums.js";
import { knows } from "../lib/rivals.js";
import { keyPad } from "../lib/sumpad.js";
import { pic, strike } from "../lib/godscene.js";

const one = (l) => l[Math.floor(Math.random() * l.length)], big = (n) => n.toLocaleString("en-AU");

/* ---------- The Thunder Floor ---------- */
export async function floor(G) {
  const { S, stage, players, remote, show, under, askAll, tell, hold, heights, names, ui } = G, N = players.length, TURNS = 8, used = new Set();
  const says = ["Nobody stand on\nthe wrong one.\nActually, do.", "I’ve been saving\nthis lightning all year.", "Eeny, meeny,\nminey, ZAP.", "This floor is new.\nTry not to scorch it.", "Hold on to your sandals."];
  S.open("The Thunder Floor", { bg: "storm", host: "zeus", cls: "floor", d: 60 });
  const D = [[230, 300, 230], [610, 268, 230], [990, 300, 230], [420, 500, 270], [800, 500, 270]], discs = D.map(([x, y, w], i) => { const label = h("b", { class: "sg-plat-n" }), el = h(remote ? "div" : "button", { class: "sg-plat", type: remote ? null : "button", style: { left: `${x - w / 2}px`, top: `${y - w * .085}px`, width: `${w}px`, "--w": `${w}px`, animationDelay: `${-i * .7}s` } }, pic("disc"), label); S.box.append(el); return { x, y, w, el, label }; });
  players.forEach((p) => S.box.append(S.who(p).el));
  const alive = new Set(players), gap = Math.min(146, 1040 / Math.max(1, N - 1)), spot = (i) => 610 + (i - (N - 1) / 2) * gap, home = (ms) => { players.forEach((p, i) => { S.who(p).el.classList.toggle("ghost", !alive.has(p)); S.who(p).el.classList.remove("up"); S.put(p, spot(i), 716, { ms }); }); }; home(0);
  for (let t = 0; t < TURNS && G.at() && (alive.size > 1 || !t); t++) {
    const { q, a, list, right } = platforms(t, used), ms = Math.max(9000, 17_000 - t * 1200); let off = [];
    G.clearTags(); players.forEach((p) => !alive.has(p) && S.tag(p, "Struck", "bad")); discs.forEach((d, i) => { d.label.textContent = list[i]; d.el.className = "sg-plat"; d.el.disabled = false; }); sfx("ask"); ui.hud("Jump", t + 1); ui.hud("Still up", alive.size); S.say(says[t % says.length], 4000);
    const view = () => show("ask", h("div", { class: "sg-cap" }, "Jump to"), h("div", { class: "sg-ask" }, q), h("p", {}, "Wrong platform? Zap."));
    const { got } = await askAll({ ms, soloMs: ms * 1.3, head: () => "Jump to the right answer!", sum: q, spec: { kind: "choice", options: list, letters: false }, view, own: remote ? null : (end) => { off = discs.map((d, i) => { const f = () => { discs.forEach((x) => { x.el.classList.toggle("on", x === d); x.el.disabled = true; }); end(i); }; d.el.addEventListener("click", f, { once: true }); return () => d.el.removeEventListener("click", f); }); discs[0].el.focus({ preventScroll: true }); }, cpu: (p) => (knows(p, .15 + t * .08) ? right : one([0, 1, 2, 3, 4].filter((i) => i !== right))) });
    off.forEach((f) => f()); if (!G.at()) return; G.clearTags();
    const res = players.map((p) => { const v = got.get(p.id) ?? null; return { p, v, ok: v === right, up: alive.has(p) }; }), on = discs.map(() => 0), tot = discs.map((_, i) => res.filter((r) => r.v === i).length);
    for (const r of res) { if (r.v === null) continue; const d = discs[r.v], n = tot[r.v], k = on[r.v]++, front = n > 3 && k % 2, m = n > 3 ? (front ? n >> 1 : n - (n >> 1)) : n, at = n > 3 ? k >> 1 : k, gap = Math.min(74, (d.w * .8) / Math.max(1, m)); S.act(r.p, "hop"); S.who(r.p).el.classList.add("up"); S.who(r.p).el.style.zIndex = front ? 2 : 1; S.put(r.p, d.x + (at - (m - 1) / 2) * gap, d.y + d.w * .03 + (n > 3 ? (front ? 20 : -14) : 0), { ms: 700, ease: "cubic-bezier(.3,1.2,.5,1)" }); }
    sfx("join"); await hold(1500); if (!G.at()) return;
    const saved = res.some((r) => r.ok && r.up), hit = res.filter((r) => !r.ok); discs.forEach((d, i) => { if (i === right) d.el.classList.add("right"); else { d.el.classList.add("struck"); } });
    for (const i of [0, 1, 2, 3, 4]) if (i !== right && (tot[i] || Math.random() < .5)) { strike(stage, discs[i].x, discs[i].y); }
    res.filter((r) => r.v === null).forEach((r) => strike(stage, S.who(r.p).x, 650)); stage.classList.remove("flashing"); void stage.offsetWidth; stage.classList.add("flashing"); sfx("thunder"); hit.forEach((r) => S.act(r.p, "zap")); await hold(700);
    const out = saved ? hit.filter((r) => r.up) : []; out.forEach((r) => alive.delete(r.p)); hit.forEach((r) => { S.who(r.p).el.classList.remove("up"); if (r.v !== null) S.put(r.p, spot(players.indexOf(r.p)), 716, { ms: 700, turn: 160, ease: "cubic-bezier(.6,0,.9,.6)" }); S.tag(r.p, r.up && !saved ? "Lucky!" : r.up ? "Struck" : "Zapped", "bad"); });
    res.forEach((r) => { r.by = r.ok ? (r.up ? 100 : 50) : 0; }); show("ask", h("div", { class: "sg-ask small" }, `${q} = `, h("em", {}, big(a))), h("p", {}, !saved ? "Nobody left standing got it, so nobody is out." : out.length ? `${out.length > 3 ? `${out.length} of you` : names(out.map((r) => r.p.name))} ${out.length === 1 ? "is" : "are"} out.` : "Everybody’s still up there."));
    await hold(500); if (!G.at()) return; res.forEach((r) => G.move(r.p, r.by)); heights(); ui.hud("Still up", alive.size);
    res.forEach((r) => tell(r.p, { step: "did", ok: r.ok, big: r.ok ? "Still standing!" : r.v === null ? "You never jumped!" : "ZAP!", text: r.ok ? `${q} = ${big(a)}.${r.up ? "" : " Back from the dead, for 50."}` : `${q} = ${big(a)}. ${r.up && !saved ? "But nobody got it, so you’re still in." : "Keep jumping: right answers are worth 50."}`, by: r.by })); await hold(2600, true); home(700); await hold(750);
  }
  if (!G.at()) return; const last = [...alive]; S.say("Fine. You win.\nWho’s cleaning the floor?"); show("ask", h("div", { class: "sg-big" }, last.length === 1 ? `${last[0].name} is the last one up!` : "Still standing!"), h("p", {}, last.length > 1 ? `${last.length > 3 ? `${last.length} of you` : names(last.map((p) => p.name))} survived. 300 each.` : "300 points for keeping your eyebrows.")); await hold(900); if (!G.at()) return;
  last.forEach((p) => { S.tag(p, "Survived", "gold"); G.move(p, 300); }); heights(); sfx("exact"); last.forEach((p) => tell(p, { step: "did", ok: true, big: "You survived!", text: "300 points for the last ones standing.", by: 300 })); await hold(4200, true);
}

/* ---------- The Weigh-In ---------- */
export async function scales(G) {
  const { S, stage, players, remote, me, show, under, tell, hold, heights, names, ui, life, bar } = G, N = players.length, MS = 60_000, HEAVY = 6 * N, solo = !remote;
  S.open("The Weigh-In", { bg: "courtyard", host: "", cls: "weigh", d: solo ? 60 : 46 });
  // the scales, in units of their own: 1100 wide, the beam's middle at 550, 90
  const beam = h("div", { class: "sg-beam" }, pic("scale-beam")), pan = (c) => h("div", { class: `sg-pan ${c}` }, h("div", { class: "sg-bars" }), pic("scale-pan"), h("div", { class: "sg-riders" })), L = pan("l"), R = pan("r"), rig = h("div", { class: "sg-scales" }, pic("scale-post", "sg-post"), beam, L, R), count = h("div", { class: "sg-tally l" }), his = h("div", { class: "sg-tally r" }); rig.append(count, his); S.box.append(rig);
  players.forEach((p, i) => { const a = S.who(p); L.lastChild.append(a.el); a.el.style.transition = "none"; const n = Math.ceil(N / 2), top = N > 4 && i < n, k = top ? i : N > 4 ? i - n : i, m = top ? n : N > 4 ? N - n : N; S.put(p, (k - (m - 1) / 2) * (solo ? 74 : 62), top ? -34 : 6, { ms: 0 }); }); R.lastChild.append(h("div", { class: "sg-act", style: { "--d": "92px" } }, h("div", { class: "sg-bob" }, godEl("zeus"))));
  let left = MS, open = false, ours = 0, theirs = 0, pad = null, end = null; const st = new Map(players.map((p) => [p.id, { i: 0, right: 0, wrong: 0 }])), round = Math.random().toString(36).slice(2, 7), sums = floodSums(70), ask = ([a, op, b]) => `${a} ${op} ${b}`;
  const drop = (el, n) => { while (el.children.length > n) el.lastChild.remove(); while (el.children.length < n) { const i = el.children.length, r = i % 5, f = Math.floor(i / 5); el.append(pic("scale-bar", "sg-bar", { left: `${-150 + r * 60 + (f % 2) * 24}px`, bottom: `${f * 21}px` })); } };
  const lean = () => { const d = Math.max(-1, Math.min(1, (HEAVY + theirs - ours) / HEAVY)), deg = d * 9; beam.style.transform = `rotate(${deg}deg)`; const y = Math.sin(deg * Math.PI / 180) * 442, x = 442 - Math.cos(deg * Math.PI / 180) * 442; L.style.transform = `translate(${x}px, ${-y}px)`; R.style.transform = `translate(${-x}px, ${y}px)`; count.textContent = `You: ${ours}`; his.textContent = `Zeus: ${HEAVY + theirs}`; drop(L.firstChild, Math.min(15, Math.ceil(ours / HEAVY * 12))); drop(R.firstChild, Math.min(15, 12 + Math.ceil(theirs / HEAVY * 12))); }; lean();
  const say = (t) => { const b = h("div", { class: "sg-bubble on sg-zeusay" }, t); rig.querySelector(".sg-zeusay")?.remove(); rig.append(b); setTimeout(() => b.remove(), 4800); };
  const best = () => Math.max(...players.map((p) => st.get(p.id).right)), sync = (p) => { const s = st.get(p.id); tell(p, { step: "flood", round, sums, at: s.i, right: s.right, need: 0, ms: left, weigh: true }); };
  const board = (extra) => show("ask", h("div", { class: "sg-cap" }, "Out-weigh Zeus!"), h("p", {}, "Right: a gold bar on your side. Wrong: it lands on his."), extra || null); board(remote ? h("p", {}, "Quick sums on your phones") : null);
  say("It’s the beard.\nThe beard is heavy."); sfx("title"); players.forEach((p) => tell(p, { step: "wait", face: "zeus", big: "The Weigh-In!", text: `Quick sums. You all need ${HEAVY} gold bars to out-weigh Zeus.` })); if (solo) { players.forEach((p) => S.tag(p)); } await hold(5200, true); if (!G.at()) return;
  function drive(p, i, v) { const s = st.get(p.id); if (!open || !(i >= s.i) || !sums[i]) return; const ok = v === work(...sums[i]); s.i = i + 1; if (ok) { s.right++; ours++; if (!p.cpu) sfx("join"); } else { s.wrong++; theirs++; if (!p.cpu) sfx("no"); } S.act(p, ok ? "hop" : "zap"); lean(); ui.hud("Best adder", `${names(players.filter((q) => st.get(q.id).right === best()).slice(0, 2).map((q) => q.name))} ${best()}`); sync(p); if (ours >= HEAVY + theirs) setTimeout(() => end?.(), 700); return ok; }
  const from = (e) => { const { pid, msg } = e.detail, p = G.byId(pid); if (p && msg?.t === "dive" && msg.round === round) drive(p, msg.i, msg.v); }; party.room?.addEventListener("from", from);
  const bots = players.filter((p) => p.cpu).map((p) => { const pace = 8500 - p.skill * 4500; return { p, pace, next: MS - pace * (.7 + Math.random() * .5) }; }); let joke = 40_000; open = true; sfx("ask");
  await new Promise((done) => {
    let over = false; const t = life.track(countdown(MS, (l) => { left = l; bar.set(l / MS); if (l < joke) { joke -= 20_000; say(one(["I had a big breakfast.\nIt was a cow.", "Muscle weighs more\nthan gold. Look it up.", "Stop adding things!\nIt’s very adding of you."])); } for (const b of bots) if (open && l <= b.next) { const s = st.get(b.p.id), a = work(...sums[s.i]); drive(b.p, s.i, knows(b.p, .1) ? a : a + 1); b.next = l - b.pace * (.7 + Math.random() * .6); } }, () => end())), bye = () => end();
    end = () => { if (over) return; over = true; t.stop(); window.removeEventListener("gamesroom:leave", bye); bar.set(0); done(); }; window.addEventListener("gamesroom:leave", bye);
    if (remote) return players.forEach(sync);
    const q = h("span"), tally = h("p"), next = (note) => { const s = st.get(me.id); q.textContent = `${ask(sums[s.i])} = `; tally.textContent = note || `${s.right} right`; pad.clear(); };
    pad = keyPad({ sound: sfx, label: "Go", onGo: (v) => { const was = sums[st.get(me.id).i]; next(drive(me, st.get(me.id).i, v) ? "" : `No, ${ask(was)} = ${work(...was)}`); } }); show("ask", h("div", { class: "sg-ask small" }, q, pad.out), tally); next("A gold bar for every right answer"); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true });
  });
  open = false; pad?.stop(); party.room?.removeEventListener("from", from); if (!G.at()) return; under("");
  const won = ours >= HEAVY + theirs, m = best(), top = players.filter((p) => m && st.get(p.id).right === m), res = players.map((p) => { const s = st.get(p.id); return { p, n: s.right, by: s.right * 20 + (won ? 200 : 0) + (top.includes(p) ? 200 : 0) }; });
  if (won) { rig.classList.add("tipped"); beam.style.transform = "rotate(-13deg)"; L.style.transform = "translate(12px, 100px)"; R.style.transform = "translate(-12px, -100px)"; } say(won ? "Put me down!\nI’m scared of heights!" : "Ha! Undefeated.\nPass the cheese."); sfx(won ? "exact" : "none");
  show("ask", h("div", { class: "sg-big" }, won ? "You out-weighed Zeus!" : "Zeus wins by a sandwich!"), h("p", {}, `${won ? "200 points each. " : ""}${top.length ? `${top.length > 3 ? `${top.length} of you` : names(top.map((p) => p.name))} added the most: ${m} bars, for 200 extra.` : ""}`)); await hold(1800); if (!G.at()) return;
  res.forEach((r) => { S.tag(r.p, `${r.n}`, top.includes(r.p) ? "gold" : "good"); G.move(r.p, r.by); }); heights(); sfx("up"); res.forEach((r) => tell(r.p, { step: "did", ok: r.by > 0, big: won ? "Zeus is up in the air!" : top.includes(r.p) ? "Best adder!" : "Zeus was too heavy!", text: `You added ${r.n} gold bars.${top.includes(r.p) ? " Nobody added more: 200 extra." : ""}`, by: r.by })); await hold(5200, true);
}

/* ---------- Up for the Throne ---------- */
export async function throne(G) {
  const { S, players, remote, show, under, askAll, tell, hold, heights, names, ui, placeOf } = G, N = players.length, TOP = 7, TURNS = 10, used = new Set(), solo = !remote;
  S.open("Up for the Throne", { bg: "throne", host: "", cls: "climb", d: 60 });
  const zeus = h("div", { class: "sg-act sg-onthrone", style: { "--d": "78px" } }, h("div", { class: "sg-bob" }, godEl("zeus"))), bubble = h("div", { class: "sg-bubble sg-thronesay" }), sit = () => { const [x, y] = S.at(800, 238); zeus.style.transform = `translate(${x}px, ${y}px)`; bubble.style.left = `${x + 84}px`; bubble.style.top = `${y - 92}px`; }; S.box.append(zeus, bubble); sit(); const say = (t) => { bubble.textContent = t; bubble.classList.remove("on"); void bubble.offsetWidth; bubble.classList.add("on"); };
  const lift = new Map(), span = Math.min(186, 1400 / N), X = (i) => 800 + (i - (N - 1) / 2) * (N < 5 ? 250 : span), Y = (s) => (solo ? 540 : 660) - s * (solo ? 32 : 46), W = Math.min(170, span - 14);
  players.forEach((p, i) => { p.step = placeOf(p) <= Math.ceil(N / 3) ? 2 : placeOf(p) <= Math.ceil(N * 2 / 3) ? 1 : 0; const d = h("div", { class: "sg-lift", style: { width: `${W}px`, left: `${X(i) - W / 2}px` } }, pic("disc"), h("b", { class: "sg-plat-n" })); S.box.append(d); lift.set(p.id, d); }); players.forEach((p) => S.box.append(S.who(p).el));
  const rise = (ms = 800) => players.forEach((p, i) => { S.put(p, X(i), Y(p.step), { ms }); const d = lift.get(p.id); d.style.transition = `transform ${ms}ms cubic-bezier(.4,.1,.2,1)`; d.style.transform = `translateY(${Y(p.step) - W * .13}px)`; d.lastChild.textContent = p.step === TOP ? "Top!" : p.step; d.classList.toggle("top", p.step === TOP); }); rise(0);
  let king = null; say("I’ve sat here 4,000 years.\nIt’s mostly dents now.");
  for (let t = 0; t < TURNS && G.at() && !king; t++) {
    const s = sumsFor(Math.min(4, t >> 1), used), g = sumsFor(4, used), sum = t < 2 ? s.mortal : s.hero, mine = (p) => (p.step === TOP ? g.god : sum), up = players.filter((p) => p.step === TOP); G.clearTags(); up.forEach((p) => S.tag(p, "For the throne!", "gold")); ui.hud("Sum", `${t + 1} of ${TURNS}`); ui.hud("Highest", names(players.filter((p) => p.step === Math.max(...players.map((q) => q.step))).slice(0, 2).map((p) => p.name))); sfx("ask");
    if (t) say(up.length ? `${up[0].name.split(" ")[0]} wants my chair.\nIt’s still warm.` : one(["Mind the cushions.", "It reclines.\nI’m not showing you.", "I can hear you all\nadding down there.", "There’s a queue?\nThere’s never a queue."]));
    const view = (pad) => show("ask", h("div", { class: "sg-ask small" }, `${(pad ? mine(G.me) : sum).q} = `, pad?.out || h("em", {}, "?")), up.length ? h("p", {}, `${names(up.slice(0, 2).map((p) => p.name))}: a harder sum, for the throne!`) : h("p", {}, "Right: up one. First: up two. Wrong: down one."));
    const { got, order } = await askAll({ ms: up.length ? 24_000 : 17_000, soloMs: up.length ? 36_000 : 26_000, head: (p) => (p.step === TOP ? "For the throne!" : "Right: up you go!"), sum: (p) => `${mine(p).q} =`, spec: { kind: "key" }, view, cpu: (p) => (knows(p, p.step === TOP ? .95 : t < 2 ? .1 : .4) ? mine(p).a : mine(p).a + one([1, 2, -1, 10])) }); if (!G.at()) return;
    const res = players.map((p) => ({ p, v: got.get(p.id) ?? null, was: p.step, sum: mine(p) })); res.forEach((r) => { r.ok = r.v === r.sum.a; }); const inOrder = order.map((id) => res.find((r) => r.p.id === id)), first = inOrder.find((r) => r?.ok && r.was < TOP), winner = inOrder.find((r) => r?.ok && r.was === TOP);
    for (const r of res) { if (r === winner) continue; r.p.step = r.was === TOP ? (r.ok ? TOP : TOP - 3) : r.ok ? Math.min(TOP, r.was + (r === first ? 2 : 1)) : Math.max(0, r.was - 1); }
    show("ask", h("div", { class: "sg-ask small" }, `${sum.q} = `, h("em", {}, big(sum.a))), up.length ? h("p", {}, `For the throne: ${g.god.q} = ${big(g.god.a)}`) : first ? h("p", {}, `${first.p.name} was first: up two!`) : null);
    res.forEach((r) => S.tag(r.p, r.v === null ? "Too slow" : big(r.v), r.ok ? (r === first || r === winner ? "gold" : "good") : "bad")); const any = res.some((r) => r.ok); sfx(any ? "right" : "none"); await hold(500); rise(900); res.forEach((r) => S.act(r.p, r.ok ? "hop" : "zap")); if (any) sfx("up");
    if (winner) { king = winner.p; break; }
    res.forEach((r) => tell(r.p, { step: "did", ok: r.ok, big: r.ok ? (r.p.step === TOP ? "You’re at the top!" : r === first ? "Up two!" : "Up one!") : r.v === null ? "Too slow!" : "Down you go!", text: `${r.sum.q} = ${big(r.sum.a)}. ${r.p.step === TOP ? "One hard sum for the throne!" : `${TOP - r.p.step} more ${TOP - r.p.step === 1 ? "step" : "steps"} to the top.`}`, by: 0 })); await hold(2900, true);
  }
  if (!G.at()) return;
  if (king) { const [x, y] = S.at(800, 238); lift.get(king.id).classList.add("gone"); S.who(king).el.style.zIndex = 9; S.put(king, x, y, { ms: 1100, ease: "cubic-bezier(.3,1.2,.5,1)" }); zeus.classList.add("ousted"); sfx("exact"); say("Oi! That’s MY chair!\nI’ll be on the stool, then."); } else say("Still mine!\nNow, who’s for a sit down?");
  show("ask", h("div", { class: "sg-big" }, king ? `${king.name} takes the throne!` : "Zeus keeps his chair!"), h("p", {}, king ? "500 for the throne, and 50 for every step you all climbed." : "50 points for every step you climbed.")); await hold(1700); if (!G.at()) return;
  players.forEach((p) => { const by = p.step * 50 + (p === king ? 500 : 0); if (p !== king) S.tag(p, `${p.step} steps`, "good"); else S.tag(p, "On the throne", "gold"); G.move(p, by); tell(p, { step: "did", ok: by > 0, big: p === king ? "The throne is yours!" : king ? `${king.name} took the throne!` : "So close!", text: `You climbed ${p.step} ${p.step === 1 ? "step" : "steps"}.${p === king ? " And 500 for the chair." : ""}`, by }); }); heights(); sfx("up"); await hold(5000, true);
}
