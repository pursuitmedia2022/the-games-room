// Settings (Kevin 2026-12-07, concept B): a gear button in the top bar opens a settings window with tabs down the side
// (pills across the top on phones). Profile = display name, character and favourite chip colour, saved to your login
// (lib/profile.js). Sound and Account hold the switches that already lived in the top bar.
import { h } from "./util.js";
import { ICONS, iconEl, chipEl } from "./players.js";
import { COLORS } from "./party.js";
import { soundOn, setSound } from "./fx.js";
import { loadProfile, profile, saveProfile } from "./profile.js";
import { whosOnTab } from "./whoson.js";
import { membersOn, member } from "./member.js";

const GEAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>';
const COLOR_NAMES = ["Red", "Blue", "Green", "Yellow", "Purple", "Orange", "Pink", "Teal"];

/** The gear button for the top bar. */
export function settingsButton({ onLogout } = {}) {
  const b = h("button", { type: "button", class: "icon-btn settings-btn", title: "Settings", "aria-label": "Settings" });
  b.innerHTML = GEAR + '<span class="lbl">Settings</span>';
  b.onclick = () => { document.body.classList.remove("nav-open"); openSettings({ onLogout }); };
  loadProfile(); // warm it up so the window opens filled in
  // Back from "Link Google account": open Settings on the Account tab with the result.
  const q = new URLSearchParams(location.search);
  const m = ACCOUNT_MSG[q.get("account")];
  if (m) {
    q.delete("account");
    history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q : "") + location.hash);
    flash = { text: m[0], bad: !!m[1] };
    setTimeout(() => openSettings({ tab: "account", onLogout }), 300);
  }
  return b;
}

let flash = null; // one-off message for the Account tab (after linking Google, saving a password)
const ACCOUNT_MSG = { "google-linked": ["Google account linked."], "google-taken": ["That Google account is already linked to another username.", 1],
  cancelled: ["Google linking was cancelled.", 1], expired: ["That took too long. Try again.", 1], failed: ["Google linking didn't work. Try again.", 1] };

export async function openSettings({ tab = "profile", onLogout, menu = null } = {}) {
  if (document.querySelector(".set-sheet")) return;
  const back = document.activeElement;
  const p = await loadProfile();
  const st = { name: p.name || "", icon: ICONS.some((x) => x.id === p.icon) ? p.icon : "fedora", color: COLORS.includes(p.color) ? p.color : "--p4" };
  const body = h("div", { class: "set-body" });
  const foot = h("div", { class: "set-foot" }); // Kevin 2026-12-07: Save sits centred under all the boxes
  const tabs = [["profile", "Profile", "☺"], ["sound", "Sound", "♪"], ["account", "Account", "⚿"], ["feedback", "Feedback", "✎"]];
  if (p.owner) tabs.splice(3, 0, ["whoson", "Who's on", "●"]); // Kevin's login only; the server checks too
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
    body.replaceChildren(id === "menu" ? menuTab() : id === "profile" ? profileTab() : id === "sound" ? soundTab() : id === "whoson" ? whosOnTab() : accountTab());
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
  // Account (Kevin 2026-12-12, sign-up): email, Google link, password, delete. Each row opens a small form under it.
  function accountTab() {
    const pr = profile();
    const list = h("div", { class: "set-list set-acct" }, h("h3", {}, "Account"),
      h("div", { class: "set-row static" }, h("span", {}, "Signed in as", h("small", {}, pr.user ? pr.user : "Not signed in on this device"))));
    const rowGo = (label, sub, run) => h("button", { type: "button", class: "set-row", onclick: run }, h("span", {}, label, h("small", {}, sub)), h("span", { class: "set-go", "aria-hidden": "true" }, "›"));
    const tail = [
      membersOn() ? rowGo("Membership", member().member ? "Your plan, receipts and cancelling" : "See the Cashier", () => { close(); import("./cashierdesk.js").then((m) => m.openCashier()); }) : null,
      rowGo("Watch the intro again", "The Banker's welcome tour of The Games Room", () => { close(); import("./intro.js").then((m) => m.showIntro()); }),
      onLogout ? rowGo("Log out", "Goes back to the login screen", () => { close(); onLogout(); }) : null,
    ];
    const slot = h("div", { class: "set-acct-rows" });
    list.append(slot, ...tail.filter(Boolean));
    if (flash) { list.append(h("p", { class: "set-msg" + (flash.bad ? " bad" : ""), role: "status" }, flash.text)); flash = null; }
    const api = async (path, body) => {
      try {
        const r = await fetch(path, body ? { method: "POST", credentials: "same-origin", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : { credentials: "same-origin" });
        return await r.json();
      } catch { return { ok: false, error: "Couldn't reach the server. Try again." }; }
    };
    // One open form at a time, shown under its row.
    const field = (type, label, auto) => h("input", { class: "set-field", type, "aria-label": label, placeholder: label, autocomplete: auto, spellcheck: "false", autocapitalize: "off" });
    function formUnder(row, inputs, btnLabel, submit) {
      slot.querySelectorAll(".set-acct-form").forEach((f) => f.remove());
      const msg = h("p", { class: "set-msg bad", role: "status" });
      const btn = h("button", { type: "submit", class: "btn mq set-save set-acct-btn" }, btnLabel);
      const f = h("form", { class: "set-acct-form", novalidate: true, onsubmit: async (e) => {
        e.preventDefault(); btn.disabled = true; msg.textContent = "";
        const err = await submit(inputs.map((i) => i.value));
        btn.disabled = false;
        if (err) msg.textContent = err;
      } }, ...inputs, btn, msg);
      row.after(f);
      inputs[0]?.focus();
    }
    async function paint() {
      const a = await api("/api/account");
      if (!a.ok) { slot.replaceChildren(); return; }
      const rows = [];
      const emailRow = rowGo("Email", a.email || "Add an email so you can reset your password later", () => {
        const e = field("email", "Email address", "email"); e.value = a.email;
        formUnder(emailRow, [e], "Save email", async ([v]) => { const r = await api("/api/account/email", { email: v }); if (!r.ok) return r.error; paint(); });
      });
      rows.push(emailRow);
      if (a.google) {
        rows.push(a.hasPassword
          ? rowGo("Google", "Linked to " + (a.google.email || "your Google account") + ". Tap to unlink", async () => {
            const r = await api("/api/account/unlink-google", {}); if (r.ok) paint(); })
          : h("div", { class: "set-row static" }, h("span", {}, "Google", h("small", {}, "You sign in with " + (a.google.email || "Google")))));
      } else if (!/TheGamesRoomPhone/.test(navigator.userAgent)) { // Google refuses to work inside apps
        rows.push(rowGo("Link Google account", "Sign in with Google next time instead of a password", () => { location.href = "/api/auth/google?mode=link"; }));
      }
      const passRow = rowGo(a.hasPassword ? "Change password" : "Set a password", a.hasPassword ? "Logs you out on your other devices" : "So you can also log in with your username", () => {
        const cur = field("password", "Current password", "current-password");
        const np = field("password", "New password (8 or more characters)", "new-password");
        formUnder(passRow, a.hasPassword ? [cur, np] : [np], "Save password", async (vals) => {
          const [c, n] = a.hasPassword ? vals : ["", vals[0]];
          const r = await api("/api/account/password", { current: c, password: n }); if (!r.ok) return r.error;
          flash = { text: "Password saved." }; show("account");
        });
      });
      rows.push(passRow);
      const delRow = rowGo("Delete my account", membersOn() ? "Stops your membership and removes your login and profile for good" : "Removes your login, coins, chips and profile for good", () => {
        const c = field("text", "Type your username to confirm", "off");
        const pw = field("password", "Your password", "current-password");
        formUnder(delRow, a.hasPassword ? [c, pw] : [c], "Delete for good", async ([cv, pv]) => {
          const r = await api("/api/account/delete", { confirm: cv, password: pv || "" }); if (!r.ok) return r.error;
          location.replace("/login");
        });
      });
      rows.push(delRow);
      slot.replaceChildren(...rows);
    }
    paint();
    return list;
  }

  document.body.append(sheet);
  document.body.classList.add("set-open");
  // TV/computer: last button in the top bar; phone: in place of the hamburger (the bar's buttons are folded into it there).
  if (matchMedia("(max-width: 640px)").matches) document.querySelector(".topbar")?.append(xBtn);
  else document.querySelector(".top-actions")?.append(xBtn);
  show(tab);
  (sheet.querySelector(".set-tab.on") || sheet.querySelector("button"))?.focus();
}
