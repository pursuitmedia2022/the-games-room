// Top + bottom rails (Kevin 2026-12-08, header/nav concept "D, felt rails"). The header buttons were scattered and some
// came and went, so every screen now has the same two rails:
//  - Top rail: a dark felt fade into the table (no line). Left: the back link (plain gold chevron + where it goes, no
//    circle), then the game name in games. Right, in games on a TV/computer: room code, coins, chips, your chip.
//  - Bottom rail (menus, and under a game's score strip): opaque felt a shade darker than the table with the gold felt
//    line along its top edge. On the menus it rises in a rounded bump where the deco QR plaques sit over it.
//    TV/computer menus: your chip + coins/chips on the left, Sound / Cast / Full screen / Log out (your chip opens Settings) on the right.
//    Upright phones (only if LANDSCAPE_ONLY is off): a tab rail with your chip, coins/chips, Phones, Sound and Menu.
//  - Sideways phones (Kevin 2026-12-27, "I like the top corner like the TV"): no rails. The top bar is a thin see-through
//    strip with the back link, and your chip and totals top right; in a game only your chip stays (css/landscape.css).
// The old header buttons stay in the DOM (hidden) and do the work, as with lib/wallet.js.
import { h } from "./util.js";
import { playerChipSvg } from "./chips.js";
import { profile, loadProfile } from "./profile.js";
import { openSettings } from "./settings.js";
import { tableDeco } from "./table.js";
import { wallet, COIN_ICON, CHIP_ICON } from "./wallet.js";
import { landQ } from "./landscape.js";
import { memberButton } from "./member.js";
import { openCashier } from "./cashierdesk.js";

const phoneQ = matchMedia("(max-width: 640px)");
// The quiz games keep the phone tab rail in play; board/card/party-table games have their own bottom layouts.
const TRIVIA = new Set(["one-take", "sound-check", "timeline", "odd-one-out", "last-million", "uphill-battle", "sum-of-the-gods", "picture-this"]);
// Kevin 2026-12-08: the drinking games use the same in-game bottom rail as the quiz games
const DRINKS = new Set(["balls-deep", "kings-cup", "ride-the-bus", "never-have-i-ever", "most-likely-to", "truth-or-sip", "last-orders"]);
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const BURGER = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
const svgOf = (b) => b?.querySelector("svg")?.outerHTML || "";

export function navRail({ topbar, actions, onLogout }) {
  const body = document.body;
  body.classList.add("has-navrail");

  /* ---------- the two rail backings, under the felt decorations so the plaques sit over the rail ---------- */
  const top = h("div", { class: "nr-top", "aria-hidden": "true" });
  const bot = h("div", { class: "nr-bot", "aria-hidden": "true" });
  const line = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  line.setAttribute("class", "nr-line");
  bot.append(line);
  tableDeco().before(top, bot);

  /* ---------- back link: plain chevron + where it goes, at the left of the top rail ---------- */
  const close = actions.close;
  if (close) {
    topbar.prepend(close);
    const paintBack = () => {
      const l = close.getAttribute("aria-label") || "";
      const to = /^back to /i.test(l) ? l.replace(/^back to /i, "") : "The table";
      const t = to.replace(/^the table$/i, "The table");
      if (close.dataset.to === t) return;
      close.dataset.to = t;
      close.title = "Back to " + t;
      close.innerHTML = CHEV + `<span class="nr-back-t">${t}</span>`;
    };
    new MutationObserver(paintBack).observe(close, { attributes: true, attributeFilter: ["aria-label"] });
    paintBack();
  }

  /* ---------- bottom rail contents ---------- */
  const bar = h("div", { class: "nbar" });
  const me = h("button", { type: "button", class: "nb-me", "aria-label": "Settings and profile", title: "Settings" });
  me.onclick = () => openSettings({ tab: "profile", onLogout });
  const coins = h("span", { class: "nb-tot nb-coins", title: "Arcade coins" });
  const chips = h("span", { class: "nb-tot nb-chips", title: "Poker chips" });
  const tots = h("span", { class: "nb-tots" }, coins, chips);
  const btn = (cls, label, icon, run) => {
    const b = h("button", { type: "button", class: "nb-btn " + cls, "aria-label": label, title: label });
    b.innerHTML = `<span class="nb-ic">${icon}</span><span class="nb-l">${label}</span>`;
    b.onclick = (e) => { e.stopPropagation(); run(b); };
    return b;
  };
  const sound = actions.sound && btn("nb-sound", "Sound", svgOf(actions.sound), (b) => { actions.sound.click(); paintSound(b); });
  const paintSound = (b = sound) => { if (!b) return; b.querySelector(".nb-ic").innerHTML = svgOf(actions.sound); b.classList.toggle("off", actions.sound.getAttribute("aria-pressed") === "false"); };
  // TV / computer buttons
  const tvBtns = h("div", { class: "nb-btns nb-tv" });
  if (sound) tvBtns.append(sound);
  const cast = actions.cast && btn("nb-cast", "Cast", svgOf(actions.cast), () => actions.cast.click());
  const fs = actions.fs && btn("nb-fs", "Full screen", svgOf(actions.fs), () => actions.fs.click());
  const out = actions.logout && btn("nb-out", "Log out", svgOf(actions.logout), () => actions.logout.click());
  for (const b of [cast, fs, out]) if (b) tvBtns.append(b);
  // phone tab rail buttons
  const phBtns = h("div", { class: "nb-btns nb-ph" });
  if (actions.room) phBtns.append(btn("nb-room", "Phones", svgOf(actions.room.querySelector(".room-btn")), () => actions.room.querySelector(".room-btn")?.click()));
  const sound2 = actions.sound && btn("nb-sound", "Sound", svgOf(actions.sound), (b) => { actions.sound.click(); paintSound(b); paintSound(); });
  if (sound2) phBtns.append(sound2);
  phBtns.append(btn("nb-menu", "Menu", BURGER, () => document.querySelector(".wb-me")?.click()));
  bar.append(...[me, tots, memberButton(openCashier), // the Cashier takes the place of coins and chips when membership is on
    h("span", { class: "nb-sp" }), tvBtns, phBtns].filter(Boolean));
  body.append(bar);

  // Sideways phones have no bottom rail: the Cashier button sits beside your chip at the top, where the TV has coins and chips.
  topbar.querySelector(".wb-me")?.before(memberButton(openCashier));

  const paint = () => {
    const w = wallet(), p = profile();
    coins.innerHTML = COIN_ICON + `<b>${w.coins.toLocaleString()}</b>`;
    chips.innerHTML = CHIP_ICON + `<b>${w.chips.toLocaleString()}</b>`;
    coins.setAttribute("aria-label", `${w.coins} arcade coins`); chips.setAttribute("aria-label", `${w.chips} poker chips`);
    tots.hidden = !w.live;
    me.innerHTML = playerChipSvg(p.color || "--p2", p.icon || "fedora");
    if (cast) cast.hidden = !!actions.cast.hidden;
    if (fs) { fs.hidden = !!actions.fs.hidden; fs.querySelector(".nb-ic").innerHTML = svgOf(actions.fs); fs.querySelector(".nb-l").textContent = actions.fs.getAttribute("aria-label") || "Full screen"; fs.setAttribute("aria-label", fs.querySelector(".nb-l").textContent); }
    paintSound(); paintSound(sound2);
    const rb = bar.querySelector(".nb-room");
    if (rb) {
      const code = actions.room.querySelector(".room-btn.live .code")?.textContent || "";
      rb.classList.toggle("live", !!code);
      rb.querySelector(".nb-l").textContent = code || "Phones";
      rb.setAttribute("aria-label", code ? `Room ${code}` : "Play on phones");
    }
  };
  if (actions.room) new MutationObserver(paint).observe(actions.room, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] });
  window.addEventListener("gamesroom:wallet", paint);
  window.addEventListener("gamesroom:profile", paint);
  for (const b of [actions.sound, actions.fs, actions.cast]) if (b) new MutationObserver(paint).observe(b, { attributes: true, attributeFilter: ["aria-pressed", "aria-label", "hidden"] });
  loadProfile().then(paint);
  paint();

  /* ---------- which rails show, and the bottom rail's shape ---------- */
  let shape = "";
  const layout = () => {
    const c = body.classList, phone = phoneQ.matches;
    const menu = c.contains("menu") && !c.contains("ingame") && !c.contains("globby");
    const id = location.hash.replace(/^#\/?/, "");
    const game = c.contains("ingame") && !c.contains("globby");
    const trivia = TRIVIA.has(id);
    c.toggle("nr-menu", menu);
    c.toggle("nr-tab", phone && (menu || (c.contains("ingame") && trivia)));
    // Sideways phones: the top corner on every screen (css/landscape.css); no top or bottom rail.
    const side = landQ.matches;
    c.toggle("nr-side", side);
    // TV/computer: the score strip of the quiz games (lib/rail.js) sits in the bottom rail
    const under = !phone && game && c.contains("has-rail") && ((DRINKS.has(id) && id !== "last-orders") || (!c.contains("tablegame") && TRIVIA.has(id)));
    c.toggle("nr-under", under); // Last Orders has a barrel of its own there (lib/flood.js)
    c.toggle("drinkgame", game && DRINKS.has(id));
    bot.hidden = side || !(menu || under || c.contains("nr-tab"));
    // Shape: flat, or on TV menus a rounded bump where the plaques sit.
    const W = innerWidth, R = 40, y0 = 48; // y0 = where the flat rail edge sits inside .nr-bot (see navrail.css)
    const key = [W, menu && !phone].join();
    if (key === shape) return;
    shape = key;
    let d = `M0 ${y0}`;
    if (menu && !phone) {
      const mid = W / 2, hw = Math.round(Math.min(250, W * .13));
      const a = mid - hw, b2 = mid + hw;
      const s = R * 1.6; // shoulder run: v3's was too tight, v2's too soft (Kevin 2026-12-08)
      d += ` L${a - s} ${y0} C${a - s * .4} ${y0} ${a - s * .3} ${y0 - R} ${a + s * .3} ${y0 - R}`
        + ` L${b2 - s * .3} ${y0 - R} C${b2 + s * .3} ${y0 - R} ${b2 + s * .4} ${y0} ${b2 + s} ${y0}`;
    }
    d += ` L${W} ${y0}`;
    bot.style.clipPath = `path("${d} L${W} 4000 L0 4000 Z")`;
    line.setAttribute("viewBox", `0 0 ${W} ${y0 + 4}`);
    line.innerHTML = `<path d="${d}" fill="none" stroke="#d4b07a" stroke-width="2.5" stroke-opacity=".8"/>`;
  };
  /* TV menus: the logo, cards and caption sit as one block, centred between the top of the
     screen and the top of the rail's bump (Kevin 2026-12-08). Measured, since the block's height
     changes with the hub (cards, logo, caption). */
  const centre = () => {
    const c = body.classList, t = document.querySelector("main > .table-home, main > .table-hub");
    if (!t) return;
    if (!c.contains("nr-menu") || phoneQ.matches || landQ.matches || bot.hidden) { t.style.transform = ""; return; }
    t.style.transform = "none";
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width && r.height ? r : null; };
    const logo = vis(t.querySelector(".home-sign, .hub-logo") || t);
    const cards = [...t.querySelectorAll(".deal .pcard")].map(vis).filter(Boolean);
    const cap = [...t.querySelectorAll(".tcap > *")].map(vis).filter(Boolean);
    const tops = [logo, ...cards].filter(Boolean).map((r) => r.top), bots = [...cards, ...cap, logo].filter(Boolean).map((r) => r.bottom);
    if (!tops.length) return;
    const top = Math.min(...tops), bottom = Math.max(...bots);
    // Kevin: centred to the bump sat too close to the QR plaque, so centre to the plaque's top instead
    const hump = bot.getBoundingClientRect().top + 8; // y0 - R in the bump's path below
    const pl = document.querySelector(".felt-deco .jp-top"), pr = pl && vis(pl);
    const floor = Math.min(hump, pr && pr.top > innerHeight * .6 ? pr.top : hump - innerHeight * .075) - 12;
    t.style.transform = `translateY(${Math.round(floor / 2 - (top + bottom) / 2)}px)`;
  };
  let cq = 0;
  const centreSoon = () => { cancelAnimationFrame(cq); cq = requestAnimationFrame(centre); };
  document.addEventListener("load", (e) => { if (e.target?.closest?.(".table-home, .table-hub")) centreSoon(); }, true);
  new MutationObserver(centreSoon).observe(document.querySelector("main") || body, { childList: true });
  window.addEventListener("hashchange", centreSoon);
  new MutationObserver(() => { layout(); centreSoon(); }).observe(body, { attributes: true, attributeFilter: ["class"] });
  window.addEventListener("hashchange", layout);
  window.addEventListener("resize", () => { shape = ""; layout(); centreSoon(); });
  phoneQ.addEventListener?.("change", () => { shape = ""; layout(); });
  landQ.addEventListener?.("change", () => { shape = ""; layout(); });
  layout();
}
