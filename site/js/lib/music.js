// Background music for a game (Kevin 2026-12-07: Capitalism plays "Smug Lounge", and each event page has its own
// tune). Smug Lounge is an original piece made in code (games-room/capitalism/music/src in project files,
// MIT-licensed FluidR3 soundfont); the rest were made with ElevenLabs on a paid plan. All are safe to ship. Quiet, loop with no gap, follow the mute button,
// and stop when the game is left.
//   const stop = musicStart("capitalism"); ... stop();   the game's main loop
//   const done = pageMusic("haven"); ... done();         a page's own tune: the main loop drops back while it plays
import { audioOut, soundOn } from "./fx.js";
import { unpack } from "./samples.js";

// Kevin 2026-12-07: 5% quieter (.55 -> .52, pages .6 -> .57); 2026-12-08: another 10% (Smug Lounge .47, pages .51)
// len = the exact loop length in seconds (beats * 60 / bpm), so encoder padding never adds a gap
const T = (file, beats, bpm, vol = .51) => ({ file: "audio/" + file, len: beats * 60 / bpm, vol });
// Kevin 2026-12-24 picked new tunes for everything but Smug Lounge (made with ElevenLabs, looped by tools/sounds/build.py,
// each at the loudness of the tune it replaced). N = one of those: the exact loop length in seconds.
const N = (file, len, vol = .51) => ({ file: "audio/n-" + file, len, vol });
const TRACKS = {
  // Kevin 2026-12-09: Smug Lounge also plays under the menus and lobbies, and both a little quieter (.47 -> .40), then again (.33), and again (.26), then halved (.13): Kevin heard no change from the small steps
  menu: T("capitalism-smug-lounge", 64, 112, .13),
  // Last Card (Kevin 2026-12-25): "Brand New Cape" is sung once on the start screen, then "Funky Felony" loops under the game
  brandnewcape: N("brandnewcape", 33.71939, .26), lastcard: N("felony", 22.84685, .13),
  // Spectrum (Kevin 2026-12-25): "Splash!" is sung once on the start screen, then "Paint Drip Funk" loops under the game
  splash: N("splash", 44.69785, .26), spectrum: N("paintdrip", 36.71333, .13),
  splashcut: N("splashcut", 30, .26), // Splash! cut to 30 seconds for the intro film (lib/spfilm.js)
  paintthetown: N("paintthetown", 25.5, .26), // the end of Splash! with effects, for the winner's film (lib/spwinfilm.js)
  // Broadside (Kevin 2026-12-25): "Pirates against the British" is sung on the start screen, and its chorus is the song video's; "Battle stations" loops under the battle
  bsduel: N("bsduel", 53.47844, .26), bschorus: N("bschorus", 21.49435, .26), broadside: N("battlestations", 52.78485, .13),
  // Motive (Kevin 2026-12-25): "It Wasn't Me" is sung once on the start screen, then "Tango for a Suspect" loops under the case
  motivesong: N("itwasntme", 47.6, .26), motivefilm: N("motivefilm", 53, .26), cellblock: N("cellblock", 31.6, .26), motive: N("suspecttango", 71.08331, .13),
  // Inside Job (Kevin 2026-12-25): "Rat in the Family" is sung on the start screen; "Tiptoe" loops under the game
  tabledance: N("tabledance", 32.2, .26), /* the winner's film, lib/ijwinfilm.js */ ratfamily: N("ratfamily", 48.43093, .26), insidejob: N("tiptoe", 59.97805, .13),
  // One Take: Live at Eight (Kevin 2026-12-25): the big band theme is sung on the start screen, then the studio house band loops under the show
  liveateight: N("liveateight", 44.23478, .26), houseband: N("houseband", 36.92145, .13),
  trapdoorboogie: N("trapdoorboogie", 22.6, .26), // and to 23 seconds for the winner's film (lib/laewin.js)
  liveateightcut: N("liveateightcut", 34.63478, .26), // the theme cut to 34 seconds for the intro film (lib/laefilm.js)
  // Outrank: The Empty Throne (2026-12-25): the song about King Gerald's grape is the intro film's and, after that, the start screen's; "Creeping About" loops under the game
  outranksong: N("emptythrone", 30.8, .26), dungeonparty: N("dungeonparty", 31, .26), /* the winner's film, lib/orwinfilm.js */ outrank: N("creepingabout", 64.62073, .13),
  // Final Reel (Kevin 2026-12-25): "In a World", the overblown movie trailer, plays once on the start screen, then "Studio Tour" loops under the game
  inaworld: N("inaworld", 64.83234, .26), giantwinner: N("giantwinner", 28.8, .26), /* the winner's film, lib/reelwinfilm.js */ finalreel: N("studiotour", 68.59624, .13),
  // Timeline: Stuck in the Past (Kevin 2026-12-25): the disco song "Back to Today" is sung once on the start screen, then "Inside the Clock" loops under the game
  backtotoday: N("backtotoday", 53.71637, .26), timeline: N("insidetheclock", 48.19152, .13),
  backtotodaycut: N("backtotodaycut", 37.98324, .26), // the song cut to 38 seconds for the intro film (lib/tlfilm.js)
  timelinehome: N("timelinehome", 17.4, .26), // the homecoming at the end: the last of the song, then the sound effects (HOME_FILM in lib/tlfilm.js)
  // Lie Detector: The Truth Machine (Kevin 2026-12-25): "Here Comes the Gunge" is sung once on the start screen, then "Bubble and Tick" loops under the game
  gungesong: N("gunge", 33.22431, .26), professorsturn: N("professorsturn", 26.77, .26), liedetector: N("bubbleandtick", 64.60667, .13),
  // Sound Check: The Phantom's Last Act (Kevin 2026-12-25: "phantom of the opera intro... theme song explaining the game"): the song of the intro film (lib/opfilm.js)
  // It is also sung on later start screens and the end page. "Phantom Funk" loops under the game.
  phantomsong: N("phantomsong", 47.35420, .26), chandelierswing: N("chandelierswing", 20.7, .26), soundcheck: N("phantomfunk", 64.59823, .13),
  // Full House (Kevin 2026-12-25): the 1960s girl group song "One Number Away" is sung once on the start screen, then "Late Session" loops under the game
  onenumberaway: N("onenumberaway", 25.16689, .26), topofthespins: N("topofthespins", 26.8, .26), fullhouse: N("latesession", 59.99537, .13),
  // Take Your Pick: The Tower (Kevin 2026-12-25): the soul song "Up, Up, Up" is sung once on the start screen, then "Backstage Pass" loops under the game
  upupup: N("upupup", 32.4359, .26), crowdsurf: N("crowdsurf", 21.7, .26), takeyourpick: N("backstagepass", 79.98893, .13),
  // Close Call: The Human Cannonballs (Kevin 2026-12-25): the waltz "Light the Fuse" is sung once on the start screen, then "Night on the Trapeze" loops under the game
  lightthefuse: N("lightthefuse", 22.57034, .26), nameinlights: N("nameinlights", 24.7, .26), starwanted: N("starwanted", 40.4, .26), cannonballs: N("trapeze", 57.11243, .13),
  // Double Bill: The Golden Popcorn (Kevin 2026-12-25): the adventure film march "Gerald's Gold" plays once on the start screen, then "Jungle Tiptoe" loops under the game
  geraldsgold: N("geraldsgold", 31.20098, .26), doublebill: N("jungletiptoe", 71.53039, .13),
  // Odd One Out: Odd One Overboard (Kevin 2026-12-25): the sea shanty "Chuck It Over the Side" is sung once on the start screen, then "Light Breeze" loops under the game
  cheapesttour: N("cheapesttour", 46.29998, .26), overthesidesong: N("overtheside", 22.34302, .26), balloonconga: N("balloonconga", 22.3, .26), oddoneout: N("lightbreeze", 47.99937, .13),
  // The Last Million (Kevin 2026-12-25 asked for two films): the intro film, the winner's film, and the brass band song "One Last Million" they share
  goldiesgone: N("goldiesgone", 47.59998, .26), goldieslunch: N("goldieslunch", 30.8, .26), onelastmillion: N("onelastmillion", 23.41023, .26), lastmillion: N("tickingvault", 23.478, .13), // "Ticking Vault" (his pick, 2026-12-26) loops under the game
  // LAST CARD! (Kevin 2026-12-25 picked "The Last Cape"): the intro film and the winner's film, both cut to Brand New Cape
  lastcape: N("lastcape", 50.7, .26), goldencape: N("goldencape", 29, .26),
  // Five Dice: Wanted! (Kevin 2026-12-26): the cowboy song is sung on the start screen, then the saloon piano loops under the game
  stolentache: N("stolentache", 49.6, .26), getawayride: N("getawayride", 31.6, .26), priceonmysoul: N("priceonmysoul", 25.33395, .26), uprightpiano: N("uprightpiano", 67.77823, .13),
  crazypub: N("crazypub", 30.83658, .26), pubsession: N("pubsession", 53.02349, .13), crazynight: N("crazynight", 33.2, .26), onthewinner: N("onthewinner", 22.64998, .26), // Last Orders
  // Hold'em: The Doghouse (Kevin 2026-12-26): the blues song "Bad, Bad Dog" is sung on the start screen, then "Members Only" loops under the game
  begood: N("begood", 46.3, .26), walkies: N("walkies", 26.8, .26), badbaddog: N("badbaddog", 33.39732, .26), membersonly: N("membersonly", 75.01533, .13),
  // Chess: The King's Feast (Kevin 2026-12-26): the battle choir "One Mighty Square" is sung on the start screen, then "War Council" loops under the game
  goosewar: N("goosewar", 58.35, .26), royalchair: N("royalchair", 25.9, .26), "royalchair-b": N("royalchair-b", 25.9, .26), onemightysquare: N("onemightysquare", 34.66633, .26), warcouncil: N("warcouncil", 69.47438, .13),
  // Roulette (Kevin 2026-12-26): the big band song "One More Time" is sung on the start screen, then the bossa nova "Riviera" loops under the game
  gastonsturn: N("gastonsturn", 28, .26), /* the winner's film, lib/rlwinfilm.js */ onemoretime: N("onemoretime", 25.85308, .26), riviera: N("riviera", 30.47429, .13), straighthome: N("straighthome", 51.6, .26),
  // Sum of the Gods (Kevin 2026-12-26): the choir song "Up in the Clouds" is sung on the start screen, then "Lazy Olympus" loops under the game
  boredgods: N("boredgods", 65.2, .26), godgifts: N("godgifts", 33.4, .26), upintheclouds: N("upintheclouds", 31.3498, .26), lazyolympus: N("lazyolympus", 39.9815, .13),
  // Capitalism (Kevin 2026-12-26): the big band song "Darling, Sit Down" (Welcome to Greedwich) is sung on the start screen, then "Penthouse Hours" loops under the game
  greedwich: N("greedwich", 35.11660, .26), greedwichfilm: N("greedwichfilm", 57.6, .26), goldenstatue: N("goldenstatue", 45.4, .26), capitalism: N("penthousehours", 44.44045, .13),
  // The opening film of the whole app (Kevin 2026-12-26 picked "Who's In?"): lib/openfilm.js
  opening: N("opening", 27.4, .26),
  // Capitalism event pages
  haven: N("haven", 12.47116), hall: N("hall", 12.54603), audit: N("audit", 12.99510), payday: N("payday", 12.00490),
  stealth: N("stealth", 14.14939), divorce: N("divorce", 13.79161), gazette: N("gazette", 13.69995), tip: N("tip", 12.00000),
  oil: N("oil", 16.89841), tobacco: N("tobacco", 17.99256), pharma: N("pharma", 16.68594), tech: N("tech", 14.21946),
  bust: N("bust", 15.33134), bidding: N("war", 11.99578), trade: N("trade", 12.82576),
  // Kings Cup, The King's Bathwater (2026-12-26): "Who's Drinking the Tub?" is sung on the start screen, then "Rubber Duck Lounge" loops under the game
  bubbledisco: N("bubbledisco", 26.8, .26), punchbowl: N("punchbowl", 35.55599, .26), drinkingthetub: N("drinkingthetub", 35.55599, .26), rubberduck: N("rubberduck", 24.00367, .13),
  // Never Have I Ever, The Lift Down (Kevin 2026-12-26): the devil sings "Come On Down" on the start screen, then the hotel lift music loops under the game
  comeondown: N("comeondown", 30.67918, .26), liftmusic: N("liftmusic", 26.66961, .13), heavenisboring: N("heavenisboring", 40.4, .26), goldengrape: N("goldengrape", 37.6, .26), // the last two are the films' soundtracks (lib/ldfilm.js)
  // Ride the Bus, Cliffhanger (Kevin 2026-12-26 picked "Next Stop, Down"): sung on the start screen, then the country road tune loops under the game
  parachute: N("parachute", 19.44, .26), shotgun: N("shotgun", 30.4, .26), nextstopdown: N("nextstopdown", 29.31249, .26), cliffroad: N("cliffroad", 41.38363, .13),
  // Phony (Kevin 2026-12-26 picked "Everybody's Lovely"): sung on the start screen; the game itself stays quiet, because everybody is talking. maskfilm = the winner's film (lib/pnwinfilm.js)
  everybodyslovely: N("everybodyslovely", 27.4, .26), maskfilm: N("maskfilm", 27.6, .26),
  // Doodle Duel, Before Words (Kevin 2026-12-26 picked "Ooga Ooga Draw"): sung on the start screen, then the cave tune loops under the game
  largerthanlife: N("largerthanlife", 19.2, .26), oogadraw: N("oogadraw", 29.65145, .26), firesidestomp: N("firesidestomp", 33.58159, .13),
  // Wordsmith (Kevin 2026-12-26): the girl group song "Spell It Out" is sung on the start screen, then "Triple Letter Lounge" loops under the game
  spellitout: N("spellitout", 23.88091, .26), spellwin: N("spellwin", 18.13306, .26), letterlounge: N("letterlounge", 36.92717, .13),
  // Blackjack, Club 21 (Kevin 2026-12-26 picked "Hit Me!"): sung on the start screen, then "VIP Room" loops under the game
  onemorecard: N("onemorecard", 30.6, .26), champagnetower: N("champagnetower", 20.25, .26),
  hitme: N("hitme", 31.31018, .26), viproom: N("viproom", 39.34898, .13),
  // Truth or Sip, The Last Confession (Kevin 2026-12-26): "Bless Me, Father Pint" is sung on the start screen, then "Back Pew" loops under the game
  fatherpint: N("fatherpint", 30.77245, .26), backpew: N("backpew", 52.80644, .13), toomuchhalo: N("toomuchhalo", 20.4, .26), // the winner's film: the chorus and the end of the song (lib/tosfilm.js)
  // Craps, Let Him Sleep (Kevin 2026-12-26): the surf rock song "He's Gonna Blow" is sung on the start screen, then the lounge tune "Do Not Disturb" loops under the game
  gonnablow: N("gonnablow", 30.07122, .26), donotdisturb: N("donotdisturb", 30.00571, .13),
  // Balls Deep, The Parents Are Away (Kevin 2026-12-26): the pop-punk song of that name is sung on the start screen, then "Act Normal" loops under the game
  beachparty: N("beachparty", 29.6, .26), volcanoexpress: N("volcanoexpress", 26.74286, .26), // the two films of Seven’s Up, lib/vlfilm.js
  parentsaway: N("parentsaway", 35.35599, .26), actnormal: N("actnormal", 44.00862, .13), quietfriends: N("quietfriends", 40.6, .26), blastoff: N("blastoff", 20.39998, .26),
  // Most Likely To, The Daily Disgrace (Kevin 2026-12-26): the big band song "Extra! Extra!" is sung on the start screen, then "The Gossip" loops under the game
  slownews: N("slownews", 36.2, .26), newboss: N("newboss", 35.6, .26), extraextra: N("extraextra", 26.61878, .26), thegossip: N("thegossip", 28.97478, .13),
  // Get Off My Mountain! (Kevin 2026-12-26: "Yep. Better. Love it"): the goat's yodelling song is sung on the start screen; no tune of its own under the game yet. The last two are the films' soundtracks (lib/goatfilm.js)
  // Mine's Bigger (Kevin 2026-12-26 picked "The Mighty Choir"): sung on the start screen, then his other pick "Wrath of the Gods" loops under the game
  mightychoir: N("mightychoir", 29.83417, .26), wrathofthegods: N("wrathofthegods", 15.996, .13), goldencity: N("goldencity", 36.14998, .26), chosenone: N("chosenone", 23.81209, .26), // the last two are the films' soundtracks (lib/pyramidfilm.js)
  offmymountain: N("offmymountain", 23.57202, .26), turnitup: N("turnitup", 27.26401, .26), goatrodeo: N("goatrodeo", 23.41803, .26),
};
// The theme song each game plays on its end page, the Cashier (Kevin 2026-12-25). A game that gets a song needs one line here.
const SONGS = { "mines-bigger": "mightychoir", "get-off-my-mountain": "offmymountain", blackjack: "hitme", craps: "gonnablow", phony: "everybodyslovely", "doodle-duel": "oogadraw", wordsmith: "spellitout", "ride-the-bus": "nextstopdown", "balls-deep": "parentsaway", "last-orders": "crazypub", capitalism: "greedwich", "sum-of-the-gods": "upintheclouds", roulette: "onemoretime", chess: "onemightysquare", broadside: "bsduel", spectrum: "splash", "one-take": "liveateight", motive: "motivesong", "inside-job": "ratfamily", outrank: "outranksong", "final-reel": "inaworld", timeline: "backtotoday", "close-call": "lightthefuse", "lie-detector": "gungesong", "odd-one-out": "overthesidesong", "take-your-pick": "upupup", "full-house": "onenumberaway", "double-bill": "geraldsgold", "sound-check": "phantomsong", "last-million": "onelastmillion", "five-dice": "priceonmysoul", holdem: "badbaddog", "last-card": "brandnewcape", "truth-or-sip": "fatherpint", "never-have-i-ever": "comeondown", "most-likely-to": "extraextra", "kings-cup": "drinkingthetub" };
const BUF = {};
let cur = null;  // the main loop: { key, level, duck, g, a, src }
let page = null; // the page tune playing now (same shape)
let menu = null; // the menu lounge music (home, hubs, game lobbies), kept apart from a game's own music

const RAW = {}; // the downloaded files, shared by tracks that use the same one
const EXT = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "m4a";
const wanted = {}; // file -> when it was last asked for
const bytes = (key) => ((wanted[TRACKS[key].file] = performance.now()), RAW[TRACKS[key].file] ||= fetch(`/${TRACKS[key].file}.${EXT}`).then((r) => r.arrayBuffer()).catch(() => null));
function load(key, a) {
  const f = TRACKS[key].file; wanted[f] = performance.now();
  return (BUF[f] ||= bytes(key).then((d) => d && unpack(a, d.slice(0))).catch(() => null));
}
// An unpacked song is 10 to 25 MB, so only the ones in use are kept (Kevin 2026-12-26: the TV kept crashing, because every song of
// every game stayed). One that has not been playing or asked for in the last 20 seconds goes; the menu's tune always stays.
setInterval(() => {
  const keep = new Set([TRACKS.menu.file]), now = performance.now();
  for (const p of [cur, page, menu]) if (p) { keep.add(TRACKS[p.key].file); if (p.src) wanted[TRACKS[p.key].file] = now; }
  for (const f of new Set([...Object.keys(BUF), ...Object.keys(RAW)])) if (!keep.has(f) && now - (wanted[f] || 0) > 20000) { delete BUF[f]; delete RAW[f]; }
}, 5000);
// Kevin 2026-12-09: the menu music starts with the app, so download it straight away rather than on the first menu.
bytes("menu");
function ramp(g, a, to, s) { const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value, .0001), t); g.gain.exponentialRampToValueAtTime(Math.max(to, .0001), t + s); }
function level(p) {
  if (!p) return 0; let v = TRACKS[p.key].vol * p.level;
  if (p === menu) return cur && (cur.lobby || cur.film) ? 0 : v;
  if (p === cur) { if (page) v *= page.once ? 0 : .12; else if (p.duck) v *= p.duck === "silent" ? 0 : .3; }
  return v;
}
function begin(p, fadeIn = 2) {
  if (!p || p.src || !soundOn()) return; const x = audioOut(); if (!x) return;
  const a = x.a;
  if (!p.g) { p.g = a.createGain(); p.g.gain.value = .0001; p.g.connect(x.out); }
  p.a = a; p.src = "loading"; const tok = p.tok = {};
  load(p.key, a).then((buf) => {
    if (p.tok !== tok) return; // halted (mute, or left) while it was loading
    if (p.dead || !buf || !soundOn()) { p.src = null; return; }
    const s = a.createBufferSource(); s.buffer = buf; s.loop = !p.then && !p.film; s.loopStart = 0; s.loopEnd = Math.min(TRACKS[p.key].len, buf.duration);
    if (p.then) s.onended = () => { if (p === cur && p.src === s) { musicStart(p.then); cur.lobby = true; cur.page = p.page; } }; // sung once, then the game's own loop
    s.connect(p.g); s.start(0, p.film ? Math.max(0, p.film()) : 0); p.src = s; ramp(p.g, a, level(p), fadeIn);
  });
}
function halt(p, fade = 1.2) {
  if (!p || !p.src) return; const { a, g, src } = p; p.src = null; p.tok = null;
  if (src !== "loading") { ramp(g, a, .0001, fade); src.stop(a.currentTime + fade + .1); }
}
function relevel(p, s = .8) { if (p && p.g && p.src && p.src !== "loading") ramp(p.g, p.a, level(p), s); }

/** Start a game's main music (does nothing for unknown games). Returns stop(). */
export function musicStart(key, lvl = 1) {
  if (!TRACKS[key]) return () => {};
  if (cur && cur.key === key) { cur.lobby = false; return stop; }
  stop(); cur = { key, level: lvl, duck: false, src: null, g: null };
  begin(cur); return stop;
}
/** A game's theme song on its start screen: the menu music stays silent, the song plays once and then runs into the
 *  game's loop (key). themeSong(key, key) just loops. The game's own musicStart(key) after Start takes over from either. Returns stop(). */
export function themeSong(theme, key) {
  stop(); cur = { key: theme, level: 1, duck: false, src: null, g: null, then: theme === key ? null : key, lobby: true };
  begin(cur, .1); relevel(menu, .4); return stop;
}
/** The music on a game's end page, once the page is on screen: its theme song sung once and then the lounge music, or just the
 *  lounge music for a game without a song. It goes when the page does. Returns true if there is a song. */
export function cashierMusic(id, root) {
  const song = SONGS[id];
  stop(); cur = { key: song || "menu", level: 1, duck: false, src: null, g: null, then: song ? "menu" : null, lobby: true, page: root };
  begin(cur, song ? .1 : 4); relevel(menu, .4);
  const timer = setInterval(() => { if (root.isConnected) return; clearInterval(timer); if (cur?.page === root) stop(); }, 200);
  return !!song;
}
/** The song under an intro film, played once. at() = how many seconds into the film we are, so a song that starts late (the
 *  file was slow, or the sound came back on halfway) joins in at the right place. Returns stop(). */
export function filmSong(key, at) {
  stop(); cur = { key, level: 1, duck: false, src: null, g: null, film: at };
  begin(cur, .05); relevel(menu, .2); return stop;
}
/** Fade out whatever the game has playing, such as the lobby's music while a film gets ready. */
export const musicStop = () => stop();
/** Fetch a song ahead of time. */
export const loadSong = (key) => { const x = audioOut(); return x ? load(key, x.a) : bytes(key); };
/** Turn the main music down (true) or right off ("silent") while a page plays its own sounds, then back up (false). */
export function musicDuck(on) { if (!cur || cur.duck === on) return; cur.duck = on; relevel(cur); }
/** Play a page's own tune over the main music (which drops right back). A new page tune replaces the last one.
 *  Returns done(): fades the tune out and brings the main music back (does nothing if another tune took over). */
export function pageMusic(key, lvl = 1) {
  if (!TRACKS[key]) return () => {};
  if (page) { page.dead = true; halt(page, .5); }
  const me = page = { key, level: lvl, src: null, g: null };
  begin(me, .4); relevel(cur, .5);
  return () => { if (page !== me) return; me.dead = true; halt(me, .7); page = null; relevel(cur, 1.2); };
}
/** A song that a scene is timed to: loads it first, then resolves { play(), stop() }. play() starts it now and returns how many
 *  milliseconds until it is heard; the game's own music is silent until stop(). Muted, it just keeps quiet. */
export async function sing(key) {
  let buf = null, src = null, done = null; const x = audioOut(); if (x) buf = await Promise.race([load(key, x.a), new Promise((r) => setTimeout(() => r(null), 5000))]);
  return { play() { if (!buf || !soundOn()) return 0; const { a, out } = x, g = a.createGain(); if (page) { page.dead = true; halt(page, .3); } const me = page = { key, level: 1, once: true, src: null, g }; g.gain.value = TRACKS[key].vol; g.connect(out); src = me.src = a.createBufferSource(); me.a = a; src.buffer = buf; src.connect(g); src.start(a.currentTime + .06); relevel(cur, .15);
    done = () => { if (page !== me) return; me.dead = true; halt(me, .5); page = null; relevel(cur, 1.2); }; return 60 + (a.outputLatency || 0) * 1000; }, stop() { done?.(); } };
}
/** The lounge music under the menus and game lobbies (Kevin 2026-12-09, replaced the casino-floor sounds).
 *  menuMusic(true) on a menu or lobby, menuMusic(false) once play starts. */
export function menuMusic(want) {
  if (want === !!menu) return;
  if (want) { menu = { key: "menu", level: 1, src: null, g: null }; begin(menu, 1.2); }
  else { menu.dead = true; halt(menu, 1); menu = null; }
}
function stop() { if (page) { page.dead = true; halt(page, .5); page = null; } if (cur) { cur.dead = true; halt(cur); } const back = cur && cur.lobby; cur = null; if (back) relevel(menu, 1.2); }

window.addEventListener("gamesroom:sound", () => {
  for (const p of [cur, page, menu]) { if (!p) continue; if (soundOn()) begin(p); else halt(p, .3); }
});
window.addEventListener("gamesroom:leave", () => stop());
// Browsers only allow sound after a tap: start it on the first one if it was asked for before that.
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => setTimeout(() => { begin(cur); begin(page, .4); begin(menu, 1.2); }, 0), { capture: true });
