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
  return ["2", "3", "4", "5", "6", "7"].includes(v) ? v : "1";
}

const PLAYSHOT = "/marketing/shots/sound-check";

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
    <a class="${v === "4" ? "on" : ""}" href="?v=4">4 Living room</a>
    <a class="${v === "5" ? "on" : ""}" href="?v=5">5 Play-by-play</a>
    <a class="${v === "6" ? "on" : ""}" href="?v=6">6 Box</a>
    <a class="${v === "7" ? "on" : ""}" href="?v=7">7 Host</a>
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

function living(game) {
  return `<section class="pc-room" id="top"><div class="wrap">
    <p class="eyebrow">Living room · Multiplayer · 1–8 players</p>
    <h1>The TV holds the question. Your phone holds the answer.</h1>
    <p class="lead">Sound Check goes up on the big screen. Everyone answers from their own phone.</p>
    <div class="pc-lounge">
      <div class="pc-tvset"><img src="${PLAYSHOT}/tv-singer.webp" alt="Sound Check question on the TV"></div>
      <div class="pc-hands">
        <figure class="pc-hand h1"><img src="${PLAYSHOT}/phone-ann-live.webp" alt="Ann answering on her phone"><figcaption>Ann</figcaption></figure>
        <figure class="pc-hand h2"><img src="${PLAYSHOT}/phone-bea-live.webp" alt="Bea answering on her phone"><figcaption>Bea</figcaption></figure>
        <figure class="pc-hand h3"><img src="${PLAYSHOT}/phone-cal-live.webp" alt="Cal answering on his phone"><figcaption>Cal</figcaption></figure>
      </div>
      <div class="pc-sofa" aria-hidden="true"></div>
    </div>
    <div class="cta">${play(game)}</div>
  </div></section>
  <section class="pc-band"><div class="wrap pc-room-facts">
    <div class="fact"><b>1–8 players</b><span>Friends join with the room code or QR code on the TV.</span></div>
    <div class="fact"><b>Three candles</b><span>A wrong answer, and the Phantom blows one out.</span></div>
    <div class="fact"><b>Last candle wins</b><span>Have the last candle burning.</span></div>
  </div></section>
  <section class="final"><h2>Hand everyone a phone.</h2>${play(game)}</section>`;
}

function playByPlay(game) {
  const steps = [
    ["The song plays", "Act One is music trivia. The question is on the TV, and every phone gets the same four answers.", `${PLAYSHOT}/tv-singer.webp`, "TV question"],
    ["The phones answer", "Every phone gets the same four answers. A wrong answer, or none, and the Phantom takes a candle.", `${PLAYSHOT}/phone-cal-live.webp`, "Phone answers"],
    ["A candle goes out", "A wrong answer, or none, and the Phantom blows out one of Cal's candles.", `${PLAYSHOT}/tv-candle-out.webp`, "A candle goes out"],
    ["Cal is a ghost", "Three misses and the candles are gone. Cal is a ghost, and still in the game.", `${PLAYSHOT}/tv-ghost.webp`, "Lights out"],
    ["Revenge", "A ghost who gets one right picks a victim. Cal haunts Ann.", `${PLAYSHOT}/tv-haunt.webp`, "Cal haunts Ann"],
    ["The bow", "The last candle burning wins. If several players make it to the final curtain, points decide it.", `${PLAYSHOT}/tv-bow.webp`, "Cal takes the bow"],
  ];
  return `<section class="pc-story-hero" id="top"><div class="wrap">
    <p class="eyebrow">One round · Play-by-play</p>
    <h1>Watch a night go wrong, then worse.</h1>
    <p class="lead">A real Sound Check round, from the first question to the final curtain.</p>
    <div class="cta">${play(game)}</div>
  </div></section>
  <section class="pc-story">${steps.map((s, i) => `<article class="pc-beat">
    <div class="wrap pc-beat-grid">
      <div><p class="eyebrow">Step ${i + 1}</p><h2>${s[0]}</h2><p class="sub">${s[1]}</p>${i === 2 || i === 5 ? `<div class="cta left">${play(game, "btn-play btn-lg")}</div>` : ""}</div>
      <figure class="${s[2].includes("/phone-") ? "pc-phone-shot" : "pc-tv-shot"}"><img src="${s[2]}" alt="${s[3]}"></figure>
    </div>
  </article>`).join("")}</section>
  <section class="final"><h2>Your turn to miss one.</h2>${play(game)}</section>`;
}

function boxed(game) {
  return `<section class="pc-boxpage" id="top"><div class="wrap pc-box-grid">
    <article class="pc-gamebox">
      <div class="pc-box-front">
        <img class="pc-logo" src="${game.logo}" alt="Sound Check logo">
        <img class="pc-box-shot" src="${PLAYSHOT}/tv-singer.webp" alt="Sound Check on the TV">
        <p>A music quiz at the opera</p>
      </div>
      <aside class="pc-box-side">
        <div><b>1–8</b><span>players</span></div>
        <div><b>3</b><span>acts</span></div>
        <div><b>15</b><span>questions</span></div>
        <div><b>13+</b><span>ages</span></div>
      </aside>
    </article>
    <div>
      <p class="eyebrow">Party game</p>
      <h1>Sound Check</h1>
      <p class="lead">Keep your candles lit before the Phantom blows them out. Multiplayer, on the TV, with every phone as a controller.</p>
      <div class="cta left">${play(game)}</div>
    </div>
  </div></section>
  <section class="pc-band"><div class="wrap">
    <p class="eyebrow">What's in the box</p>
    <h2>Everything a haunted quiz needs</h2>
    <div class="pc-box-bits">
      <div class="fact"><b>Three acts</b><span>Music trivia, name the decade, then who's that, with a new clue every 8 seconds.</span></div>
      <div class="fact"><b>The Phantom</b><span>He hosts the opera house and blows out a candle for every wrong answer.</span></div>
      <div class="fact"><b>Three candles each</b><span>Three right in a row lights one again. So does the start of a new act.</span></div>
      <div class="fact"><b>Ghosts</b><span>Lose all three candles and you haunt someone else. Take their last candle and you're back.</span></div>
    </div>
    <div class="cta">${play(game)}</div>
  </div></section>
  <section class="final"><h2>Open the box.</h2>${play(game)}</section>`;
}

function hostPage(game, cast) {
  return `<section class="pc-hostpage" id="top"><div class="wrap pc-host-grid">
    <figure class="pc-host-figure">
      <img src="/marketing/characters/${cast.id}.webp" alt="${cast.name}">
      <figcaption>${cast.name}</figcaption>
    </figure>
    <div class="pc-bubbles">
      <h1>The Phantom presents Sound Check</h1>
      <p class="pc-bubble">Welcome to my opera house. I am the Phantom, and I do like a quiet audience.</p>
      <p class="pc-bubble">Everyone gets a box and three candles. Miss a question, and I blow one out.</p>
      <p class="pc-bubble">Lose all three and you're a ghost. Get the next one right, and you may blow out somebody else's candle. How generous of me.</p>
      <div class="cta left">${play(game)}</div>
    </div>
  </div></section>
  <section class="pc-band"><div class="wrap pc-host-play">
    <figure class="pc-tv-shot"><img src="${PLAYSHOT}/tv-ghost.webp" alt="The Phantom after a player becomes a ghost"></figure>
    <figure class="pc-phone-shot"><img src="${PLAYSHOT}/phone-cal-ghost.webp" alt="A phone showing Lights out"></figure>
    <div>
      <p class="eyebrow">From a real round</p>
      <h2>Cal ran out of candles.</h2>
      <p class="sub">The TV shows the opera house. The phone shows what just happened to you. Multiplayer, 1–8 players.</p>
      <div class="cta left">${play(game, "btn-play btn-lg")}</div>
    </div>
  </div></section>
  <section class="final"><h2>The Phantom is waiting.</h2>${play(game)}</section>`;
}

const game = byId(document.body.dataset.game) || byId("sound-check");
const cast = CAST[game.id] || FALLBACK_CAST;
const pitch = pitchFor(game);
const v = version();
const titles = { 2: "Playbill", 3: "Feature", 4: "Living room", 5: "Play-by-play", 6: "Box", 7: "Host" };
document.body.dataset.concept = v;
document.title = `${game.name} · ${titles[v] || "Trailer"} · The Games Room`;
const pages = { 2: () => playbill(game, cast, pitch), 3: () => feature(game, cast, pitch), 4: () => living(game), 5: () => playByPlay(game), 6: () => boxed(game), 7: () => hostPage(game, cast) };
const root = document.getElementById("concept-root");
root.innerHTML = switcher(v) + (pages[v] ? pages[v]() : trailer(game, cast, pitch));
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
