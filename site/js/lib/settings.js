// Settings (Kevin 2026-12-07, concept B): a gear button in the top bar opens a settings window with tabs down the side
// (pills across the top on phones). Profile = display name, character and favourite chip colour, saved to your login
// (lib/profile.js). Sound and Account hold the switches that already lived in the top bar.
import { h } from "./util.js";
import { ICONS, iconEl, chipEl } from "./players.js";
import { COLORS } from "./party.js";
import { soundOn, setSound } from "./fx.js";
import { loadProfile, profile, saveProfile } from "./profile.js";

const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const COLOR_NAMES = ["Red", "Blue", "Green", "Yellow", "Purple", "Orange", "Pink", "Teal"];

/** The gear button for the top bar. */
export function settingsButton({ onLogout } = {}) {
  const b = h("button", { type: "button", class: "icon-btn settings-btn", title: "Settings", "aria-label": "Settings" });
  b.innerHTML = GEAR + '<span class="lbl">Settings</span>';
  b.onclick = () => { document.body.classList.remove("nav-open"); openSettings({ onLogout }); };
  loadProfile(); // warm it up so the window opens filled in
  return b;
}

export async function openSettings({ tab = "profile", onLogout, menu = null } = {}) {
  if (document.querySelector(".set-sheet")) return;
  const back = document.activeElement;
  const p = await loadProfile();
  const st = { name: p.name || "", icon: ICONS.some((x) => x.id === p.icon) ? p.icon : "fedora", color: COLORS.includes(p.color) ? p.color : "--p4" };
  const body = h("div", { class: "set-body" });
  const foot = h("div", { class: "set-foot" }); // Kevin 2026-12-07: Save sits centred under all the boxes
  const tabs = [["profile", "Profile", "☺"], ["sound", "Sound", "♪"], ["account", "Account", "⚿"], ["feedback", "Feedback", "✎"]];
  // Sideways phones (Kevin 2026-12-08): the old fold-out menu's rows live here as the first tab, on the felt.
  if (menu) { tabs.unshift(["menu", "Menu", "≡"]); tabs.splice(tabs.findIndex((t) => t[0] === "sound"), 1); }
  if (tab === "sound" && menu) tab = "menu";
  // Kevin 2026-12-08: Feedback moved off the rails into Settings; its tab opens the feedback page.
  const goFeedback = () => { close(); import("./feedback.js").then((m) => m.openFeedback()); };
  const nav = h("nav", { class: "set-nav", "aria-label": "Settings sections" },
    tabs.map(([id, label, i]) => h("button", { type: "button", class: "set-tab", "data-tab": id, onclick: () => (id === "feedback" ? goFeedback() : show(id)) }, h("i", { "aria-hidden": "true" }, i), label)));
  // Kevin 2026-12-07: the way out is an X up in the top bar (where a game's X sits), not inside the page.
  const xBtn = h("button", { type: "button", class: "icon-btn set-close", title: "Close settings", "aria-label": "Close settings", onclick: () => close() });
  xBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  const close = () => { sheet.remove(); xBtn.remove(); document.body.classList.remove("set-open"); window.removeEventListener("hashchange", close); document.removeEventListener("keydown", onKey, true); back?.focus?.(); };
  window.addEventListener("hashchange", close);
  const onKey = (e) => {
    if (e.key === "Escape" || e.key === "GoBack" || e.key === "BrowserBack") {
      if (document.activeElement?.tagName === "INPUT" && e.key !== "Escape") return;
      e.preventDefault(); e.stopPropagation(); close();
    }
  };
  document.addEventListener("keydown", onKey, true);
  const sheet = h("div", { class: "set-sheet", role: "dialog", "aria-modal": "true", "aria-label": "Settings", onclick: (e) => { if (e.target === sheet) close(); } },
    h("div", { class: "set-win" }, h("h1", { class: "set-title" }, "Settings"), nav, body, foot));

  function show(id) {
    nav.querySelectorAll(".set-tab").forEach((t) => t.classList.toggle("on", t.dataset.tab === id));
    foot.replaceChildren();
    body.replaceChildren(id === "menu" ? menuTab() : id === "profile" ? profileTab() : id === "sound" ? soundTab() : accountTab());
    body.scrollTop = 0;
  }

  function profileTab() {
    const who = h("span", { class: "who set-who" });
    const paint = () => {
      who.style.setProperty("--c", `var(${st.color})`);
      who.replaceChildren(chipEl({ color: st.color, icon: st.icon }), h("span", { class: "nm" }, st.name.trim() || "Your name"));
    };
    const nameIn = h("input", { class: "set-field", maxlength: 16, value: st.name, "aria-label": "Display name", autocomplete: "nickname", spellcheck: "false",
      oninput: () => { st.name = nameIn.value; paint(); } });
    const pick = (cls, items, isOn, onPick, label) => {
      const wrap = h("div", { class: cls, role: "radiogroup", "aria-label": label });
      const btns = items.map((x) => h("button", { type: "button", role: "radio", "aria-checked": String(isOn(x)), "aria-label": x.label, title: x.label,
        class: x.cls, style: x.style || {}, onclick: () => { onPick(x); btns.forEach((o, i) => o.setAttribute("aria-checked", String(isOn(items[i])))); paint(); } }, x.kid || null));
      wrap.append(...btns);
      return wrap;
    };
    const repaint = () => icons.querySelectorAll(".set-ico").forEach((b, i) => b.replaceChildren(iconEl(ICONS[i].id, "pico", st.color))); // the characters wear the chosen chip colour
    const icons = pick("set-icons", ICONS.map((x) => ({ id: x.id, label: x.name, cls: "set-ico", kid: iconEl(x.id, "pico", st.color) })), (x) => x.id === st.icon, (x) => { st.icon = x.id; }, "Your character");
    const cols = pick("set-cols", COLORS.map((c, i) => ({ id: c, label: COLOR_NAMES[i], cls: "set-col", style: { "--c": `var(${c})` } })), (x) => x.id === st.color, (x) => { st.color = x.id; repaint(); }, "Favourite chip colour");
    const msg = h("p", { class: "set-msg", role: "status" });
    const save = h("button", { type: "button", class: "btn mq set-save", onclick: async () => {
      if (!st.name.trim()) { nameIn.focus(); msg.textContent = "Please enter a name."; return; }
      save.disabled = true; msg.textContent = "";
      const r = await saveProfile(st);
      save.disabled = false;
      // Kevin 2026-12-08: no "Saved" sentence, just a tick inside the Save bar (the words stay for screen readers).
      save.classList.toggle("done", r.ok);
      save.innerHTML = r.ok ? 'Save<svg class="set-tick" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : "Save";
      msg.textContent = r.ok ? "Saved" : r.error;
      msg.classList.toggle("sr-only", r.ok);
      msg.classList.toggle("bad", !r.ok);
    } }, "Save");
    paint();
    foot.replaceChildren(save, msg);
    return h("div", { class: "set-prof" },
      h("div", { class: "set-fields" },
        h("div", {}, h("h3", {}, "Display name"), nameIn),
        h("div", {}, h("h3", {}, "Your character"), icons),
        h("div", {}, h("h3", {}, "Favourite chip colour"), cols)),
      h("div", { class: "set-side" },
        h("h3", {}, "How you'll look"), who,
        h("p", { class: "set-note" }, "Used in single player, on high scores, and as your name when you join from a phone signed in as you.")));
  }

  function toggleRow(label, sub, get, set) {
    const t = h("button", { type: "button", class: "set-row", role: "switch" });
    const paint = () => { t.setAttribute("aria-checked", String(get())); t.replaceChildren(h("span", {}, label, h("small", {}, sub)), h("span", { class: "set-tog" + (get() ? "" : " off"), "aria-hidden": "true" })); };
    t.onclick = () => { set(!get()); paint(); };
    paint();
    return t;
  }
  function menuTab() {
    return h("div", { class: "set-list set-menu" }, h("h3", {}, "Menu"),
      menu.map((m) => m.get ? toggleRow(m.label, m.sub, m.get, m.set)
        : h("button", { type: "button", class: "set-row", onclick: () => { close(); m.run(); } }, h("span", {}, m.label, h("small", {}, m.sub)), h("span", { class: "set-go", "aria-hidden": "true" }, "›"))));
  }
  function soundTab() {
    return h("div", { class: "set-list" }, h("h3", {}, "Sound"),
      toggleRow("Sound and music", "Game show effects, casino background and music on this screen", soundOn, (v) => setSound(v)),
      h("p", { class: "set-note" }, "Phones have their own sound switch in their menu."));
  }
  function accountTab() {
    const pr = profile();
    return h("div", { class: "set-list" }, h("h3", {}, "Account"),
      h("div", { class: "set-row static" }, h("span", {}, "Signed in as", h("small", {}, pr.user ? pr.user : "Not signed in on this device"))),
      h("button", { type: "button", class: "set-row", onclick: () => { close(); import("./intro.js").then((m) => m.showIntro()); } }, h("span", {}, "Watch the intro again", h("small", {}, "The Banker's welcome tour of The Games Room")), h("span", { class: "set-go", "aria-hidden": "true" }, "›")),
      onLogout ? h("button", { type: "button", class: "set-row", onclick: () => { close(); onLogout(); } }, h("span", {}, "Log out", h("small", {}, "Goes back to the login screen")), h("span", { class: "set-go", "aria-hidden": "true" }, "›")) : null);
  }

  document.body.append(sheet);
  document.body.classList.add("set-open");
  // TV/computer: last button in the top bar; phone: in place of the hamburger (the bar's buttons are folded into it there).
  if (matchMedia("(max-width: 640px)").matches) document.querySelector(".topbar")?.append(xBtn);
  else document.querySelector(".top-actions")?.append(xBtn);
  show(tab);
  (sheet.querySelector(".set-tab.on") || sheet.querySelector("button"))?.focus();
}
