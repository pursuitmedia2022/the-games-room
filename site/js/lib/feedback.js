// Feedback (Kevin 2026-12-07): a speech-bubble button in the top bar (phone: a "Feedback" row in the hamburger menu) opens
// a page that looks like Settings: FEEDBACK printed on the felt, "Feedback about" list on the left (menus or any game),
// a comments box, who it's from (the login, filled in), and the gold Submit bar centred underneath like Save.
// The message goes to the Worker (/api/feedback, worker/feedback.js), which adds who sent it (the login) and emails Kevin.
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { loadProfile } from "./profile.js";
import { GAMES } from "../games/index.js";
import { HUBS } from "../games/hubs.js";

const BUBBLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.6A8 8 0 1 1 21 12z"/><path d="M8.5 10.5h7M8.5 14h4.5"/></svg>';
const X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
const SUFFIX = / · The Games Room$/;

/** The speech-bubble button for the top bar. */
export function feedbackButton() {
  const b = h("button", { type: "button", class: "icon-btn feedback-btn", title: "Feedback", "aria-label": "Feedback" });
  b.innerHTML = BUBBLE + '<span class="lbl">Feedback</span>';
  b.onclick = () => { document.body.classList.remove("nav-open"); openFeedback(); };
  return b;
}

export async function openFeedback() {
  if (document.querySelector(".set-sheet")) return;
  const back = document.activeElement;
  // Where they were when they pressed it, so Kevin knows which screen the note is about.
  const page = location.pathname + location.search + location.hash;
  const screen = document.title.replace(SUFFIX, "").replace(/^The Games Room$/, "Home") || "Home";
  const xBtn = h("button", { type: "button", class: "icon-btn set-close", title: "Close feedback", "aria-label": "Close feedback", onclick: () => close() });
  xBtn.innerHTML = X;
  const close = () => { sheet.remove(); xBtn.remove(); document.body.classList.remove("set-open", "fb-open"); window.removeEventListener("hashchange", close); document.removeEventListener("keydown", onKey, true); back?.focus?.(); };
  const onKey = (e) => {
    if (e.key === "Escape" || e.key === "GoBack" || e.key === "BrowserBack") {
      if (["TEXTAREA", "SELECT"].includes(document.activeElement?.tagName) && e.key !== "Escape") return;
      e.preventDefault(); e.stopPropagation(); close();
    }
  };

  // "Feedback about…" (Kevin 2026-12-07): the menus, any game (grouped by hub), or something else. Starts on the game they're in.
  const gameName = (id) => GAMES.find((g) => g.id === id)?.name;
  const here = location.hash.replace(/^#\/?/, "");
  const groups = [[null, [["menus", "Menus & home page"]]],
    ...HUBS.map((x) => [x.name, (x.games || []).filter(gameName).map((id) => [id, gameName(id)])]),
    [null, [["other", "Something else"]]]];
  const all = groups.flatMap(([, items]) => items);
  const st = { about: all.some(([id]) => id === here) ? here : "menus", message: "" };
  const aboutLabel = () => all.find(([id]) => id === st.about)?.[1] || "Menus";
  const nav = h("nav", { class: "set-nav fb-nav", "aria-label": "Feedback about" }, h("h3", { class: "fb-navh" }, "Feedback about"));
  const tabs = [];
  for (const [hub, items] of groups) {
    if (hub) nav.append(h("p", { class: "fb-hub" }, hub));
    for (const [id, label] of items) {
      const t = h("button", { type: "button", class: "set-tab fb-topic", "data-id": id, "aria-pressed": String(id === st.about), onclick: () => pickAbout(id) }, label);
      tabs.push(t); nav.append(t);
    }
  }
  // Phones: the same list as a drop-down, since 30 rows won't fit beside the comments.
  const sel = h("select", { class: "set-field fb-select", "aria-label": "Feedback about", onchange: () => pickAbout(sel.value) },
    groups.map(([hub, items]) => {
      const opts = items.map(([id, label]) => h("option", { value: id }, label));
      return hub ? h("optgroup", { label: hub }, opts) : opts;
    }));
  function pickAbout(id) {
    st.about = id; sel.value = id;
    for (const t of tabs) { const on = t.dataset.id === id; t.classList.toggle("on", on); t.setAttribute("aria-pressed", String(on)); }
    aboutNow.textContent = aboutLabel();
  }
  const aboutNow = h("span", { class: "fb-about" });
  const text = h("textarea", { class: "set-field fb-text", rows: 7, maxlength: 4000, "aria-label": "Your comments", placeholder: "Tell Kevin what you think, what you'd love to see, or what went wrong…",
    oninput: () => { st.message = text.value; } });

  // Who it's from: filled in from the login, so nobody has to type their name.
  const who = h("span", { class: "who set-who" });
  const whoNote = h("p", { class: "set-note" }, "Sent with your login name and the screen you were on.");
  const fromRow = h("p", { class: "fb-meta" });
  let login = "";
  loadProfile().then((p) => {
    login = p.user || "";
    const color = p.color || "--p4";
    who.style.setProperty("--c", `var(${color})`);
    who.replaceChildren(chipEl({ color, icon: p.icon || "fedora" }), h("span", { class: "nm" }, p.name || p.user || "Guest"));
    fromRow.replaceChildren(h("b", {}, "Login"), p.user || "not signed in", h("br"), h("b", {}, "Screen"), screen);
  });

  const msg = h("p", { class: "set-msg", role: "status" });
  const send = h("button", { type: "button", class: "btn mq set-save", onclick: async () => {
    if (st.message.trim().length < 2) { text.focus(); msg.textContent = "Please write a message first."; msg.classList.add("bad"); return; }
    send.disabled = true; msg.classList.remove("bad"); msg.textContent = "Sending…";
    let r;
    try {
      const res = await fetch("/api/feedback", { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" },
        body: JSON.stringify({ about: st.about, aboutLabel: aboutLabel(), message: st.message, page, screen }) });
      r = await res.json().catch(() => ({ ok: false }));
      if (!res.ok && !r.error) r.error = "That didn't send. Please try again.";
    } catch { r = { ok: false, error: "No connection. Please try again." }; }
    send.disabled = false;
    if (!r.ok) { msg.textContent = r.error || "That didn't send. Please try again."; msg.classList.add("bad"); return; }
    // Thank-you state: the boxes make way for a short note, and the gold bar takes you back.
    nav.remove();
    sheet.querySelector(".fb-win").classList.add("fb-sent");
    body.replaceChildren(h("div", { class: "set-list fb-done" }, h("h3", {}, "Thank you"),
      h("p", { class: "fb-thanks" }, "Your feedback is on its way to Kevin."),
      h("p", { class: "set-note" }, login ? `Sent as ${login}, about ${aboutLabel()}.` : `About ${aboutLabel()}.`)));
    const done = h("button", { type: "button", class: "btn mq set-save", onclick: () => close() }, "Back to the games");
    foot.replaceChildren(done);
    done.focus();
  } }, "Submit");

  const body = h("div", { class: "set-body" },
    h("div", { class: "set-prof" },
      h("div", { class: "set-fields" },
        h("div", { class: "fb-selwrap" }, h("h3", {}, "Feedback about"), sel),
        h("div", {}, h("h3", {}, "Comments ", aboutNow), text)),
      h("div", { class: "set-side" }, h("h3", {}, "From"), who, fromRow, whoNote)));
  const foot = h("div", { class: "set-foot" }, send, msg);
  const sheet = h("div", { class: "set-sheet fb-sheet", role: "dialog", "aria-modal": "true", "aria-label": "Feedback", onclick: (e) => { if (e.target === sheet) close(); } },
    h("div", { class: "set-win fb-win" }, h("h1", { class: "set-title" }, "Feedback"), nav, body, foot));

  window.addEventListener("hashchange", close);
  document.addEventListener("keydown", onKey, true);
  document.body.append(sheet);
  document.body.classList.add("set-open", "fb-open");
  if (matchMedia("(max-width: 640px)").matches) document.querySelector(".topbar")?.append(xBtn);
  else document.querySelector(".top-actions")?.append(xBtn);
  pickAbout(st.about);
  (nav.querySelector(".fb-topic.on") || text).focus();
  nav.querySelector(".fb-topic.on")?.scrollIntoView({ block: "center" });
}
