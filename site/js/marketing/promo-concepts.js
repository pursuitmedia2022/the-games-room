import { mountChrome, d1 } from "./chrome.js";
import { GAMES, CATS, byId } from "./catalog.js";

const CAST = {
  "sound-check": { id: "phantom", name: "The Phantom" },
  "rich-pickings": { id: "dickie", name: "Dickie Velour" },
  "one-take": { id: "nana", name: "MC Nana" },
  timeline: { id: "wizzo", name: "Wizzo the Unwise" },
  "odd-one-out": { id: "alien", name: "The Alien" },
  "last-million": { id: "tiffany", name: "Tiffany Trustfund" },
  "uphill-battle": { id: "fox", name: "The Fox" },
  "sum-of-the-gods": { id: "zeus", name: "Zeus" },
  capitalism: { id: "tiffany", name: "Tiffany Trustfund" },
  "take-me-to-your-letter": { id: "alien", name: "The Alien" },
  chickens: { id: "fox", name: "The Fox" },
  "double-bill": { id: "fox", name: "The Fox" },
  chess: { id: "dickie", name: "Dickie Velour" },
  broadside: { id: "auctioneer", name: "The Auctioneer" },
  spectrum: { id: "wizzo", name: "Wizzo the Unwise" },
  "five-dice": { id: "auctioneer", name: "The Auctioneer" },
  "inside-job": { id: "dickie", name: "Dickie Velour" },
  wordsmith: { id: "wizzo", name: "Wizzo the Unwise" },
  "doodle-duel": { id: "nana", name: "MC Nana" },
  phony: { id: "phantom", name: "The Phantom" },
  "final-reel": { id: "auctioneer", name: "The Auctioneer" },
  outrank: { id: "lastcard", name: "The Baron" },
  "greedy-guts": { id: "lastcard", name: "The Baron" },
  "last-card": { id: "lastcard", name: "The Baron" },
  "mines-bigger": { id: "zeus", name: "Zeus" },
};

const PITCH = {
  "sound-check": {
    hook: "Lose your candles. Become a ghost.",
    shout: "The room goes quiet for the song. Then someone misses it, a candle dies, and the sofa starts shouting.",
    twist: "Blow out the last candle and you are a ghost. Get the next one right and you haunt somebody else.",
    night: "Put the opera house on the TV. Everyone keeps their own candles on a phone, and the whole room hears every right answer.",
    quote: "Keep every candle burning. Miss a note, and I blow one out.",
  },
  "rich-pickings": {
    hook: "Buzz first. Take the money.",
    shout: "A square lights up, three people shout the answer, and only the first buzz gets to speak.",
    twist: "Get it wrong and the money goes. Then comes one last bet, and the richest player wins.",
    night: "The board lives on the TV. Every phone is a buzzer, so nobody has to lean over the coffee table.",
    quote: "Here we go. It’s not my money, so be brave.",
  },
  "one-take": {
    hook: "One wrong answer. Through the floor.",
    shout: "The question lands, someone guesses too fast, and the trapdoor opens under them.",
    twist: "Fallen players stay in the show. They throw tomatoes and blur a rival’s answers.",
    night: "It plays like live TV. The stage is on the big screen, and every phone is a contestant podium.",
    quote: "One wrong answer and the trapdoor opens. Stay standing.",
  },
};

const FALLBACK_CAST = { id: "dickie", name: "Dickie Velour" };

function pitchFor(game) {
  return PITCH[game.id] || {
    hook: game.goal.replace(/\.$/, "") + ".",
    shout: game.blurb,
    twist: game.tips[0] || game.about,
    night: "The game fills the TV. Everyone else plays from their own phone, in the room or online.",
    quote: game.blurb,
  };
}

function version() {
  const v = new URLSearchParams(location.search).get("v");
  return v === "2" || v === "3" ? v : "1";
}

function shotFor(game) {
  return game.shot || game.logo;
}

function related(game) {
  const same = GAMES.filter((g) => g.cat === game.cat && g.id !== game.id);
  return (same.length ? same : GAMES.filter((g) => g.id !== game.id)).slice(0, 4);
}

function play(game, extra = "btn-play btn-xl") {
  return d1(`Play ${game.name}`, `/app#/${game.id}`, extra);
}

function switcher(v) {
  return `<nav class="pc-switch" aria-label="Concept versions">
    <a class="${v === "1" ? "on" : ""}" href="?v=1">1 Trailer</a>
    <a class="${v === "2" ? "on" : ""}" href="?v=2">2 Playbill</a>
    <a class="${v === "3" ? "on" : ""}" href="?v=3">3 Feature</a>
  </nav>`;
}

function proof() {
  return `<ul class="pc-proof">
    <li>Made for the living-room TV</li>
    <li>Every game is multiplayer</li>
    <li>Guests join with a QR code</li>
    <li>Free in the browser</li>
    <li>Play money only</li>
  </ul>`;
}

function more(game) {
  return `<section class="pc-more"><div class="wrap">
    <p class="eyebrow">Keep the night going</p>
    <h2>More games like this</h2>
    <div class="pc-more-row">${related(game).map((g) => `<a href="/games/${g.id}"><span><img src="${g.logo}" alt="${g.name} logo"></span><b>${g.name}</b><em>${g.kind}</em></a>`).join("")}</div>
  </div></section>`;
}

function treasure() {
  return `<div class="pc-treasure" aria-hidden="true">
    <img class="t1" src="/marketing/decor/accent-poker-chip.webp" alt="">
    <img class="t2" src="/marketing/decor/accent-gold-coin.webp" alt="">
    <img class="t3" src="/marketing/decor/accent-emerald-gem.webp" alt="">
    <img class="t4" src="/marketing/decor/single/die-red.webp" alt="">
  </div>`;
}

function candles() {
  return `<div class="pc-candles" aria-hidden="true">
    <img src="/brand/ends/sound-check-3.webp" alt="">
    <img src="/brand/ends/sound-check-0.webp" alt="">
  </div>`;
}

function trailer(game, cast, pitch) {
  const shot = shotFor(game);
  return `<section class="hero velvet pc-trailer" id="top">
    ${treasure()}
    <div class="pc-trailer-stage">
      <img class="pc-ken" src="${shot}" alt="${game.name} on the big screen">
      <div class="pc-trailer-copy wrap">
        <img class="pc-logo" src="${game.logo}" alt="${game.name} logo">
        <h1>${pitch.hook}</h1>
        <p>${pitch.shout}</p>
        <div class="cta">${play(game)}${d1("See the twist", "#twist", "btn-ghost btn-lg")}</div>
        <p class="micro">Phones are the controllers · Play money only · Ages 13+</p>
      </div>
    </div>
  </section>
  <section class="pc-band" id="twist"><div class="wrap pc-split">
    <div>
      <p class="eyebrow">The shout</p>
      <h2>${pitch.twist}</h2>
      <p class="sub">${game.about}</p>
      <div class="cta left">${play(game, "btn-play btn-lg")}</div>
    </div>
    <figure class="pc-frame"><img src="${shot}" alt="${game.name} gameplay"></figure>
  </div></section>
  <section class="pc-band alt"><div class="wrap pc-split reverse">
    <figure class="pc-cast-card">
      <img src="/marketing/characters/${cast.id}.webp" alt="${cast.name}">
      <blockquote>“${pitch.quote}”<cite>${cast.name}</cite></blockquote>
    </figure>
    <div>
      <p class="eyebrow">Friday night</p>
      <h2>The TV holds the room. The phones keep the secrets.</h2>
      <p class="sub">${pitch.night}</p>
      ${proof()}
    </div>
  </div></section>
  ${game.id === "sound-check" ? `<section class="pc-band"><div class="wrap pc-candle-row">${candles()}<div><p class="eyebrow">Three candles</p><h2>Miss a note and the Phantom takes one.</h2><p class="sub">Three right answers in a row light a candle again. So does the start of a new act. Have the last candle burning.</p><div class="cta left">${play(game, "btn-play btn-lg")}</div></div></div></section>` : ""}
  ${more(game)}
  <section class="final"><img class="sign" src="/marketing/brand/sign.webp" alt=""><h2>${pitch.hook}</h2><p class="sub" style="margin:0 auto 28px">Put ${game.name} on the big screen and hand everyone a phone.</p>${play(game)}</section>`;
}

function playbill(game, cast, pitch) {
  const shot = shotFor(game);
  return `<section class="hero velvet pc-bill" id="top">
    ${treasure()}
    <div class="wrap">
      <article class="pc-poster">
        <p class="pc-kicker">Tonight at the Games Room</p>
        <img class="pc-logo" src="${game.logo}" alt="${game.name} logo">
        <h1>${pitch.hook}</h1>
        <p class="pc-bill-line">${CATS[game.cat]} · ${game.kind} · ${game.players} · Multiplayer</p>
        <div class="pc-bill-stage">
          <img class="pc-star" src="/marketing/characters/${cast.id}.webp" alt="${cast.name}">
          <figure class="pc-frame"><img src="${shot}" alt="${game.name} on the big screen"></figure>
        </div>
        <p class="pc-starring">Starring ${cast.name}</p>
        <blockquote>“${pitch.quote}”</blockquote>
        <div class="cta">${play(game)}${d1("Read the bill", "#bill", "btn-ghost btn-lg")}</div>
      </article>
    </div>
  </section>
  <section class="pc-band" id="bill"><div class="wrap pc-programme">
    <div>
      <p class="eyebrow">The evening</p>
      <h2>${pitch.shout}</h2>
      <ol>
        <li><b>House lights down.</b> ${game.name} opens on the TV with a room code.</li>
        <li><b>Everyone takes a seat.</b> Phones join by QR code. No app for guests.</li>
        <li><b>The twist.</b> ${pitch.twist}</li>
      </ol>
      <div class="cta left">${play(game, "btn-play btn-lg")}</div>
    </div>
    <aside>
      <p class="eyebrow">Why this room</p>
      <p class="sub">${pitch.night}</p>
      ${proof()}
      ${game.id === "sound-check" ? candles() : ""}
    </aside>
  </div></section>
  ${more(game)}
  <section class="final"><p class="eyebrow">Curtain up</p><h2>Take your seat.</h2><p class="sub" style="margin:0 auto 28px">${pitch.hook}</p>${play(game)}</section>`;
}

function feature(game, cast, pitch) {
  const shot = shotFor(game);
  const tiles = [
    { src: shot, label: "On the TV" },
    { src: game.logo, label: game.name },
    { src: `/marketing/characters/${cast.id}.webp`, label: cast.name },
  ];
  if (game.id === "sound-check") tiles.push({ src: "/brand/ends/sound-check-3.webp", label: "Three candles" });
  return `<section class="hero velvet pc-store" id="top">
    ${treasure()}
    <div class="wrap pc-store-top">
      <img class="pc-appicon" src="${game.logo}" alt="${game.name} logo">
      <div>
        <p class="eyebrow">${CATS[game.cat]} · Multiplayer</p>
        <h1>${pitch.hook}</h1>
        <p class="lead">${pitch.shout}</p>
        <div class="cta left">${play(game)}${d1("How a night goes", "#night", "btn-ghost btn-lg")}</div>
        <p class="micro">No guest app · Play money only · Ages 13+</p>
      </div>
    </div>
    <div class="pc-reel" aria-label="${game.name} pictures">
      ${tiles.map((t) => `<figure><img src="${t.src}" alt="${t.label}"><figcaption>${t.label}</figcaption></figure>`).join("")}
    </div>
  </section>
  <section class="pc-band" id="night"><div class="wrap">
    ${proof()}
    <div class="pc-feature-grid">
      <article><span>01</span><h2>The shout</h2><p>${pitch.shout}</p></article>
      <article><span>02</span><h2>The twist</h2><p>${pitch.twist}</p></article>
      <article><span>03</span><h2>The room</h2><p>${pitch.night}</p></article>
    </div>
    <div class="cta">${play(game)}</div>
  </div></section>
  <section class="pc-band alt"><div class="wrap pc-split">
    <figure class="pc-frame pc-motion"><img src="${shot}" alt="${game.name} gameplay"></figure>
    <div>
      <p class="eyebrow">${cast.name}</p>
      <h2>“${pitch.quote}”</h2>
      <p class="sub">${game.about}</p>
      <div class="cta left">${play(game, "btn-play btn-lg")}</div>
    </div>
  </div></section>
  ${more(game)}
  <section class="final"><h2>Ready when the room is.</h2><p class="sub" style="margin:0 auto 28px">${pitch.hook}</p>${play(game)}</section>`;
}

const game = byId(document.body.dataset.game) || byId("sound-check");
const cast = CAST[game.id] || FALLBACK_CAST;
const pitch = pitchFor(game);
const v = version();
document.body.dataset.concept = v;
document.title = `${game.name} · ${v === "2" ? "Playbill" : v === "3" ? "Feature" : "Trailer"} · The Games Room`;
const root = document.getElementById("concept-root");
root.innerHTML = switcher(v) + (v === "2" ? playbill(game, cast, pitch) : v === "3" ? feature(game, cast, pitch) : trailer(game, cast, pitch));
mountChrome();

if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
  const reel = document.querySelector(".pc-reel");
  if (reel) {
    let dir = 1;
    setInterval(() => {
      if (reel.scrollLeft + reel.clientWidth >= reel.scrollWidth - 8) dir = -1;
      if (reel.scrollLeft <= 0) dir = 1;
      reel.scrollBy({ left: dir * 220, behavior: "smooth" });
    }, 2800);
  }
}
