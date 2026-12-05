// Party game phone controls: each game gets a control shaped like the real thing instead of plain buttons.
// ask(m, ctx) draws one prompt. ctx = { screen(...els), answer(id, value), send(obj), clock(t), icon() }.
import { h, countdown } from "../lib/util.js";
import { feel, drag, ring, runClock, flyOff } from "./kit.js";

const COLS = ["var(--game-1)", "var(--game-2)", "var(--game-7)", "var(--game-5)"];
let streak = 0;

/* ---------- Right / wrong flash after each round ---------- */
let holdUntil = 0;
/** Ms left that the result flash still wants the screen for (later "wait" screens queue behind it). */
export const resultHold = () => Math.max(0, holdUntil - Date.now());
export function resetStreak() { streak = 0; }

export function showResult(m, ctx) {
  streak = m.ok ? streak + 1 : 0;
  m.ok ? feel.good() : feel.bad();
  holdUntil = Date.now() + 2600;
  ctx.screen(h("div", { class: "pk-result " + (m.ok ? "ok" : "no") },
    h("div", { class: "pk-res-mark", "aria-hidden": "true" }, m.ok ? "✓" : "✗"),
    h("div", { class: "pk-res-big" }, m.ok ? (m.pts ? `+${m.pts.toLocaleString()}` : "Right!") : "Not quite"),
    m.ok && streak > 1 ? h("div", { class: "pk-res-streak" }, `${streak} in a row`) : null,
    typeof m.score === "number" ? h("div", { class: "pk-res-score" }, `Score ${m.score.toLocaleString()}`) : null));
}

/* ---------- Shared bits ---------- */
const header = (m, left, right) => h("div", { class: "pk-head" }, left, right || (m.meta ? h("span", { class: "pk-meta" }, m.meta) : null));
const question = (m) => (m.q ? h("p", { class: "question pk-q" }, m.q) : null);
function clockRing(m, ctx, inner) {
  const r = ring(54, inner);
  if (m.ms) ctx.clock(runClock(m.ms, r.set));
  return r.el;
}
const lockAfter = (ctx, m, value, ms = 220) => setTimeout(() => ctx.answer(m.id, value), ms);

/* ---------- One Take & every 4-answer question: rapid-fire tiles ---------- */
function tiles(m, ctx, { cls = "" } = {}) {
  let done = false;
  return h("div", { class: "pk-tiles " + cls + (m.options.length > 4 ? " many" : "") }, m.options.map((o, i) =>
    h("button", { type: "button", class: "pk-tile", style: { "--bc": COLS[i % 4] }, onclick: (e) => {
      if (done) return; done = true;
      feel.tap();
      const b = e.currentTarget; b.classList.add("hit");
      b.parentNode.classList.add("locked");
      lockAfter(ctx, m, o, 260);
    } }, h("span", { class: "k" }, "ABCDEFGH"[i]), h("span", { class: "t" }, o))));
}
function rapid(m, ctx) {
  const inner = h("div", { class: "pk-streak" }, streak > 1 ? h("b", {}, `×${Math.min(streak, 9)}`) : h("b", {}, "GO"), h("small", {}, streak > 1 ? "streak" : ""));
  ctx.screen(h("div", { class: "pk-rapid" }, header(m, clockRing(m, ctx, inner)), question(m), tiles(m, ctx)));
}

/* ---------- Last Orders: beer mats on the bar ---------- */
function mats(m, ctx) {
  const spots = [[2, 4, -8], [52, 12, 6], [6, 52, 5], [54, 58, -10]];
  let done = false;
  const bar = h("div", { class: "pk-mats" }, m.options.map((o, i) => {
    const [x, y, r] = spots[i % 4];
    return h("button", { type: "button", class: "pk-mat", style: { left: x + "%", top: y + "%", "--r": r + "deg", "--bc": COLS[i % 4] }, onclick: (e) => {
      if (done) return; done = true; feel.tap();
      e.currentTarget.classList.add("flip"); bar.classList.add("locked");
      lockAfter(ctx, m, o, 520);
    } }, h("span", { class: "face" }, o), h("span", { class: "back" }, "Locked in"));
  }));
  ctx.screen(h("div", { class: "pk-pub" },
    h("div", { class: "pk-chalk" }, [m.round ? `Round ${m.round}` : null, m.sub].filter(Boolean).join(" · ") || "Last Orders"),
    clockBar(m, ctx), question(m), bar));
}
function clockBar(m, ctx) {
  if (!m.ms) return null;
  const fill = h("i");
  const el = h("div", { class: "pk-bar" }, fill);
  ctx.clock(runClock(m.ms, (f) => { fill.style.width = f * 100 + "%"; el.classList.toggle("low", f < 0.25); }));
  return el;
}

/* ---------- Sound Check trivia: jukebox keys ---------- */
function jukebox(m, ctx) {
  let done = false;
  const keys = h("div", { class: "pk-juke" }, m.options.map((o, i) =>
    h("button", { type: "button", class: "pk-key", onclick: (e) => {
      if (done) return; done = true; feel.thunk();
      e.currentTarget.classList.add("down"); keys.classList.add("locked");
      lockAfter(ctx, m, o, 300);
    } }, h("span", { class: "code" }, "ABCD"[i] + "1"), h("span", { class: "t" }, o))));
  ctx.screen(h("div", { class: "pk-jukebox" }, clockBar(m, ctx), h("div", { class: "pk-marquee" }, "Sound Check"), question(m), keys));
}

/* ---------- Name the Decade: a radio tuner ---------- */
function dial(m, ctx) {
  const n = m.options.length;
  let at = Math.floor(n / 2), angle = 0;
  const labels = m.options.map((o, i) => h("button", { type: "button", class: "lab", onclick: () => setAt(i) }, o.replace(/^(19|20)/, "’")));
  const needle = h("i", { class: "needle" });
  const band = h("div", { class: "pk-band" }, h("div", { class: "labs" }, labels), needle);
  const mark = h("span", { class: "mark" });
  const knob = h("div", { class: "pk-knob", role: "slider", "aria-label": "Tune to a decade", "aria-valuemin": 0, "aria-valuemax": n - 1, tabindex: 0 }, mark);
  const picked = h("div", { class: "pk-picked" });
  const SPAN = 240; // degrees of knob travel across the band
  function setAt(i, fromKnob = false) {
    i = Math.max(0, Math.min(n - 1, i));
    if (i !== at) feel.tick();
    at = i;
    needle.style.left = ((i + 0.5) / n) * 100 + "%";
    labels.forEach((l, k) => l.classList.toggle("on", k === i));
    picked.textContent = m.options[i];
    knob.setAttribute("aria-valuenow", i);
    knob.setAttribute("aria-valuetext", m.options[i]);
    if (!fromKnob) angle = -SPAN / 2 + (i / (n - 1)) * SPAN;
    mark.parentNode.style.transform = `rotate(${angle}deg)`;
  }
  // Turn the knob: the finger's angle around its centre drives the needle.
  let a0 = 0, start = 0;
  const ang = (e) => { const r = knob.getBoundingClientRect(); return (Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI; };
  drag(knob, {
    slop: 2,
    start: (e) => { a0 = ang(e); start = angle; },
    move: (dx, dy, e) => {
      let d = ang(e) - a0; if (d > 180) d -= 360; if (d < -180) d += 360;
      angle = Math.max(-SPAN / 2, Math.min(SPAN / 2, start + d));
      setAt(Math.round(((angle + SPAN / 2) / SPAN) * (n - 1)), true);
      a0 = ang(e); start = angle;
    },
  });
  knob.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") setAt(at - 1); if (e.key === "ArrowRight") setAt(at + 1); });
  setAt(at);
  ctx.screen(h("div", { class: "pk-radio" }, clockBar(m, ctx), h("p", { class: "pk-meta center" }, "Name the decade"),
    m.sub ? h("p", { class: "question pk-q center" }, `“${m.sub}”`) : question(m), band, knob, picked,
    h("button", { class: "btn big", type: "button", onclick: () => { feel.thunk(); ctx.answer(m.id, m.options[at]); } }, "Lock it in")));
}

/* ---------- Picture This & Who's That?: buzz in, then answer ---------- */
function buzzer(m, ctx) {
  const t0 = Date.now();
  const worthNow = () => {
    if (m.drain) { const { pts, step, every, min } = m.drain; return Math.max(min, pts - Math.floor((Date.now() - t0) / every) * step); }
    if (m.steps) return m.steps[Math.min(m.steps.length - 1, Math.floor((Date.now() - t0) / m.every))];
    return null;
  };
  const worth = h("div", { class: "pk-worth" });
  const r = ring(210, null, { stroke: 3 });
  const btn = h("button", { type: "button", class: "pk-buzz", "aria-label": "Buzz in" }, "BUZZ");
  r.mid.append(btn);
  const paint = () => { const w = worthNow(); worth.replaceChildren(h("small", {}, "Worth right now"), h("b", {}, w == null ? "" : w.toLocaleString())); };
  paint();
  const total = m.ms || 0;
  const t = countdown(total || 600000, (l) => { paint(); if (total) r.set(l / total); }, () => {});
  ctx.clock(t);
  btn.onclick = () => {
    const w = worthNow();
    feel.buzz();
    ctx.send({ t: "buzz", id: m.id });
    btn.classList.add("hit");
    setTimeout(() => answerAfterBuzz(m, ctx, w), 220);
  };
  ctx.screen(h("div", { class: "pk-buzzer" }, worth, h("div", { class: "pk-buzz-wrap" }, r.el), h("p", { class: "explain center" }, "Buzz when you know it. Then you've got five seconds to pick.")));
}
function answerAfterBuzz(m, ctx, w) {
  const FIVE = 5000;
  const r = ring(54, h("b", { class: "pk-five" }, "5"));
  const grid = tiles(m, ctx);
  ctx.clock(countdown(FIVE, (l) => { r.set(l / FIVE); r.mid.firstChild.textContent = Math.ceil(l / 1000); }, () => {
    if (grid.classList.contains("locked")) return;
    grid.classList.add("locked", "late");
    feel.bad();
    ctx.answer(m.id, null);
  }));
  ctx.screen(h("div", { class: "pk-rapid" }, header(m, r.el, h("span", { class: "pk-meta" }, w != null ? `Locked at ${w.toLocaleString()}` : "You buzzed!")), question(m), grid));
}

/* ---------- Odd One Out: flick the odd one off the screen ---------- */
function flick(m, ctx) {
  let done = false, sel = null;
  const lock = h("button", { class: "btn big", type: "button", disabled: true, onclick: () => sel && out(sel, 1, -0.4) }, "Kick it out");
  const out = (b, vx, vy) => {
    if (done) return; done = true;
    feel.whoosh();
    b.classList.add("gone");
    grid.classList.add("locked");
    flyOff(b, vx, vy, () => ctx.answer(m.id, b.dataset.v));
  };
  const grid = h("div", { class: "pk-tiles pk-odd" }, m.options.map((o, i) => {
    const b = h("div", { class: "pk-tile", role: "button", tabindex: 0, style: { "--bc": COLS[i % 4] }, "data-v": o }, h("span", { class: "t" }, o));
    drag(b, {
      move: (dx, dy) => { if (done) return; b.classList.add("lift"); b.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 12}deg)`; },
      end: (dx, dy, vx, vy, e, cancel) => {
        if (done) return;
        b.classList.remove("lift");
        const far = Math.hypot(dx, dy) > 110 || Math.hypot(vx, vy) > 0.9;
        if (!cancel && far) { out(b, vx || dx, vy || dy); return; }
        b.style.transition = "transform .25s"; b.style.transform = ""; setTimeout(() => (b.style.transition = ""), 260);
      },
      tap: () => {
        if (done) return; feel.tick();
        sel = b; grid.querySelectorAll(".pk-tile").forEach((x) => x.classList.toggle("sel", x === b)); lock.disabled = false;
      },
    });
    b.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") out(b, 1, -0.4); });
    return b;
  }));
  ctx.screen(h("div", { class: "pk-rapid" }, header(m, clockRing(m, ctx, h("b", { class: "pk-five" }, "?"))), question(m) || h("p", { class: "question pk-q" }, "Which one doesn't belong?"),
    h("p", { class: "explain" }, "Flick the odd one off the screen, or tap it and kick it out."), grid, lock));
}

/* ---------- Lie Detector: swipe the statement ---------- */
function swipeTF(m, ctx) {
  let done = false;
  const stampT = h("span", { class: "stamp truth" }, "TRUTH"), stampL = h("span", { class: "stamp lie" }, "LIE");
  const card = h("div", { class: "pk-claim", role: "group", "aria-label": "Swipe right for truth, left for lie" },
    stampT, stampL, h("p", {}, m.q || "Truth or lie?"),
    h("div", { class: "pk-poly", html: `<svg viewBox="0 0 200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 20 L20 20 L26 6 L33 34 L40 12 L47 26 L60 20 L74 20 L79 3 L86 37 L93 15 L110 20 L122 10 L129 30 L136 20 L160 20 L166 8 L172 32 L178 20 L200 20"/></svg>` }));
  const go = (truth, vx = truth ? 1 : -1, vy = -0.2) => {
    if (done) return; done = true;
    feel.thunk();
    card.classList.add(truth ? "is-truth" : "is-lie");
    flyOff(card, vx, vy, () => ctx.answer(m.id, truth));
  };
  drag(card, {
    move: (dx) => {
      if (done) return;
      card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`;
      stampT.style.opacity = Math.max(0, Math.min(1, dx / 90));
      stampL.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    },
    end: (dx, dy, vx, vy, e, cancel) => {
      if (done) return;
      if (!cancel && (Math.abs(dx) > 90 || Math.abs(vx) > 0.8)) { go(dx > 0, vx || dx, vy); return; }
      card.style.transition = "transform .25s"; card.style.transform = ""; stampT.style.opacity = stampL.style.opacity = 0;
      setTimeout(() => (card.style.transition = ""), 260);
    },
  });
  ctx.screen(h("div", { class: "pk-tf" }, clockBar(m, ctx),
    h("div", { class: "pk-sides" }, h("span", { class: "lie" }, "← Lie"), h("span", { class: "truth" }, "Truth →")),
    h("div", { class: "pk-claim-wrap" }, card),
    h("div", { class: "pk-tf-btns" },
      h("button", { type: "button", class: "pk-mini lie", onclick: () => go(false) }, "✗ Lie"),
      h("button", { type: "button", class: "pk-mini truth", onclick: () => go(true) }, "Truth ✓"))));
}

/* ---------- Double Bill: flick your chip into a side ---------- */
function stubs(m, ctx) {
  let done = false;
  const L = h("button", { type: "button", class: "pk-stub l", onclick: () => pick("l") }, h("span", {}, m.l));
  const R = h("button", { type: "button", class: "pk-stub r", onclick: () => pick("r") }, h("span", {}, m.r));
  const fuse = h("i", { class: "pk-fuse" });
  const chip = h("div", { class: "pk-token", "aria-hidden": "true" }, ctx.icon());
  const field = h("div", { class: "pk-stubs" }, L, R, fuse, chip);
  if (m.ms) ctx.clock(runClock(m.ms, (f) => fuse.style.setProperty("--f", f)));
  function pick(side) {
    if (done) return; done = true;
    feel.thunk();
    const target = side === "l" ? L : R;
    target.classList.add("picked");
    const fr = field.getBoundingClientRect(), tr = target.getBoundingClientRect(), cr = chip.getBoundingClientRect();
    chip.style.transition = "transform .3s cubic-bezier(.3,1.4,.5,1)";
    chip.style.transform = `translate(${tr.left + tr.width / 2 - (cr.left + cr.width / 2)}px, ${tr.top + tr.height * 0.42 - (cr.top + cr.height / 2)}px)`;
    field.classList.add("locked");
    lockAfter(ctx, m, side, 420);
    void fr;
  }
  drag(chip, {
    move: (dx, dy) => { if (!done) { chip.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`; L.classList.toggle("hover", dx < -30); R.classList.toggle("hover", dx > 30); } },
    end: (dx, dy, vx) => {
      if (done) return;
      L.classList.remove("hover"); R.classList.remove("hover");
      if (Math.abs(dx) > 40 || Math.abs(vx) > 0.6) { chip.style.transform = ""; pick((dx || vx) < 0 ? "l" : "r"); return; }
      chip.style.transition = "transform .2s"; chip.style.transform = ""; setTimeout(() => (chip.style.transition = ""), 220);
    },
  });
  chip.style.pointerEvents = "auto";
  ctx.screen(h("div", { class: "pk-db" }, question(m), field, h("p", { class: "explain center" }, "Flick your chip into a side, or tap one.")));
}

export const LOOKS = { rapid, mats, jukebox, dial, buzzer, flick };
/** Pick the control for a prompt, or null to fall back to the plain one. */
export function partyControl(m) {
  if (m.look && LOOKS[m.look]) return LOOKS[m.look];
  if (m.kind === "tf") return swipeTF;
  if (m.kind === "lr") return stubs;
  if (m.kind === "choice" && !m.big) return rapid;
  return null;
}
