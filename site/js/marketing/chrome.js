import { GAME_COUNT } from "./catalog.js";

const PLAY = "/app";
const APPLE = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M16.37 12.78c-.03-2.6 2.12-3.85 2.22-3.91-1.21-1.77-3.09-2.01-3.76-2.04-1.6-.16-3.12.94-3.93.94-.81 0-2.06-.92-3.39-.89-1.74.03-3.35 1.01-4.25 2.57-1.81 3.14-.46 7.79 1.3 10.34.86 1.25 1.89 2.65 3.24 2.6 1.3-.05 1.79-.84 3.36-.84 1.57 0 2.01.84 3.39.81 1.4-.02 2.29-1.27 3.14-2.53.99-1.45 1.4-2.85 1.42-2.92-.03-.01-2.72-1.04-2.74-4.13zM13.8 5.2c.72-.87 1.2-2.08 1.07-3.28-1.03.04-2.28.69-3.02 1.55-.66.77-1.24 2-1.09 3.18 1.15.09 2.32-.58 3.04-1.45z"/></svg>';
const PLAYSTORE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#00d2ff" d="M3.6 2.3c-.3.3-.5.8-.5 1.4v16.6c0 .6.2 1.1.5 1.4l.1.1 9.3-9.3v-.2L3.7 2.2l-.1.1z"/><path fill="#00f076" d="M16.1 15.6l-3.1-3.1v-.2l3.1-3.1.1.1 3.7 2.1c1 .6 1 1.5 0 2.1l-3.8 2.1z"/><path fill="#ffce00" d="M16.2 15.5L13 12.3 3.6 21.7c.3.4.9.4 1.6 0l11-6.2"/><path fill="#ff3a44" d="M16.2 9.3l-11-6.2c-.7-.4-1.3-.3-1.6 0L13 12.4l3.2-3.1z"/></svg>';

export const playHref = PLAY;

export function storeBadges() {
  return `<div class="stores">
   <span class="store" aria-label="Download on the App Store, coming soon">${APPLE}<span><small>Download on the</small><b>App Store</b></span><span class="soon">Coming soon</span></span>
   <span class="store" aria-label="Get it on Google Play, coming soon">${PLAYSTORE}<span><small>GET IT ON</small><b>Google Play</b></span><span class="soon">Coming soon</span></span>
  </div>`;
}

export function footerHTML() {
  return `<footer class="foot"><div class="wrap">
   <div class="cols">
    <div><a class="l2" href="/" aria-label="The Games Room"><span class="the">the</span><span class="gr">GAMES ROOM</span></a>
     <p class="about">${GAME_COUNT} trivia, board, card and dice games for your TV, with everyone’s phone as the controller. Play money only. Ages 13 and over.</p>
     <p class="footer-apps">App Store and Google Play apps coming soon. Until then, the first hour is free in any browser.</p></div>
    <div><h4>Play</h4><ul><li><a href="${PLAY}">Play now in your browser</a></li><li><a href="/#games">All ${GAME_COUNT} games</a></li><li><a href="/pricing">Pricing</a></li><li><a href="/#how">How it works</a></li><li><a href="/games/rich-pickings">Rich Pickings</a></li><li><a href="/login?next=/app">Log in</a></li></ul></div>
    <div><h4>Help</h4><ul><li><a href="/support">Support &amp; contact</a></li><li><a href="/delete-account">Delete your account</a></li><li><a href="/community-guidelines">Community guidelines</a></li><li><a href="/responsible-play">Age rating &amp; responsible play</a></li></ul></div>
    <div><h4>Legal</h4><ul><li><a href="/privacy">Privacy policy</a></li><li><a href="/terms">Terms of use</a></li><li><a href="/cookies">Cookies &amp; device storage</a></li></ul></div>
   </div>
   <div class="legal"><div class="badges18"><span class="pill13">13+</span><span>Ages 13 and over · Coins and chips are play money with no cash value · Nothing here is real gambling</span></div>
   <div>© 2026 Pursuit Media Pty Ltd · ABN 29 632 786 951 · Tasmania, Australia</div></div>
  </div></footer>`;
}

export function mountChrome() {
  document.querySelectorAll(".hero.velvet").forEach((hero) => {
    if (hero.querySelector(":scope > .hero-curtain-shade")) return;
    const shade = document.createElement("div");
    shade.className = "hero-curtain-shade";
    shade.setAttribute("aria-hidden", "true");
    hero.prepend(shade);
  });
  document.querySelectorAll("[data-stores]").forEach((e) => { e.innerHTML = storeBadges(); });
  document.querySelectorAll("[data-footer]").forEach((e) => { e.outerHTML = footerHTML(); });
  const hdr = document.querySelector("header.top");
  if (hdr) {
    const onScroll = () => hdr.classList.toggle("scrolled", window.scrollY > 24);
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
  }
  const bar = document.querySelector(".mobilebar");
  const hero = document.querySelector("[data-hero-play]");
  if (hero && bar && "IntersectionObserver" in window) {
    new IntersectionObserver(([en]) => {
      bar.classList.toggle("away", en.isIntersecting);
    }).observe(hero);
  }
}

export function d1(label, href, extra = "") {
  const play = extra.includes("btn-play");
  return `<a class="btn d1 ${extra}" href="${href}"><span class="d1-shape" aria-hidden="true"><span class="d1-inner"></span></span>${play ? '<span class="d1-icon" aria-hidden="true"><svg viewBox="0 0 14 16"><path d="M1 1L13 8L1 15Z"/></svg></span>' : ""}<span class="d1-label">${label}</span></a>`;
}
