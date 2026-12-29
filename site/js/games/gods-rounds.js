// The three rounds added to Sum of the Gods on 29 Dec 2026 (Kevin: "go with a 3 from the new round ideas"). Each is played in a painted place of its own (lib/godscene.js):
//   Too Close to the Sun (Hermes): every right answer flaps you higher and the pot doubles. Land and keep it, or get one wrong and melt.
//   Whoever is down keeps answering, for a little each time: nobody sits out (29 Dec 2026, players: "our phones just shut us out").
//   Beware of Greeks (Ares): four finished sums come in a wooden horse, and one of them is lying. Who's Paying? (Dionysus): split a silly bill, nearest wins.
// G is what games/sum-of-the-gods.js hands over. The sums are in lib/sums.js.
import { h } from "../lib/util.js";
import { godsSfx as sfx, godEl } from "../lib/gods.js";
import { POT, flapSum, horseFor, billFor } from "../lib/sums.js";
import { knows } from "../lib/rivals.js";
import { answerChip } from "../lib/chips.js";
import { pic } from "../lib/godscene.js";

const one = (l) => l[Math.floor(Math.random() * l.length)], big = (n) => n.toLocaleString("en-AU"), FIRST = 50, DOWN = 25;
const near = (a) => Math.max(0, a + one([-10, -2, -1, 1, 2, 10]));

/* ---------- Too Close to the Sun ---------- */
export async function sun(G) {
  const { S, players, remote, show, askAll, tell, hold, heights, names, ui } = G, N = players.length, FLIGHTS = 2, used = new Set(), solo = !remote;
  const y = (f) => 540 - f * 50, span = solo ? { from: 100, to: 540 } : { from: 90, to: 1110 };
  const say = { hello: "I do this with a hat.\nJust saying.", up: ["Flap like you mean it!", "Lovely view. Bit warm.", "I can smell burning.\nIs that you?", "My mother said never\nfly this high. She was right."], melt: ["That’s wax for you.", "Mind the birds!", "Down you go!\nI’ll post your sandals."], land: ["Sensible. Boring,\nbut sensible.", "A safe landing.\nMy mother will be thrilled."], top: "You touched the sun!\nDon’t touch the sun." };
  S.open("Too Close to the Sun", { bg: "icarus", host: "hermes", d: solo ? 62 : 66 });
  for (let t = 0; t < FLIGHTS && G.at(); t++) {
    const st = new Map(players.map((p) => [p.id, { f: 0, out: "", pot: 0, ok: 0, wrong: false, ms: 0 }])), order = [];
    players.forEach((p) => { const a = S.who(p); a.slot.replaceChildren(pic("wings", "sg-wings")); a.el.classList.add("flying"); a.el.classList.remove("down"); S.tag(p); }); S.row(y(0), { ...span, ms: t ? 900 : 0 }); G.stage.classList.remove("landed");
    ui.hud("Flight", `${t + 1} of ${FLIGHTS}`); S.say(say.hello);
    for (let f = 1; f <= 5 && G.at(); f++) {
      const up = players.filter((p) => !st.get(p.id).out); if (!up.length) break; const down = players.filter((p) => !up.includes(p)), flying = (p) => up.includes(p); const { q, a } = flapSum(f, used), can = POT[f - 1];
      ui.hud("Flap", `${f} of 5`); sfx("ask"); players.forEach((p) => S.tag(p));
      const head = f === 1 ? "Flap! A right answer lifts you off" : `Right makes it ${POT[f]}. Wrong and you melt!`, ask = (pad) => show("ask fly", h("div", { class: "sg-cap" }, f === 1 ? "Flap!" : pad && !flying(G.me) ? "From the ground" : "Flap again?"), h("div", { class: `sg-ask small ${q.length > 9 ? "long longer" : q.length > 6 ? "long" : ""}` }, `${q} = `, pad?.out || h("em", {}, "?")), h("p", {}, f === 1 ? `The first flap is worth ${POT[1]}.` : pad && !flying(G.me) ? `You’re down, but right is still worth ${DOWN}.` : `Right makes it ${POT[f]}. Wrong and you melt.${remote && down.length ? ` On the ground, right is ${DOWN}.` : ""}`));
      const cpu = (p) => { if (!flying(p)) return knows(p, [.05, .1, .35, .55, .8][f - 1]) ? a : near(a); const pot = POT[f - 1]; if (pot >= 100 && Math.random() < [0, 0, .12, .3, .5][f - 1] * (1.3 - p.skill * .6)) return "land"; return knows(p, [.05, .1, .35, .55, .8][f - 1]) ? a : near(a); };
      const { got, order: o } = await askAll({ ms: 16_000, soloMs: 24_000, head: (p) => (flying(p) ? head : `You’re down, but right is still worth ${DOWN}`), sum: `${q} =`, spec: (p) => ({ kind: "key", land: can && flying(p) ? `Land with ${can}` : "" }), view: ask, cpu, label: (p) => (flying(p) ? "Flap!" : "Send") });
      if (!G.at()) return; order.push(...o.filter((id) => up.some((p) => p.id === id))); show("ask fly", h("div", { class: "sg-cap" }, "It was"), h("div", { class: `sg-ask small ${q.length > 9 ? "long longer" : q.length > 6 ? "long" : ""}` }, `${q} = `, h("em", {}, big(a)))); G.stage.classList.add("quiet");
      const melted = [], landed = [], rose = [];
      for (const p of up) { const s = st.get(p.id), v = got.get(p.id); if (v === "land" && can) { s.out = "land"; s.pot = can; landed.push(p); } else if (v === a) { s.f = f; s.pot = POT[f]; rose.push(p); if (f === 5) { s.out = "top"; landed.push(p); } } else { s.out = "melt"; s.lost = s.pot; s.pot = 0; s.wrong = true; melted.push(p); } }
      for (const p of rose) { const a = S.who(p); S.put(p, a.x, y(f), { ms: 900, ease: "cubic-bezier(.3,1.3,.5,1)" }); S.tag(p, `${POT[f]}${f < 5 ? " so far" : "!"}`, "gold"); a.el.classList.remove("flap"); void a.el.offsetWidth; a.el.classList.add("flap"); }
      const helped = down.filter((p) => got.get(p.id) === a); down.forEach((p) => S.tag(p, helped.includes(p) ? `+${DOWN}` : got.get(p.id) == null ? "Too slow" : big(got.get(p.id)), helped.includes(p) ? "good" : "bad"));
      if (rose.length) sfx("wave"); await hold(500);
      for (const p of melted) { const s = S.who(p); s.el.classList.add("melt"); s.el.classList.remove("flying"); S.tag(p, "Melted", "bad"); S.put(p, s.x, 566, { ms: 1000, turn: 200, ease: "cubic-bezier(.6,0,.9,.6)" }); }
      if (melted.length) sfx("zap");
      for (const p of landed) { const s = S.who(p), pot = st.get(p.id).pot; if (st.get(p.id).out === "land") { S.put(p, s.x, 548, { ms: 1300 }); s.slot.replaceChildren(); s.el.classList.remove("flying"); s.el.classList.add("down"); } S.tag(p, `Kept ${pot}`, "good"); }
      up.forEach((p) => { const s = st.get(p.id); if (s.out) tell(p, { step: "did", ok: s.out !== "melt", big: s.out === "melt" ? "You melted!" : s.out === "top" ? "You reached the sun!" : "Safely down!", text: s.out === "melt" ? `${q} = ${big(a)}. ${s.lost ? `There goes ${s.lost}.` : "Barely off the ground."}${f < 5 ? ` Keep answering: right is still worth ${DOWN}.` : ""}` : `You keep ${s.pot}.`, by: s.pot }); else tell(p, { step: "wait", big: "Up you go!", text: `${POT[f]} in the pot. ${q} = ${big(a)}` }); });
      S.say(rose.length && f === 5 ? say.top : melted.length ? one(say.melt) : landed.length ? one(say.land) : one(say.up), 3000);
      await hold(1500); if (!G.at()) return; for (const p of landed) G.move(p, st.get(p.id).pot); for (const p of helped) G.move(p, DOWN); down.forEach((p) => { const ok = helped.includes(p); tell(p, { step: "did", ok, big: ok ? "Right!" : got.get(p.id) == null ? "Too slow!" : "Not quite!", text: `${q} = ${big(a)}`, by: ok ? DOWN : 0 }); }); if (landed.length || helped.length) { heights(); sfx("up"); } await hold(landed.length ? 1500 : 700, true); G.stage.classList.remove("quiet");
    }
    const kept = players.filter((p) => st.get(p.id).pot), best = Math.max(0, ...kept.map((p) => st.get(p.id).pot)), top = kept.filter((p) => st.get(p.id).pot === best);
    show("ask", h("div", { class: "sg-big" }, !kept.length ? "Everybody melted!" : top.length > 3 ? `${top.length} of you kept ${best}!` : `${names(top.map((p) => p.name))} kept ${best}!`), h("p", {}, kept.length ? (kept.length < N ? "The rest are picking feathers out of their teeth." : "Not one feather lost.") : "The sky is raining feathers.")); await hold(2600, true);
    await G.after(players.map((p) => ({ p, ok: st.get(p.id).pot > 0, by: st.get(p.id).out === "melt" ? -(st.get(p.id).lost || 0) : st.get(p.id).pot })), order);
    players.forEach((p) => S.who(p)?.el.classList.remove("melt", "down"));
  }
}

/* ---------- Beware of Greeks ---------- */
export async function greeks(G) {
  const { S, players, remote, show, under, askAll, tell, hold, heights, names, ui } = G, TURNS = 5, used = new Set(), solo = !remote;
  const says = ["Three are honest.\nOne’s a spy.", "I’d stab all four,\nto be safe.", "Never trust a horse\nwith doors.", "It followed me home.\nCan we keep it?", "I can hear breathing.\nHorses breathe, though."];
  S.open("Beware of Greeks", { bg: "courtyard", host: "ares", cls: "horsey", d: solo ? 60 : 64 }); S.row(solo ? 560 : 566, solo ? { from: 100, to: 540 } : { from: 90, to: 1110 });
  const W = solo ? 470 : 620, X = solo ? 80 : 290, Y = solo ? 100 : 74, horse = S.prop("horse", X, Y, W, "sg-horse"); S.box.insertBefore(horse, S.box.querySelector(".sg-act"));
  const plank = (s, i, cls = "") => h("div", { class: `sg-plank ${cls}` }, answerChip(i, "sg-abc"), h("span", {}, s));
  for (let t = 0; t < TURNS && G.at(); t++) {
    const { sums, bad, q, a } = horseFor(t, used); G.clearTags(); S.box.querySelectorAll(".sg-spy").forEach((e) => e.remove()); horse.classList.remove("roll", "shake"); void horse.offsetWidth; horse.classList.add("roll"); sfx("ask"); ui.hud("Horse", `${t + 1} of ${TURNS}`); S.say(says[t]);
    const view = () => { show("ask", h("div", { class: "sg-cap" }, "One of these is lying"), h("p", {}, "Find the sum that’s wrong. Right is 200, a wrong guess costs you 100.")); if (remote) under("planks", sums.map((s, i) => plank(s, i))); };
    const { got, order } = await askAll({ ms: 22_000, soloMs: 32_000, head: () => "Which one is lying?", sum: "", spec: { kind: "choice", options: sums }, view, cpu: (p) => (knows(p, .35 + t * .1) ? bad : one([0, 1, 2, 3].filter((i) => i !== bad))) });
    if (!G.at()) return;
    const res = players.map((p) => { const v = got.get(p.id) ?? null, ok = v === bad; return { p, v, ok, by: ok ? 200 : -100 }; }), good = res.filter((r) => r.ok), first = order.map((id) => res.find((r) => r.p.id === id)).find((r) => r?.ok); if (first) first.by += FIRST;
    under("planks", sums.map((s, i) => plank(s, i, i === bad ? "liar" : "true"))); horse.classList.add("shake"); sfx(good.length ? "right" : "none");
    const spy = h("div", { class: "sg-spy", style: { left: `${X + W * [.411, .504, .597, .69][bad]}px`, top: `${Y + W * .302}px`, "--d": `${W * .072}px` } }, godEl("hercules")); S.box.append(spy);
    res.forEach((r) => S.tag(r.p, r.v === null ? "Too slow" : "ABCD"[r.v], r.ok ? "good" : "bad"));
    show("ask", h("div", { class: "sg-big" }, good.length === players.length ? "Caught by everybody!" : good.length ? `${good.length > 3 ? `${good.length} of you` : names(good.map((r) => r.p.name))} caught the spy!` : "The spy got away!"), h("p", {}, `${q} is really ${big(a)}.`), first ? h("p", {}, `${first.p.name} was first: +${FIRST}.`) : null);
    S.say(good.length ? one(["Got him!\nHe owes me money.", "That’s a spy.\nI know his mum.", "Take him away.\nLeave the horse."]) : one(["They’re inside the walls.\nAgain.", "That’s how we lost Troy.\nWell, how they did."]));
    await hold(1300); if (!G.at()) return; res.forEach((r) => G.move(r.p, r.by)); heights(); sfx(good.length < players.length ? "zap" : "up");
    res.forEach((r) => tell(r.p, { step: "did", ok: r.ok, big: r.ok ? "Caught him!" : r.v === null ? "Too slow!" : "That one was honest!", text: `${sums[bad]} was the lie. It’s ${big(a)}.${r === first ? ` You were first: ${FIRST} extra.` : ""}`, by: r.by })); await hold(4400, true); await G.after(res, order);
  }
}

/* ---------- Who's Paying? ---------- */
export async function bill(G) {
  const { S, players, remote, show, askAll, tell, hold, heights, names, ui } = G, TURNS = 4, used = new Set(), solo = !remote;
  const says = ["I only had the one.\nThe one barrel.", "I’d pay, but I’m a god.\nWe don’t have pockets.", "The goat was\na business expense.", "Whose harp?\nNever seen that harp."];
  S.open("Who’s Paying?", { bg: "bar", host: "dionysus", cls: "tab", d: solo ? 60 : 66 }); if (solo) S.row(560, { from: 90, to: 450 }); else S.row(712, { from: 100, to: 1130 });
  if (solo) players.forEach((p) => S.who(p).el.classList.add("down")); // nothing to stand on beside the controls, so they bring a cloud
  const paper = h("div", { class: "sg-bill" }); S.box.append(paper);
  for (let t = 0; t < TURNS && G.at(); t++) {
    const { rows, ways, total, each } = billFor(t, used), many = ["", "", "two", "three", "four", "five", "six", "seven", "eight"][ways]; G.clearTags(); sfx("ask"); ui.hud("Bill", `${t + 1} of ${TURNS}`); S.say(says[t]);
    const sheet = (done) => { paper.replaceChildren(h("h3", {}, "Dionysus’s Bar"), ...rows.map((r) => h("div", { class: "sg-item" }, h("span", {}, done && r.name || r.t), done ? h("b", {}, r.v) : null)), h("div", { class: "sg-total" }, done ? `${total} ÷ ${ways} = ` : `Split it ${many} ways`, done ? h("em", {}, each) : null)); paper.classList.remove("new"); void paper.offsetWidth; if (!done) paper.classList.add("new"); }; sheet(false);
    const view = (pad) => show("ask", h("div", { class: "sg-cap" }, "How much each?"), h("div", { class: "sg-ask small" }, pad?.out || h("em", {}, "?")), h("p", {}, "Add it all up and split it. The nearest wins, the furthest pays."));
    const { got, order } = await askAll({ ms: 45_000, soloMs: 70_000, head: () => `Split it ${many} ways`, sum: "", list: rows.map((r) => r.t), spec: { kind: "key" }, view, cpu: (p) => (knows(p, .45 + t * .12) ? each : Math.max(1, each + Math.round((Math.random() - .5) * each * (1.1 - p.skill)) || 3)) });
    if (!G.at()) return;
    const res = players.map((p) => { const v = got.get(p.id) ?? null; return { p, v, d: v === null ? Infinity : Math.abs(v - each) }; }), close = Math.min(...res.map((r) => r.d)), far = Math.max(...res.map((r) => r.d));
    for (const r of res) { r.by = r.d === 0 ? 300 : r.v === null || (r.d === far && far > close) ? -100 : r.d === close ? 200 : r.d <= each * .15 ? 100 : 0; r.ok = r.by > 0; }
    sheet(true); const hit = res.filter((r) => r.d === 0), best = res.filter((r) => r.d === close && r.v !== null), pays = res.filter((r) => r.by < 0);
    res.forEach((r) => S.tag(r.p, r.v === null ? "Ran off" : big(r.v), r.d === 0 ? "gold" : r.by > 0 ? "good" : r.by < 0 ? "bad" : "")); sfx(hit.length ? "exact" : best.length ? "right" : "none");
    show("ask", h("div", { class: "sg-big" }, hit.length ? (hit.length > 3 ? `${hit.length} of you nailed it!` : `Spot on, ${names(hit.map((r) => r.p.name))}!`) : best.length ? `${names(best.slice(0, 2).map((r) => r.p.name))} came closest!` : "Everybody ran off!"), h("p", {}, pays.length && pays.length < 4 ? `${names(pays.map((r) => r.p.name))} ${pays.length > 1 ? "are" : "is"} washing the dishes.` : "The goat is paying next time."));
    S.say(hit.length ? one(["Correct! Drinks\nare on the goat.", "To the drachma!\nI feel sick."]) : one(["Close enough.\nLeave a tip.", "Just climb out\nthe window. I do."]));
    await hold(1300); if (!G.at()) return; res.forEach((r) => r.by && G.move(r.p, r.by)); heights(); sfx(pays.length ? "zap" : "up");
    res.forEach((r) => tell(r.p, { step: "did", ok: r.by > 0, big: r.d === 0 ? "Spot on!" : r.v === null ? "You ran off!" : r.by > 0 ? "Close!" : r.by < 0 ? "You’re washing up!" : "Not quite!", text: `${total} split ${many} ways is ${each} each.${r.v === null || !r.d ? "" : ` You said ${big(r.v)}.`}`, by: r.by })); await hold(5200, true); await G.after(res, order);
  }
}
