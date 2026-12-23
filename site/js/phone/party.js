// Party game phone controls: each game gets a control shaped like the real thing instead of plain buttons.
// ask(m, ctx) draws one prompt. ctx = { screen(...els), answer(id, value), send(obj), clock(t), icon() }.
import { h, countdown } from "../lib/util.js";
import { feel, drag, ring, runClock, flyOff } from "./kit.js";

import { answerChip, ANSWER_COLORS } from "../lib/chips.js";
import { suspect } from "../lib/suspect.js";
const COLS = ANSWER_COLORS; // the same four answer colours as the TV's answer chips
let streak = 0;
/** The felt a prompt wears on the phone, matching its game's own look on the TV (css/looks.css), or null for the plain screen. */
export const skinOf = (m) => m.look === "rapid" ? "lk-onetake" : m.look === "flick" ? "lk-odd" : m.look ? null : { tf: "lk-lie", lr: "lk-bill", order: "lk-time", number: "lk-close" }[m.kind] || null;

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
    } }, answerChip(i, "k"), h("span", { class: "t" }, o))));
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
    const b = h("div", { class: "pk-tile", role: "button", tabindex: 0, style: { "--bc": COLS[i % 4] }, "data-v": o }, h("span", { class: "sus", html: suspect(i, i) }), h("span", { class: "t" }, o));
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
  // The same two posters as the TV, once their drawings have loaded (the names are there from the start).
  import("../lib/posters.js").then(({ posterPair }) => posterPair(m.l, m.r).forEach((p, i) => {
    const b = [L, R][i], art = h("i", { class: "art", html: p.html });
    b.prepend(art); b.classList.add("poster"); b.lastChild.style.cssText = `color:${p.ink};font-family:${p.font}`;
  })).catch(() => {});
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


/* ---------- Timeline: drag event cards onto the line ---------- */
function timeline(m, ctx) {
  const placed = [];           // item indexes, oldest first
  const line = h("div", { class: "pk-line" });
  const tray = h("div", { class: "pk-tray" });
  const lock = h("button", { class: "btn big", type: "button", disabled: true, onclick: () => { feel.thunk(); ctx.answer(m.id, placed.slice()); } }, "Lock it in");
  const card = (i) => h("div", { class: "pk-ev", "data-i": i, style: { "--bc": `var(--game-${[4, 5, 2, 7, 1][i % 5]})` } }, h("span", {}, m.items[i]));
  let gap = null, ghost = null;
  const slotAt = (y) => {
    const cards = [...line.querySelectorAll(".pk-ev:not(.dragging)")];
    let k = cards.findIndex((c) => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; });
    return k < 0 ? cards.length : k;
  };
  const showGap = (k) => {
    if (!gap) gap = h("div", { class: "pk-gap" });
    const cards = [...line.querySelectorAll(".pk-ev:not(.dragging)")];
    if (cards[k]) line.insertBefore(gap, cards[k]); else line.insertBefore(gap, line.querySelector(".pk-line-end"));
  };
  const overLine = (y) => y < tray.getBoundingClientRect().top - 6;
  function paint() {
    line.replaceChildren(...placed.map((i, n) => { const c = card(i); c.prepend(h("b", { class: "n" }, n + 1)); wire(c); return c; }),
      h("div", { class: "pk-line-end" }, placed.length ? (placed.length < m.items.length ? "Drop the next one where it fits" : "Newest at the bottom") : "Drag an event up here"));
    tray.replaceChildren(...m.items.map((_, i) => i).filter((i) => !placed.includes(i)).map((i) => { const c = card(i); wire(c); return c; }));
    lock.disabled = placed.length !== m.items.length;
  }
  function wire(c) {
    const i = Number(c.dataset.i);
    drag(c, {
      start: () => {},
      move: (dx, dy, e) => {
        if (!ghost) {
          const r = c.getBoundingClientRect();
          ghost = c.cloneNode(true); ghost.classList.add("pk-ghost");
          Object.assign(ghost.style, { width: r.width + "px", left: r.left + "px", top: r.top + "px" });
          ghost.dataset.x = r.left; ghost.dataset.y = r.top;
          document.body.append(ghost);
          c.classList.add("dragging"); feel.tick();
        }
        ghost.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 30}deg) scale(1.04)`;
        if (overLine(e.clientY)) showGap(slotAt(e.clientY)); else if (gap) gap.remove();
      },
      end: (dx, dy, vx, vy, e, cancel) => {
        const wasGhost = !!ghost;
        if (ghost) { ghost.remove(); ghost = null; }
        if (gap) gap.remove();
        if (!wasGhost || cancel) { c.classList.remove("dragging"); return; }
        const from = placed.indexOf(i);
        if (from >= 0) placed.splice(from, 1);
        if (overLine(e.clientY)) { placed.splice(slotAt(e.clientY), 0, i); feel.thunk(); }
        paint();
      },
      // Tap a tray card to put it at the bottom; tap a placed card to send it back to the tray.
      tap: () => { const at = placed.indexOf(i); if (at >= 0) placed.splice(at, 1); else placed.push(i); feel.tap(); paint(); },
    });
  }
  paint();
  ctx.screen(h("div", { class: "pk-timeline" }, clockBar(m, ctx), h("p", { class: "question pk-q" }, m.q || "Oldest first"), line, tray, lock));
}

/* ---------- Close Call: combination-lock digit reels ---------- */
function reels(m, ctx) {
  const dp = m.step < 1 ? String(m.step).split(".")[1].length : 0;
  const intDigits = Math.max(1, String(Math.floor(m.max)).length);
  const n = intDigits + dp;
  const toDigits = (v) => String(Math.round(v * 10 ** dp)).padStart(n, "0").slice(-n).split("").map(Number);
  let digits = toDigits(m.value);
  const value = () => digits.reduce((a, d) => a * 10 + d, 0) / 10 ** dp;
  const snapped = () => Math.min(m.max, Math.max(m.min, Math.round(value() / m.step) * m.step));
  const fmt = (v) => (m.year ? String(v) : Number(v).toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp })) + (m.unit ? " " + m.unit : "");
  const note = h("div", { class: "pk-reel-note" });
  const H = 64;
  const reelEls = digits.map((_, k) => {
    const strip = h("div", { class: "strip" });
    const el = h("div", { class: "pk-reel", role: "spinbutton", "aria-label": `Digit ${k + 1}`, tabindex: 0 }, strip);
    let off = 0;
    const draw = (extra = 0) => {
      const d = digits[k];
      strip.replaceChildren(...[-2, -1, 0, 1, 2].map((o) => h("span", { class: o === 0 ? "on" : "" }, String((d + o + 10) % 10))));
      strip.style.transform = `translateY(${-H + extra}px)`;
      el.setAttribute("aria-valuenow", d);
    };
    const bump = (by) => { digits[k] = (digits[k] + by + 10) % 10; feel.tick(); draw(); update(); };
    drag(el, {
      slop: 3,
      start: () => { off = 0; },
      move: (dx, dy) => {
        // Every reel step under your thumb clicks the digit over.
        const steps = Math.trunc((dy - off) / (H * 0.6));
        if (steps) { off += steps * H * 0.6; digits[k] = (digits[k] - steps + 100) % 10; feel.tick(); update(); }
        draw(Math.max(-H / 2, Math.min(H / 2, (dy - off))));
      },
      end: (dx, dy, vx, vy) => {
        // A quick flick keeps spinning a few more numbers.
        const more = Math.round(-vy * 3);
        if (Math.abs(more) >= 1) { let left = Math.min(9, Math.abs(more)); const dir = Math.sign(more); const spin = () => { if (left-- <= 0) return; bump(dir); setTimeout(spin, 60 + (9 - left) * 12); }; spin(); }
        strip.style.transition = "transform .15s"; draw(); setTimeout(() => (strip.style.transition = ""), 160);
      },
      tap: (e) => { const r = el.getBoundingClientRect(); bump(e.clientY < r.top + r.height / 2 ? 1 : -1); },
    });
    el.addEventListener("keydown", (e) => { if (e.key === "ArrowUp") bump(1); if (e.key === "ArrowDown") bump(-1); });
    el.draw = draw;
    return el;
  });
  const row = h("div", { class: "pk-reels" });
  reelEls.forEach((el, k) => { if (dp && k === intDigits) row.append(h("span", { class: "pk-dot" }, ".")); row.append(el); });
  if (m.unit) row.append(h("span", { class: "pk-unit" }, m.unit));
  function update() {
    const v = value(), s = snapped();
    note.textContent = s !== v ? `Locks in as ${fmt(s)}` : `Between ${fmt(m.min)} and ${fmt(m.max)}`;
  }
  reelEls.forEach((el) => el.draw());
  update();
  ctx.screen(h("div", { class: "pk-close" }, clockBar(m, ctx), question(m), h("i", { class: "pk-bull", "aria-hidden": "true" }), h("div", { class: "pk-lock-box" }, row), note,
    h("p", { class: "explain center" }, "Swipe each number up or down. Tap the top or bottom of a reel to nudge it."),
    h("button", { class: "btn big", type: "button", onclick: () => { feel.thunk(); ctx.answer(m.id, snapped()); } }, "Lock it in")));
}

/* ---------- The Ladder: swipe up to climb, hold to bank ---------- */
function ladder(m, ctx) {
  let done = false;
  const list = h("div", { class: "pk-rungs" }, m.rungs.map((v, i) => h("div", { class: "rung " + (i === m.at ? "now" : i === m.at + 1 ? "next" : i < m.at ? "past" : "") }, v.toLocaleString())).reverse());
  const climbBtn = m.buttons.find((b) => b.id === "climb"), bankBtn = m.buttons.find((b) => b.id === "bank");
  const go = (id) => { if (done) return; done = true; ctx.answer(m.id, id); };
  const up = h("button", { type: "button", class: "pk-climb", onclick: () => { feel.whoosh(); list.classList.add("climbing"); setTimeout(() => go("climb"), 350); } },
    h("span", { class: "arr" }, "▲"), h("span", {}, climbBtn ? climbBtn.label : "Climb"));
  drag(up, { end: (dx, dy, vx, vy) => { if (dy < -50 || vy < -0.6) up.click(); }, tap: () => up.click() });
  const HOLD = 900;
  const r = ring(118, h("div", { class: "pk-vault" }, h("small", {}, "Hold to bank"), h("b", {}, (m.rungs[m.at] || 0).toLocaleString())), { stroke: 7, col: "var(--good)" });
  r.set(0);
  let held = null;
  const bank = h("button", { type: "button", class: "pk-bank", "aria-label": bankBtn ? bankBtn.label : "Bank" }, r.el);
  const stop = () => { if (held) { held.stop(); held = null; if (!done) r.set(0); } };
  bank.addEventListener("pointerdown", () => {
    if (done) return; feel.tick();
    held = countdown(HOLD, (l) => r.set(1 - l / HOLD), () => { held = null; feel.good(); bank.classList.add("banked"); go("bank"); });
  });
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => bank.addEventListener(ev, stop));
  bank.addEventListener("keydown", (e) => { if (e.key === "Enter") go("bank"); });
  ctx.screen(h("div", { class: "pk-ladder" }, clockBar(m, ctx), question(m), h("div", { class: "pk-ladder-row" }, list, h("div", { class: "pk-ladder-side" }, up, bank))));
}

/* ---------- Final Reel: throw the dice, then swipe your way ---------- */
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieFace = (n) => h("div", { class: "pk-die" }, Array.from({ length: 9 }, (_, i) => h(PIPS[n].includes(i) ? "b" : "span")));
function dice(m, ctx) {
  let done = false;
  const pair = h("div", { class: "pk-dice" }, dieFace(5), dieFace(3));
  const throwIt = (vy = -1) => {
    if (done) return; done = true;
    feel.whoosh();
    pair.classList.add("thrown");
    let k = 0; const roll = setInterval(() => { pair.replaceChildren(dieFace(1 + Math.floor(Math.random() * 6)), dieFace(1 + Math.floor(Math.random() * 6))); if (++k > 6) { clearInterval(roll); feel.thunk(); } }, 70);
    setTimeout(() => ctx.answer(m.id, "roll"), 650);
    void vy;
  };
  drag(pair, {
    move: (dx, dy) => { if (!done) pair.style.transform = `translate(${dx}px, ${Math.min(0, dy)}px) rotate(${dx / 6}deg)`; },
    end: (dx, dy, vx, vy) => { if (dy < -60 || vy < -0.5) { pair.style.transform = ""; throwIt(vy); } else { pair.style.transition = "transform .2s"; pair.style.transform = ""; setTimeout(() => (pair.style.transition = ""), 220); } },
    tap: () => throwIt(),
  });
  shakeToRoll(() => throwIt());
  ctx.screen(h("div", { class: "pk-throw" }, h("p", { class: "question pk-q center" }, m.q || "Your turn!"), h("div", { class: "pk-felt" }, h("div", { class: "pk-target" }), pair),
    h("p", { class: "explain center" }, "Flick the dice up the screen to throw (or give your phone a shake).")));
}
function way(m, ctx) {
  let done = false;
  const pick = (id) => { if (done) return; done = true; feel.thunk(); piece.classList.add(id === "ccw" ? "go-l" : "go-r"); setTimeout(() => ctx.answer(m.id, id), 350); };
  const piece = h("div", { class: "pk-piece" }, ctx.icon());
  const L = h("button", { type: "button", class: "pk-way l", onclick: () => pick("ccw") }, h("span", { class: "arr" }, "←"), h("span", {}, m.l || "Back"));
  const R = h("button", { type: "button", class: "pk-way r", onclick: () => pick("cw") }, h("span", {}, m.r || "On"), h("span", { class: "arr" }, "→"));
  drag(piece, {
    move: (dx) => { if (!done) piece.style.transform = `translateX(${dx}px)`; },
    end: (dx, dy, vx) => { if (Math.abs(dx) > 50 || Math.abs(vx) > 0.6) { piece.style.transform = ""; pick(dx < 0 ? "ccw" : "cw"); } else { piece.style.transform = ""; } },
  });
  ctx.screen(h("div", { class: "pk-wayscreen" }, h("div", { class: "pk-rolled" }, h("small", {}, "You rolled"), h("b", {}, m.rolled || "")),
    h("p", { class: "question pk-q center" }, "Which way?"), h("div", { class: "pk-arc" }, L, piece, R), h("p", { class: "explain center" }, "Swipe your piece left or right, or tap a side.")));
}
let shakeOff = null;
function shakeToRoll(fn) {
  if (shakeOff) shakeOff();
  let last = 0;
  const on = (e) => {
    const a = e.accelerationIncludingGravity || e.acceleration; if (!a) return;
    const g = Math.hypot(a.x || 0, a.y || 0, a.z || 0);
    if (g > 24 && Date.now() - last > 800) { last = Date.now(); off(); fn(); }
  };
  const off = () => { window.removeEventListener("devicemotion", on); shakeOff = null; };
  // iPhones ask once for motion access; the first tap anywhere on the screen asks.
  const D = window.DeviceMotionEvent;
  if (D && typeof D.requestPermission === "function") {
    document.addEventListener("pointerdown", () => D.requestPermission().then((s) => s === "granted" && window.addEventListener("devicemotion", on)).catch(() => {}), { once: true });
  } else window.addEventListener("devicemotion", on);
  shakeOff = off;
  setTimeout(off, 60_000);
}

export const LOOKS = { rapid, mats, jukebox, dial, buzzer, flick, ladder, dice, way };
/** Pick the control for a prompt, or null to fall back to the plain one. */
export function partyControl(m) {
  if (m.look && LOOKS[m.look]) return LOOKS[m.look];
  if (m.kind === "tf") return swipeTF;
  if (m.kind === "lr") return stubs;
  if (m.kind === "order") return timeline;
  if (m.kind === "number") return reels;
  if (m.kind === "choice" && !m.big) return rapid;
  return null;
}
