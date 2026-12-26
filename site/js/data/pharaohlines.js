// What the Pharaoh says in Mine's Bigger (games/table/mines-bigger.js), beside his throne. One line each, short enough to read across the room.
// {name} is always somebody he is talking to; {who} is somebody he is talking about. A player with no name of their own becomes "darling" and "you" (speak()).
export const PHARAOH = {
  start: ["I’m planning to be dead for ages. Build me something nice.", "Whoever builds biggest gets the honour of burying me.", "Chop chop. I’m not getting any younger, or any deader."],
  round: ["Next lot of stones. Do try to stack them this time.", "Fresh dice! Somebody impress me.", "I could have built three of these by now. I haven’t, but I could have.", "Less chatting. More pyramid.", "Is it me, or is that one leaning?", "My mother had a bigger one than this.", "Remember, I’ll be in there forever. So, cup holders."],
  six: ["Six stones, {name}? Steady. You’ll pull something.", "Six! Look at the arms on {who}.", "Now that’s a delivery. Well done, {name}.", "Six! I felt that through the throne."],
  build: ["Lovely, {name}. Everyone else, look at that and have a think.", "Take your time, {name}. I’m only planning to die once.", "Not bad, {name}. Not good. But not bad.", "Yes, {name}. More of that, please.", "Is that straight, {name}? It doesn’t look straight.", "I’ve seen neater, {name}. I’ve also seen worse.", "Keep going, {name}. I have a lot of shoes to fit in there."],
  three: ["Three stones, {name}. Is that a pyramid or a step?", "All night, {name}. All night, and you’ve built a bench.", "Three, {name}? Don’t strain yourself."],
  croc: ["Nobody move. He’s only had breakfast.", "Bad luck, {name}. He likes the crunchy bits.", "He’s not greedy. He’s big boned.", "That’s not a doorway, {name}. That’s a bite.", "Ooh. Right in the masonry, {name}."],
  hungry: ["Nothing there to eat. Now he’s looking at me.", "Poor thing. He came all this way for nothing."],
  cat: ["I saw nothing. That cat is sacred.", "She does what she likes, {name}. She’s a god.", "Theft? No. She calls it shopping.", "You left them lying about, {name}. Be fair."],
  slow: ["I’ll be a mummy before you pick, {name}.", "Any century now, {name}.", "Wake me when {who} decides."],
  lead: ["Suddenly I’m very fond of {who}.", "Now that is a pyramid, {name}. Has anyone fed the crocodile?", "Measure me up, {name}. I think I’ve found the one."],
  last: ["{name}, darling. That isn’t a pyramid. It’s a patio.", "Where’s yours, {name}? Oh. I was standing on it.", "Very modern, {name}. Very flat."],
  layer: ["A whole layer, {name}! With gold bits! I love gold bits.", "Look at that, {name}. It’s got edges and everything."],
  cap: ["A golden top! Quick, everyone. {name} is about to be unbearable.", "It’s finished! It’s pointy! Oh, {name}, it’s so pointy."],
  dawn: ["The sun’s coming up. I burn very easily.", "Nearly morning. Pencils down soon."],
  tie: ["Two the same? Well, I can’t be buried twice. Roll for it."],
  win: ["I’ll take it. Now, who’s coming in with me?", "It’s perfect, {name}. I could just die.", "Bury me in that one. Not yet! Put that down."],
  rival: ["I’ll take that one. Yours can be the shed, {name}.", "Lovely effort, {name}. I’ll keep my sandals in yours."],
};

/** Fills in the names. A player called "You" is spoken to as "darling" and about as "you". */
export function speak(line, name) {
  const you = name === "You", text = line.replace(/\{name\}/g, you ? "darling" : name).replace(/\{who\}/g, you ? "you" : name).replace(/when you decides/, "when you decide").replace(/^darling, darling/, "Darling").replace(/darling is about/, "you are about");
  return text.replace(/(^|[.!?] )([a-z])/g, (m, a, b) => a + b.toUpperCase());
}
