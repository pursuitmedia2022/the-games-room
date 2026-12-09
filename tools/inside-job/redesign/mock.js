// Inside Job redesign concepts (Kevin 2026-12-09). ?c=A|B|C&s=vote|hand|cast  or ?s=cards for the card close-ups.
import { h } from "/js/lib/util.js";
import { badge } from "/js/lib/players.js";
import { playerChipSvg } from "/js/lib/chips.js";
import { iconSvg, KIND } from "/js/lib/ijart.js";

const Q = new URLSearchParams(location.search);
const C = Q.get("c") || "A", S = Q.get("s") || "vote";
const m = document.getElementById("m");
document.body.classList.add("ijx", "ijx-" + C);

/* ---------- new art ---------- */
const DIAL = (() => {
  let ticks = "";
  for (let i = 0; i < 40; i++) { const a = i * 9 * Math.PI / 180, r1 = 31, r2 = i % 5 ? 35 : 38.5; ticks += `M${(50 + r1 * Math.sin(a)).toFixed(2)} ${(50 - r1 * Math.cos(a)).toFixed(2)}L${(50 + r2 * Math.sin(a)).toFixed(2)} ${(50 - r2 * Math.cos(a)).toFixed(2)}`; }
  return `<circle cx="50" cy="50" r="44" stroke-width="3.2"/><circle cx="50" cy="50" r="40.5" stroke-width="1.2" opacity=".7"/><path d="${ticks}" stroke-width="1.6"/>
  <circle cx="50" cy="50" r="27" stroke-width="2.6"/><circle cx="50" cy="50" r="22" fill="url(#ijg)" fill-opacity=".14" stroke-width="1.2"/>
  <path d="M50 30 V40 M50 60 V70 M30 50 H40 M60 50 H70 M35.9 35.9 L42.2 42.2 M64.1 64.1 L57.8 57.8 M64.1 35.9 L57.8 42.2 M35.9 64.1 L42.2 57.8" stroke-width="3.2"/>
  <circle cx="50" cy="50" r="7" fill="url(#ijg)" stroke-width="1.6"/><path d="M50 1.5 L46 -4 H54 Z" fill="url(#ijg)" stroke="none" transform="translate(0 4)"/>`;
})();
const DEFS = `<defs><linearGradient id="ijg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbe7b4"/><stop offset=".45" stop-color="#e2c07f"/><stop offset=".55" stop-color="#a87a35"/><stop offset="1" stop-color="#f2d58e"/></linearGradient></defs>`;
const svg = (inner, vb = "0 0 100 100") => `<svg viewBox="${vb}" fill="none" stroke="url(#ijg)" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${DEFS}${inner}</svg>`;

/** New face-down card: burgundy, gold pinstripe frame, a big gold safe dial filling the card. */
export function back2(w = 110, cls = "") {
  const el = h("div", { class: "ijx-card ijx-back " + cls, style: { "--w": w + "px" } });
  el.innerHTML = `<span class="f"><span class="dial">${svg(DIAL)}</span></span>`;
  return el;
}
/** Business / Evidence card (same faces as now, in the new frame). */
export function face2(k, w = 110, cls = "") {
  const K = KIND[k];
  const el = h("div", { class: "ijx-card ijx-k" + k + " " + cls, style: { "--w": w + "px", "--c": K.col } });
  el.innerHTML = `<span class="f">${iconSvg(K.ic, w * .56, 3, K.col)}<b>${K.name.toUpperCase()}</b></span>`;
  return el;
}
const SEAL_Y = `<path d="M50 6 l7 6 9-2 4 8 9 3-1 9 6 7-5 8 2 9-8 5-2 9-9 1-6 7-8-4-8 4-6-7-9-1-2-9-8-5 2-9-5-8 6-7-1-9 9-3 4-8 9 2z" />`;
/** A vote card. yes = Trust (ivory, green wax seal + tick), no = No Trust (black, red wax seal + cross). */
export function vote2(yes, w = 110, cls = "") {
  const el = h("div", { class: "ijx-card ijx-vote " + (yes ? "yes" : "no") + " " + cls, style: { "--w": w + "px" } });
  const mark = yes ? `<path d="M34 51 L45 62 L67 38" stroke="#fff" stroke-width="7" fill="none"/>` : `<path d="M37 37 L63 63 M63 37 L37 63" stroke="#fff" stroke-width="7" fill="none"/>`;
  el.innerHTML = `<span class="f"><span class="seal"><svg viewBox="0 0 100 100" stroke-linecap="round" stroke-linejoin="round"><g fill="${yes ? "#1f8a4c" : "#c4202f"}" stroke="${yes ? "#126434" : "#8a0f1b"}" stroke-width="2">${SEAL_Y}</g><circle cx="50" cy="50" r="27" fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2"/>${mark}</svg></span><b>${yes ? "TRUST" : "NO TRUST"}</b></span>`;
  return el;
}
const POW = { 3: ["binoc", "STAKEOUT"], 4: ["ledger", "CHECK THE BOOKS"], 5: ["car", "TAKE A RIDE"], 6: ["badge", "RAIDED"] };
const slot = (i, w, k) => { const p = k === "E" && POW[i]; const el = h("div", { class: "ijx-slot", style: { "--w": w + "px" } }); el.innerHTML = p ? `${iconSvg(p[0], w * .4, 3, "rgba(226,192,127,.55)")}<small>${p[1]}</small>` : `<span class="n">${i}</span>`; return el; };

/* ---------- the table at a moment in a game ---------- */
const P = [
  { id: "you", name: "You", color: "--p1", icon: "fedora" },
  { id: "c0", name: "Big Sal", color: "--p6", icon: "ring" },
  { id: "c1", name: "Lucky Tony", color: "--p7", icon: "saber" },
  { id: "c2", name: "Vera", color: "--p8", icon: "specs" },
  { id: "c3", name: "Mickey", color: "--p2", icon: "hammer" },
  { id: "c4", name: "Dolores", color: "--p3", icon: "shield" },
];
const boss = P[4], rh = P[2];
const VOTES = { you: true, c0: true, c1: true, c2: false, c3: true, c4: false };
const B = 2, E = 3, FAILS = 1;
const tag = (p) => (p === boss ? "BOSS" : p === rh ? "RIGHT HAND" : "");
const seatBadge = (p, mark = "") => { const b = badge(p, mark, tag(p)); return b; };
const voteFor = (p, w, cls = "") => (S === "cast" ? (p.id === "you" ? h("div", { class: "ijx-vslot", style: { "--w": w + "px" } }) : back2(w, "ijx-vback " + cls)) : vote2(VOTES[p.id], w, cls));
const yes = Object.values(VOTES).filter(Boolean).length, no = P.length - yes;

function tracks(w) {
  const tb = h("div", { class: "ijx-track" }, ...Array.from({ length: 5 }, (_, i) => (i < B ? face2("B", w, i === B - 1 && S === "hand" ? "" : "") : slot(i + 1, w, "B"))));
  const te = h("div", { class: "ijx-track" }, ...Array.from({ length: 6 }, (_, i) => (i < E ? face2("E", w) : slot(i + 1, w, "E"))));
  return { tb, te };
}
const dots = () => h("div", { class: "ijx-fails" }, h("span", { class: "lbl" }, "NO TRUST"), ...[1, 2, 3].map((i) => h("i", { class: i <= FAILS ? "on" : "" })), h("small", {}, "3 in a row and the top card plays itself"));
const pile = (w) => h("div", { class: "ijx-pile" }, h("div", { class: "ijx-deck" }, h("div", { class: "stack" }, back2(w)), h("small", {}, "DECK · 11")), h("div", { class: "ijx-deck" }, h("div", { class: "ijx-slot", style: { "--w": w + "px" } }, h("span", { class: "n" }, "3")), h("small", {}, "BURNED")));
const eyebrow = (t) => h("div", { class: "ijx-eye" }, t);
const head = (t) => h("div", { class: "ijx-head" }, t);
const sub = (t, cls = "") => h("div", { class: "ijx-sub " + cls }, t);

function sceneText() {
  if (S === "vote") return [eyebrow(`ROUND 4 · ${boss.name.toUpperCase()} IS THE BOSS`), head(h("span", {}, "Trusted, ", h("em", { class: "g" }, `${yes} to ${no}`), ".")), sub(`${rh.name} is Right Hand. ${boss.name} draws three cards.`)];
  if (S === "cast") return [eyebrow(`ROUND 4 · VOTE NOW`), head(`${boss.name} wants ${rh.name} as Right Hand.`), sub("Your vote: tap a card. 4 of 6 have voted.")];
  return [eyebrow(`ROUND 4 · YOU'RE THE RIGHT HAND`), head(`${boss.name} passed you two cards.`), sub("Tap the one to play. The other is burned.")];
}
const yourCards = (w) => S === "cast" ? h("div", { class: "ijx-hand" }, vote2(true, w, "tap"), vote2(false, w, "tap")) : S === "hand" ? h("div", { class: "ijx-hand" }, face2("B", w, "tap"), face2("E", w, "tap")) : null;

const HAT_ICON = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><path d="M22 58 C22 34 32 24 50 24 C68 24 78 34 78 58 M36 34 C44 30 56 30 64 34"/><path d="M8 58 C8 70 92 70 92 58 Z"/><path d="M24 50 H76"/></svg>`;
const RING_ICON = `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="50" cy="62" r="24"/><path d="M38 38 L42 26 H58 L62 38 M42 26 L50 16 L58 26"/></svg>`;
const MINI_FEDORA = `<svg viewBox="0 0 100 60"><path d="M24 40 Q25 14 36 6 Q43 10 50 8 Q57 10 64 6 Q75 14 76 40 Z" fill="#141416" stroke="#d4b07a" stroke-width="3"/><rect x="25" y="30" width="50" height="8" fill="#c4202f"/><path d="M4 42 Q50 30 96 42 Q100 50 90 50 H10 Q0 50 4 42 Z" fill="#141416" stroke="#d4b07a" stroke-width="3"/></svg>`;
const MINI_CAP = `<svg viewBox="0 0 100 60"><path d="M14 44 Q12 14 50 10 Q84 10 88 36 Q90 42 82 42 L20 44 Z" fill="#3a3a3e" stroke="#d4b07a" stroke-width="3"/><path d="M8 44 Q34 36 66 44 Q52 54 18 52 Q4 50 8 44 Z" fill="#3a3a3e" stroke="#d4b07a" stroke-width="3"/></svg>`;
/* ---------- Concept A: board across the top, the table along the bottom ---------- */
function conceptA() {
  const { tb, te } = tracks(118);
  const board = h("div", { class: "ijx-board" },
    h("div", { class: "row" }, h("div", { class: "lab b" }, h("b", {}, "BUSINESS"), h("small", {}, "5 and the Family wins")), tb, pile(92)),
    h("div", { class: "row" }, h("div", { class: "lab e" }, h("b", {}, "EVIDENCE"), h("small", {}, "6 and the Feds raid the club")), te),
    h("div", { class: "row t" }, h("div", { class: "lab" }), dots()));
  const mid = h("div", { class: "ijx-mid" }, h("div", { class: "txt" }, ...sceneText()), yourCards(150));
  const V = Q.get("seat") || "0";
  const seats = h("div", { class: "ijx-seatrow v" + V }, ...P.map((p) => {
    const role = p === boss ? "boss" : p === rh ? "rh" : "";
    if (V === "0") return h("div", { class: "ijx-seat" + (role ? " on" : "") }, voteFor(p, 96, "sm"), seatBadge(p));
    const b = badge(p, "", "");
    const RL = { boss: "BOSS", rh: "RIGHT HAND" }[role];
    if (role && V === "1") b.append(h("span", { class: "rtab" }, RL));
    if (role && V === "2") { const t = h("span", { class: "rtok", title: RL }); t.innerHTML = role === "boss" ? HAT_ICON : RING_ICON; b.append(t); }
    if (role && V === "4") { const t = h("span", { class: "rhat " + role }); t.innerHTML = role === "boss" ? MINI_FEDORA : MINI_CAP; b.querySelector(".pchip").append(t); }
    const st = S === "cast" ? (p.id === "you" ? "" : " voted") : S === "vote" ? " voted up shown" : "";
    const fl = h("div", { class: "flip" + st, "data-id": p.id }, h("div", { class: "fin" }, back2(96, "bk"), vote2(VOTES[p.id], 96, "fr sm")));
    const kids = [fl, b];
    if (V === "3") kids.push(role ? h("div", { class: "rplac " + role }, h("span", { class: "ic", html: role === "boss" ? HAT_ICON : RING_ICON }), RL) : h("div", { class: "rplac none" }));
    return h("div", { class: "ijx-seat" + (role ? " on " + role : "") }, ...kids);
  }));
  m.replaceChildren(h("div", { class: "ijx-A" }, board, mid, seats));
}

/* ---------- Concept B: everyone round a printed table, the board in the middle ---------- */
function conceptB() {
  const { tb, te } = tracks(92);
  const oval = h("div", { class: "ijx-oval" });
  oval.innerHTML = `<svg viewBox="0 0 1500 800" preserveAspectRatio="none"><rect x="6" y="6" width="1488" height="788" rx="394" fill="rgba(0,0,0,.16)" stroke="#e2c07f" stroke-opacity=".65" stroke-width="3"/><rect x="26" y="26" width="1448" height="748" rx="374" fill="none" stroke="#e2c07f" stroke-opacity=".3" stroke-width="1.5"/></svg>`;
  const inner = S === "vote" || S === "cast"
    ? h("div", { class: "ijx-in" }, h("div", { class: "txt" }, ...sceneText()), S === "cast" ? yourCards(140) : h("div", { class: "ijx-mini" }, h("span", { class: "b" }, `BUSINESS ${B} / 5`), h("span", { class: "e" }, `EVIDENCE ${E} / 6`), h("span", {}, `NO TRUST ${FAILS} / 3`)))
    : h("div", { class: "ijx-in" }, h("div", { class: "ijx-board sm" },
      h("div", { class: "row" }, h("div", { class: "lab b" }, h("b", {}, "BUSINESS")), tb, pile(74)),
      h("div", { class: "row" }, h("div", { class: "lab e" }, h("b", {}, "EVIDENCE")), te)), h("div", { class: "txt" }, ...sceneText()), yourCards(118));
  // seats: 3 across the top, 3 across the bottom, vote cards pointing into the table
  const pos = [["b", 0], ["b", 1], ["b", 2], ["t", 2], ["t", 1], ["t", 0]];
  const seats = P.map((p, i) => h("div", { class: `ijx-bseat ${pos[i][0]} x${pos[i][1]}` + (p === boss || p === rh ? " on" : "") }, seatBadge(p), voteFor(p, 84, "sm")));
  m.replaceChildren(h("div", { class: "ijx-B" }, oval, inner, ...seats));
}

/* ---------- Concept C: big scene on the left, the table down the right with each vote card beside its player ---------- */
function conceptC() {
  const strip = h("div", { class: "ijx-strip" },
    h("div", { class: "trk b" }, h("b", {}, "BUSINESS"), ...Array.from({ length: 5 }, (_, i) => h("i", { class: i < B ? "on" : "" })), h("small", {}, `${B} / 5`)),
    h("div", { class: "trk e" }, h("b", {}, "EVIDENCE"), ...Array.from({ length: 6 }, (_, i) => h("i", { class: i < E ? "on" : "" })), h("small", {}, `${E} / 6`)),
    h("div", { class: "trk t" }, h("b", {}, "NO TRUST"), ...[1, 2, 3].map((i) => h("i", { class: i <= FAILS ? "on" : "" }))));
  const scene = S === "vote"
    ? h("div", { class: "ijx-scene" }, ...sceneText(), h("div", { class: "ijx-fan" }, ...P.map((p) => h("div", { class: "fc" }, vote2(VOTES[p.id], 112), h("span", {}, p.name)))))
    : h("div", { class: "ijx-scene" }, ...sceneText(), yourCards(190));
  const list = h("div", { class: "ijx-list" }, h("div", { class: "ijx-lbl" }, "THE TABLE"), ...P.map((p) => h("div", { class: "ijx-lrow" + (p === boss || p === rh ? " on" : "") }, seatBadge(p), voteFor(p, 64, "xs"))));
  m.replaceChildren(h("div", { class: "ijx-C" }, h("div", { class: "left" }, strip, scene), list));
}

/* ---------- card close-ups: old vs new ---------- */
async function cards() {
  document.body.classList.add("ijx-cards");
  const { back, card } = await import("/js/lib/ijart.js");
  const col = (t, ...k) => h("div", { class: "cc" }, h("div", { class: "ijx-eye" }, t), h("div", { class: "row" }, ...k));
  m.replaceChildren(h("div", { class: "ijx-cmp" },
    col("NOW", back(150), card("B", { size: 150 }), card("E", { size: 150 }), h("div", { class: "pills" }, h("span", { class: "ij-v y" }, "Vera", h("b", {}, "TRUST")), h("span", { class: "ij-v n" }, "Mickey", h("b", {}, "NO TRUST")))),
    col("NEW", back2(150), face2("B", 150), face2("E", 150), vote2(true, 150), vote2(false, 150))));
}

({ A: conceptA, B: conceptB, C: conceptC })[C]?.();
if (S === "cards") cards();
document.body.dataset.ready = "1";

/* ---------- chip characters sheet ---------- */
if (S === "chars") {
  const { CHARS } = await import("/_ij/chars.js");
  document.body.classList.add("ijx-chars");
  m.replaceChildren(h("div", { class: "ijx-csheet" }, h("div", { class: "ijx-eye ttl" }, "INSIDE JOB · THE CAST"),
    h("div", { class: "grid" }, ...CHARS.map((c, i) => { const card = h("div", { class: "cc" }); card.innerHTML = `<div class="big">${c.svg}</div><div class="sm"><span>${c.svg}</span><span>${c.svg}</span></div><h3>${i + 1}. ${c.name}</h3><p>${c.role}</p>`; return card; }))));
}

/* ---------- comment pop-ups (like the Capitalism banker's roasts) ---------- */
const POPS = {
  ride: { full: 1, who: "muscle", eye: "TAKEN FOR A RIDE", line: "Vera's going for a little drive. She won't need a return ticket.", sub: [P[3], "Vera is out. No talking from the back seat."] },
  raid: { full: 1, who: "fed", eye: "THE FEDS RAID THE CLUB", line: "Nobody move. Six pieces of evidence and one very chatty Rat.", sub: [P[4], "The Rats win. Mickey was the Inside Man."] },
  family: { full: 1, who: "don", eye: "THE FAMILY WINS", line: "Five jobs, zero witnesses. The Family thanks you for your discretion.", sub: [P[0], "Business 5 of 5. The Rats go home empty-handed."] },
  notrust: { who: "don", eye: "NO TRUST · 1 OF 3", line: "No trust? In this Family? I'm hurt, Mickey. Genuinely hurt.", sub: [P[4], "Mickey's pick was voted down 2 to 4"] },
  evidence: { who: "rat", eye: "EVIDENCE PLAYED", line: "Evidence on the table. Don't look at me. Seriously, stop looking at me.", sub: [P[2], "Lucky Tony played Evidence. 3 of 6"] },
  chaos: { who: "consigliere", eye: "THREE FAILED VOTES", line: "Three votes, no deal. The deck decides now, as the Don always feared.", sub: [null, "The top card plays itself"] },
  danger: { who: "insideman", eye: "THREE EVIDENCE DOWN", line: "Three pieces of evidence. Somebody at this table would love a promotion.", sub: [null, "Make the Inside Man Right Hand now and the Rats win"] },
  slow: { who: "don", eye: "TICK TOCK", line: "Big Sal, the Don doesn't wait. Vote, or start swimming lessons.", sub: [P[1], "Still voting after 20 seconds"] },
};
const pk = Q.get("pop");
if (pk) {
  const { charSvg } = await import("/_ij/chars.js");
  const o = POPS[pk];
  const subEl = h("div", { class: "psub" }, o.sub[0] ? (() => { const s = h("span", { class: "pc" }); s.innerHTML = playerChipSvg(o.sub[0].color, o.sub[0].icon); return s; })() : null, h("span", {}, o.sub[1]));
  const ch = h("div", { class: "pchar" }); ch.innerHTML = charSvg(o.who);
  const who = { don: "THE DON", consigliere: "THE CONSIGLIERE", muscle: "THE MUSCLE", rat: "THE RAT", insideman: "THE INSIDE MAN", fed: "THE FED" }[o.who];
  document.body.append(h("div", { class: "ijx-pop " + (o.full ? "full" : "ban") }, h("div", { class: "pbox" }, ch, h("div", { class: "ptxt" }, h("div", { class: "ijx-eye" }, o.eye), h("div", { class: "pline" }, o.line), subEl, h("div", { class: "psig" }, "— " + who)))));
}

/* animation demo: cards tucked behind the badges, then on the vote they rise and turn over one by one */
window.ijxPlay = async () => {
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const fl = [...document.querySelectorAll(".flip")];
  for (const f of fl) { f.classList.remove("up", "shown", "voted"); }
  const txt = document.querySelector(".ijx-mid .txt"), keep = [...txt.children];
  txt.replaceChildren(eyebrow("ROUND 4 · VOTE NOW"), head(`${boss.name} wants ${rh.name} as Right Hand.`), sub("Everyone votes on their phone."));
  await wait(900);
  for (const f of fl) { f.classList.add("voted"); await wait(380); }
  await wait(700);
  for (const f of fl) f.classList.add("up");
  await wait(700);
  for (const f of fl) { f.classList.add("shown"); await wait(260); }
  await wait(500); txt.replaceChildren(...keep);
  await wait(2600);
  for (const f of fl) { f.classList.remove("up"); }
  await wait(900);
  for (const f of fl) { f.classList.remove("shown", "voted"); }
};

/* vote card style options */
const IV = {
  shake: `<path d="M8 40 L22 32 L36 36 L48 30 Q54 28 58 32 L44 44 Q40 48 46 50 Q52 52 58 46 L66 40 L92 54"/><path d="M8 40 L8 62 L18 62 L32 74 Q36 78 40 74 Q44 78 48 74 Q52 78 56 72 Q62 74 64 68 L72 60 L92 60"/><path d="M40 74 L34 66 M48 74 L42 64 M56 72 L50 62"/>`,
  dagger: `<path d="M50 6 L57 18 L57 60 L43 60 L43 18 Z"/><path d="M50 14 V56"/><path d="M30 60 H70 Q72 66 66 66 H34 Q28 66 30 60 Z"/><path d="M45 66 V86 Q50 92 55 86 V66"/><circle cx="50" cy="92" r="4"/>`,
  ring: `<circle cx="50" cy="62" r="24"/><circle cx="50" cy="62" r="18"/><path d="M34 44 L40 28 H60 L66 44"/><path d="M40 28 L50 16 L60 28 L50 36 Z"/>`,
  back: `<path d="M50 12 C42 12 38 18 38 26 C38 34 42 40 50 40 C58 40 62 34 62 26 C62 18 58 12 50 12 Z"/><path d="M26 90 C26 62 34 48 50 46 C66 48 74 62 74 90"/><path d="M38 60 L44 64 M62 60 L56 64"/>`,
  up: `<path d="M30 48 H42 V88 H30 Z"/><path d="M42 50 L54 28 Q56 16 64 20 Q70 24 66 38 L64 46 H82 Q90 48 88 56 L82 82 Q80 88 72 88 H42"/>`,
  down: `<g transform="rotate(180 50 54)"><path d="M30 48 H42 V88 H30 Z"/><path d="M42 50 L54 28 Q56 16 64 20 Q70 24 66 38 L64 46 H82 Q90 48 88 56 L82 82 Q80 88 72 88 H42"/></g>`,
};
const lineCard = (yes, ic, w) => { const c = yes ? "#5fd08a" : "#ff6b6b"; const el = h("div", { class: "ijx-card vopt line " + (yes ? "yes" : "no"), style: { "--w": w + "px", "--c": c } }); el.innerHTML = `<span class="f"><svg width="${w * .56}" height="${w * .56}" viewBox="0 0 100 100" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round">${IV[ic]}</svg><b>${yes ? "TRUST" : "NO TRUST"}</b></span>`; return el; };
const stampCard = (yes, w) => { const el = h("div", { class: "ijx-card vopt stamp " + (yes ? "yes" : "no"), style: { "--w": w + "px" } }); el.innerHTML = `<span class="f"><i>${yes ? "TRUST" : "NO<br>TRUST"}</i></span>`; return el; };
if (S === "vopts") {
  const W = 170;
  const opt = (t, d, a, b) => h("div", { class: "vo" }, h("div", { class: "pair" }, a, b), h("h3", {}, t), h("p", {}, d));
  m.replaceChildren(h("div", { class: "ijx-vopts" },
    opt("1. Handshake / Dagger", "Same black faces as Business and Evidence, gold-framed, green and red line art.", lineCard(true, "shake", W), lineCard(false, "dagger", W)),
    opt("2. Kiss the Ring / Turn Your Back", "The mob way of saying yes or no.", lineCard(true, "ring", W), lineCard(false, "back", W)),
    opt("3. Thumbs Up / Thumbs Down", "Plainest to read across a room.", lineCard(true, "up", W), lineCard(false, "down", W)),
    opt("4. Rubber Stamp", "Ivory paper with an inked stamp, like a signed order.", stampCard(true, W), stampCard(false, W))));
}
