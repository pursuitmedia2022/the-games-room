import { GAMES, GAME_COUNT } from "./catalog.js";
import { mountChrome } from "./chrome.js";

const reduced = () => matchMedia("(prefers-reduced-motion:reduce)").matches;

function marquee() {
  const hero = document.querySelector(".cash-hero");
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
  const I = (a, x, y, w, r = 0) => ({ a, x, y, w, r });
  const groups = () => mobile.matches ? [
    { sec: ".cash-hero", side: "l", x: -16, y: 168, items: [I("chip", 0, 0, 64, -18)] },
    { sec: ".cash-hero", side: "r", x: -12, y: 164, items: [I("gem", 0, 0, 62, 14)] },
    { sec: "#plans", side: "r", x: -10, y: -18, ay: 1, items: [I("coin", 0, 0, 70, 12), I("die", 52, 16, 58, -10)] },
    { sec: ".price-gets", side: "l", x: -12, y: 28, items: [I("teal", 0, 0, 68, -14)] },
  ] : [
    { sec: ".cash-hero", side: "l", x: -6, y: -128, ay: 1, items: [I("teal", 0, 8, 108, -22), I("chip", 78, 0, 124, 12)] },
    { sec: ".cash-hero", side: "r", x: -4, y: -124, ay: 1, items: [I("coin", 0, 0, 118, -14), I("gem", 92, 6, 102, 16)] },
    { sec: "#plans", side: "l", x: -8, y: 42, items: [I("coin", 0, 0, 112, -16), I("gem", 82, 36, 92, 12)] },
    { sec: "#plans", side: "r", x: -6, y: -28, ay: 1, items: [I("die", 0, 0, 108, -12), I("purple", 84, 10, 96, 18)] },
    { sec: ".price-gets", side: "l", x: -10, y: 56, items: [I("chip", 0, 0, 116, 14)] },
    { sec: ".price-gets", side: "r", x: 8, y: -24, ay: 1, items: [I("gem", 0, 0, 104, -16), I("coin", 78, 22, 90, 12)] },
  ];
  const build = () => {
    document.querySelectorAll(".scatter-layer").forEach((e) => e.remove());
    const layers = {};
    groups().forEach((g) => {
      const sec = document.querySelector(g.sec);
      if (!sec) return;
      const key = g.sec;
      if (!layers[key]) {
        const l = document.createElement("div");
        l.className = "scatter-layer scatter-front";
        l.setAttribute("aria-hidden", "true");
        sec.appendChild(l);
        layers[key] = l;
      }
      const scale = mobile.matches ? Math.min(1, document.documentElement.clientWidth / 390) : Math.min(1, Math.max(0.65, document.documentElement.clientWidth / 1440));
      g.items.forEach((it) => {
        const el = document.createElement("div");
        el.className = "sc-item sc-rest";
        const img = document.createElement("img");
        img.src = "/marketing/decor/" + art[it.a] + ".webp";
        img.alt = "";
        img.draggable = false;
        img.loading = g.sec === ".cash-hero" ? "eager" : "lazy";
        const sh = document.createElement("i");
        sh.className = "sc-shadow";
        el.appendChild(sh);
        el.appendChild(img);
        img.style.setProperty("--r", it.r + "deg");
        const w = it.w * scale;
        el.style.width = w.toFixed(1) + "px";
        const sr = sec.getBoundingClientRect();
        const left = g.side === "l" ? (g.x + it.x) * scale : sr.width - (g.x + it.x + it.w) * scale;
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
  const plans = document.querySelector("#plans");
  if (!plans || matchMedia("(max-width:1100px)").matches) return;
  const spots = [
    { cls: "price-cast price-cast-l", src: "/marketing/characters/auctioneer.webp" },
    { cls: "price-cast price-cast-r", src: "/marketing/characters/dickie.webp" },
  ];
  spots.forEach((spot) => {
    const el = document.createElement("div");
    el.className = spot.cls;
    el.setAttribute("aria-hidden", "true");
    const img = document.createElement("img");
    img.src = spot.src;
    img.alt = "";
    img.width = 420;
    img.height = 420;
    el.appendChild(img);
    plans.appendChild(el);
  });
}

function neonDividers() {
  const colors = ["#ffda35", "#ff2fbd", "#16efdd"];
  ["#plans", ".price-gets"].forEach((sel, i) => {
    const sec = document.querySelector(sel);
    if (!sec) return;
    const el = document.createElement("div");
    el.className = "neon-divider nd-10 nd-top nd-unsplit";
    el.setAttribute("aria-hidden", "true");
    const color = colors[i];
    el.innerHTML = `<div class="nd-travel" style="--nd:${color}"><i class="nd-tube" style="--nd:${color}"></i><div class="nd-travel-light"><i class="nd-tube nd-bright" style="--nd:${color}"></i></div></div>`;
    sec.prepend(el);
  });
  const gets = document.querySelector(".price-gets");
  if (gets) {
    const el = document.createElement("div");
    el.className = "neon-divider nd-10 nd-bottom";
    el.setAttribute("aria-hidden", "true");
    const color = colors[2];
    el.innerHTML = `<div class="nd-travel" style="--nd:${color}"><i class="nd-tube" style="--nd:${color}"></i><div class="nd-travel-light"><i class="nd-tube nd-bright" style="--nd:${color}"></i></div></div>`;
    gets.appendChild(el);
  }
}

marquee();
scatter();
characters();
neonDividers();
mountChrome();
if (reduced()) document.documentElement.classList.add("reduced-motion");
