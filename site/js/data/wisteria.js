// Behind the Wisteria: the places on the map, the six glass petals, the family, and every riddle and clue (Kevin's game, 2027-01-03).
export const ART = "/brand/wisteria/";
// x, y = where the place is on the painted map, as parts of it. kinds = the puzzles that can turn up there (lib/wistpuzzles.js).
export const PLACES = [
  { id: "windmill", name: "Windmill", x: .121, y: .262, kinds: ["cogs"] },
  { id: "orchard", name: "Orchard", x: .289, y: .275, kinds: ["bee"] },
  { id: "chateau", name: "Château", x: .502, y: .215, kinds: ["tray", "books"] },
  { id: "observatory", name: "Observatory", x: .729, y: .262, kinds: ["stars"] },
  { id: "clock", name: "Clock Tower", x: .877, y: .24, kinds: ["clock"] },
  { id: "roses", name: "Rose Garden", x: .125, y: .495, kinds: ["riddle"] },
  { id: "glasshouse", name: "Glasshouse", x: .343, y: .465, kinds: ["panes"] },
  { id: "maze", name: "Maze", x: .525, y: .47, kinds: ["maze"] },
  { id: "peacock", name: "Peacock Cage", x: .697, y: .475, kinds: ["feathers"] },
  { id: "chapel", name: "Old Chapel", x: .915, y: .475, kinds: ["window"] },
  { id: "treehouse", name: "Treehouse", x: .13, y: .7, kinds: ["lanterns", "moths"] },
  { id: "grotto", name: "Grotto", x: .352, y: .735, kinds: ["tune"] },
  { id: "lake", name: "Swan Lake", x: .578, y: .79, kinds: ["path"] },
  { id: "temple", name: "Island Temple", x: .725, y: .68, kinds: ["liars"] },
  { id: "carousel", name: "Carousel", x: .879, y: .765, kinds: ["horses"] },
];
export const placeOf = (id) => PLACES.find((p) => p.id === id);
// The petals in the door's round window, clockwise from the top.
export const PETALS = [["moon", "Moon", "#f0e6ff", "#a99ad0"], ["rose", "Rose", "#ff6b78", "#a3132f"], ["sun", "Sun", "#ffb84a", "#c2600a"], ["leaf", "Leaf", "#6fdc8c", "#0f7a45"], ["swallow", "Swallow", "#6aa6ff", "#1b3fae"], ["moth", "Moth", "#c98bff", "#6a22a8"]].map(([id, name, a, b]) => ({ id, name, a, b }));
// One of the family for each player colour (--p1 to --p8).
export const CAST = [["flora", "Flora Bunda"], ["percy", "Percy Plume"], ["hedgy", "Hedgy Pierre"], ["lottie", "Lottie Lamplight"], ["mothilda", "Mothilda"], ["coy", "Coy Colette"], ["maurice", "Maurice Moustache"], ["hugo", "Hugo Slow"]].map(([id, name]) => ({ id, name }));
export const castOf = (color) => CAST[Math.max(0, (+String(color).replace(/\D/g, "") || 1) - 1) % 8];

// Ten generations, and the one thing each of them found out. Winning a petal wakes one of the portraits (a-0 to a-9).
export const FAMILY = [["Aurélien", "I heard laughing behind a wall with nothing behind it. So I planted the wisteria there."], ["Clémence", "I built the maze to trap it. It doesn’t like being chased."], ["Barnabé", "I sat up waiting for it every night. Waiting doesn’t work."],
  ["Odile and Odette", "We both dreamed of the same window. It had six petals of glass."], ["Philibert", "I looked up for fifty years. It isn’t in the sky."], ["Séraphine", "Follow the flowers. They always know where it is."], ["Anatole", "I saw it in the lake one night. There was nothing on the land."],
  ["Hippolyte", "I dug for it. I got very wet."], ["Isabeau", "It comes closer when people are playing."], ["Papa", "Everybody before me had one answer. Nobody had ever put them together."]];

// What Papa says to the winner, one for each land behind the door (land-1 to land-6).
export const LANDS = [
  ["The Garden Under the Garden", "There you are. You thought this was the end of the hunt? My darling, this is only the gate."],
  ["The Lantern City", "I left a lantern lit for you every night. Come on, there’s a whole city to get lost in."],
  ["The Garden in the Sky", "Ten generations looked for a door. You’re the first to look past it. Now, which way shall we fall?"],
  ["The Valley of Giant Flowers", "You had to grow up to find it, and now you’re small again. Isn’t that the best trick?"],
  ["The Hidden Menagerie", "They’ve been waiting to meet you. Choose an elephant. Your journey is just beginning."],
  ["The Kingdom of Gentle Giants", "I never left, you know. I only went on ahead. Hurry up, the giraffes are dying to meet you."],
].map(([name, papa], i) => ({ id: i + 1, name, papa, film: !i }));

// Things painted on their own (i-<id>.webp): the answers in the rose garden and the things on the butler's tray.
export const THINGS = { sundial: "Sundial", windmill: "Windmill", beehive: "Beehive", stars: "Stars", watch: "Clock", plant: "Plant", footprints: "Footprints", feather: "Peacock’s tail", bell: "Bell", tree: "Tree", lake: "Lake", horse: "Carousel horse", book: "Book", mirror: "Mirror",
  cello: "Cello", candle: "Candle", towel: "Towel", onion: "Onion", key: "Key", umbrella: "Umbrella", boat: "Paper boat", rose: "Rose", teacup: "Teacup", spoon: "Spoon", glasses: "Glasses", crown: "Crown", moth: "Moth", pear: "Golden pear" };
export const RIDDLES = [["I have a face, but I never smile. I tell you the time, but I never tick. When the sun hides, so do I.", "sundial", "watch"], ["I wear sails, but I have never seen the sea.", "windmill", "boat"], ["I make my own gold, and a thousand tiny swords guard it.", "beehive", "crown"],
  ["We come out every night without being called, and vanish every morning without being stolen.", "stars", "moth"], ["I have two hands and cannot clap.", "watch", "sundial"], ["I drink with my feet and dine on sunshine.", "plant", "lake"], ["The more of me you take, the more you leave behind.", "footprints", "pear"],
  ["I have a hundred eyes, and I cannot see with any of them.", "feather", "glasses"], ["I have a tongue, but I stay silent until somebody swings me.", "bell", "spoon"], ["I dress for summer and undress for winter.", "tree", "umbrella"], ["I can carry the moon, but I drop every pebble.", "lake", "spoon"],
  ["I gallop all day and never leave home.", "horse", "windmill"], ["I have a spine but no bones, and leaves but no branches.", "book", "tree"], ["Raise your right hand and I raise my left.", "mirror", "watch"], ["I have a neck but no head, a body but no arms, and I only sing for a bow.", "cello", "bell"],
  ["I am tall when I am young and short when I am old.", "candle", "tree"], ["The more I dry, the wetter I get.", "towel", "umbrella"], ["Take off my coat, and you will be the one who cries.", "onion", "pear"], ["I have teeth but never bite, and every door knows me.", "key", "crown"], ["I go up when the rain comes down.", "umbrella", "boat"],
  ["I only float while nobody unfolds me.", "boat", "rose"], ["Kings wear me on their heads, and it never keeps the rain off.", "crown", "umbrella"], ["I fall in love with every lamp I meet.", "moth", "candle"]];

// Four books to pull in the right order.
export const BOOKS = [["Read us in the order the garden does, starting when the snow melts.", ["Daffodil", "Poppy", "Grapes", "Holly"]], ["Read us in the order a day does, starting when the birds do.", ["Dawn", "Noon", "Sunset", "Midnight"]], ["Smallest first. The ladybird insists.", ["Ladybird", "Robin", "Fox", "Horse"]],
  ["Read us in the order a butterfly does.", ["Egg", "Caterpillar", "Cocoon", "Butterfly"]], ["Lightest first, and don’t drop the last one.", ["Feather", "Teacup", "Cello", "Piano"]], ["Read us in the order a cook does.", ["Seed", "Wheat", "Flour", "Bread"]], ["Read us in the order a river does.", ["Raindrop", "Stream", "River", "Sea"]],
  ["Slowest first. The snail is in no hurry.", ["Snail", "Duck", "Horse", "Swallow"]], ["Read us in the order the family got about.", ["Horse", "Steam train", "Motor car", "Aeroplane"]]];

// The clock tower: an hour and a number of minutes, each hidden in a few words.
export const HOURS = { 1: ["a unicorn’s horns"], 2: ["a swan’s wings", "the wheels on a bicycle"], 3: ["the corners of a triangle"], 4: ["the seasons", "the strings on a cello"], 5: ["the toes on one foot"], 6: ["a bee’s legs", "the petals in the secret window"], 7: ["the days in a week", "the colours in a rainbow"], 8: ["a spider’s legs"], 9: ["a cat’s lives"], 10: ["the generations in this family", "your fingers and thumbs"], 11: ["the players in a football team"], 12: ["the months in a year", "the eggs in a dozen"] };
export const MINUTES = { 0: ["no minutes at all, right on the hour"], 5: ["the toes on one foot"], 10: ["two hands’ worth of fingers and thumbs"], 15: ["a quarter of an hour"], 20: ["all your fingers and toes"], 25: ["five times five"], 30: ["half an hour"], 35: ["five weeks, counted in days"], 40: ["eight times five"], 45: ["three quarters of an hour"], 50: ["half of a hundred"], 55: ["five less than an hour"] };

// The last riddle, asked through the door. Right answer first.
export const DOOR = [["You can only keep me after you have given me to somebody. What am I?", ["A promise", "A secret", "A letter", "A key", "A present"]], ["I follow you all day in the sun, and leave you in the dark. What am I?", ["Your shadow", "The moon", "A bee", "The wind", "A sunflower"]],
  ["I never start a conversation, but I always have the last word. What am I?", ["An echo", "A parrot", "A book", "A bell", "A butler"]], ["The more of us there are, the less you can see. What am I?", ["Darkness", "Stars", "Candles", "Windows", "Roses"]], ["Whoever makes me gives me away. Whoever has me can’t see me on their own face. What am I?", ["A smile", "A crown", "A mask", "A hat", "A mirror"]],
  ["I get bigger every time you share me, and I cost nothing. What am I?", ["Happiness", "A cake", "A garden", "A candle", "A house"]], ["Take one out and the hole gets bigger. What am I?", ["A spadeful of earth", "A tooth", "A star", "A button", "A feather"]], ["I’m always on my way and I never arrive. What am I?", ["Tomorrow", "A train", "A snail", "The sea", "A swallow"]]];
