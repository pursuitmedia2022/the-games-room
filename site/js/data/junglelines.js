// What the players say to each other in the wide jungle scenes of Snakes Alive! (lib/junglescene.js). One pair of lines a scene: somebody says something, somebody else answers.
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
  raft: [
    ["Who’s steering?", "shock:I thought you were!"], ["Row faster!", "flat:With what arms?"], ["What does the X mean?", "sly:It means the shop was shut."], ["Smooth sailing, this.", "flat:We’re still tied up."], ["shock:Is that a hole?", "flat:It’s more of a feature."],
    ["I’m the captain!", "flat:Of what? It’s six logs."], ["Man overboard!", "flat:We’re all here."], ["What a lovely sunset.", "flat:It’s breakfast time."], ["I feel a bit seasick.", "sly:It’s a pond."], ["Are there fish in here?", "shock:Something licked me!"],
  ],
  cave: [
    ["Echo!", "flat:Please don’t."], ["We’re rich!", "flat:It’s a nice lamp."], ["Can I take one home?", "sly:It’s bigger than your home."], ["shock:Who turned the lights on?", "flat:The rocks did."], ["Nobody sneeze.", "shock:Ah… ah…"],
    ["Is this cave haunted?", "sly:Only since you came in."], ["It’s so pretty in here.", "flat:Thank you. I washed."], ["Which way is out?", "flat:The way we didn’t go."], ["shock:Something dripped on me.", "flat:Let’s say it was water."], ["Do bats live in here?", "sly:Look up. Slowly."],
  ],
  stairs: [
    ["How many steps are left?", "flat:All of them."], ["Why is it always stairs?", "sly:The Aztecs had good knees."], ["Is that the temple?", "flat:No, that’s the gift shop."], ["shock:I forgot my hat!", "flat:You’re wearing it."], ["Last one up buys lunch!", "shock:I’m on a budget!"],
    ["I’ll carry you!", "flat:With what?"], ["Can we stop for a minute?", "flat:We stopped a minute ago."], ["Do these go down as well?", "sly:Only very quickly."], ["I used to do this for fun.", "flat:You did not."], ["Smell that? Gold!", "flat:That’s your lunch."],
  ],
  rain: [
    ["Lovely weather.", "flat:For soup."], ["Nobody brought an umbrella?", "sly:We brought a salad."], ["It’s only a shower.", "shock:It has waves!"], ["My hair is ruined.", "flat:It’s a hat."], ["It’ll stop in a minute.", "flat:You said that on Tuesday."],
    ["Budge up, I’m getting wet!", "flat:Everybody’s wet."], ["shock:Was that thunder?", "sly:Somebody had beans."], ["I love the sound of rain.", "flat:I love the sound of indoors."], ["Do chips rust?", "shock:DO CHIPS RUST?"], ["Shall we make a run for it?", "flat:On what legs?"],
  ],
  canopy: [
    ["I can see my house!", "flat:That’s a cloud."], ["Are we in the clouds?", "sly:Your head always was."], ["Don’t let go!", "shock:Of what?"], ["Something’s in my leaves.", "sly:That’s a nest. Say hello."], ["shock:How do we get down?", "flat:Quickly, I expect."],
    ["Fresh air at last!", "shock:A bird did something!"], ["Who’s up for a branch meeting?", "flat:Leaf it."], ["The temple looks tiny!", "flat:It’s far away."], ["I’m king of the trees!", "sly:The twig is cracking."], ["It’s quiet up here.", "flat:It was."],
  ],
};
/** Something only this character would say, wherever they are, or only in the places named after the two lines. */
export const OWN = {
  fedora: ["This jungle ain’t big enough.", "flat:It’s enormous."], vader: ["Can you feel the groove?", "shock:That’s an earthquake."], t800: ["This walk will be the death of me.", "sly:Bit late for that."], hover: ["In my village we call this a hill.", "flat:It’s a puddle.", "climb stairs"],
  ring: ["I only stand on one leg.", "flat:You have none."], saber: ["My sequins attract the snakes.", "shock:Then stand over there!"], flux: ["shock:Why do they all look hungry?", "sly:You’re a nacho."], fin: ["Sharks don’t do hills.", "flat:Sharks don’t do talking.", "climb stairs"],
  specs: ["I shall magic us there!", "shock:Remember last time?"], shield: ["My granny lived here.", "sly:How did that go?"], hammer: ["Where’s the deep end?", "flat:Take off the helmet.", "falls raft rain"], batsig: ["Finally, some proper dark.", "flat:It’s noon.", "log cave rain"],
  slipper: ["This mist is ruining my hive.", "shock:It’s buzzing!", "falls rain bridge"], moonbike: ["My hair says go left.", "shock:All of it?"], ticket: ["Is it warm, or is it me?", "flat:You’re wearing fur.", "climb log falls stairs canopy"], gauntlet: ["Keep up, dearies. I’m only 84.", "shock:Slow down, Nana!"],
  chocs: ["My curlers have been in since 1974.", "sly:Nearly done?"], tricorn: ["Kiss me and I turn into a prince.", "flat:No, thank you."], top: ["Group hug?", "shock:Absolutely not!"], pills: ["Is that bamboo?", "flat:Stop eating our stuff.", "bridge raft log"],
};
/** What they say when a stone does something: whoever it happens to first, then somebody watching. In the monkey's scene the monkey answers. */
export const YELL = {
  bridge: [["Is this bridge meant to creak?", "shock:It’s meant to stay UP!"], ["shock:I felt a plank go!", "flat:That was two planks."], ["I’ll go first. It’s fine.", "sly:Mind the gap."], ["flat:I shouldn’t have had seconds.", "sly:Or thirds."]],
  snake: [["shock:Nice snakey…", "flat:It’s not a pet."], ["Don’t move. It can’t see us.", "sly:It can see you."], ["shock:Why is it smiling?", "flat:It’s lunchtime."], ["It’s only a statue!", "shock:It blinked!"]],
  boulder: [["Can you hear bowling?", "shock:RUN!"], ["shock:Which way do I go?", "sly:Not that way."], ["It’s only a pebble.", "flat:And you’re only a pancake."], ["I’ll stop it with my head.", "flat:Well, you did."]],
  trap: [["What a pretty flower!", "shock:It’s got teeth!"], ["Smells like strawberries.", "sly:Smells like you now."], ["I’ll just take a sniff.", "flat:It took a bite."], ["Is it a vegetarian?", "flat:Not any more."]],
  darts: [["I hate getting my jabs.", "flat:You’ve had five."], ["What’s that whistling?", "shock:Duck!"], ["shock:Who’s throwing those?", "sly:Bullseye!"], ["That face looks hungry.", "flat:You look like a pincushion."]],
  sand: [["flat:I’m not stuck. I’m resting.", "sly:It’s lovely for the skin."], ["Ooh, a warm bath!", "flat:It’s soup. We’re the soup."], ["shock:Somebody pull me out!", "flat:With what?"], ["I can touch the bottom!", "shock:Don’t touch my bottom!"]],
  web: [["shock:I’m stuck!", "flat:So is your hair."], ["It’s only a cobweb.", "shock:That’s a duvet!"], ["What a comfy hammock.", "sly:Tell the owner."], ["shock:Something’s behind me!", "sly:Eight somethings."]],
  axes: [["It’s all in the timing.", "shock:I can’t look!"], ["I’ve got this.", "flat:Famous last words."], ["Who dusts these?", "flat:Nobody twice."], ["Just a little off the top!", "shock:Not like that!"]],
  room: [["Is it me or is it getting smaller?", "shock:It’s NOT you!"], ["shock:Breathe in!", "flat:I’m a circle!"], ["Last one out is flat!", "shock:Wait for me!"], ["What a cosy room.", "shock:Too cosy!"]],
  wall: [["I’ll just lean here a minute.", "shock:Where did they go?"], ["This wall feels funny.", "shock:It ate them!"], ["Dead end. Oh well.", "flat:Hello? Anybody?"], ["Nice carving.", "shock:How did you do that?"]],
  skull: [["shock:It looked at me!", "sly:It likes you."], ["What big teeth it has.", "flat:So did your gran."], ["Finders keepers!", "shock:Put it back!"], ["Who shall I curse?", "shock:Not me! Not me!"]],
  mask: [["How do I look?", "sly:Better."], ["Does it come in blue?", "flat:Just put it on."], ["I feel invincible!", "flat:You look ridiculous."], ["It fits!", "sly:It’s the face I’d miss least."]],
  idol: [["Nobody will notice.", "shock:The floor noticed!"], ["It’s so shiny!", "flat:It’s also ticking."], ["shock:Did the ground just move?", "flat:Yes. Start running."], ["I’ll put it on my telly.", "sly:You won’t get that far."]],
  cart: [["shock:Where are the brakes?", "flat:You’re sitting on them."], ["Wheeee!", "shock:There’s no track!"], ["Is this thing safe?", "sly:It’s got a gold trim."], ["I want to go again!", "flat:We haven’t stopped yet."]],
  swing: [["What a lovely swing.", "sly:Ook ook!"], ["Not too high, please.", "sly:Hee hee hee!"], ["Who’s pushing?", "sly:Ook."], ["Nice monkey…", "sly:HEE HEE!"]],
};
