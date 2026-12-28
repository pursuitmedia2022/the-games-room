// Capitalism phone screens (Kevin 2026-12-06). cap(m, ctx) answers the TV's ask (roll, buy, bid, manage, bribe,
// audit); capIdle(m, screen) is the waiting screen (t: "cap"). Both show your cash, your streets and your
// secret Insider Tips, which only you can see.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { SPACES, TIPS, money, rents, BIG_RENT, BIGS, FLOOR_LABEL, tipSvg } from "../lib/capart.js";
import { TYCOONS, TYCOON, tyBig, tyPic, cityPic } from "../data/capcast.js";
import { tyEl } from "../lib/capstage.js";
import { headHtml, iconSvg, lookOf } from "../lib/cappages.js";
import { opPic, OP_RULES, OP_CLAUSES } from "../lib/capopening.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "capglass"; };
// the street as it is on the TV: its colour, its jewel and its name
const tile = (i) => {
  const el = svg(headHtml(i), "cap-pstreet"); // drawn 508 wide, then shrunk to the room there is (Kevin 2026-12-28: it ran off narrow phones)
  new ResizeObserver(() => { if (el.clientWidth) el.style.setProperty("--pz", el.clientWidth / 508); }).observe(el);
  return el;
};
const rentLine = (i) => { const s = SPACES[i]; return h("div", { class: "cap-prent" }, (s.kind === "st" ? [["Bare land", rents(s.price)[0]], [FLOOR_LABEL[1], rents(s.price)[1]], [FLOOR_LABEL[4], rents(s.price)[4]]] : [["1 Big", BIG_RENT[1]], [`All ${BIGS.length}`, BIG_RENT[BIGS.length]]]).map(([a, b]) => h("span", {}, a, h("b", {}, money(b))))); };
const title = (t, cls = "") => (t ? h("h2", { class: "c3p-title " + cls }, t) : null);
const note = (t) => (t ? h("p", { class: "explain center c3p-note" }, t) : null);
const btn = (label, onclick, cls = "gold big") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const svg = (s, cls) => { const d = h("div", { class: cls }); d.innerHTML = s; return d; };

/** One of your streets: a slim cut jewel in its colour, with its icon, its name, what's built on it and the rent it earns right now. */
function street(e, em) {
  const s = SPACES[e.i], w = lookOf(e.i), big = s.kind === "big";
  const rent = e.r ?? (big ? BIG_RENT[em.filter((x) => SPACES[x.i].kind === "big" && !x.pl).length] : rents(s.price)[e.f || 0]);
  const what = e.pl ? "Pledged" : e.f ? FLOOR_LABEL[e.f] : "";
  return h("div", { class: "cap-pst" + (e.pl ? " pl" : "") + (s.name.length > 19 ? " long" : ""), style: { "--c": w.c, "--lo": w.lo, "borderImageSource": `url(${cityPic(big ? "j-big" : "h-" + s.d)})` } }, svg(iconSvg(s.icon, 22), "cap-psw"),
    h("span", {}, h("b", {}, s.name), what ? h("small", {}, what) : null), h("em", { "aria-label": "Rent" }, e.pl ? "No rent" : money(rent)));
}

function wallet(m, ctx) {
  const em = m.empire || [];
  return h("div", { class: "cap-pwallet" },
    // your black card, the same one that is on top of the pile on the TV
    h("div", { class: "cap-pcard" }, h("div", { class: "cap-cardhd" }, h("span", { class: "cap-brand" }, "Greedwich Black"), TYCOON[m.ty] ? tyEl(m.ty) : ctx.chip()), h("i", { class: "cap-emv" }),
      h("div", { class: "cap-pcash", "aria-label": "Your cash" }, money(m.cash || 0)), h("b", { class: "cap-pname" }, ctx.name())),
    em.length ? h("div", { class: "cap-pemp" }, em.map((e) => street(e, em))) // your streets, a slim jewel each (Kevin 2026-12-28)
      : h("p", { class: "explain center" }, "No streets yet."),
    (m.tips || []).length ? h("div", { class: "cap-ptips" }, h("div", { class: "c3p-lbl" }, "YOUR INSIDER TIPS"), h("div", { class: "cap-ptiprow" }, m.tips.map((id) => h("div", { class: "cap-ptip", title: TIPS[id].body.join(" ") }, svg(tipSvg(id), "cap-ptipcard"))))) : null);
}

export function capIdle(m, ctx) {
  felt();
  ctx.screen(h("div", { class: "c3p cap-p" }, h("div", { class: "c3p-lbl center" }, "WELCOME TO GREEDWICH"),
    h("p", { class: "wait-text center" }, m.text || "Eyes on the TV."), wallet(m, ctx)));
}

export function cap(m, ctx) {
  felt();
  let done = false;
  const send = (v) => { if (done) return; done = true; feel.thunk(); ctx.answer(m.id, v); };
  const manage = (m.buttons || []).find((b) => /cap-hidden/.test(b.style || ""));
  // the same buttons as on the TV: gold for the main one, black glass with a gold edge for the rest, and ROLL with its two dice
  const buttons = (m.buttons || []).filter((b) => b !== manage).map((b, i) => {
    const alt = /\balt\b/.test(b.style || ""), roll = m.step === "turn" && i === 0;
    const x = btn(m.step === "bid" ? b.label.replace("Bid ", "") : b.label, () => send(b.id), (i === 0 && !alt) || /^✓/.test(b.label) ? "gold big" : "line big");
    if (roll) { x.classList.add("cap-proll"); x.setAttribute("aria-label", b.label); x.replaceChildren(h("span", {}, "Roll"), h("img", { src: cityPic("dice"), alt: "" })); }
    if (b.disabled) x.disabled = true;
    return x;
  });
  let top = [];
  if (m.step === "buy") { feel.tick(); top = [h("div", { class: "c3p-lbl center" }, "FOR SALE"), tile(m.i), h("div", { class: "cap-pprice" }, money(SPACES[m.i].price)), rentLine(m.i)]; }
  else if (m.step === "bid") {
    feel.tick();
    top = [h("div", { class: "c3p-lbl center" }, "BIDDING WAR"), tile(m.i), h("div", { class: "cap-ptop" }, h("small", {}, "TOP BID"), h("b", {}, m.top ? money(m.top) : "none yet"), m.lead ? h("span", {}, m.lead) : null)];
  } else if (m.step === "jail") top = [title("Under Audit"), note(m.tries > 1 ? `Try ${m.tries} of 3. Roll a double, lawyer up, or wait it out.` : "Roll a double to walk free, or pay a lawyer.")];
  else if (m.step === "manage") top = [title("Your empire"), note("Build on whole colours, pledge streets for cash, or buy them back.")];
  else if (m.step === "trade") top = [title(m.q, "small"), note(m.sum)];
  else if (m.step === "hall") top = [title("Bribe City Hall?"), note("Slip them $50K and a free building appears. Don't ask.")];
  else top = [title(m.q || "Your turn")];
  const list = h("div", { class: "cap-pbtns" + (m.step === "manage" || m.step === "hall" || m.step === "trade" || buttons.some((b) => b.textContent.length > 14 && buttons.length > 3) ? " list" : "") }, buttons);
  const w = wallet(m, ctx);
  if (manage) { w.classList.add("can"); w.firstChild.after(h("div", { class: "cap-ptap" }, "Tap to manage your empire")); w.addEventListener("click", () => send(manage.id)); }
  ctx.screen(h("div", { class: "c3p cap-p" }, ...top, list, w));
}

/* who will you be? Swipe through the eight tycoons; small cards with the next ones showing at both
   sides (Kevin 2026-12-28: he likes the flicking, the cards were just too big). One that somebody else has taken is dimmed with their name on it */
export function capty(m, ctx) {
  felt(); let taken = m.taken || {}, done = false, x0 = null, slide = 0;
  const free = (id) => !taken[id], left = TYCOONS.map((x, i) => i).filter((i) => free(TYCOONS[i].id));
  let cur = m.beaten && TYCOON[m.beaten] ? TYCOONS.indexOf(TYCOON[m.beaten]) : left[Math.floor(Math.random() * left.length)] || 0;
  const cards = TYCOONS.map((x, i) => h("div", { class: "cap-tyc", style: { "--c": x.col }, onclick: () => go(i) }, h("img", { src: tyBig(x.id), alt: "", draggable: "false" }), h("em", {})));
  const name = h("b", {}), line = h("small", {}), who = h("div", { class: "cap-tywho", "aria-live": "polite" }, name, line);
  const track = h("div", { class: "cap-tytrack" }, cards), dots = h("div", { class: "cap-tydots", "aria-hidden": "true" }, TYCOONS.map(() => h("i")));
  const be = btn("", () => { const x = TYCOONS[cur]; if (done || !free(x.id)) return; done = true; feel.good(); off(); ctx.answer(m.id, x.id); });
  const paint = () => { const x = TYCOONS[cur];
    cards.forEach((c, i) => { const id = TYCOONS[i].id, d = i - cur; c.className = `cap-tyc${d ? "" : " on"}${free(id) ? "" : " gone"}`; c.style.transform = `translateX(${d * 104}%) scale(${d ? .84 : 1})`; c.lastChild.textContent = free(id) ? "" : taken[id]; });
    [...dots.children].forEach((d, i) => { d.className = i === cur ? "on" : ""; }); name.textContent = x.name; line.textContent = free(x.id) ? x.line : `${taken[x.id]} got there first`; be.textContent = free(x.id) ? `I'm ${x.short}` : "Taken"; be.disabled = !free(x.id); };
  const go = (i) => { i = Math.max(0, Math.min(TYCOONS.length - 1, i)); if (i === cur || done) return; cur = i; feel.tick(); paint(); };
  const up = (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 24) go(cur + (d < 0 ? 1 : -1)); }, key = (e) => { if (e.key === "ArrowLeft") go(cur - 1); if (e.key === "ArrowRight") go(cur + 1); };
  // somebody was quicker: a moment to see who, then on to the nearest one that's free
  const nearest = () => { const n = TYCOONS.map((x, i) => i).filter((i) => free(TYCOONS[i].id)).sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur))[0]; if (!free(TYCOONS[cur].id) && n != null) go(n); };
  const news = (e) => { taken = e.detail || taken; paint(); clearTimeout(slide); if (!free(TYCOONS[cur].id)) slide = setTimeout(nearest, 1600); };
  const off = () => { removeEventListener("pointerup", up); removeEventListener("keydown", key); removeEventListener("bscaps", news); };
  track.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); addEventListener("pointerup", up); addEventListener("keydown", key); addEventListener("bscaps", news);
  paint(); ctx.screen(h("div", { class: "c3p cap-p cap-choose" }, title("Who will you be?"), track, dots, who, be)); if (!free(TYCOONS[cur].id)) slide = setTimeout(nearest, 1600);
}

/* the opening (lib/capopening.js): anybody can press on, and everybody signs the contract for themselves, with a finger if they like */
export function capOpen(m, ctx) {
  felt();
  const send = (v, b) => { if (b.classList.contains("hit")) return; feel.thunk(); b.classList.add("hit"); ctx.send({ t: "answer", id: m.id, value: v }); };
  const go = (label, v = "go", cls = "gold big") => { const b = btn(label, () => send(typeof v === "function" ? v() : v, b), cls); return b; };
  const page = (...kids) => ctx.screen(h("div", { class: "c3p cap-p cap-open" }, kids));
  const me = h("img", { class: "cap-ome", src: tyBig(m.ty), alt: "" });
  if (m.step === "city") return page(h("img", { class: "cap-osign", src: opPic("sign"), alt: "Welcome to Greedwich" }), me, note(`The rents are high, the morals are low, and you're ${TYCOON[m.ty].name}.`), go("Move in"), go("Skip the intro", "skip", "line big"));
  if (m.step === "win") return page(title("How to get filthy rich"), h("ol", { class: "cap-orules" }, OP_RULES.map(([a, b]) => h("li", {}, h("b", {}, a), b))), note(m.long ? "Last one standing wins." : "Richest when the laps run out wins."), go("Got it"));
  if (m.step === "cards") return page(me, title(`Here's ${m.each}`), note(`Don't get attached to it. ${m.mine ? "You roll" : `${m.roller} rolls`} first.`), go("Let me at it"));
  // sign: the pen leaves a line; it goes to the TV as a path in a 300 x 100 box. Nothing drawn = their name, in ink
  let d = "", last = null;
  const line = h("div", { class: "cap-oline" }), path = '<svg viewBox="0 0 300 100"><path/></svg>', hint = h("em", {}, "Sign here with your finger");
  line.innerHTML = path; line.append(hint); // the box keeps its 3 to 1 shape on the TV
  const at = (e) => { const r = line.getBoundingClientRect(), n = (v, max) => Math.max(0, Math.min(max, Math.round(v * max))); return [n((e.clientX - r.left) / r.width, 300), n((e.clientY - r.top) / r.height, 100)]; };
  line.addEventListener("pointerdown", (e) => { e.preventDefault(); line.setPointerCapture?.(e.pointerId); last = at(e); d += `M${last.join(" ")}L${last.join(" ")}`; hint.remove(); draw(); });
  line.addEventListener("pointermove", (e) => { if (!last || d.length > 5500) return; const p = at(e); if (Math.abs(p[0] - last[0]) + Math.abs(p[1] - last[1]) < 3) return; last = p; d += `L${p.join(" ")}`; draw(); });
  for (const ev of ["pointerup", "pointercancel"]) line.addEventListener(ev, () => { last = null; });
  const draw = () => line.querySelector("path").setAttribute("d", d);
  page(h("div", { class: "cap-odeed" }, h("h2", {}, "The Greedwich Agreement"), h("ul", {}, OP_CLAUSES.map(([a, b]) => h("li", {}, h("b", {}, a), " ", b))), line, h("span", {}, h("img", { src: tyPic(m.ty), alt: "" }), m.name)), note("Don't read it. Nobody reads it."), go("Sign it", () => d));
}
