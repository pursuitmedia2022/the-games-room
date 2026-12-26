// What the Pharaoh says in Mine's Bigger (games/table/mines-bigger.js) when they climb up over the footer. Short: two lines of about 26 letters.
// {name} is always somebody he is talking to; {who} is somebody he is talking about. A player with no name of their own becomes "darling" and "you" (speak()).
export const PHARAOH = {
  start: ["Build me something tall. Straight would be nice.", "Whoever builds tallest may stand near me.", "Up, please. As far as it goes."],
  fall: ["{name}! That was load bearing!", "Look, {who} has invented rubble.", "A broom for {who}, please.", "That was a very quick building, {name}.", "I only blinked, {name}. Where did it go?", "It was a lovely tower, {name}. Briefly."],
  miss: ["You missed, {name}. The pile is over there.", "{name}, darling. Aim for the stones.", "That one was mine, {name}. I liked that one."],
  hot: ["Ooh, {name}. Straight as my nose.", "You may stand in my shade, {name}.", "Now that is showing off, {name}. More.", "Everyone else, watch and feel bad."],
  floor: ["A golden floor, {name}! I’d live there.", "Put a cat in that one, {name}.", "Gold, {name}. You do know me."],
  zone1: ["I can see my house. All of it."], zone2: ["Mind the clouds, they stain."], zone3: ["Do not park in front of the sun."], zone4: ["The gods say keep the noise down."], zone5: ["Is anybody else cold?"], zone6: ["I have run out of Egypt."], zone7: ["Tell the gods I said hello."], zone8: ["Can you see tomorrow from there?"],
};

/** Fills in the names. A player called "You" is spoken to as "darling" and about as "you". */
export function speak(line, name) {
  const you = name === "You", text = line.replace(/\{name\}/g, you ? "darling" : name).replace(/\{who\}/g, you ? "you" : name).replace("you has", "you have").replace(/^darling, darling/, "Darling").replace(", darling, darling", ", darling");
  return text.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
}
