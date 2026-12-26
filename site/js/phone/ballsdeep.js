// Balls Deep phone screens (Kevin 2026-12-09): pick a challenge from the Ref's three cards, play the face-off
// (the same code as the TV, lib/bpgames.js), and flick the ball at the other team's cups. Since 2026-12-26 it is the house party: a piece of pizza box over the front room.
import { h } from "../lib/util.js";
import { feel, drag } from "./kit.js";
import { runChallenge, aimRack } from "../lib/bpgames.js";

const card = (t, sub, ...kids) => h("div", { class: "bp-ph" }, h("div", { class: "bp-ph-logo" }, "BALLS DEEP"), h("div", { class: "bp-ph-card" }, h("h2", {}, t), sub ? h("p", {}, sub) : null, kids));

/** Pick one of the three challenge cards. */
export function bppick(m, ctx) {
  let done = false;
  const go = (id, el) => { if (done) return; done = true; feel.thunk(); el.classList.add("pick"); setTimeout(() => ctx.answer(m.id, id), 350); };
  const cards = (m.cards || []).map((c) => { const el = h("button", { type: "button", class: "bp-pcard bp-tap", onclick: () => go(c.id, el) }, h("i", {}, c.icon), h("span", {}, h("b", {}, c.name), h("small", {}, c.how))); return el; });
  ctx.screen(card("Pick your poison", "This one is your choice.", h("div", { class: "bp-pcards" }, cards)));
}

/** Play the face-off challenge. */
export function bp(m, ctx) {
  const host = h("div", { class: "bp-ph-play" });
  ctx.screen(card(m.name || "", m.vs ? `You v ${m.vs}. ${m.how || ""}` : m.how, host));
  runChallenge(m.ch, host, { seed: m.seed, data: m.data || {} }).then((v) => { feel.good(); ctx.answer(m.id, v); });
}

/** Flick the ball up at the cups: sideways aims, harder goes further. */
export function bpthrow(m, ctx) {
  let done = false;
  const aim = aimRack(m.left || [0, 1, 2, 3, 4, 5]);
  const ball = h("div", { class: "bp-pball" });
  const zone = h("div", { class: "bp-pzone" }, ball, h("small", {}, "Flick the ball up at the cups"));
  const send = (x, p) => {
    if (done) return; done = true;
    x = Math.max(-1.3, Math.min(1.3, x)); p = Math.max(0, Math.min(1.15, p));
    feel.whoosh(); aim.ball(x, p); ball.classList.add("gone");
    setTimeout(() => ctx.answer(m.id, { x, p }), 600);
  };
  const xOf = (dx, dy) => (dx / Math.max(40, -dy)) / 0.6;
  drag(zone, {
    slop: 4,
    move: (dx, dy) => { if (done) return; ball.style.transform = `translate(${dx}px, ${Math.min(0, dy)}px)`; if (dy < -10) aim.mark(xOf(dx, dy), Math.min(1.1, -dy / (zone.clientHeight * 0.9))); },
    end: (dx, dy, vx, vy) => {
      if (done) return;
      ball.style.transform = "";
      if (dy > -30) { aim.mark(null, null); return; }
      const dist = -dy / (zone.clientHeight * 0.9), vel = -vy / 2.5;
      send(xOf(dx, dy), 0.55 * dist + 0.45 * vel);
    },
    tap: () => {},
  });
  aim.mark(null, null);
  ctx.screen(h("div", { class: "bp-ph throw" }, card("Your throw", m.team ? `At ${m.team}'s cups. Go on, break something.` : "", aim.el), zone,
    h("div", { class: "pk-backups" }, h("button", { type: "button", class: "pk-pill bp-tap", onclick: () => send((Math.random() - 0.5) * 0.9, 0.2 + Math.random() * 0.6) }, "Just chuck it"))));
}
