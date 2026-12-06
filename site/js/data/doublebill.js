// Double Bill: two options, pick left or right. a = "l" or "r".
import { EVENTS } from "./timeline.js";
import { shuffle } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";

export const PAIRS = [
  { q: "Which is bigger?", l: "The Moon", r: "Australia (width)", a: "r", why: "Australia is about 4,000 km across; the Moon is about 3,475 km.", s: "science" },
  { q: "Which is taller?", l: "Eiffel Tower", r: "Sydney Tower", a: "l", why: "330 m against 309 m.", s: "geography" },
  { q: "Which has more people?", l: "Tasmania", r: "Iceland", a: "l", why: "About 575,000 against about 390,000.", s: "geography" },
  { q: "Which is longer?", l: "Nile", r: "Mississippi", a: "l", s: "geography" },
  { q: "Which is further north?", l: "Darwin", r: "Cairns", a: "l", s: "geography" },
  { q: "Which is the capital?", l: "Sydney", r: "Canberra", a: "r", s: "geography" },
  { q: "Which is further from the Sun?", l: "Mars", r: "Venus", a: "l", s: "science" },
  { q: "Which is heavier?", l: "A kilo of feathers", r: "A kilo of bricks", a: null, why: "Trick question, they weigh the same. Everyone scores!", s: "general" },
  { q: "Which is a mammal?", l: "Dolphin", r: "Shark", a: "l", s: "science" },
  { q: "Which has more legs?", l: "Spider", r: "Ant", a: "l", why: "Eight against six.", s: "science" },
  { q: "Which is hotter?", l: "Mercury", r: "Venus", a: "r", why: "Venus's thick atmosphere traps heat, making it the hottest planet.", s: "science" },
  { q: "Which is a fruit, botanically?", l: "Tomato", r: "Rhubarb", a: "l", s: "science" },
  { q: "Which has more keys?", l: "Piano", r: "Computer keyboard", a: "r", why: "A full computer keyboard has about 104; a piano has 88.", s: "music" },
  { q: "Which band is from Liverpool?", l: "The Beatles", r: "The Rolling Stones", a: "l", s: "music" },
  { q: "Which instrument is brass?", l: "Saxophone", r: "Trombone", a: "r", why: "The saxophone is made of brass but uses a reed, so it's woodwind.", s: "music" },
  { q: "Which singer is Australian?", l: "Sia", r: "Lorde", a: "l", why: "Lorde is from New Zealand.", s: "music" },
  { q: "Which composer was German?", l: "Beethoven", r: "Vivaldi", a: "l", s: "music" },
  { q: "Who has more number-one singles in the UK?", l: "Elvis Presley", r: "The Beatles", a: "l", why: "Elvis has 21; the Beatles have 17.", s: "music" },
  { q: "Which is played with a bigger ball?", l: "Netball", r: "Volleyball", a: "l", s: "sport" },
  { q: "Which has more players on the field per team?", l: "Rugby union", r: "Rugby league", a: "l", why: "15 against 13.", s: "sport" },
  { q: "Which is longer?", l: "A marathon", r: "The English Channel at its narrowest", a: "l", why: "42.2 km against about 33 km.", s: "sport" },
  { q: "Which sport uses a shuttlecock?", l: "Squash", r: "Badminton", a: "r", s: "sport" },
  { q: "Which came out first?", l: "Toy Story", r: "Shrek", a: "l", why: "1995 against 2001.", s: "screen" },
  { q: "Which is set in Summer Bay?", l: "Neighbours", r: "Home and Away", a: "r", s: "screen" },
  { q: "Who directed 'Titanic'?", l: "James Cameron", r: "Steven Spielberg", a: "l", s: "screen" },
  { q: "Which won Best Picture?", l: "The Godfather", r: "Star Wars", a: "l", s: "screen" },
  { q: "Which is older?", l: "Oxford University", r: "The Aztec city of Tenochtitlan", a: "l", s: "history" },
  { q: "Who came first?", l: "Cleopatra", r: "Julius Caesar's birth", a: "r", why: "Caesar was born in 100 BC; Cleopatra in 69 BC.", s: "history" },
  { q: "Which lasted longer?", l: "The Hundred Years' War", r: "The Roman Republic", a: "r", why: "The Republic lasted almost 500 years.", s: "history" },
  { q: "Which is more?", l: "A baker's dozen", r: "A score", a: "r", why: "13 against 20.", s: "general" },
  { q: "Which is bigger?", l: "A gigabyte", r: "A megabyte", a: "l", s: "general" },
  { q: "Which has more sides?", l: "Hexagon", r: "Octagon", a: "r", s: "general" },
  { q: "Which is closer to the Sun?", l: "Earth", r: "Mars", a: "l", s: "science" },
  { q: "Which is heavier?", l: "An African elephant", r: "A blue whale", a: "r", why: "A blue whale can weigh over 20 times as much.", s: "science" },
  { q: "Which is longer?", l: "The Amazon", r: "The Murray", a: "l", s: "geography" },
  { q: "Which city is further south?", l: "Melbourne", r: "Hobart", a: "r", s: "geography" },
  { q: "Which country is bigger?", l: "Australia", r: "Brazil", a: "r", why: "Brazil is about 8.5 million km²; Australia about 7.7 million.", s: "geography" },
  { q: "Which country has more people?", l: "Canada", r: "Australia", a: "l", why: "About 41 million against about 27 million.", s: "geography" },
  { q: "Which band is Australian?", l: "INXS", r: "U2", a: "l", why: "U2 are Irish.", s: "music" },
  { q: "Which has more strings?", l: "Violin", r: "Guitar", a: "r", why: "Six against four.", s: "music" },
  { q: "Which is a woodwind instrument?", l: "Clarinet", r: "Trumpet", a: "l", s: "music" },
  { q: "Which ball is bigger?", l: "Tennis ball", r: "Cricket ball", a: "r", s: "sport" },
  { q: "Which is longer?", l: "A cricket pitch", r: "A tennis court", a: "r", why: "About 20.1 m against about 23.8 m.", s: "sport" },
  { q: "Which has more players on the field per team?", l: "AFL", r: "Rugby union", a: "l", why: "18 against 15.", s: "sport" },
  { q: "Who lived first?", l: "Julius Caesar", r: "Napoleon", a: "l", s: "history" },
  { q: "Which lasted longer?", l: "World War I", r: "World War II", a: "r", why: "About four years against about six.", s: "history" },
  { q: "Which film came out first?", l: "Jaws", r: "Star Wars", a: "l", why: "1975 against 1977.", s: "screen" },
  { q: "Who has played James Bond?", l: "Daniel Craig", r: "Hugh Jackman", a: "l", s: "screen" },
  { q: "Which film is by Pixar?", l: "Up", r: "Shrek", a: "l", why: "Shrek is DreamWorks.", s: "screen" },
];

/** A round of pairs: hand-written plus some "Which came first?" pairs built from the timeline. */
export function pairs(n) {
  const made = [];
  const ev = shuffle(EVENTS);
  for (let i = 0; i + 1 < ev.length && made.length < 12; i += 2) {
    const [x, y] = [ev[i], ev[i + 1]];
    if (Math.abs(x.y - y.y) < 5) continue;
    made.push({ q: "Which came first?", l: x.e, r: y.e, a: x.y < y.y ? "l" : "r", s: x.s,
      why: `${x.e}: ${x.y < 0 ? -x.y + " BC" : x.y}. ${y.e}: ${y.y < 0 ? -y.y + " BC" : y.y}.` });
  }
  const hand = fresh("pair", PAIRS, (p) => p.q + p.l + p.r).reverse(); // pop() takes from the end: freshest first
  // Roughly two hand-written for every generated one.
  const out = [];
  while (out.length < n && (hand.length || made.length)) {
    if (hand.length) out.push(hand.pop());
    if (out.length < n && hand.length) out.push(hand.pop());
    if (out.length < n && made.length) out.push(made.pop());
  }
  markSeen("pair", out.filter((p) => PAIRS.includes(p)), (p) => p.q + p.l + p.r);
  return out;
}
