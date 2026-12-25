// The eight Broadside captains (Kevin 2026-12-25: "pick your character at the start and then you are that character").
// id = the name of the pictures and films in /brand/broadside and of the jokes in broadsidelines.js. crew = how the headlines name them,
// short = the "Sail with ..." button, col = the colour behind them, hello = what they say when you look at them, mum = their mumble (lib/samples.js).
// Fonts are set by the class c-<id> in css/broadside.css. flip: this captain's talking films stand on the right (everybody else's on the left).
export const CAPTAINS = [
  { id: "dregs", name: "Captain Dregs", crew: "The Pirates", kind: "Pirates", short: "Dregs", col: "#5a1a1c", hello: "I don’t have a plan. That’s what makes me so hard to predict.", mum: "mum-dregs" },
  { id: "wigglesworth", name: "General Wigglesworth", crew: "The British", kind: "British", short: "Wigglesworth", col: "#1c3f94", hello: "I have never been on a boat before. How hard can it be?", mum: "mum-wigglesworth", flip: true },
  { id: "gouda", name: "Admiral van Gouda", crew: "The Dutch", kind: "Dutch", short: "van Gouda", col: "#ee7a1c", hello: "My hat is cheese, my beard is ginger, and my cannons are fully paid off.", mum: "mum-gouda" },
  { id: "baguette", name: "Baron de Baguette", crew: "The French", kind: "French", short: "Baguette", col: "#2a47a8", hello: "I do not miss. The sea was simply in the way of my genius.", mum: "mum-baguette" },
  { id: "buck", name: "Admiral Buck Thunder", crew: "The Americans", kind: "American Navy", short: "Buck", col: "#26345f", hello: "I brought ribs, an eagle and no plan whatsoever.", mum: "mum-buck" },
  { id: "churro", name: "Don Churro", crew: "The Spanish", kind: "Spanish", short: "Churro", col: "#c4201c", hello: "Surrender now. I have a nap at two.", mum: "mum-churro" },
  { id: "olga", name: "Olga the Unreasonable", crew: "The Vikings", kind: "Vikings", short: "Olga", col: "#2b7470", hello: "I AM USING MY INDOOR VOICE. YOU ARE STILL OUTDOORS.", mum: "mum-olga" },
  { id: "fondue", name: "Admiral Heidi Fondue", crew: "The Swiss Navy", kind: "Swiss Navy", short: "Heidi", col: "#a01c2a", hello: "So this is the sea. It’s like a lake that nobody tidied.", mum: "mum-fondue" },
];
export const CAPTAIN = Object.fromEntries(CAPTAINS.map((c) => [c.id, c]));
/** Somebody nobody has picked yet. */
export const spare = (taken) => { const free = CAPTAINS.filter((c) => !taken.includes(c.id)); return free[Math.floor(Math.random() * free.length)].id; };
