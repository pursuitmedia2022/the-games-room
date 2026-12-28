// CAPITALISM's pages (Kevin 2026-12-28). A street for sale: its card on the left, its building (wearing the joke as a hat) in the middle, and the
// players' cards stay at the side with the buttons under them. Rent, tax, trades and going bust lie on black marble; Scandal, Insider Tip, Tax Haven,
// City Hall and Under Audit are each a scene in the middle of the screen, never out to its edges.
// Every page is drawn on a stage of 1920 x 1080 (640 x 1100 upright) that css/capcity.css scales to the screen with --px, --py and --pk, set by
// fit() in games/table/capitalism.js. They open inside the game's own box, under the side menu.
import { sfx } from "./sfx-classic.js";
import { h } from "./util.js";
import { SPACES, DISTRICTS, ICON, FLOOR_LABEL, BIGS, BIG_RENT, money, rents, nameLines } from "./capart.js";
import { place, cityPic, buildingPic, tyBig } from "../data/capcast.js";

const esc = (t) => String(t ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
export const iconSvg = (k, s, cls = "") => `<svg class="cp-ic ${cls}" viewBox="-24 -24 48 48" style="width:${s}px;height:${s}px" fill="none" stroke="#fff1c4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const BLACK = { c: "#3a3a46", lo: "#0d0d11", ink: "#241a0c" }; // the Big industries
export const lookOf = (i) => (SPACES[i].kind === "st" ? { ...DISTRICTS[SPACES[i].d], gem: SPACES[i].d } : { ...BLACK, gem: "big" });

/* ---------- the pieces pages are made of ---------- */
/** The top of a street's card: its colour, a cut jewel set into it, and on the jewel the icon with the name under it (516 x 236). */
export function headHtml(i) {
  const s = SPACES[i], w = lookOf(i), lines = nameLines(s.name), one = lines.length === 1;
  return `<div class="cp-head" style="--c:${w.c};--lo:${w.lo}"><div class="cp-jewel"><img src="${cityPic("j-" + w.gem)}" alt=""><i style="-webkit-mask-image:url(${cityPic("j-" + w.gem)});mask-image:url(${cityPic("j-" + w.gem)})"></i></div><u class="g1"></u><u class="g2"></u><u class="g3"></u><u class="g4"></u>
    <div class="cp-on${one ? " one" : ""}">${iconSvg(s.icon, one ? 74 : 58)}<b>${lines.map(esc).join("<br>")}</b></div></div>`;
}
const row = (pic, tall, label, amount, on) => `<div class="cp-row${on ? " on" : ""}"><span>${pic ? `<img src="${cityPic(pic)}" style="height:${tall}px" alt="">` : ""}</span><b>${esc(label)}</b><em>${amount}</em></div>`;
/** What it costs to land there. on = the line that counts right now. */
function rowsHtml(i, on = -1) {
  const s = SPACES[i];
  if (s.kind === "big") return `<div class="cp-rows bigs">${BIGS.map((_, j) => row("", 0, j === 0 ? "1 Big" : j === BIGS.length - 1 ? `All ${j + 1} Bigs` : `${j + 1} Bigs`, money(BIG_RENT[j + 1]), j === on)).join("")}</div>`;
  const r = rents(s.price);
  return `<div class="cp-rows">${[0, 1, 2, 3].map((j) => row("b" + j, [39, 60, 62, 63][j], FLOOR_LABEL[j], money(r[j]), j === on)).join("")}<div class="cp-hotel${on === 4 ? " on" : ""}"><img src="${cityPic("h-" + s.d)}" alt=""><span><img src="${cityPic("b4")}" alt=""></span><b>${FLOOR_LABEL[4]}</b><em>${money(r[4])}</em></div></div>`;
}
const face = (p) => `<img class="cp-face" src="${tyBig(p.ty)}" alt="">`;
// a paper tag on a gold cord, tied to the building
let ids = 0;
function tagSvg([ax, ay, x, y, r], ink) {
  const n = "cpt" + ++ids, cord = [[-9, 16], [13, -4]].map(([a, b]) => { const d = `M${ax} ${ay}Q${(ax + x) / 2 + a} ${(ay + y) / 2 + b} ${x} ${y + 4}`; return `<path d="${d}" stroke="#6d4710" stroke-width="5"/><path d="${d}" stroke="#f0c865" stroke-width="3" stroke-dasharray="5 2.5"/>`; }).join("");
  return `<svg class="cp-tag" viewBox="0 0 1920 1080"><defs><linearGradient id="${n}p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset=".55" stop-color="#f3e7cd"/><stop offset="1" stop-color="#d9c59c"/></linearGradient><linearGradient id="${n}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffeeb4"/><stop offset=".4" stop-color="#c58d2d"/><stop offset=".6" stop-color="#ffe59c"/><stop offset="1" stop-color="#8f6218"/></linearGradient></defs>
    <g fill="none" stroke-linecap="round">${cord}</g><g transform="translate(${x} ${y}) rotate(${r})"><path d="M-30-20H30L68 18V166Q68 178 56 178H-56Q-68 178-68 166V18Z" fill="#000" opacity=".4" transform="translate(6 10)"/><path d="M-30-20H30L68 18V166Q68 178 56 178H-56Q-68 178-68 166V18Z" fill="url(#${n}p)" stroke="url(#${n}g)" stroke-width="4" stroke-linejoin="round"/>
    <path d="M-26-10H26L58 22V160Q58 168 50 168H-50Q-58 168-58 160V22Z" fill="none" stroke="#b98a35" stroke-width="1.4"/><circle r="12" cy="6" fill="url(#${n}g)"/><circle r="6" cy="6" fill="#1b130a"/><path d="M0 6Q3-3 0-20" stroke="#f0c865" stroke-width="4" fill="none"/><g class="cp-tagtx" fill="${ink}" text-anchor="middle"></g></g></svg>`;
}
const TAG = { sale: '<text x="-10" y="80" font-size="50" transform="rotate(-4)">For</text><text x="-5" y="131" font-size="50" transform="rotate(-4)">Sale</text>', auction: '<text x="-4" y="104" font-size="37" transform="rotate(-4)">Auction</text><path d="M-30 128H30" stroke="#b98a35" stroke-width="2"/>', sold: '<text x="-4" y="112" font-size="56" transform="rotate(-6)">Sold</text><path d="M-38 134H38" stroke="#b98a35" stroke-width="2"/>' };
// something standing on the page: [how wide, its middle, its bottom], with a pool of light and a shadow under it; marble also mirrors it
function thing(src, [w, cx, bot], marble = false) {
  return `${marble ? `<div class="cp-lit" style="left:${cx - 560}px;top:${bot - 760}px"></div><img class="cp-mirror" src="${src}" style="left:${cx - w / 2}px;top:${bot - 14}px;width:${w}px" alt="">` : ""}<div class="cp-sh" style="left:${cx - w * .56}px;top:${bot - w * .13}px;width:${w * 1.12}px;height:${w * .22}px"></div><img class="cp-thing" src="${src}" style="left:${cx - w / 2}px;bottom:${1080 - bot}px;width:${w}px" alt="">`;
}

/* ---------- how it turned out: a luxury object pops up with the word on it (Kevin 2026-12-28: "jewels, paddles popping up, stacks of cash", "lets go with all of them!") ---------- */
// each one: how wide and high, how far down the word sits, how wide the word may be, its size on one line and on two (0 = always one line)
const POPS = { cash: [376, 300, 57.2, 318, 94, 0], bar: [510, 215, 58, 385, 98, 0], paddle: [326, 600, 26, 252, 94, 66], ruby: [410, 300, 50, 250, 75, 52], emerald: [410, 300, 50, 250, 75, 52], bubbly: [193, 560, 74.3, 136, 50, 42], box: [298, 390, 30.6, 184, 65, 52] };
const POP_FOR = { paid: "cash", "all yours": "cash", deal: "bar", approved: "bar", "hotel built": "bubbly", audited: "paddle", "no deal": "paddle", empty: "paddle", shh: "box", "keep it": "box", bust: "ruby", "rent freeze": "emerald", loophole: "emerald", unscathed: "emerald" };
/** Which object says this: money won is cash, money lost is the ruby. */
export const popKind = (text) => POP_FOR[text.toLowerCase()] || (/^\+/.test(text) ? "cash" : "ruby");
function popUp(text) {
  const k = popKind(text), [w, ht, y, wide, one, two] = POPS[k], lines = two && text.includes(" ") ? text.split(" ") : [text], size = Math.min(lines.length > 1 ? two : one, ...lines.map((l) => Math.floor(wide / (l.length * .73))));
  const el = h("div", { class: `cp-pop k-${k}${/\$/.test(text) ? " num" : ""}`, style: `--w:${w}px;--h:${ht}px;--p:url(${cityPic("x-" + k)})` });
  // the cash lands a bundle at a time, bottom one first, and then the band goes round
  const body = k === "cash" ? [0, .32, .494, .669, .834, 1].slice(0, 5).map((a, i, all) => { const b = all[i + 1] || 1; return `<i class="wad" style="top:${a * ht}px;height:${(b - a) * ht + .5}px;background-position:0 ${-a * ht}px;animation-delay:${(4 - i) * .09}s"></i>`; }).join("") : `<i class="pic"></i>`;
  el.innerHTML = `<div class="sh"></div><div class="in">${body}<b style="top:${y}%;font-size:${size}px"><span>${lines.map(esc).join("<br>")}</span></b>${/ruby|emerald|box/.test(k) ? '<u class="g1"></u><u class="g2"></u>' : ""}</div>`;
  return el;
}

/* ---------- opening and closing ---------- */
let host = null;
/** Where pages open: the game's own box. */
export const pagesIn = (el) => { host = el; };
function open(cls, bg, inner) {
  const el = h("div", { class: "cp " + cls }); el.innerHTML = `<div class="cp-bg${bg === "marble" ? " marble" : ""}"${bg === "marble" ? "" : ` style="--g:${bg}"`}></div><div class="cp-stage">${inner}</div>`;
  (host || document.body).append(el);
  const stage = el.querySelector(".cp-stage"), q = (s) => el.querySelector(s);
  return {
    el, q, stage,
    /** The outcome (PAID, KEEP IT...) on the object that pops up for it, or written on the paper tag when there is one. */
    stamp(text, tag = "") { const t = tag && q(".cp-tagtx"); if (t) { t.innerHTML = TAG[tag]; q(".cp-tag").classList.add("hit"); } q(".cp-pop")?.remove(); if (text) { stage.append(popUp(text)); sfx("pop-" + popKind(text)); } },
    close() { if (el.classList.contains("bye")) return; el.classList.add("bye"); setTimeout(() => el.remove(), 420); },
  };
}
const card = (cls, inner, style = "") => `<div class="cp-card ${cls}" style="${style}">${inner}</div>`;
const obj = (inner, bottom) => `<div class="cp-obj" style="--ob:${bottom}px">${inner}</div>`;
const glowOf = (i) => { const c = lookOf(i).lo; return SPACES[i].kind === "big" ? "150,110,60" : [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16)).join(","); };
const building = (i, tag) => { const w = place(i); return obj(thing(buildingPic(i), w.at) + (tag ? tagSvg(w.tag, lookOf(i).ink) : ""), w.at[2]); };

/* ---------- the pages ---------- */
/** A street or a Big: for sale, or just looked at. owner: whose it is, on = the rent line that counts, note: what it says under the name instead of the price. */
export function propertyPage(i, { tag = "", owner = null, on = -1, note = "" } = {}) {
  const s = SPACES[i], top = owner ? `<div class="cp-price own">${face(owner)}<span><i>${note ? "" : "Belongs to"}</i>${esc(note || owner.name)}</span></div>` : `<div class="cp-price"><i>Price</i><em>${money(s.price)}</em></div>`;
  const pg = open("cp-prop", glowOf(i), building(i, !!tag) + card("", headHtml(i) + top + rowsHtml(i, on))); if (tag) pg.q(".cp-tagtx").innerHTML = TAG[tag];
  return pg;
}
/** The same street under the hammer. bid(amount, who) and clock(0 to 1) keep it up to date. */
export function auctionPage(i) {
  const pg = open("cp-prop", glowOf(i), building(i, true) + card("auc", `${headHtml(i)}<div class="cp-mid"><i class="cp-cap">Highest bid</i><strong>$0</strong><p>Who wants it?</p></div><div class="cp-clock"><b></b></div>`)); pg.q(".cp-tagtx").innerHTML = TAG.auction;
  return { ...pg,
    bid(amount, line) { const a = pg.q("strong"); a.textContent = money(amount); pg.q(".cp-mid p").textContent = line; a.classList.remove("hit"); void a.offsetWidth; a.classList.add("hit"); },
    clock(k) { const c = pg.q(".cp-clock"); c.style.opacity = k == null ? 0 : 1; if (k != null) c.firstChild.style.transform = `scaleX(${k})`; } };
}
/** Rent: the bell, the street, what's on it and who pays whom. */
export function rentPage(i, { who, owner, amount, floors = 0, why = "" }) {
  const st = SPACES[i].kind === "st", pic = st && floors ? cityPic(`b${floors}-${owner.ty}`) : st ? cityPic("b0") : buildingPic(i);
  return open("cp-desk", "marble", obj(thing(cityPic("o-bell"), [600, 480, 800], true), 830) + card("rent", `${headHtml(i)}<div class="cp-mid"><i class="cp-cap">Rent</i><strong>${money(amount)}</strong><img class="cp-built${st && floors ? "" : st ? " bare" : " big"}" src="${pic}" alt=""><p class="soft">${esc(why)}</p></div><div class="cp-strip">${face(who)}<span>${who.name === "You" ? "You pay" : esc(who.short) + " pays"} ${owner.name === "You" ? "you" : esc(owner.short)}</span>${face(owner)}</div>`));
}
const dark = (t) => `<div class="cp-dark${t.length > 14 ? " long" : ""}"><b>${esc(t)}</b></div>`;
/** Stealth Tax and the Divorce Settlement. */
export const taxPage = (space, amount, line) => open("cp-desk", "marble", obj(space.pct ? thing(cityPic("o-ring"), [520, 480, 930], true) : thing(cityPic("o-cutter"), [600, 480, 870], true), 930) + card("tax", `${dark(space.name)}<div class="cp-mid"><i class="cp-cap">${space.pct ? "Your ex takes" : "You pay"}</i><strong>${money(amount)}</strong><p>${esc(line)}</p></div>`));
/** Somebody is out. */
export const bustPage = (p, owner, owed) => open("cp-desk", "marble", obj(thing(cityPic("o-pig"), [660, 490, 810], true), 840) + card("bust", `${dark("Bust")}<div class="cp-mid"><img class="cp-dead" src="${tyBig(p.ty)}" alt=""><h3>${p.name === "You" ? "You are out" : esc(p.short) + " is out"}</h3><p class="soft">Couldn't pay ${owner ? "the rent of" : "the bill of"}</p><strong class="sm">${money(owed)}</strong></div><div class="cp-strip"><span>${owner ? `${owner.name === "You" ? "You take" : esc(owner.short) + " takes"} everything` : "The Bank takes everything"}</span>${face(owner || { ty: "banker" })}</div>`));

/* the five scenes. Each picture is 2048 x 1360; some have paper in them, whose corners are pinned here so our own words lie on it */
const pin = ([[x0, y0], [x1, y1], [x2, y2], [x3, y3]], w, ht) => { const a1 = x1 - x2, a2 = x3 - x2, b1 = y1 - y2, b2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, D = a1 * b2 - a2 * b1, G = (sx * b2 - a2 * sy) / D, I = (a1 * sy - sx * b1) / D; return `matrix3d(${[(x1 - x0 + G * x1) / w, (y1 - y0 + G * y1) / w, 0, G / w, (x3 - x0 + I * x3) / ht, (y3 - y0 + I * y3) / ht, 0, I / ht, 0, 0, 1, 0, x0, y0, 0, 1].join()})`; };
const print = (n) => `<div class="cp-print">${Array.from({ length: n }, (_, i) => `<i style="width:${[100, 94, 98, 88, 97, 60][i % 6]}%"></i>`).join("")}</div>`;
const photo = (ty, w, ht) => `<div class="cp-photo" style="width:${w}px;height:${ht}px"><img src="${tyBig(ty)}" style="width:${w * .92}px" alt=""></div>`;
const fitTo = (t, size, wide, each = .74) => Math.min(size, Math.floor(wide / (t.length * each))); // capitals in Marcellus are about .74 of their size wide
const PAPER = {
  scandal: (c) => [[[600, 205], [1592, 392], [1482, 1148], [340, 905]], 1150, 860, `<p class="mast">The Greedwich Gazette</p><hr><p class="hl" style="font-size:${fitTo(c.headline, 86, 1100)}px">${esc(c.headline)}</p><div class="cols">${print(18)}${photo(c.who.ty, 480, 470)}${print(18)}</div>`],
  tip: (c) => [[[618, 118], [1418, 118], [1418, 700], [618, 700]], 800, 582, `<div class="mid"><p class="secret">Top secret</p><p class="hl" style="font-size:${fitTo(c.headline, 90, 720)}px;margin:42px 0 26px">${esc(c.headline)}</p><p class="say">${esc(c.small)}</p></div>`],
  hall: () => [[[872, 328], [1180, 328], [1180, 704], [872, 704]], 308, 376, `<div class="mid"><p style="font:700 22px/1.2 'Open Sans'">This entitles<br>the bearer to</p><img src="${cityPic("b1")}" style="height:122px;margin:10px 0" alt=""><p class="hl" style="font-size:36px">One free<br>house</p></div>`],
  audit: (c) => [[[874, 384], [1254, 384], [1256, 690], [872, 690]], 384, 306, `<div class="file">${photo(c.who.ty, 150, 190)}<div><p style="font:800 17px/1 'Open Sans';letter-spacing:.1em;color:#a3182b">SUSPECT</p><p class="hl" style="font-size:${fitTo(c.headline, 30, 180)}px;margin:10px 0 6px">${esc(c.headline)}</p>${print(6)}</div></div>`],
};
const GLOW = { scandal: "190,30,45", tip: "120,60,200", haven: "20,150,170", hall: "40,80,200", audit: "90,120,160" };
/** key: scandal | tip | haven | hall | audit. title, amount and line go under the picture; headline and small on the paper in it. */
export function scenePage(key, c) {
  const p = PAPER[key] && PAPER[key](c);
  return open("cp-scene " + key, GLOW[key], `<div class="cp-pic"><div class="cp-sh" style="left:-40px;top:1090px;width:2128px;height:400px"></div><img src="${cityPic("s-" + key)}" alt="">${p ? `<div class="cp-paper" style="width:${p[1]}px;height:${p[2]}px;transform:${pin(...p)}">${p[3]}</div>` : ""}</div><div class="cp-words"><h2><b>${esc(c.title)}</b>${c.amount ? `<em>${c.amount}</em>` : ""}</h2><p>${esc(c.line)}</p></div>`);
}

/** The trade: whoever's asking on the left, who they're asking on the right. draw(offer, line) keeps it up to date. */
export function tradePage() {
  const pg = open("cp-trade", "marble", `<h2 class="cp-ttl">Make a trade</h2>${obj(thing(cityPic("o-scale"), [600, 785, 850], true), 850)}<div class="cp-card side a"></div><div class="cp-card side b"></div><p class="cp-tline"></p>`);
  const item = (i) => { const s = SPACES[i], w = lookOf(i); return `<div class="cp-item" style="--c:${w.c};--lo:${w.lo}">${iconSvg(s.icon, 44)}<b>${esc(s.name)}</b><em>${money(s.price)}</em></div>`; };
  const side = (p, verb, list, cash) => (p ? `<div class="cp-who">${face(p)}<span><b>${esc(p.short)}</b><i class="cp-cap">${verb}</i></span></div><hr><div class="cp-items">${list.slice(0, 4).map(item).join("") || '<p class="soft">No streets</p>'}${list.length > 4 ? `<p class="soft">and ${list.length - 4} more</p>` : ""}</div><div class="cp-cash"><i class="cp-cap">Cash</i><em class="${cash ? "" : "none"}">${money(cash)}</em></div>` : '<div class="cp-who"><span><b>Who with?</b></span></div>');
  return { ...pg, draw(o, line = "") { pg.q(".a").innerHTML = side(o.from, o.from.name === "You" ? "Give" : "Gives", o.give, o.giveCash); pg.q(".b").innerHTML = side(o.to, o.to?.name === "You" ? "Give" : "Gives", o.get, o.getCash); pg.q(".cp-tline").textContent = line; } };
}

/** My Empire: what you own, a line each with its buttons, and the money along the bottom. It isn't on the stage, so its buttons stay big enough to tap. */
export function empirePage() {
  const el = h("div", { class: "cp cp-emp" }); el.innerHTML = `<div class="cp-bg marble"></div><div class="cp-stage">${obj(thing(cityPic("o-chest"), [500, 345, 830], true), 830)}</div><div class="ce"></div>`; (host || document.body).append(el);
  const box = el.querySelector(".ce");
  return {
    el,
    /** lines: [{ i, floors, pledged, rent, ty, buttons: [{ label, main, off, go }] }], money: [[label, amount]]. */
    draw({ title, sub, lines, sums }) {
      const y = box.querySelector(".ce-list")?.scrollTop || 0;
      const line = (l) => { const s = SPACES[l.i], w = lookOf(l.i), st = s.kind === "st";
        const d = h("div", { class: "ce-line" + (l.pledged ? " pl" : "") }, h("i", { class: "ce-sw", style: { "--c": w.c, "--lo": w.lo } }), h("span", { class: "ce-pic" }, h("img", { src: st ? (l.floors ? cityPic(`b${l.floors}-${l.ty}`) : cityPic("b0")) : buildingPic(l.i), alt: "" })),
          h("div", { class: "ce-n" }, h("b", {}, s.name), h("small", {}, l.pledged ? "Pledged, no rent" : (st ? FLOOR_LABEL[l.floors] : "Big industry") + ", rent ", l.pledged ? null : h("em", {}, money(l.rent)))),
          h("div", { class: "ce-b" }, l.buttons.map((b) => h("button", { type: "button", class: "cap-ebtn" + (b.main ? " go" : ""), disabled: b.off || null, onclick: b.go }, b.label))));
        d.firstChild.innerHTML = iconSvg(s.icon, 100); return d; };
      box.replaceChildren(h("div", { class: "ce-top" }, h("h2", {}, title), h("i", { class: "cp-cap" }, sub)), h("div", { class: "ce-list" }, lines.length ? lines.map(line) : h("p", { class: "ce-none" }, "No property yet. Buy something.")), h("div", { class: "ce-sums" }, sums.map(([a, b]) => h("div", {}, h("i", { class: "cp-cap" }, a), h("em", {}, b)))));
      box.querySelector(".ce-list").scrollTop = y;
    },
    close() { if (el.classList.contains("bye")) return; el.classList.add("bye"); setTimeout(() => el.remove(), 420); },
  };
}
/** Every picture the pages use, to fetch while nobody's looking. */
export const pagePics = () => [...SPACES.map((s) => s.i).filter((i) => place(i).pic).map(buildingPic), ...["big", ...Object.keys(DISTRICTS)].map((d) => cityPic("j-" + d)), ...Object.keys(DISTRICTS).map((d) => cityPic("h-" + d)), ...[...Object.keys(POPS).map((k) => "x-" + k), "marble", "b0", "b1", "b2", "b3", "b4", "o-bell", "o-cutter", "o-ring", "o-pig", "o-scale", "o-chest", "s-scandal", "s-tip", "s-haven", "s-hall", "s-audit", "bg0", "dice", "die1", "die2", "die3", "die4", "die5", "die6"].map(cityPic)];
