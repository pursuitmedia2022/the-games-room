import { GAMES, CATS, GAME_COUNT } from "./catalog.js";
import { mountChrome } from "./chrome.js";

const reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

function renderGrid(filter) {
  const grid = document.getElementById("grid");
  const list = GAMES.filter((g) => filter === "all" || g.cat === filter);
  grid.innerHTML = list.map((g) => `<a class="card" href="/games/${g.id}">
    <div class="art"><img src="${g.logo}" alt="${g.name} logo" width="280" height="180" loading="lazy"></div>
    <div class="body"><div class="meta"><span class="tag">${CATS[g.cat]}</span><span class="tag multi">Multiplayer</span></div>
    <h3>${g.name}</h3><p>${g.blurb}</p><div class="pl">${g.kind} · ${g.players}</div><div class="more">View game →</div></div></a>`).join("");
}

function setupFilters() {
  const filters = document.getElementById("filters");
  filters.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    filters.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b));
    renderGrid(b.dataset.f);
    fitTags();
  });
}

function fitTags() {
  const grid = document.getElementById("grid");
  if (!grid) return;
  grid.querySelectorAll(".card .meta").forEach((m) => {
    const tags = [...m.querySelectorAll(".tag")];
    if (tags.length !== 2) return;
    m.style.removeProperty("--tag-font");
    m.style.removeProperty("--tag-pad");
    m.style.removeProperty("--tag-gap");
    const width = m.getBoundingClientRect().width;
    if (!width) return;
    let font = 11, pad = 7, gap = 6;
    const set = () => {
      m.style.setProperty("--tag-font", font + "px");
      m.style.setProperty("--tag-pad", pad + "px");
      m.style.setProperty("--tag-gap", gap + "px");
    };
    const total = () => tags.reduce((sum, t) => {
      const st = getComputedStyle(t), g = document.createRange();
      g.selectNodeContents(t);
      return sum + g.getBoundingClientRect().width + parseFloat(st.paddingLeft) + parseFloat(st.paddingRight);
    }, 0) + gap;
    set();
    if (total() > width - 2) { pad = 5; gap = 3; set(); }
    while (total() > width - 2 && font > 9.5) { font -= 0.25; set(); }
  });
}

function partyDecor() {
  let seed = 7341;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const colors = ["#ffe52e", "#ff3fc0", "#20f0e2", "#b18cff"];
  const star = '<svg viewBox="0 0 100 100" fill="currentColor" aria-hidden="true"><path d="M50 0l10 30 30-15-15 30 25 5-25 12 15 28-30-16-10 26-10-26-30 16 15-28L0 50l25-5-15-30 30 15z"/></svg>';
  for (const sel of [".hero", ".how", ".feat", ".games", ".final"]) {
    const section = document.querySelector(sel);
    if (!section) continue;
    const bg = document.createElement("div");
    bg.className = "party-bg";
    bg.setAttribute("aria-hidden", "true");
    let html = '<div class="party-spot sp1"></div><div class="party-spot sp2"></div>';
    html += '<div class="party-burst pb1"></div><div class="party-burst pb2"></div><div class="party-burst pb3"></div><div class="party-burst pb4"></div>';
    const tall = sel === ".games";
    for (let i = 0; i < (tall ? 90 : 48); i++) {
      let x = rand() < 0.5 ? rand() * 27 : 73 + rand() * 27;
      const y = rand() * 100;
      const kind = i % 11 === 0 ? "ring" : i % 7 === 0 ? "round" : i % 5 === 0 ? "ribbon" : "";
      html += `<i class="party-confetti ${kind}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--fc:${colors[i % 4]};--fr:${Math.round(rand() * 180)}deg;--fd:${(3 + rand() * 4).toFixed(2)}s;--delay:-${(rand() * 5).toFixed(2)}s"></i>`;
    }
    const positions = [[3, 17, 48], [17, 10, 25], [22, 30, 22], [7, 48, 30], [97, 14, 42], [83, 12, 26], [88, 32, 52], [95, 57, 28]];
    positions.forEach(([x, y, size], i) => {
      html += `<i class="party-star" style="left:${x}%;top:${y}%;--size:${size}px;--fc:${colors[i % 4]};--fd:${(2.2 + rand() * 2.8).toFixed(2)}s;--delay:-${(rand() * 4).toFixed(2)}s">${star}</i>`;
    });
    bg.innerHTML = html;
    section.prepend(bg);
  }
}

function marquee() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const nav = document.createElement("nav");
  nav.className = "logo-marquee";
  nav.setAttribute("aria-label", `All ${GAME_COUNT} games`);
  const track = document.createElement("div");
  track.className = "logo-marquee-track";
  for (let copy = 0; copy < 2; copy++) {
    const group = document.createElement("div");
    group.className = "logo-marquee-group";
    if (copy) group.setAttribute("aria-hidden", "true");
    GAMES.forEach((g) => {
      const a = document.createElement("a");
      a.href = `/games/${g.id}`;
      a.className = "logo-marquee-item";
      a.title = g.name;
      if (copy) a.tabIndex = -1;
      const img = document.createElement("img");
      img.src = g.logo;
      img.alt = copy ? "" : g.name;
      img.draggable = false;
      img.loading = "eager";
      img.width = 140;
      img.height = 100;
      a.appendChild(img);
      group.appendChild(a);
    });
    track.appendChild(group);
  }
  nav.appendChild(track);
  hero.appendChild(nav);
  const motion = matchMedia("(prefers-reduced-motion:reduce)");
  const access = () => { if (motion.matches) nav.tabIndex = 0; else nav.removeAttribute("tabindex"); };
  access();
  motion.addEventListener("change", access);
  const measure = () => {
    const width = track.firstElementChild.getBoundingClientRect().width;
    if (width) track.style.animationDuration = (width / 38) + "s";
  };
  measure();
  addEventListener("resize", measure);
  Promise.all([...track.querySelectorAll("img")].map((i) => i.decode().catch(() => {}))).then(measure);
}

function scatter() {
  const art = { chip: "accent-poker-chip", coin: "accent-gold-coin", gem: "accent-emerald-gem", die: "single/die-red", teal: "single/chip-teal", purple: "single/chip-purple" };
  const mobile = matchMedia("(max-width:820px)");
  const I = (a, x, y, w, r = 0, m = "rest") => ({ a, x, y, w, r, m });
  const F = (a, x, y, w, r = 0) => I(a, x, y, w, r, "float");
  const groups = () => mobile.matches ? [
    { sec: ".hero", side: "l", x: -15, y: 160, items: [F("chip", 0, 0, 68, -20)] },
    { sec: ".hero", side: "r", x: -10, y: 158, items: [F("gem", 0, 0, 68, 16)] },
    { sec: ".how", side: "r", x: -8, y: -24, ay: 1, items: [I("die", 0, 0, 73, -12), I("coin", 54, 0, 61, 18)] },
    { sec: ".feat", side: "r", x: -8, y: -25, ay: 1, items: [I("gem", 0, 0, 74, -12), I("coin", 55, 0, 68, 18)] },
    { sec: ".final", side: "l", x: -10, y: -28, ay: 1, items: [I("teal", 0, 0, 80, -18), I("gem", 61, 0, 65, 12)] },
    { sec: "#pricing", side: "l", x: -12, y: 36, items: [I("coin", 0, 0, 72, -16), I("gem", 52, 28, 64, 14)] },
    { sec: "#pricing", side: "r", x: -8, y: -22, ay: 1, items: [I("chip", 0, 0, 78, 12)] },
  ] : [
    { sec: ".hero", side: "l", x: -8, y: -153, ay: 1, items: [I("teal", 0, 5, 126, -25), I("chip", 91, 0, 145, 14)] },
    { sec: ".hero", side: "r", x: -4, y: -153, ay: 1, items: [I("coin", 0, 0, 140, -16), I("gem", 111, 1, 119, 14)] },
    { sec: ".hero", side: "l", x: 105, y: 252, items: [F("coin", 0, 0, 124, -18)] },
    { sec: ".hero", side: "r", x: 105, y: 240, items: [F("gem", 0, 0, 132, 16)] },
    { sec: ".how", side: "l", x: -12, y: 690, items: [I("teal", 0, 102, 100, -25), I("chip", 15, 0, 137, 16)], layer: "back" },
    { sec: ".how", side: "r", x: -10, y: -38, ay: 1, items: [I("die", 0, 0, 132, -13), I("purple", 111, 0, 112, 22)] },
    { sec: ".feat", side: "l", x: -8, y: -28, ay: 1, items: [I("die", 0, 0, 125, -14), I("gem", 104, 0, 116, 13)] },
    { sec: ".feat", side: "r", x: 16, y: -35, ay: 1, items: [I("coin", 0, 0, 91, -18), I("purple", 70, 0, 128, 17)] },
    { sec: ".games", side: "l", x: -12, y: 80, items: [I("coin", 0, 0, 128, -18), I("gem", 91, 80, 100, 12)], layer: "back" },
    { sec: ".games", side: "r", x: -8, y: 70, items: [F("die", 0, 0, 126, 17)] },
    { sec: ".final", side: "l", x: -12, y: -35, ay: 1, items: [I("die", 0, 0, 120, -12), I("chip", 98, 0, 138, 17)] },
    { sec: ".final", side: "r", x: 35, y: -42, ay: 1, items: [I("gem", 0, 0, 130, 12), I("teal", 111, 0, 120, -20)] },
    { sec: "#pricing", side: "l", x: -10, y: 48, items: [I("coin", 0, 0, 118, -16), I("gem", 86, 42, 96, 14)] },
    { sec: "#pricing", side: "r", x: -6, y: -36, ay: 1, items: [I("chip", 0, 0, 124, 15), I("die", 92, 18, 88, -12)] },
  ];
  const build = () => {
    document.querySelectorAll(".scatter-layer").forEach((e) => e.remove());
    const layers = {};
    groups().forEach((g, gi) => {
      const sec = document.querySelector(g.sec);
      if (!sec) return;
      const layerType = g.layer || "front";
      const key = g.sec + layerType;
      if (!layers[key]) {
        const l = document.createElement("div");
        l.className = "scatter-layer scatter-" + layerType;
        l.setAttribute("aria-hidden", "true");
        sec.appendChild(l);
        layers[key] = l;
      }
      const scale = mobile.matches ? Math.min(1, document.documentElement.clientWidth / 390) : Math.min(1, Math.max(0.65, document.documentElement.clientWidth / 1440));
      g.items.forEach((it, ii) => {
        const el = document.createElement("div");
        el.className = "sc-item sc-" + it.m;
        el.dataset.art = it.a;
        const img = document.createElement("img");
        img.src = "/marketing/decor/" + art[it.a] + ".webp";
        img.alt = "";
        img.draggable = false;
        img.loading = g.sec === ".hero" ? "eager" : "lazy";
        if (it.m === "rest") { const sh = document.createElement("i"); sh.className = "sc-shadow"; el.appendChild(sh); }
        el.appendChild(img);
        img.style.setProperty("--r", it.r + "deg");
        const w = it.w * scale;
        el.style.width = w.toFixed(1) + "px";
        const sr = sec.getBoundingClientRect();
        const left = g.side === "l" ? (g.x + it.x) * scale : sr.width - (g.x + it.x + it.w) * scale;
        const top = (g.ay ? sr.height + (g.y - it.y) : g.y) * (g.ay ? 1 : scale);
        el.style.left = left.toFixed(1) + "px";
        el.style.top = (g.ay ? sr.height + g.y * scale - w : g.y * scale).toFixed(1) + "px";
        layers[key].appendChild(el);
      });
    });
  };
  build();
  addEventListener("resize", build);
  mobile.addEventListener("change", build);
}

function characters() {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const list = [
    { id: "dickie", name: "Dickie Velour" }, { id: "fox", name: "The Fox" }, { id: "tiffany", name: "Tiffany Trustfund" },
    { id: "alien", name: "The Alien" }, { id: "zeus", name: "Zeus" },
    { id: "auctioneer", name: "The Auctioneer" }, { id: "phantom", name: "The Phantom" }, { id: "wizzo", name: "Wizzo the Unwise" },
    { id: "nana", name: "MC Nana" }, { id: "lastcard", name: "The Baron" },
  ];
  const slots = ["left", "right"].map((side, i) => {
    const el = document.createElement("div");
    el.className = "hero-character-slot hero-character-" + side;
    el.setAttribute("aria-hidden", "true");
    hero.appendChild(el);
    return { el, side, index: i, current: null };
  });
  const make = (slot, index) => {
    const c = list[((index % list.length) + list.length) % list.length];
    const actor = document.createElement("div");
    actor.className = "hero-character-actor";
    const img = document.createElement("img");
    img.src = `/marketing/characters/${c.id}.webp`;
    img.alt = "";
    img.width = 420;
    img.height = 420;
    actor.appendChild(img);
    slot.el.replaceChildren(actor);
    slot.current = actor;
    slot.index = ((index % list.length) + list.length) % list.length;
  };
  const otherIndex = (slot) => slots.find((s) => s !== slot)?.index;
  const freeIndex = (slot, index) => {
    let next = ((index % list.length) + list.length) % list.length;
    if (hero.dataset.characterLayout === "pair" && next === otherIndex(slot)) next = (next + 1) % list.length;
    return next;
  };
  slots.forEach((s) => make(s, s.index));
  const layout = () => {
    const w = hero.clientWidth;
    const single = w < 1101;
    hero.dataset.characterLayout = w < 360 ? "hidden" : single ? "single" : "pair";
    if (w < 360) return;
    const marquee = hero.querySelector(".logo-marquee");
    const mq = marquee ? marquee.offsetTop : hero.clientHeight - 150;
    const room = Math.max(150, mq - 230);
    const size = single
      ? (w <= 820 ? 98 : 145)
      : Math.round(Math.min(w >= 1600 ? 270 : w >= 1400 ? 250 : w >= 1280 ? 220 : 200, room, w * 0.18));
    if (single) {
      slots[0].el.style.cssText = `left:${(w - size) / 2}px;top:${Math.max(220, mq - size - 14)}px;width:${size}px;height:${size}px`;
      return;
    }
    const inset = w >= 1600 ? 48 : 36;
    const header = document.querySelector("header.top");
    const heroTop = hero.getBoundingClientRect().top;
    const minTop = Math.max(96, (header ? header.getBoundingClientRect().bottom : 80) - heroTop + 10);
    const lowerTreasure = [...hero.querySelectorAll(".scatter-front .sc-item")]
      .map((el) => el.getBoundingClientRect().top - heroTop)
      .filter((top) => top > hero.clientHeight * 0.48);
    const clearBelow = (lowerTreasure.length ? Math.min(...lowerTreasure) : mq) - 14;
    const paintPad = Math.ceil(size * 0.08) + 6;
    let pairSize = size;
    let top = clearBelow - pairSize - paintPad;
    if (top < minTop) {
      pairSize = Math.max(150, Math.floor(clearBelow - paintPad - minTop));
      top = minTop;
    }
    top = Math.max(minTop, Math.min(top, mq - pairSize - 10));
    slots[0].el.style.cssText = `left:${inset}px;top:${top}px;width:${pairSize}px;height:${pairSize}px`;
    slots[1].el.style.cssText = `left:${w - pairSize - inset}px;top:${top}px;width:${pairSize}px;height:${pairSize}px`;
    if (slots[0].index === slots[1].index) make(slots[1], freeIndex(slots[1], slots[1].index + 1));
  };
  layout();
  requestAnimationFrame(layout);
  addEventListener("resize", layout);
  document.fonts?.ready.then(layout);
  if (reduced()) return;
  let busy = false;
  const swap = (slot, step) => {
    if (busy || slot.el.hidden) return;
    busy = true;
    const next = freeIndex(slot, slot.index + step);
    const dir = slot.side === "left" ? -40 : 40;
    slot.el.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: `translateX(${dir}px)` }], { duration: 380, fill: "forwards" }).finished.then(() => {
      make(slot, next);
      return slot.el.animate([{ opacity: 0, transform: `translateX(${dir}px)` }, { opacity: 1, transform: "translateX(0)" }], { duration: 520, fill: "forwards" }).finished;
    }).catch(() => {}).finally(() => { busy = false; });
  };
  setTimeout(() => swap(slots[0], 2), 3200);
  setTimeout(() => swap(slots[1], 2), 5450);
  setInterval(() => swap(slots[0], 2), 4500);
  setInterval(() => swap(slots[1], 2), 4500);
}

function neonDividers() {
  const colors = ["#ffda35", "#ff2fbd", "#16efdd", "#ffda35"];
  const build = (i) => {
    const el = document.createElement("div");
    el.className = "neon-divider nd-10";
    el.setAttribute("aria-hidden", "true");
    const color = colors[i];
    el.innerHTML = `<div class="nd-travel" style="--nd:${color}"><i class="nd-tube" style="--nd:${color}"></i><div class="nd-travel-light"><i class="nd-tube nd-bright" style="--nd:${color}"></i></div></div>`;
    return el;
  };
  const install = (sec, i) => {
    if (!sec) return;
    const prev = sec.previousElementSibling;
    const lower = build(i), upper = build(i);
    if (prev && prev.matches(".how,.feat,.games")) {
      upper.classList.add("nd-bottom");
      lower.classList.add("nd-top");
      prev.appendChild(upper);
      sec.prepend(lower);
    } else {
      lower.classList.add("nd-top", "nd-unsplit");
      sec.prepend(lower);
    }
  };
  install(document.querySelector(".feat"), 1);
  install(document.querySelector(".games"), 2);
  install(document.querySelector("#pricing"), 3);
  install(document.querySelector(".final"), 0);
  const apps = document.querySelector(".how-apps");
  if (apps) {
    const d = build(0);
    d.classList.add("nd-apps");
    apps.parentElement.insertBefore(d, apps);
  }
  const hero = document.querySelector(".hero");
  const border = document.querySelector(".vegas-border");
  if (hero && border) {
    const under = border.cloneNode(true);
    under.classList.add("hero-underlogos-glow");
    hero.appendChild(under);
    border.classList.add("vegas-border-front");
  }
}

function hashToApp() {
  if (/^#\//.test(location.hash)) location.replace("/app" + location.search + location.hash);
}

hashToApp();
renderGrid("all");
setupFilters();
partyDecor();
marquee();
scatter();
characters();
neonDividers();
mountChrome();
fitTags();
addEventListener("resize", fitTags);
document.fonts?.ready.then(fitTags);
