// What the players say to each other in the wide jungle scenes of Snakes Alive! (lib/junglechat.js). One pair of lines a scene: somebody says something, somebody else answers.
// A line may start with a face: "shock:", "flat:" or "sly:" (otherwise the everyday one). Keep each under about 40 letters: two short rows in the box.
export const TALK = {
  climb: [
    ["Nobody look down.", "shock:I looked down."], ["Is this rope safe?", "sly:It was free."], ["Are we nearly there?", "flat:We just left."], ["flat:Whose idea was this?", "sly:The map’s."], ["There’s a lift round the back.", "shock:NOW you tell us!"],
    ["Race you to the top!", "flat:You win. Go away."], ["shock:My bum is asleep.", "flat:Lucky bum."], ["I can see the temple!", "flat:That’s a sandwich."], ["flat:I packed light.", "shock:You packed a kettle!"], ["Somebody’s foot is in my face.", "sly:We don’t have feet."],
  ],
  bridge: [
    ["shock:We’re all going to die.", "sly:You first."], ["Don’t rock the bridge.", "sly:This bridge?"], ["How old is this thing?", "flat:Older than your jokes."], ["shock:Did you hear a crack?", "flat:That was my back."], ["One at a time, it says.", "shock:Where does it say that?"],
    ["What’s holding this up?", "flat:Hope, mostly."], ["Lovely view.", "shock:My eyes are shut."], ["I counted the planks.", "flat:And? Any missing?"], ["flat:Who weighs the most?", "shock:Nobody answer that!"], ["We should sing something.", "flat:We should not."],
  ],
  log: [
    ["flat:Are we sure this one’s a log?", "sly:Poke it and find out."], ["I think we’re lost.", "flat:I’ve thought so since Monday."], ["What’s that smell?", "flat:Nature. Or you."], ["shock:Something moved!", "flat:It was a leaf. Again."], ["The map says go left.", "shock:There is no left!"],
    ["Is it lunchtime yet?", "flat:You ate the lunch."], ["shock:I stepped in something.", "sly:It stepped in you."], ["Listen. Total silence.", "flat:Not any more."], ["I know a short cut.", "shock:Please, not again."], ["This moss is so soft.", "shock:That’s my beard!"],
  ],
  falls: [
    ["This mist is ruining my hair.", "sly:What hair?"], ["Last one in is a rotten egg!", "flat:I’m made of plastic."], ["shock:Something touched me!", "sly:Sorry. That was me."], ["Can everybody swim?", "flat:Chips sink. Look it up."], ["Is this water clean?", "flat:It was, before you."],
    ["We could live here.", "flat:There’s no telly."], ["Who needs the loo now?", "shock:Everybody!"], ["shock:These stones are wobbly.", "sly:That one’s a turtle."], ["It’s so peaceful here.", "flat:Then stop talking."], ["I’m saving this for my wallpaper.", "flat:You don’t have walls."],
  ],
  night: [
    ["There are only {n} of us, right?", "shock:Then who’s blinking?"], ["shock:What was that noise?", "flat:My tummy."], ["Did anybody bring a torch?", "flat:We’re standing next to three."], ["I’m not scared.", "sly:Then you go first."], ["shock:Something’s watching us.", "flat:About nine somethings."],
    ["Let’s tell ghost stories!", "shock:Let’s not!"], ["Are glowing mushrooms safe?", "sly:Lick one and see."], ["I spy with my little eye…", "shock:Too many eyes!"], ["shock:Hold me.", "flat:With what?"], ["Goodnight, everybody.", "shock:Nobody is sleeping!"],
  ],
};
/** Something only this character would say, wherever they are. */
export const OWN = {
  fedora: ["This jungle ain’t big enough.", "flat:It’s enormous."], vader: ["Can you feel the groove?", "shock:That’s an earthquake."], t800: ["This walk will be the death of me.", "sly:Bit late for that."], hover: ["In my village we call this a hill.", "flat:It’s a puddle."],
  ring: ["I only stand on one leg.", "flat:You have none."], saber: ["My sequins attract the snakes.", "shock:Then stand over there!"], flux: ["shock:Why do they all look hungry?", "sly:You’re a nacho."], fin: ["Sharks don’t do hills.", "flat:Sharks don’t do talking."],
  specs: ["I shall magic us there!", "shock:Remember last time?"], shield: ["My great-gran lived here.", "sly:How did that go?"], hammer: ["Where’s the deep end?", "flat:Take off the helmet."], batsig: ["Finally, some proper dark.", "flat:It’s noon."],
  slipper: ["This mist is ruining my hive.", "shock:It’s buzzing!"], moonbike: ["My hair says go left.", "shock:All of it?"], ticket: ["Is it warm, or is it me?", "flat:You’re wearing fur."], gauntlet: ["Keep up, dearies. I’m only 84.", "shock:Slow down, Nana!"],
  chocs: ["My curlers have been in since 1974.", "sly:Nearly done?"], tricorn: ["Kiss me and I turn into a prince.", "flat:No, thank you."], top: ["Group hug?", "shock:Absolutely not!"], pills: ["Is that bamboo?", "flat:Stop eating the bridge."],
};
