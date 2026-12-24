// Each quiz game's own look on a wide screen (Kevin 2026-12-23): Timeline's glowing line, One Take's clapperboard,
// Lie Detector's polygraph, Double Bill's cinema front, Odd One Out's line-up and Close Call's target.
// The game builds its question the usual way; dress() moves the live question, answers and buttons onto a stage drawn at a
// fixed size (1600 x 900 units) and scaled to the screen. After the answer moment the stage steps aside and the usual
// "Did you know?" page follows. Phones held sideways and narrow screens keep the plain layout, on the game's own felt.
import { h, sleep } from "./util.js";
import { railOn } from "./rail.js";
import { tableTheme } from "./classic3.js";
import { playerChipSvg } from "./chips.js";
import { chipEl } from "./players.js";
import { suspect } from "./suspect.js";
import { posterPair } from "./posters.js";
import { goldFoil } from "./qcasino.js";
import { qpic } from "./qpics.js";
import { motifSvg, pickMotif } from "./comic.js";
import { isParty } from "./party.js";
import { tower } from "./tower.js";
import { play } from "./fx.js";

/** Colours the felt for a game: call before its lobby. */
export const lookFelt = (id) => tableTheme("lk-" + id);

const SIZE = 0.8; // Kevin 2026-12-23: smaller, with plenty of empty space round it
const HOLD = 3200; // how long the answer moment stays before the facts
// The middle of each stage, in its own units.
const MID = { timeline: [655, 452], "one-take": [681, 440], "lie-detector": [645, 432], "double-bill": [665, 440], "odd-one-out": [653, 393], "close-call": [677, 437], "last-orders": [655, 424], "the-ladder": [690, 426] };
const FLOOR = 628; // where the line-up's floor starts, in stage units

const el = (cls, inner = "", style = "") => { const d = document.createElement("div"); d.className = cls; d.innerHTML = inner; if (style) d.style.cssText = style; return d; };
const svgEl = (cls, inner, w = 1600, hh = 900) => el(cls, `<svg viewBox="0 0 ${w} ${hh}" aria-hidden="true">${inner}</svg>`);
const colorOf = (p) => { const c = p.color || "--gold"; return c.startsWith("--") ? `var(${c})` : c; };

/** Shrinks el's text until it fits its own box. */
export function fit(node, max, min = 14) {
  if (!node) return;
  let s = max;
  const st = node.style;
  st.fontSize = s + "px";
  st.alignContent = st.alignItems = "start"; // centred text spills out of the top too, which scrollHeight can't see
  // tall-boned fonts poke a little out of their own line box, so a fifth of a line over still counts as fitting
  while (s > min && (node.scrollHeight > node.clientHeight + s * 0.22 || node.scrollWidth > node.clientWidth + 1)) st.fontSize = (s -= 2) + "px";
  st.alignContent = st.alignItems = "";
}

/** Puts a question on its game's stage. Returns null when the plain layout stays. */
export function dress(panel, id, ctx) {
  if (!panel || !railOn() || document.documentElement.classList.contains("lphone")) return null;
  const stage = h("div", { class: `lk lk-${id}`, id: "lk" });
  const backs = [];
  const take = (node, into = stage) => { if (!node) return null; const mark = document.createComment("lk"); node.replaceWith(mark); backs.push([mark, node]); into.append(node); return node; };
  const q = (s) => panel.querySelector(s);
  const bg = id === "odd-one-out" ? wall() : null;
  const api = { data: {}, stage, stay: false, spent: false, added: [] }, held = document.activeElement;
  const fits = [];
  const made = BUILD[id]({ stage, take, q, panel, ctx, api, fits }) || {};
  Object.assign(api, made);
  if (bg) panel.append(bg);
  panel.append(stage);
  panel.classList.add("lk-src", "lk-on");
  panel._lk = api;
  const place = () => {
    const W = innerWidth, H = innerHeight, [cx, cy] = MID[id];
    if (!railOn()) { undress(); return; }
    const party = document.body.classList.contains("has-ladder") || isParty(ctx.players);
    const k = Math.min(W / 1600, H / 900) * SIZE, x = W * (party ? 0.41 : 0.5), y = H * 0.489;
    stage.style.transform = `translate(${x - cx * k}px, ${y - cy * k}px) scale(${k})`;
    if (bg) bg.style.setProperty("--fl", y + (FLOOR - cy) * k + "px");
  };
  const refit = () => fits.forEach((f) => f());
  place(); refit();
  if (panel.contains(held)) held.focus({ preventScroll: true }); // moving a focused answer drops its focus
  document.fonts?.ready.then(() => stage.isConnected && refit());
  const onSize = () => (stage.isConnected ? place() : window.removeEventListener("resize", onSize));
  window.addEventListener("resize", onSize);
  function undress() {
    window.removeEventListener("resize", onSize);
    if (!stage.parentNode) return;
    for (const [mark, node] of backs.reverse())
      if (stage.contains(node) && mark.parentNode) { node.style.cssText = ""; mark.replaceWith(node); } else mark.remove();
    api.added.forEach((n) => n.remove());
    panel.querySelectorAll(".answer").forEach((b) => (b.style.cssText = ""));
    panel.querySelectorAll(".question.gone").forEach((n) => n.classList.remove("gone"))
    stage.remove(); bg?.remove();
    panel.classList.remove("lk-on");
  }
  api.undress = undress;
  /** Plays the answer moment. Resolves when it's time for the facts page (a click or Enter hurries it along). */
  api.answer = async () => {
    api.spent = true;
    if (!stage.isConnected) return;
    // A wrong answer's show fills the screen: let it finish, so the answer moment isn't lost behind it. The light-hearted
    // right-answer shows (balloons, fireworks) play over the top, unless they dim the screen.
    await sleep(120);
    const lost = panel.querySelector(".feedback.bad") || (panel.querySelector(".round-line") && !panel.querySelector(".round-line .who.good"));
    const busy = lost ? ".gs-fx > *" : ".gs-fx :is(.gs-dim, .gs-board-bg)";
    for (let i = 0; i < 25 && document.querySelector(busy); i++) await sleep(100);
    if (!stage.isConnected) return;
    stage.classList.add("done"); bg?.classList.add("done");
    api.reveal?.();
    refit();
    if (api.stay) return;
    await new Promise((resolve) => {
      let ok = false;
      const go = (e) => { if (e && (!ok || (e.type === "keydown" && !["Enter", " "].includes(e.key)))) return; e?.preventDefault?.(); window.removeEventListener("click", go); window.removeEventListener("keydown", go); resolve(); };
      window.addEventListener("click", go); window.addEventListener("keydown", go);
      setTimeout(() => (ok = true), 700);
      sleep(HOLD).then(() => go());
    });
    undress();
  };
  return api;
}

/** The look still waiting to play its answer moment round here, if any (nextOrAuto asks). */
export function lookOf(container) {
  const src = container?.querySelector?.(".lk-on") || container?.closest?.(".lk-on");
  return src && src._lk && !src._lk.spent ? src._lk : null;
}

/* ---------- the six stages ---------- */
const drawingOf = (text, s) => qpic(text) || ((o) => motifSvg(pickMotif(text, s), o));
const BUILD = {
  /* Timeline: photo cards over a glowing line, split-flap years under each stop. */
  timeline({ stage, take, q, panel, ctx, api, fits }) {
    const X = [64, 372, 680, 988], { events, rows, party } = ctx;
    const title = h("div", { class: "tl-title" }, h("small", {}, "Oldest first"), h("b", {}, party ? "Put these in order on your phone" : "Put these in order"));
    stage.append(title, svgEl("tl-line", `<defs><linearGradient id="tll" x1="0" x2="1"><stop offset="0" stop-color="#b79cff" stop-opacity="0"/><stop offset=".06" stop-color="#cdb9ff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#ffd98a"/></linearGradient></defs>
      <rect y="582" width="1290" height="12" rx="6" fill="#a58bff" opacity=".28"/><rect y="578" width="1290" height="20" rx="10" fill="#a58bff" opacity=".14"/><rect y="585.5" width="1290" height="5" rx="2" fill="url(#tll)"/><path d="M1284 575 L1306 588 L1284 601Z" fill="#ffd98a"/>
      ${X.map((x) => `<path class="stem" d="M${x + 138} 526 V588" stroke="#e6dbff" stroke-width="4"/><path d="M${x + 138} 588 V640" stroke="#cdb9ff" stroke-width="3"/><circle cx="${x + 138}" cy="588" r="15" fill="#2a1759" stroke="#fff" stroke-width="4"/><circle class="dot" cx="${x + 138}" cy="588" r="7" fill="#ffd98a"/>`).join("")}`));
    const stems = [...stage.querySelectorAll(".stem")], dots = [...stage.querySelectorAll(".dot")];
    const flaps = X.map((x) => { const f = el("tl-flap", '<i class="e">–</i>'.repeat(4), `left:${x + 138}px`); stage.append(f); return f; });
    const list = take(q(".tl-list"));
    rows.forEach((r) => {
      const pic = el("tl-pic", goldFoil(drawingOf(r.ev.e, r.ev.s), r.ev.s));
      r.row.prepend(pic); api.added.push(pic);
      const lab = r.row.querySelector(".label");
      fits.push(() => fit(lab, 21, 13));
    });
    const TILT = [-2.5, 1.6, -1.2, 2.2];
    api.place = (picked = []) => {
      const order = [...picked, ...events.filter((e) => !picked.includes(e))];
      order.forEach((ev, n) => {
        const r = rows.find((x) => x.ev === ev), set = n < picked.length;
        r.row.style.left = X[n] + "px"; r.row.style.top = (set ? 230 : 218) + "px"; r.row.style.transform = `rotate(${set ? 0 : TILT[n]}deg)`;
        stems[n].style.opacity = dots[n].style.opacity = set ? 1 : 0;
      });
    };
    api.place();
    const row = q(".btn-row"); if (row) { take(row); row.classList.add("tl-lock"); }
    api.stay = true; // no facts page after this one: the finished line is the answer
    api.reveal = () => {
      const truth = events.slice().sort((a, b) => a.y - b.y);
      api.place(truth);
      title.lastChild.textContent = "Here's how it happened";
      title.firstChild.textContent = panel.querySelector(".feedback")?.textContent || "Oldest first";
      truth.forEach((ev, n) => {
        const y = ctx.fmtYear(ev.y);
        flaps[n].classList.toggle("long", y.length > 4);
        flaps[n].innerHTML = [...y].map((c, i) => `<i class="${c === " " ? "gap" : ""}" style="--d:${(0.25 + n * 0.28 + i * 0.06).toFixed(2)}s">${c}</i>`).join("");
      });
    };
  },

  /* One Take: the whole question is a clapperboard; the sticks snap shut on the answer. */
  "one-take"({ stage, take, q, ctx, fits }) {
    stage.append(el("vf tl"), el("vf tr"), el("vf bl"), el("vf br"), el("ot-rec", "<i></i><span></span>"), el("stick low"), el("stick top"));
    const slate = el("slate", `<div class="f s">Scene<b></b></div><div class="f t">Take<b>${ctx.n}</b></div><div class="f p">Points<b>x${ctx.mult}</b></div>`);
    slate.querySelector(".f.s b").textContent = ctx.scene;
    stage.append(slate);
    const qq = take(q(".question"), slate), a = take(q(".answers"), slate);
    fits.push(() => fit(qq, 54, 24), () => a.querySelectorAll(".label").forEach((l) => fit(l, 35, 18)));
    a.querySelectorAll(".answer").forEach((b) => b.insertAdjacentHTML("beforeend", '<svg class="ring" viewBox="0 0 570 112" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M40 64 C30 16 250 2 420 10 C560 18 575 74 470 96 C330 116 60 114 34 76 C26 52 90 20 190 12"/></svg>'));
  },

  /* Lie Detector: polygraph paper with a pen per player, a meter, and the two big lamps. */
  "lie-detector"({ stage, take, q, ctx, fits, api }) {
    const n = ctx.players.length, gap = Math.min(46, 172 / n), y0 = 226 + (172 - gap * n) / 2 + gap * 0.3;
    const W = 1120, step = 7, amp = Math.min(1, gap / 40) * (n === 1 ? 1.5 : 1);
    // One long strip per player: W of calm, then W of wild. It scrolls left under the pens.
    const strip = (i, wild) => {
      let seed = i * 77 + 5 + ctx.no * 13, d = ""; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, y = y0 + i * gap;
      for (let x = 0; x <= W * 2; x += step) {
        const at = (x % W), beat = Math.exp(-(((at + i * 60) % 224 - 60) ** 2) / 90) * -26;
        const j = wild && x > W + 60 ? Math.sin(x * 1.7 + i) * 30 * Math.min(1, (x - W - 60) / 120) * (0.45 + rnd() * 0.75) : 0;
        d += `${x ? "L" : "M"}${x} ${(y + (Math.sin(at * Math.PI * 2 * (12 + i * 3) / W) * 6 + beat + j) * amp).toFixed(1)}`;
      }
      return `<path d="${d}" style="stroke:${colorOf(ctx.players[i])}"/>`;
    };
    const ids = ctx.players.map((_, i) => i);
    const paper = el("paper", `<div class="holes a"></div><div class="holes b"></div><div class="ink"><svg class="run" viewBox="0 0 ${W * 2} 414" aria-hidden="true">${ids.map((i) => strip(i, false)).join("")}</svg></div>
      <svg class="pens" viewBox="0 0 1290 414" aria-hidden="true">${ids.map((i) => { const y = y0 + i * gap; return `<g class="pen"><path d="M1290 ${y - 6} L1130 ${y - 2} L1118 ${y} L1130 ${y + 2} L1290 ${y + 6}Z" fill="#7d8b8c"/><path d="M1290 ${y - 6} L1130 ${y - 2} L1290 ${y - 1}Z" fill="#dfe8e8"/><circle cx="1121" cy="${y}" r="5" style="fill:${colorOf(ctx.players[i])}"/></g>`; }).join("")}</svg>
      <div class="cl"><small>Statement no. ${ctx.no}</small></div><div class="ld-why"></div><div class="stamp"></div>`);
    stage.append(paper);
    const qq = take(q(".question"), paper.querySelector(".cl"));
    fits.push(() => fit(qq, 48, 26));
    const a = take(q(".answers")), [T, L] = a.querySelectorAll(".answer");
    T.innerHTML = '<span class="label">Truth</span>'; L.innerHTML = '<span class="label">Lie</span>';
    stage.append(el("ld-meter", `<svg viewBox="0 0 290 182" aria-hidden="true"><rect width="290" height="182" rx="22" fill="#9fadad"/><rect x="12" y="12" width="266" height="158" rx="12" fill="#fbf5e2"/><path d="M45 104 A122 122 0 0 1 245 104" fill="none" stroke="#2b2a26" stroke-width="3"/><path d="M45 104 A122 122 0 0 1 106 63" fill="none" stroke="#159a4d" stroke-width="13"/><path d="M184 63 A122 122 0 0 1 245 104" fill="none" stroke="#d3212c" stroke-width="13"/>
      ${[-50, -30, -10, 10, 30, 50].map((r) => `<path d="M145 47 V58" stroke="#2b2a26" stroke-width="3" transform="rotate(${r} 145 170)"/>`).join("")}<path class="hand" d="M145 160 V48" stroke="#d3212c" stroke-width="4" stroke-linecap="round"/><circle cx="145" cy="160" r="15" fill="#2b2a26"/><text x="30" y="142">true</text><text x="222" y="142">false</text></svg>`));
    api.reveal = () => {
      const lie = !ctx.truth;
      stage.classList.add(lie ? "is-lie" : "is-truth");
      paper.querySelector(".stamp").textContent = lie ? "LIE" : "TRUTH";
      const why = paper.querySelector(".ld-why"); why.textContent = ctx.why || ""; fit(why, 26, 17);
      if (lie) paper.querySelector(".run").innerHTML = ids.map((i) => strip(i, true)).join("");
    };
  },

  /* Double Bill: the question on the marquee, the two answers as posters. */
  "double-bill"({ stage, take, q, ctx, fits, api }) {
    const bw = 990, bh = 176; let bulbs = "", n = 0;
    const bulb = (x, y) => (bulbs += `<circle class="${n++ % 2 ? "b1" : "b2"}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7.5"/>`);
    for (let i = 0; i <= 32; i++) bulb(15 + i * 30, 15);
    for (let y = 45; y < bh - 20; y += 29) bulb(bw - 15, y + 1);
    for (let i = 32; i >= 0; i--) bulb(15 + i * 30, bh - 15);
    for (let y = 132; y > 20; y -= 29) bulb(15, y);
    const mq = el("marq", `<svg viewBox="0 0 990 176" aria-hidden="true"><rect x="2" y="2" width="986" height="172" rx="13" fill="none" stroke="#f1d79c" stroke-width="4"/>${bulbs}</svg><div class="lb"></div>`);
    stage.append(mq);
    const qq = take(q(".question"), mq.querySelector(".lb"));
    fits.push(() => fit(qq, 68, 30));
    const a = take(q(".answers"));
    const posters = posterPair(ctx.l, ctx.r);
    a.querySelectorAll(".answer").forEach((b, i) => {
      const p = posters[i], lab = b.querySelector(".label");
      const art = el("art", p.html), band = el("band");
      b.prepend(art); b.append(band); api.added.push(art, band);
      lab.style.cssText = `color:${p.ink};font-family:${p.font};line-height:${p.lh}`;
      lab.classList.toggle("nopic", !p.pic);
      fits.push(() => fit(lab, p.size, 24));
    });
    stage.append(el("neon", "or"));
    api.reveal = () => a.querySelectorAll(".answer").forEach((b) => (b.querySelector(".band").textContent = b.classList.contains("correct") ? "Now showing" : "Cancelled"));
  },

  /* Last Orders: the question is printed on the bar bill, and wrong answers go on your tab (ctx.tab: player id -> sips). */
  "last-orders"({ stage, take, q, panel, ctx, fits, api }) {
    const { players, tab, no } = ctx;
    const bill = el("lo-paper bill", '<div class="lo-top"><span>Last Orders</span><span class="no"></span></div><div class="lo-q"></div><div class="lo-a"></div>');
    bill.querySelector(".no").textContent = no;
    const mine = el("lo-paper tab" + (players.length > 5 ? " many" : ""), "<div class=\"lo-top\"><span>Tonight's tab</span></div><div class=\"lo-rows\"></div><div class=\"lo-sum\"><span>Sips</span><b></b></div>");
    const rows = new Map(players.map((p) => {
      const n = h("b", {}), r = h("div", { class: "lo-row" }, chipEl(p, "lo-chip"), h("span", {}, p.name), n);
      mine.querySelector(".lo-rows").append(r);
      return [p.id, { r, n }];
    }));
    const count = () => { let sum = 0; for (const p of players) { const v = tab.get(p.id), x = rows.get(p.id); sum += v; if (x.n.textContent && x.n.textContent !== String(v)) x.r.classList.add("up"); x.n.textContent = v; } mine.querySelector(".lo-sum b").textContent = sum; };
    count();
    stage.append(bill, mine);
    const qq = take(q(".question"), bill.querySelector(".lo-q")), a = take(q(".answers"), bill.querySelector(".lo-a"));
    fits.push(() => fit(qq, 54, 28));
    a.querySelectorAll(".answer").forEach((b) => { const lab = b.querySelector(".label"); fits.push(() => fit(lab, 34, 18)); });
    api.reveal = count;
  },

  /* The Ladder: a champagne tower. Every right answer pours the next glass; then the question makes way for the choice. */
  "the-ladder"({ stage, take, q, panel, ctx, fits, api }) {
    const { at, vals, safe } = ctx, t = tower(vals, { safe, level: at });
    const col = el("tw-col"), kick = h("div", { class: "tw-kick" }, `Pour the ${vals[at].toLocaleString()} glass`);
    t.el.classList.add("tw-main");
    q(".q-own")?.remove(); // the tower replaces the column of rungs, on the facts page too
    if (!isParty(ctx.players)) panel.classList.add("q-solo");
    stage.append(t.el, kick, col);
    const qq = take(q(".question"), col), a = take(q(".answers"));
    fits.push(() => fit(qq, 54, 26));
    a.querySelectorAll(".answer").forEach((b) => { const lab = b.querySelector(".label"); fits.push(() => fit(lab, 32, 15)); });
    /** Swaps the question for a headline, a line and any buttons. */
    api.say = (small, big, line, ...btns) => {
      kick.textContent = small; stage.classList.add("said");
      const row = btns.length ? h("div", { class: "tw-btns" }, btns) : null;
      col.replaceChildren(...[h("div", { class: "tw-big" }, big), h("p", { class: "tw-line" }, line), row].filter(Boolean));
    };
    api.pour = () => { stage.classList.add("done"); play("climb", { delay: .75, vol: 1.6 }); return t.pour(at); };
    api.drain = (n) => { play("fall"); t.drain(n); };
    api.reveal = () => api.end?.();
  },

  /* Odd One Out: a line-up of poker chip suspects, each with a name board. */
  "odd-one-out"({ stage, take, q, ctx, fits, api }) {
    const X = [194, 500, 806, 1112];
    const title = h("div", { class: "oo-title" }), sub = h("div", { class: "oo-sub" });
    stage.append(svgEl("oo-beams", `<defs><linearGradient id="oob" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset="1" stop-color="#fff3bd" stop-opacity=".25"/></linearGradient></defs>${X.map((x) => `<path d="M${x - 26} -330 H${x + 26} L${x + 142} 652 H${x - 142}Z" fill="url(#oob)"/><ellipse cx="${x}" cy="654" rx="112" ry="17" fill="#2b1500" opacity=".38"/>`).join("")}`), title, sub);
    const beams = [...stage.querySelectorAll(".oo-beams path")];
    take(q(".question"), title);
    const a = take(q(".answers")), turn = ctx.no % 4, btn = [...a.querySelectorAll(".answer")];
    btn.forEach((b, i) => {
      b.style.left = X[i] - 118 + "px";
      const f = el("face", suspect(i, (i * 3 + turn) % 4)), tag = h("small", {}, "Suspect " + "ABCD"[i]);
      b.prepend(f); b.append(tag); api.added.push(f, tag);
      const lab = b.querySelector(".label"); fits.push(() => fit(lab, 36, 17));
    });
    api.reveal = () => {
      title.firstChild.classList.add("gone");
      title.append(h("p", { class: "question" }, "It was " + ctx.odd));
      sub.textContent = ctx.why || ""; fit(sub, 23, 16);
      btn.forEach((b, i) => { const guilty = b.classList.contains("correct"); beams[i].style.opacity = guilty ? 1 : 0; b.classList.toggle("guilty", guilty); b.querySelector(".face").innerHTML = suspect(i, guilty ? 1 : 2); });
    };
  },

  /* Close Call: a big target. Everyone's chip lands by how far off they were. */
  "close-call"({ stage, take, q, ctx, fits, api }) {
    const cx = 965, cy = 436, r = 318, rings = [["#f7f4ea", 1], ["#1b1f2b", 0.8], ["#2f86d8", 0.6], ["#d9252e", 0.4], ["#ffcf3f", 0.2]];
    stage.append(svgEl("cc-target", `${rings.map(([c, k]) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="${c}"/>`).join("")}${[0.9, 0.7, 0.5, 0.3, 0.1].map((k, i) => `<circle cx="${cx}" cy="${cy}" r="${r * k}" fill="none" stroke="${i === 1 ? "#fff" : "#1b1f2b"}" stroke-width="1.5" opacity=".45"/>`).join("")}<g stroke="#ff3b30" stroke-width="5" fill="none"><circle cx="${cx}" cy="${cy}" r="30"/><path d="M${cx - 54} ${cy}h38M${cx + 16} ${cy}h38M${cx} ${cy - 54}v38M${cx} ${cy + 16}v38"/></g>`));
    const col = el("cc-col"); stage.append(col);
    const qq = take(q(".question"), col);
    fits.push(() => fit(qq, stage.classList.contains("done") ? 30 : 46, 22));
    const est = take(q(".estimate"), col), row = q(".btn-row"); if (row) take(row, col);
    if (est) {
      const out = est.querySelector("output"), all = [ctx.q.min, ctx.q.max].map((v) => ctx.fmt(v, ctx.q)).sort((a, b) => b.length - a.length)[0];
      fits.push(() => { const now = out.textContent; out.textContent = all; fit(out, 84, 30); out.textContent = now; }); // sized for the longest number on the dial
    } else {
      const { min, max } = ctx.q, mid = (f) => { const v = min + (max - min) * f; return ctx.fmt(Math.round(v / ctx.q.step) * ctx.q.step, { ...ctx.q, unit: "" }); };
      col.append(el("cc-rule", `<svg viewBox="0 0 520 112" aria-hidden="true"><path d="M10 10H510" stroke="#fff" stroke-width="4"/>${Array.from({ length: 31 }, (_, i) => `<path d="M${10 + i * 500 / 30} 10v${i % 10 ? 12 : 30}" stroke="#fff" stroke-width="${i % 10 ? 2 : 4}"/>`).join("")}${[0, 1 / 3, 2 / 3, 1].map((f, i) => `<text x="${10 + f * 500}" y="78" text-anchor="${i ? (i === 3 ? "end" : "middle") : "start"}">${mid(f)}</text>`).join("")}</svg>`), h("div", { class: "cc-hint" }, ctx.q.unit ? `In ${ctx.q.unit}. Dial it in on your phone.` : ctx.q.year ? "Dial in your year on your phone." : "Dial it in on your phone."));
    }
    api.reveal = () => {
      const { guesses, line } = api.data, Q = ctx.q;
      const big = ctx.fmt(Q.a, { ...Q, unit: "" }), num = h("div", { class: "cc-num" }, big);
      col.replaceChildren(...[qq, num, Q.unit ? h("div", { class: "cc-unit" }, Q.unit) : null, h("div", { class: "cc-line" }, line || "")].filter(Boolean));
      fit(num, 176, 60);
      const who = ctx.players.filter((p) => guesses.has(p.id));
      who.forEach((p, i) => {
        const g = guesses.get(p.id), off = Math.min(1.12, Math.abs(g - Q.a) / Q.tol), d = r * (off * 0.86 + (off ? 0.06 : 0));
        const a = (who.length === 1 ? -35 : 205 + i * (360 / who.length)) * Math.PI / 180, x = cx + d * Math.cos(a), y = cy + d * Math.sin(a), left = Math.cos(a) < 0;
        const c = el("cc-chip" + (left ? " left" : ""), playerChipSvg(p.color, p.icon), `left:${x}px;top:${y}px;--d:${0.25 + i * 0.22}s`);
        c.append(h("span", {}, ctx.fmt(g, Q)));
        stage.append(c);
      });
    };
  },
};

function wall() {
  const w = el("lk-wall");
  w.innerHTML = Array.from({ length: 9 }, (_, i) => `<i style="top:${22 + i * 5.3}vh" class="${i % 2 ? "s" : ""}">${i % 2 ? "" : `<b>${6 - i / 2}</b>`}</i>`).join("") + '<div class="floor"></div>';
  return w;
}
