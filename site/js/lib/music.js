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
  // Chess, Night Bar (Kevin's picks 2026-12-30, tools/sounds/nightbar.py): "Shake Up the Queen" is sung on the start screen and the end page, "After Midnight" loops quietly under the game
  shakeup: N("shakeupthequeen", 37.956, .26), nightbar: N("aftermidnight", 34.25741, .1),
  // Last Card (Kevin 2026-12-25): "Brand New Cape" is sung once on the start screen, then "Funky Felony" loops under the game
  brandnewcape: N("brandnewcape", 33.71939, .26), lastcard: N("felony", 22.84685, .13),
  cutpool: N("cutpool", 8, .3), cutbar: N("cutbar", 8, .3), cutjet: N("cutjet", 8, .3), cuttub: N("cuttub", 8, .3), cutdivorce: N("cutdivorce", 8, .3), cutbust: N("cutbust", 8, .3), // Capitalism's cut scenes, tune and sounds together (lib/capcuts.js)
  ...Object.fromEntries("yacht auction golf sauna court cell steak limo races wreck bed car beam pawn board dishes opera bus carriage island jewel ski gallery wedding space b_coins b_bath b_fire b_throne b_spa b_bbq b_balloon b_play b_pool b_bar b_jet b_opera".split(" ").map((k) => ["cut" + k, N("cut" + k, 8, .3)])),
  // Spectrum (Kevin 2026-12-25): "Splash!" is sung once on the start screen, then "Paint Drip Funk" loops under the game
  // Behind the Wisteria (2027-01-03): a garden waltz on celesta, clarinet and cello, chosen for it under "no silent games"; Kevin hasn't heard it yet
  wisteria: N("papaswaltz", 75.02612, .13),
  splash: N("splash", 44.69785, .26), spectrum: N("paintdrip", 36.71333, .13),
  sneeze: N("sneeze", 11.4, .26), // the intro film: the end of Splash! (lib/spfilm.js)
  paintthetown: N("paintthetown", 25.5, .26), // the end of Splash! with effects, for the winner's film (lib/spwinfilm.js)
  // Broadside (Kevin 2026-12-25): "Pirates against the British" is sung on the start screen, and its chorus is the song video's; "Battle stations" loops under the battle
  bsduel: N("bsduel", 53.47844, .26), oneeye: N("oneeye", 12.9, .26) /* the song video, lib/bsshow.js */, slappinglove: N("slappinglove", 27.4, .26) /* the winner's film, lib/bswin.js */, broadside: N("battlestations", 52.78485, .13),
  // Dinner with the Enemy: "Tiptoe" loops under the start screen and the game
  cheesegone: N("cheesegone", 12.68, .26), insidejob: N("tiptoe", 59.97805, .13), dinnerintro: N("dinnerintro", 30.5, .26),
  // One Take: Live at Eight (Kevin 2026-12-25): the big band theme is sung on the start screen, then the studio house band loops under the show
  liveateight: N("liveateight", 44.23478, .26), houseband: N("houseband", 36.92145, .13),
  trapdoorboogie: N("trapdoorboogie", 22.6, .26), // and to 23 seconds for the winner's film (lib/laewin.js)
  keepsmiling: N("keepsmiling", 11.4, .26),
  rexdressing: N("rexdressing", 12.75, .8), rexpit: N("rexpit", 11.45, .8), rexroof: N("rexroof", 8.25, .8), rexsky: N("rexsky", 9.05, .8), rexopera: N("rexopera", 14.45, .8), rexrain: N("rexrain", 9.0, .8), // Rex Sparkle's cut scenes: his voice and the sounds round it (lib/rexscenes.js)
  // Outrank: The Empty Throne (2026-12-25): the song about King Gerald's grape is the intro film's and, after that, the start screen's; "Creeping About" loops under the game
  fatalgrape: N("fatalgrape", 12.66, .26), outranksong: N("emptythrone", 30.8, .26), dungeonparty: N("dungeonparty", 31, .26), /* the winner's film, lib/orwinfilm.js */ outrank: N("creepingabout", 64.62073, .13),
  // Final Reel (Kevin 2026-12-25): "In a World", the overblown movie trailer, plays once on the start screen, then "Studio Tour" loops under the game
  hatonfire: N("hatonfire", 12.55, .26), inaworld: N("inaworld", 64.83234, .26), giantwinner: N("giantwinner", 28.8, .26), /* the winner's film, lib/reelwinfilm.js */ 
  goingup: N("goingup", 29.49297, .26), finalreel: N("marblelobby", 25.72780, .13), // the New York hotel (2026-12-30): "Going Up" is the intro's, the winner's and the start screen's; "Marble Lobby" loops under the game
  // Timeline: Stuck in the Past (Kevin 2026-12-25): the disco song "Back to Today" is sung once on the start screen, then "Inside the Clock" loops under the game
  backtotoday: N("backtotoday", 53.71637, .26), timeline: N("insidetheclock", 48.19152, .13),
  zapped: N("zapped", 14, .26),
  timelinehome: N("timelinehome", 17.4, .26), // the homecoming at the end: the last of the song, then the sound effects (HOME_FILM in lib/tlfilm.js)
  // Sound Check: The Phantom's Last Act (Kevin 2026-12-25: a masked organist, and a theme song that explains the game): the song of the intro film (lib/opfilm.js)
  // It is also sung on later start screens and the end page. "Phantom Funk" loops under the game.
  onewrongnote: N("onewrongnote", 10.7, .26), phantomsong: N("phantomsong", 47.35420, .26), chandelierswing: N("chandelierswing", 20.7, .26), soundcheck: N("phantomfunk", 64.59823, .13),
  // Double Bill: The Golden Popcorn (Kevin 2026-12-25): the adventure film march "Gerald's Gold" plays once on the start screen, then "Jungle Tiptoe" loops under the game
  "mischief-in-colour": N("dreamyharp", 43.60002, .07), mischieffilm: N("mischieffilm", 13.7, .26), // Mischief in Colour: the harp Kevin picked (2027-01-03, "dreamy harp"), and the sound of its film (tools/mischief/filmsong.py)
  geraldsgold: N("geraldsgold", 31.20098, .26), doublebill: N("jungletiptoe", 71.53039, .13), notalog: N("notalog", 10.9, .26), losttemple: N("losttemple", 25.4, .26), // the last two are the films of Snakes Alive! (lib/junglefilm.js, lib/junglewin.js)
  // Odd One Out: Odd One Overboard (Kevin 2026-12-25): the sea shanty "Chuck It Over the Side" is sung once on the start screen, then "Light Breeze" loops under the game
  chuckthemover: N("chuckthemover", 12, .26), overthesidesong: N("overtheside", 22.34302, .26), balloonconga: N("balloonconga", 22.3, .26), oddoneout: N("lightbreeze", 47.99937, .13),
  // The Last Million (Kevin 2026-12-25 asked for two films): the intro film, the winner's film, and the brass band song "One Last Million" they share
  dearauntgoldie: N("dearauntgoldie", 11.8, .26), goldieslunch: N("goldieslunch", 16.5, .26), onelastmillion: N("onelastmillion", 23.41023, .26), lastmillion: N("tickingvault", 23.478, .13), // "Ticking Vault" (his pick, 2026-12-26) loops under the game
  // LAST CARD! (Kevin 2026-12-25 picked "The Last Cape"): the intro film and the winner's film, both cut to Brand New Cape
  canwefly: N("canwefly", 13.5, .26), goldencape: N("goldencape", 29, .26),
  // Five Dice: Wanted! (Kevin 2026-12-26): the cowboy song is sung on the start screen, then the saloon piano loops under the game
  thequeue: N("thequeue", 12.58, .26), firstclass: N("firstclass", 14.9, .26), priceonmysoul: N("priceonmysoul", 25.33395, .26), uprightpiano: N("uprightpiano", 67.77823, .13),
  crazypub: N("crazypub", 30.83658, .26), pubsession: N("pubsession", 53.02349, .13), crazynight: N("crazynight", 11.9, .26), onthewinner: N("onthewinner", 22.64998, .26), // Last Orders
  // Hold'em: The Doghouse (Kevin 2026-12-26): the blues song "Bad, Bad Dog" is sung on the start screen, then "Members Only" loops under the game
  goodboys: N("goodboys", 14.1, .26), walkies: N("walkies", 26.8, .26), badbaddog: N("badbaddog", 33.39732, .26), membersonly: N("membersonly", 75.01533, .13),
  // Chess: The King's Feast (Kevin 2026-12-26): the battle choir "One Mighty Square" is sung on the start screen, then "War Council" loops under the game
  gooseleg: N("gooseleg", 12.47, .26), royalchair: N("royalchair", 25.9, .26), "royalchair-b": N("royalchair-b", 25.9, .26), onemightysquare: N("onemightysquare", 34.66633, .26), warcouncil: N("warcouncil", 69.47438, .13),
  // Sum of the Gods (Kevin 2026-12-26): the choir song "Up in the Clouds" is sung on the start screen, then "Lazy Olympus" loops under the game
  boredgods: N("boredgods", 11.6, .26), thunderbolt: N("thunderbolt", 9.8, .26), upintheclouds: N("upintheclouds", 31.3498, .26), lazyolympus: N("lazyolympus", 39.9815, .13),
  // Capitalism (Kevin 2026-12-26): the big band song "Darling, Sit Down" (Welcome to Greedwich) is sung on the start screen, then "Penthouse Hours" loops under the game
  greedwich: N("greedwich", 35.11660, .26), greedwichfilm: N("greedwichfilm", 35.29998, .26), goldenstatue: N("goldenstatue", 45.4, .26), capitalism: N("penthousehours", 44.44045, .13),
  // Capitalism event pages
  haven: N("haven", 12.47116), hall: N("hall", 12.54603), audit: N("audit", 12.99510), payday: N("payday", 12.00490),
  stealth: N("stealth", 14.14939), divorce: N("divorce", 13.79161), gazette: N("gazette", 13.69995), tip: N("tip", 12.00000),
  oil: N("oil", 16.89841), tobacco: N("tobacco", 17.99256), pharma: N("pharma", 16.68594), tech: N("tech", 14.21946),
  bust: N("bust", 15.33134), bidding: N("war", 11.99578), trade: N("trade", 12.82576),
  // Kings Cup, The King's Bathwater (2026-12-26): "Who's Drinking the Tub?" is sung on the start screen, then "Rubber Duck Lounge" loops under the game
  bubbledisco: N("bubbledisco", 26.8, .26), punchbowl: N("punchbowl", 10.6, .26), drinkingthetub: N("drinkingthetub", 35.55599, .26), rubberduck: N("rubberduck", 24.00367, .13),
  // Never Have I Ever, The Lift Down (Kevin 2026-12-26): the devil sings "Come On Down" on the start screen, then the hotel lift music loops under the game
  comeondown: N("comeondown", 30.67918, .26), liftmusic: N("liftmusic", 26.66961, .13), heavenisboring: N("heavenisboring", 11.2, .26), goldengrape: N("goldengrape", 37.6, .26), // the last two are the films' soundtracks (lib/ldfilm.js)
  // Ride the Bus, Cliffhanger (Kevin 2026-12-26 picked "Next Stop, Down"): sung on the start screen, then the country road tune loops under the game
  parachute: N("parachute", 19.44, .26), shotgun: N("shotgun", 12, .26), nextstopdown: N("nextstopdown", 29.31249, .26), cliffroad: N("cliffroad", 41.38363, .13),
  // Phony (Kevin 2026-12-26 picked "Everybody's Lovely"): sung on the start screen, then the waltz "Guess Who" loops under the game (Kevin 2026-12-26: no silent games), a third quieter than other games' tunes because everybody is talking. maskfilm = the winner's film (lib/pnwinfilm.js)
  jokeglasses: N("jokeglasses", 12.55, .26), everybodyslovely: N("everybodyslovely", 27.4, .26), maskfilm: N("maskfilm", 27.6, .26), guesswho: N("guesswho", 36.02376, .09),
  // Doodle Duel, Before Words (Kevin 2026-12-26 picked "Ooga Ooga Draw"): sung on the start screen, then the cave tune loops under the game
  largerthanlife: N("largerthanlife", 19.2, .26), isitmammoth: N("isitmammoth", 11.855, .26), oogadraw: N("oogadraw", 29.65145, .26), firesidestomp: N("firesidestomp", 33.58159, .13),
  // Wordsmith (Kevin 2026-12-26): the girl group song "Spell It Out" is sung on the start screen, then "Triple Letter Lounge" loops under the game
  hopeless: N("hopeless", 12.56, .26), spellitout: N("spellitout", 23.88091, .26), spellwin: N("spellwin", 18.13306, .26), letterlounge: N("letterlounge", 36.92717, .13),
  // Truth or Sip, The Last Confession (Kevin 2026-12-26): "Bless Me, Father Pint" is sung on the start screen, then "Back Pew" loops under the game
  fatherpint: N("fatherpint", 30.77245, .26), backpew: N("backpew", 52.80644, .13), confess: N("confess", 12, .26), toomuchhalo: N("toomuchhalo", 20.4, .26), // the winner's film: the chorus and the end of the song (lib/tosfilm.js)
  // Balls Deep, The Parents Are Away (Kevin 2026-12-26): the pop-punk song of that name is sung on the start screen, then "Act Normal" loops under the game
  parentsaway: N("parentsaway", 35.35599, .26), actnormal: N("actnormal", 44.00862, .13), quietfriends: N("quietfriends", 11.9, .26), blastoff: N("blastoff", 20.39998, .26),
  // Most Likely To, The Daily Disgrace (Kevin 2026-12-26): the big band song "Extra! Extra!" is sung on the start screen, then "The Gossip" loops under the game
  slownews: N("slownews", 11.9, .26), newboss: N("newboss", 35.6, .26), extraextra: N("extraextra", 26.61878, .26), thegossip: N("thegossip", 28.97478, .13),
  // Mine's Bigger (Kevin 2026-12-26 picked "The Mighty Choir"): sung on the start screen, then his other pick "Wrath of the Gods" loops under the game
  mightychoir: N("mightychoir", 29.83417, .26), wrathofthegods: N("wrathofthegods", 15.996, .13), mybigger: N("mybigger", 12.3, .26), tallermoon: N("tallermoon", 12.1, .26), // the last two are the films' soundtracks (lib/dropfilm.js)
  // Don't Count Your Chickens (Kevin 2026-12-28): the barnyard party song is sung on the start screen, then the hoedown loops under the game, "pretty quiet in the background", so lower than other games' tunes
  chickensong: N("chickensong", 45, .26), milliondollaregg: N("milliondollaregg", 12.9, .5), hendance: N("hendance", 27.9, .5), hoedown: N("hoedown", 37.8785, .08),
  // Greedy Guts (2026-12-28): Outrank's "Creeping About" for now, a bit quieter, until Kevin has picked a tune of its own
  greedyguts: N("creepingabout", 64.62073, .11),
  // Take Me to Your Letter (2026-12-28): the "Barn Dance" theme song (Kevin's pick of two) and the "Crop Circle Hoedown" under the game
  cropcircle: N("cropcircle", 28.48161, .13), barndance: N("barndance", 28.92095, .26), groupphoto: N("groupphoto", 12, .3), learnerdriver: N("learnerdriver", 23.2, .26),
  // Rich Pickings (2026-12-28): the announcer over the big band theme for the show's opening (lib/bumsopen.js), and the theme alone on the end page (tools/bums/opening.py)
  richopening: N("richopening", 36.24, .7), richtheme: N("richtheme", 35.3, .22),
  // Uphill Battle: the yodelling song Kevin picked ("Yep. Better. Love it"), re-sung with the new name 2026-12-27, chorus only; then "The Narrow Path" (mountainpath) loops under the game (Kevin 2026-12-26: no silent games). uphillintro and uphillwin are the same chorus cut for the films (lib/slopefilm.js)
  uphillbattle: N("uphillbattle", 15.6, .26), uphillintro: N("uphillintro", 10, .26), uphillwin: N("uphillwin", 14.17, .26), mountainpath: N("mountainpath", 51.39302, .13),
};
// The theme song each game plays in its lobby, in the vault and on its end page, the Cashier (Kevin 2026-12-25). A game that gets a song needs one line here.
const SONGS = { mischief: "mischief-in-colour", chess: "shakeup", "rich-pickings": "richtheme", chickens: "chickensong", "take-me-to-your-letter": "barndance", "mines-bigger": "mightychoir", "uphill-battle": "uphillbattle", phony: "everybodyslovely", "doodle-duel": "oogadraw", wordsmith: "spellitout", "ride-the-bus": "nextstopdown", "balls-deep": "parentsaway", "last-orders": "crazypub", capitalism: "greedwich", "sum-of-the-gods": "upintheclouds", broadside: "bsduel", spectrum: "splash", "one-take": "liveateight", "inside-job": "insidejob", outrank: "outranksong", "final-reel": "goingup", timeline: "backtotoday", "odd-one-out": "overthesidesong", "double-bill": "geraldsgold", "sound-check": "phantomsong", "last-million": "onelastmillion", "five-dice": "priceonmysoul", holdem: "badbaddog", "last-card": "brandnewcape", "truth-or-sip": "fatherpint", "never-have-i-ever": "comeondown", "most-likely-to": "extraextra", "kings-cup": "drinkingthetub" };
const BUF = {};
let cur = null;  // the main loop: { key, level, duck, g, a, src }
let page = null; // the page tune playing now (same shape)
let wall = null; // the song of the game looked at in the vault, or of the lobby on screen (same shape, and on = being heard)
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
  for (const p of [cur, page, wall, menu]) if (p) { keep.add(TRACKS[p.key].file); if (p.src) wanted[TRACKS[p.key].file] = now; }
  for (const f of new Set([...Object.keys(BUF), ...Object.keys(RAW)])) if (!keep.has(f) && now - (wanted[f] || 0) > 20000) { delete BUF[f]; delete RAW[f]; }
}, 5000);
// Kevin 2026-12-09: the menu music starts with the app, so download it straight away rather than on the first menu.
bytes("menu");
function ramp(g, a, to, s) { const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value, .0001), t); g.gain.exponentialRampToValueAtTime(Math.max(to, .0001), t + s); }
function level(p) {
  if (!p) return 0; let v = TRACKS[p.key].vol * p.level;
  if (p === menu) return wall?.on || (cur && (cur.lobby || cur.film)) ? 0 : v;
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
  songEnd();
  if (cur && cur.key === key) { cur.lobby = false; return stop; }
  stop(); cur = { key, level: lvl, duck: false, src: null, g: null };
  begin(cur); return stop;
}
/** The music on a game's end page, once the page is on screen: its theme song sung once and then the lounge music, or just the
 *  lounge music for a game without a song. It goes when the page does. Returns true if there is a song. */
export function cashierMusic(id, root) {
  const song = SONGS[id];
  if (cur?.page?.matches(".wp, .hs-win") && cur.src) cur.page = root; // it started on a winner's poster (lib/barposters.js) and carries on
  else { songEnd(); stop(); cur = { key: song || "menu", level: 1, duck: false, src: null, g: null, then: song ? "menu" : null, lobby: true, page: root };
  begin(cur, song ? .1 : 4); relevel(menu, .4); }
  const timer = setInterval(() => { if (root.isConnected) return; clearInterval(timer); if (cur?.page === root) stop(); }, 200);
  return !!song;
}
/** The song under an intro film, played once. at() = how many seconds into the film we are, so a song that starts late (the
 *  file was slow, or the sound came back on halfway) joins in at the right place. Returns stop(). */
export function filmSong(key, at) {
  songEnd(); stop(); cur = { key, level: 1, duck: false, src: null, g: null, film: at };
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
/** The vault (Kevin 2026-12-29: "play the theme songs to each of the games quietly in the background. Needs to fade in nicely so its not jarring"):
 *  the theme song of the game looked at, or null on the way out. It waits until you have stayed on the game for a moment, comes in slowly over the
 *  lounge music, plays once and goes back to that. The song before keeps going until then, and one that is already playing carries on.
 *  Game lobbies do the same (Kevin 2026-12-29: "play the theme music quietly like the vault pages"): main.js calls it for whichever lobby is up. */
const QUIET = .1, IN = 3.5, OUT = 2.5, TRIM = { richtheme: .5, liveateight: .57, splash: 1.45 }; // these are recorded louder or softer than the rest
let looked = null, settle = 0;
const slide = (p, to, s) => { if (!p?.g) return; const t = p.a.currentTime, g = p.g.gain, from = g.value; g.cancelScheduledValues(t); g.setValueAtTime(from, t); g.linearRampToValueAtTime(to, t + s); };
const lounge = (s) => { if (menu?.src && menu.src !== "loading") slide(menu, Math.max(level(menu), .0001), s); };
function wallOff(s, back = true) { const w = wall; clearTimeout(w?.end); wall = null; if (!w) return; if (w.node) { slide(w, 0, s); w.node.stop(w.a.currentTime + s + .1); } if (w.on && back) lounge(s + 1); }
export function quietSong(id) {
  if (id === looked) return; looked = id; clearTimeout(settle);
  if (!id) return wallOff(1.5);
  settle = setTimeout(() => {
    const key = SONGS[id]; if (key && wall?.key === key) return; // back on the game whose song is still going
    const x = key && soundOn() && audioOut(); if (!x) return wallOff(OUT);
    load(key, x.a).then((buf) => {
      if (looked !== id) return; wallOff(OUT); if (!buf || !soundOn()) return;
      const a = x.a, g = a.createGain(), node = a.createBufferSource(), len = Math.min(TRACKS[key].len, buf.duration), me = wall = { key, a, g, node, src: node, on: true };
      node.buffer = buf; g.gain.value = 0; node.connect(g); g.connect(x.out); node.start(); node.stop(a.currentTime + len); slide(me, QUIET * (TRIM[key] || 1), IN); lounge(OUT);
      const ends = a.currentTime + len - OUT - .2, near = () => { const left = ends - a.currentTime; if (left > 0) me.end = setTimeout(near, left * 1000 + 20); else wallOff(OUT); }; near(); // by the sound's own clock, which waits for the first tap
    });
  }, 1000);
}
/** Start was pressed, or a game's own music or film takes over: the quiet song fades away and the lounge music does not come back. */
export function songEnd() { looked = null; clearTimeout(settle); wallOff(1.2, false); }
function stop() { if (page) { page.dead = true; halt(page, .5); page = null; } if (cur) { cur.dead = true; halt(cur); } const back = cur && cur.lobby; cur = null; if (back) relevel(menu, 1.2); }

window.addEventListener("gamesroom:sound", () => {
  if (!soundOn()) wallOff(.3); else if (looked) { const id = looked; looked = null; quietSong(id); }
  for (const p of [cur, page, menu]) { if (!p) continue; if (soundOn()) begin(p); else halt(p, .3); }
});
window.addEventListener("gamesroom:leave", () => stop());
// Browsers only allow sound after a tap: start it on the first one if it was asked for before that.
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => setTimeout(() => { begin(cur); begin(page, .4); begin(menu, 1.2); }, 0), { capture: true });
