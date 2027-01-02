// The Cashier (Kevin 2026-12-26, picked "A + C: window and black card"): Capitalism's Banker behind a gold window while you
// decide, and a black House Member card with your name on it once you've paid. Not the end-of-game scores (lib/cashier.js).
// Used over the app (openCashier) and as the page a phone lands on from the TV's QR code (site/cashier.html).
// Art: brand/cashier (tools/capitalism/world/cashier.py booth|card). Everything in the picture is placed in 1600 x 900 units.
import { h } from "./util.js";
import { gem, sash } from "./capstage.js";
import { playerChipSvg } from "./chips.js";
import { joinOrigin } from "./party.js";
import { sfx } from "./sfx-classic.js";
import { member, setMember, loadMember, minutesLeft } from "./member.js";
import { qrSvg, loadQr } from "./lobby.js";

const BANKER = "/brand/capitalism/cast/banker.webp";
const PLANS = [["monthly", "Monthly", "a month"], ["yearly", "Yearly", "a year, save 37%"]];
const CHEV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const TV = /TheGamesRoomTV|TheCollectionTV|Web0S|webOS|SmartTV|Android TV|BRAVIA/i;
const onTv = () => TV.test(navigator.userAgent) || document.documentElement.classList.contains("tv");
const day = (t) => new Date(t).toLocaleDateString("en-AU", { day: "numeric", month: "long", ...(new Date(t).getFullYear() !== new Date().getFullYear() ? { year: "numeric" } : {}) });
const month = (t) => new Date(t).toLocaleDateString("en-AU", { month: "long", year: "numeric" });

async function api(path, body) {
  try {
    const r = await fetch(path, body ? { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { credentials: "same-origin" });
    return await r.json();
  } catch { return { ok: false, error: "Couldn't reach the Cashier. Try again." }; }
}

/**
 * Draws the Cashier into root. k: the QR code's pay link (a phone paying for the TV's login). leave(): the back arrow.
 * plan: which one starts picked. Returns { stop }.
 */
export function cashierDesk(root, { k = "", leave, plan = "yearly", backTo = "The Games Room" } = {}) {
  let pick = PLANS.some((p) => p[0] === plan) ? plan : "yearly", view = "", busy = false, dead = false, poll = 0, link = "", linkAt = 0;
  const art = h("div", { class: "cs-art" }), panel = h("div", { class: "cs-panel" });
  const chip = h("span", { class: "cs-me", "aria-hidden": "true" });
  const back = h("button", { type: "button", class: "cs-back", "aria-label": "Back to " + backTo, onclick: () => (view && view !== "pay" ? go("") : leave()) });
  back.innerHTML = CHEV;
  const el = h("div", { class: "cs-in" }, h("div", { class: "cs-scene" }, art), h("header", { class: "cs-top" }, back, h("img", { src: "/brand/dice.svg", alt: "" }), h("span", {}, "Cashier"), chip), panel);
  root.append(el);

  const fit = () => {
    const w = el.clientWidth || innerWidth, t = el.clientHeight || innerHeight;
    const tall = t > w, small = !tall && t < 520, s = tall ? Math.min(w / 900, t / 1900) : Math.min(w / (small ? 1900 : 1600), t / 900);
    el.classList.toggle("tall", tall); el.classList.toggle("small", small);
    el.style.setProperty("--k", s);
    el.style.setProperty("--w", (tall ? Math.min(1, w / 520, t / 1060) : small ? Math.min(.74, t / 540, w / 1060) : s) + "px");
  };
  addEventListener("resize", fit);
  fit();

  /* ---------- the picture ---------- */
  let scene = "";
  function banker(cls) { return h("div", { class: "cs-banker " + cls }, h("div", { class: "cs-b" }, h("img", { src: BANKER, alt: "" }), h("div", { class: "cs-face" }, h("i"), h("i"), h("i"), h("i"))), cls === "floor" ? h("img", { class: "cs-refl", src: BANKER, alt: "" }) : null); }
  function draw() {
    const s = member(), want = s.member ? "card" : "window";
    chip.innerHTML = playerChipSvg(s.color || "--p2", s.icon || "fedora");
    if (want !== scene) {
      const old = [...art.children];
      const box = want === "window"
        ? h("div", { class: "cs-pic win" }, h("img", { class: "cs-bg", src: "/brand/cashier/window.webp", alt: "The Banker behind the Cashier's window" }), banker("desk"))
        : h("div", { class: "cs-pic crd" }, h("img", { class: "cs-bg", src: "/brand/cashier/card.webp", alt: "" }), h("div", { class: "cs-card" }, h("b", {}, h("span")), h("i")), banker("floor"));
      art.append(box);
      if (scene) { box.classList.add("in"); old.forEach((o) => { o.classList.add("out"); setTimeout(() => o.remove(), 700); }); }
      scene = want;
    }
    if (want === "card") {
      const n = art.querySelector(".cs-pic:last-child .cs-card b span");
      n.textContent = s.name;
      art.querySelector(".cs-pic:last-child .cs-card i").textContent = s.since ? "Since " + month(s.since) : "On the house";
      // The name keeps clear of "House Member" on the right, so a long one is set smaller.
      const size = () => { n.style.fontSize = ""; const w = n.offsetWidth; if (w > 480) n.style.fontSize = 84 * 480 / w + "px"; };
      size(); document.fonts?.ready.then(size);
    }
  }

  /* ---------- the words ---------- */
  const say = (t) => [h("p", { class: "cs-line" }, t), h("div", { class: "cs-sig" }, "The Bank")];
  const btn = (t, run, cls = "") => h("button", { type: "button", class: "cs-btn " + cls, onclick: run }, t);
  const note = h("p", { class: "cs-err", role: "alert" });
  const rows = (r) => h("div", { class: "cs-rows" }, r.filter(Boolean).map(([a, b]) => h("div", {}, h("span", {}, a), b instanceof Node ? b : h("b", {}, b))));
  async function run(b, fn) {
    if (busy) return;
    busy = true; note.textContent = ""; b?.setAttribute("disabled", "");
    const r = await fn();
    busy = false; b?.removeAttribute("disabled");
    if (dead) return;
    if (!r.ok) { note.textContent = r.error || "That didn't work. Try again."; return null; }
    return r;
  }
  function go(v) { view = v; paint(); (panel.querySelector(".cs-btn.go") || panel.querySelector("button") || back).focus({ preventScroll: true }); }
  const price = () => member().prices[pick];

  async function pay(e) {
    const r = await run(e.currentTarget, () => api("/api/cashier/pay", { plan: pick, k: k || undefined }));
    if (!r) return;
    if (r.url) { location.href = r.url; return; }
    go("pay");
  }
  function thanks(s) { // PAID on a silk sash across the window, then the card
    if (view === "paid") return;
    view = "paid";
    sfx("capKaching");
    const won = sash("PAID", "strip");
    art.append(h("div", { class: "cs-paid" }, won));
    panel.replaceChildren(gem("Thank you", "green"), ...say("Paid in full. My three favourite words."));
    clearInterval(poll); poll = 0;
    setTimeout(() => { if (dead) return; art.querySelector(".cs-paid")?.remove(); view = ""; setMember(s); sfx("capCoins"); panel.querySelector(".cs-btn")?.focus({ preventScroll: true }); }, 2200);
  }
  const mine = (r) => { if (r) { view = ""; setMember(r); } };

  function planPicker() {
    const s = member();
    const box = h("div", { class: "cs-plans", role: "radiogroup", "aria-label": "Membership" });
    PLANS.forEach(([id, name, sub]) => box.append(h("button", { type: "button", role: "radio", "aria-checked": String(id === pick), "data-plan": id, class: "cs-plan",
      onclick: () => { pick = id; box.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x.dataset.plan === id))); const g = panel.querySelector("[data-pay]"); if (g) g.textContent = "Pay " + price(); qr(); } },
    h("b", {}, name), h("strong", {}, s.prices[id]), h("small", {}, sub))));
    return box;
  }
  /* the QR code (a TV or computer): a pay link good for half an hour, made again before it runs out */
  async function qr() {
    const slot = panel.querySelector(".cs-code");
    if (!slot) return;
    if (!link || Date.now() - linkAt > 20 * 60e3) {
      const r = await api("/api/cashier/link", {});
      if (r.ok && r.k) { link = r.k; linkAt = Date.now(); }
    }
    await loadQr();
    const svg = link && qrSvg(`${joinOrigin()}/cashier?k=${link}${pick === "monthly" ? "&plan=monthly" : ""}`);
    if (svg && slot.isConnected) { svg.setAttribute("aria-label", "QR code to pay on your phone"); slot.replaceChildren(svg); }
  }

  function paint() {
    if (dead || view === "paid") return;
    const s = member(), at = [...panel.querySelectorAll("button")].indexOf(document.activeElement); // keep the remote's place when only the numbers changed
    if (!s.on) { panel.replaceChildren(gem("Closed", "red"), ...say("The window isn't open yet. Neither is my wallet.")); draw(); return; }
    draw();
    note.textContent = "";
    const phone = !!k || el.classList.contains("tall") || el.classList.contains("small");
    let kids;
    if (view === "pay") { // pretend payments: plainly not real
      kids = [gem("Practice payment", "gold"), h("p", { class: "cs-line" }, "Nothing will be charged. This is a rehearsal."),
        rows([["Plan", `${pick === "yearly" ? "Yearly" : "Monthly"}, ${price()}`], ["Card", "Practice card 4242"]]),
        h("div", { class: "cs-acts" }, btn("Pretend to pay", async (e) => { const r = await run(e.currentTarget, () => api("/api/cashier/pretend", { plan: pick, k: k || undefined })); if (r) thanks(r); }, "go"), btn("Go back", () => go("")))];
    } else if (!s.member) {
      const left = minutesLeft(), up = left <= 0, two = s.free.total > 3600;
      kids = [gem(up ? (two ? "Free time's up" : "Free hour's up") : !two && left >= 60 ? "Your first hour is free" : `${left} free minute${left === 1 ? "" : "s"} left`, up ? "red" : "blue"),
        ...say(up ? (two ? "Two hours, both on me. I haven't slept since." : "Your first hour was on me. I haven't slept since.") : "Take your time. I'm only counting every second.")];
      if (s.pay === "none") kids.push(h("p", { class: "cs-fine" }, "Memberships aren't on sale yet. Keep playing."));
      else {
        kids.push(planPicker());
        if (phone) kids.push(h("div", { class: "cs-acts" }, h("button", { type: "button", class: "cs-btn go", "data-pay": "", onclick: pay }, "Pay " + price())));
        else kids.push(h("div", { class: "cs-qr" }, h("div", { class: "cs-code" }), h("div", {}, h("b", {}, "Scan to pay on your phone"), h("span", {}, "Your guests always play free."),
          onTv() ? null : h("button", { type: "button", class: "cs-btn sm", onclick: pay }, "Pay on this screen"))));
        kids.push(h("p", { class: "cs-fine" }, s.test ? "Test payments. Use card 4242 4242 4242 4242." : "Renews until you cancel. Prices in Australian dollars.", phone ? h("br") : null, phone ? "Your guests always play free." : null));
      }
    } else if (view === "cancel") {
      kids = [gem("Cancel membership?", "red"), ...say("Leaving me? I've had yachts sink slower."),
        h("p", { class: "cs-fine big" }, `You keep playing until ${day(s.until)}, and you won't be charged again.`),
        h("div", { class: "cs-acts" }, btn("Keep my membership", () => go(""), "go"), btn("Cancel it", async (e) => mine(await run(e.currentTarget, () => api("/api/cashier/cancel", {})))))];
    } else if (view === "plan") {
      const to = s.plan === "yearly" ? "monthly" : "yearly";
      kids = [gem("Change plan", "gold"), ...say(to === "yearly" ? "A whole year of me. You have excellent taste." : "Downgrading. I'll tell the yacht."),
        h("p", { class: "cs-fine big" }, `Switch to ${to}, ${s.prices[to]} a ${to === "yearly" ? "year" : "month"}, starting today. Whatever is left of your ${s.plan === "yearly" ? "year" : "month"} comes off the price.`),
        h("div", { class: "cs-acts" }, btn("Switch to " + to, async (e) => mine(await run(e.currentTarget, () => api("/api/cashier/plan", { plan: to }))), "go"), btn("Go back", () => go("")))];
    } else if (view === "receipts") {
      const list = h("div", { class: "cs-list" }, h("p", { class: "cs-fine" }, "One moment…"));
      kids = [gem("Receipts", "gold"), list, h("div", { class: "cs-acts" }, btn("Go back", () => go(""), "go"))];
      api("/api/cashier/receipts").then((r) => list.replaceChildren(!r.ok ? h("p", { class: "cs-fine" }, r.error) : r.receipts.length
        ? rows(r.receipts.slice(0, 8).map((x) => [day(x.at), x.url && !onTv() ? h("a", { href: x.url, target: "_blank", rel: "noopener" }, x.amount) : x.amount])) : h("p", { class: "cs-fine" }, "No receipts yet.")));
    } else {
      kids = [gem("Your membership", "green"), h("h1", { class: "cs-h" + (s.name.length > 10 ? " long" : "") }, `Welcome${s.since && Date.now() - s.since < 6e4 ? "" : " back"}, ${s.name}`)];
      if (s.gift) kids.push(...say("On the house. I'm told that's legal."), h("p", { class: "cs-fine" }, "Your membership is a gift. There's nothing to pay."), h("div", { class: "cs-acts" }, btn("Back to the games", leave, "go")));
      else {
        kids.push(rows([["Plan", `${s.plan === "yearly" ? "Yearly" : "Monthly"}, ${s.prices[s.plan]}`], [s.ends ? "Ends" : "Next payment", day(s.until)], s.card && ["Card", s.card]]));
        if (s.late) kids.push(h("p", { class: "cs-err" }, "Your last payment didn't go through. We'll try the card again."));
        if (k) kids.push(h("p", { class: "cs-fine big" }, "All done. Look at the TV."));
        else {
          kids.push(h("div", { class: "cs-acts three" }, s.ends ? btn("Keep my membership", async (e) => mine(await run(e.currentTarget, () => api("/api/cashier/resume", {}))), "go") : btn("Change plan", () => go("plan"), "go"),
            btn("Receipts", () => go("receipts")), s.ends ? null : btn("Cancel", () => go("cancel"))),
          h("p", { class: "cs-fine" }, s.ends ? `You can play until ${day(s.until)}.` : `If you cancel, you keep playing until ${day(s.until)}.`));
        }
      }
    }
    panel.replaceChildren(...kids, note);
    if (at >= 0) panel.querySelectorAll("button")[at]?.focus({ preventScroll: true });
    qr();
    // Paid on a phone? This screen notices by itself.
    const wait = !s.member && s.pay !== "none" && !phone && view === "";
    if (wait && !poll) poll = setInterval(async () => { if (document.hidden || busy) return; const r = await api("/api/cashier"); if (!dead && poll && r.ok && r.member) thanks(r); }, 4000);
    if (!wait && poll) { clearInterval(poll); poll = 0; }
  }
  addEventListener("gamesroom:member", paint);
  let wasPhone = false;
  const relay = () => { const p = el.classList.contains("tall") || el.classList.contains("small"); if (p !== wasPhone) { wasPhone = p; paint(); } };
  wasPhone = el.classList.contains("tall") || el.classList.contains("small");
  addEventListener("resize", relay);
  paint();
  return { back: () => back.click(), stop() { dead = true; clearInterval(poll); removeEventListener("resize", fit); removeEventListener("resize", relay); removeEventListener("gamesroom:member", paint); el.remove(); } };
}

/** The Cashier over the app: the lobby, the room and everyone's phones stay as they are underneath. */
export function openCashier() {
  if (document.querySelector(".csh")) return;
  const was = document.activeElement;
  const box = h("div", { class: "csh", role: "dialog", "aria-modal": "true", "aria-label": "Cashier" });
  document.body.append(box);
  document.body.classList.add("csh-open");
  const close = () => { desk.stop(); box.remove(); document.body.classList.remove("csh-open"); removeEventListener("hashchange", close); document.removeEventListener("keydown", onKey, true); was?.isConnected && was.focus?.({ preventScroll: true }); };
  const desk = cashierDesk(box, { leave: close });
  const onKey = (e) => { if (["Escape", "GoBack", "BrowserBack", "Backspace"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); desk.back(); } };
  document.addEventListener("keydown", onKey, true);
  addEventListener("hashchange", close);
  (box.querySelector('.cs-plan[aria-checked="true"]') || box.querySelector(".cs-panel button") || box.querySelector("button")).focus({ preventScroll: true });
  loadMember();
}
