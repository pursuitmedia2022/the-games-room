// First-login intro (Kevin 2026-12-09): the Capitalism banker ("The Smug One") welcomes each new login with eight
// quick steps on the felt: a picture of the thing on top, the banker bottom left with his line, step dots and
// Skip / Next beside him. No boxes, no tour around the real menu. Shown once per login (the server remembers,
// /api/intro in worker/auth.js); Settings > Account > "Watch the intro again" replays it.
import { h } from "./util.js";
import { SIGN } from "./welcome.js";
import { BANKER, bankerJingle } from "./capbanker.js";
import { profile, loadProfile } from "./profile.js";
import { chipEl } from "./players.js";
import { membersOn, casinoOut } from "./member.js";

const IMG = "/brand/intro/";
const pic = (file, cls = "") => h("img", { class: "gi-img " + cls, src: IMG + file, alt: "", draggable: "false" });

// Each step: [picture, eyebrow, line, small line]. {name} = the player's profile name.
const ALL = [
  [() => h("div", { class: "gi-sign", html: SIGN }), "Welcome",
    "Ah, {name}. Fresh money. Welcome to The Games Room. I don't own the building. I own the bank. Same thing, really.",
    "This takes a minute. My minutes cost more than yours, so pay attention."],
  [() => pic("hubs-5.webp", "gi-hubs"), "Four floors",
    "Four floors of assets. Trivia for the show-offs, Board for old money, Card for my favourite customers, and Drinking for writing off the evening."],
  [() => tvPic(), "TV + phones",
    "Put me on the big screen, where I belong. Your little friends scan the QR code or type the room code, and their phones become the controllers.",
    "No app to download. Free of charge. For now."],
  [() => pic("lobby.webp", "gi-lobby"), "Playing solo",
    "Playing alone? Good. No witnesses. Every game works single-player too."],
  [() => pic("wallet.webp", "gi-wallet"), "Your wallet",
    "50 coins and 2,000 chips. A loan, technically. I never collect. I just enjoy watching it disappear.",
    "Coins for the quizzes and board games. Chips for the card tables."],
  [() => profilePic(), "Your profile",
    "Tap your chip to pick a name and a character. Choose something memorable. I like to know who owes me."],
  [() => pic("scores.webp", "gi-scores"), "High scores",
    "Every game keeps a high score board. The top spot is for winners. The rest of the list is for my amusement."],
  [() => pic("settings.webp", "gi-settings"), "Settings",
    "Sound, profile, all the paperwork lives in Settings. Want this speech again? It's in there too. I charge by the hour.",
    "Now go on, {name}. Make me richer."],
];

// With membership on there are no coins or chips (or casino table) to show off (their pictures would be out of date).
const steps = () => ALL.filter((x) => !(membersOn() && x[1] === "Your wallet") && !(casinoOut() && x[1] === "Four floors"));

function tvPic() {
  const phone = (n) => h("div", { class: "gi-ph" }, h("b", {}, n), h("i"), h("i"));
  return h("div", { class: "gi-tvrow" },
    h("div", { class: "gi-tv" }, h("div", { class: "gi-qr" }, pic("qr.svg")), h("div", { class: "gi-code" }, "Room code", h("b", {}, "KJBX"))),
    h("div", { class: "gi-phones" }, phone("Rena"), phone("Mike"), phone("Cait")));
}
function profilePic() {
  const p = profile();
  const who = h("span", { class: "who set-who gi-who" }, chipEl({ color: p.color || "--p4", icon: p.icon }), h("span", { class: "nm" }, p.name || "You"));
  who.style.setProperty("--c", `var(${p.color || "--p4"})`);
  return h("div", { class: "gi-prof" }, who, pic("characters.webp", "gi-chars"));
}

let open = null;
/** Show the intro. Resolves when it closes (finished or skipped). */
export function showIntro() {
  if (open) return open;
  const name = (profile().name || "").trim() || "friend";
  const fill = (t) => (t || "").replace(/\{name\}/g, name);
  let i = 0;
  const STEPS = steps();
  const top = h("div", { class: "gi-pic" });
  const eye = h("div", { class: "gi-eye" });
  const line = h("p", { class: "gi-line" });
  const sub = h("p", { class: "gi-sub" });
  const dots = h("div", { class: "gi-dots", "aria-hidden": "true" }, STEPS.map(() => h("i")));
  const skip = h("button", { type: "button", class: "btn secondary gi-skip" }, "Skip");
  const next = h("button", { type: "button", class: "btn mq gi-next" }, "Next");
  const el = h("div", { class: "gi", role: "dialog", "aria-modal": "true", "aria-label": "Welcome to The Games Room" },
    top,
    h("div", { class: "gi-row" },
      h("div", { class: "gi-bk", html: BANKER, "aria-hidden": "true" }),
      h("div", { class: "gi-txt" }, eye, line, sub, h("div", { class: "gi-foot" }, dots, h("div", { class: "gi-btns" }, skip, next)))));

  const paint = () => {
    const [p, e, l, s] = STEPS[i];
    top.replaceChildren(p());
    eye.textContent = `${e} · ${i + 1} of ${STEPS.length}`;
    line.textContent = fill(l);
    sub.textContent = fill(s);
    sub.hidden = !s;
    dots.querySelectorAll("i").forEach((d, k) => d.classList.toggle("on", k === i));
    next.textContent = i === STEPS.length - 1 ? "Let's play" : "Next";
    skip.hidden = i === STEPS.length - 1;
    el.classList.remove("gi-in"); void el.offsetWidth; el.classList.add("gi-in");
    next.focus();
  };
  let done;
  open = new Promise((r) => { done = r; });
  const close = () => {
    document.removeEventListener("keydown", onKey, true);
    el.classList.add("gi-out");
    setTimeout(() => { el.remove(); document.body.classList.remove("gi-open"); open = null; done(); }, 350);
  };
  const go = (d) => { const n = i + d; if (n < 0) return; if (n >= STEPS.length) return close(); i = n; paint(); };
  next.onclick = () => go(1);
  skip.onclick = close;
  const onKey = (e) => {
    const k = e.key;
    if (k === "ArrowRight") { e.preventDefault(); e.stopPropagation(); go(1); }
    else if (k === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); go(-1); }
    else if (k === "Escape" || k === "GoBack" || k === "BrowserBack") { e.preventDefault(); e.stopPropagation(); close(); }
    else if (k === "ArrowUp" || k === "ArrowDown") { e.preventDefault(); e.stopPropagation(); (document.activeElement === next ? skip : next).focus(); }
  };
  document.addEventListener("keydown", onKey, true);
  document.body.append(el);
  document.body.classList.add("gi-open");
  paint();
  bankerJingle(.6);
  return open;
}

/** First login on this account: show the intro once, then tell the server it has been seen. */
export async function maybeIntro(after = Promise.resolve()) {
  try {
    const r = await fetch("/api/intro", { credentials: "same-origin", headers: { accept: "application/json" } });
    if (!r.ok) return;
    const j = await r.json();
    if (!j.ok || j.seen) return;
    await loadProfile();
    await after;
    if (location.hash.replace(/^#\/?/, "")) return; // they've already gone into a hub or game
    fetch("/api/intro", { method: "POST", credentials: "same-origin" }).catch(() => {});
    await showIntro();
  } catch { /* offline: try again next time */ }
}
