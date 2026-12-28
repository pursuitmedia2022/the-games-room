// What the climbers of Uphill Battle say to each other on the way up (lib/slopechat.js). One pair of lines a scene: somebody says something, somebody else answers.
// A line may start with a face: "shock:", "flat:" or "sly:" (otherwise the everyday one). Keep each under about 38 letters: two short rows on the board.
export const TALK = {
  ledge: [
    ["shock:Where’s the rest of the path?", "flat:That was the path."], ["Whatever you do, don’t sneeze.", "shock:Ah… AH…"], ["How far down is it?", "flat:Only once."], ["Everybody breathe in.", "flat:This IS me breathing in."], ["The brochure said “gentle stroll”.", "sly:The brochure was written indoors."],
    ["Can we swap places?", "shock:HOW?"], ["shock:I can’t feel my knees.", "flat:You’ve never had knees."], ["Lovely spot for a picnic.", "sly:You hold the plates."], ["shock:I’m frozen with fear!", "flat:No, that’s just frozen."], ["Who read the sign?", "flat:It says we should’ve turned back."],
  ],
  avalanche: [
    ["shock:WHO YODELLED?", "sly:It was a very good yodel."], ["Is it still behind us?", "shock:DON’T LOOK BACK!"], ["I only sneezed!", "shock:You sneezed a MOUNTAIN!"], ["At least it’s downhill.", "flat:The flag is UP hill."], ["shock:Every chip for themselves!", "flat:What happened to teamwork?"],
    ["Fresh powder, everybody!", "shock:TOO FRESH!"], ["Can we outrun it?", "sly:I only have to outrun you."], ["shock:Roll! Roll!", "flat:Finally, a skill we have."], ["I dropped my sandwich!", "shock:LEAVE THE SANDWICH!"], ["They said it might snow.", "flat:They were right."],
  ],
  bridge: [
    ["shock:Who’s jumping?", "sly:Nobody. That’s the wind."], ["There’s a plank missing.", "flat:There’s two. Keep smiling."], ["When was this last checked?", "flat:We’re checking it now."], ["shock:Why is it swinging?", "sly:It’s dancing with you."], ["Don’t look down.", "shock:Why are there clouds down there?"],
    ["Is it strong enough?", "flat:Ask me on the other side."], ["You go first.", "shock:We’re all already on it!"], ["I’ll just tighten this knot…", "shock:DON’T TOUCH THE KNOT!"], ["There’s ice on the ropes.", "flat:There’s ice on my nose."], ["It’s not far now.", "flat:You said that on Thursday."],
  ],
  wall: [
    ["We’re all on one rope, yes?", "shock:Whose shoelace is this?"], ["Is it slippery up there?", "flat:It’s a wall of ICE."], ["Nobody lick the wall.", "sly:Too late. Thend help."], ["I’ve got a good grip.", "shock:That’s my beard!"], ["Is there a lift?", "flat:You’re hanging off it."],
    ["Pull!", "flat:I thought YOU were pulling."], ["This is a frozen waterfall!", "shock:What if it thaws?"], ["shock:The rope’s gone tight!", "flat:That’ll be everybody else."], ["Nice view from here.", "flat:I can only see your hat."], ["Are we climbing or falling?", "sly:Let’s see where we end up."],
  ],
  crevasse: [
    ["Is this ladder ours?", "sly:It is now."], ["How deep is it?", "flat:My hat’s still falling."], ["Hellooo down there!", "shock:Somebody said hello back!"], ["shock:It’s wobbling!", "flat:You’re wobbling. It’s bending."], ["One at a time, please!", "sly:Nobody ever listens."],
    ["Mind the gap.", "flat:It IS the gap."], ["I dropped my phone in there.", "flat:Good. Peace at last."], ["My ladder safety badge says…", "shock:LESS TALKING, MORE CROSSING!"], ["Could we go around it?", "flat:It’s nine kilometres long."], ["shock:Which rung is loose?", "sly:You’ll be the first to know."],
  ],
  cave: [
    ["Nobody shout in here.", "shock:WHY NOT?"], ["It’s like being in a fridge.", "sly:Anybody seen the cheese?"], ["Those icicles look sharp.", "flat:Then stop humming at them."], ["Free ice for the esky!", "flat:We didn’t bring an esky."], ["shock:It moved! The ice moved!", "flat:Glaciers do. Very slowly."],
    ["I could live here.", "flat:You’d be a chip off the ice block."], ["Is it warmer in or out?", "flat:No."], ["Ooh, my reflection!", "sly:The ice has had a hard life."], ["How old is this ice?", "sly:Nearly as old as your jokes."], ["Break the ice, somebody.", "shock:NOT LITERALLY!"],
  ],
  blizzard: [
    ["Is everybody here?", "flat:I can’t see everybody."], ["Who’s the quiet one at the back?", "sly:That’s a snowman."], ["I think it’s easing off.", "flat:That was my scarf over your eyes."], ["Which way is up?", "flat:The way that hurts."], ["It’s a bit fresh.", "shock:My eyebrows snapped off!"],
    ["Lovely day for a walk.", "flat:Name one lovely thing."], ["shock:We’re lost!", "sly:You can’t be lost if nobody’s looking."], ["I’ll follow you.", "shock:I was following YOU!"], ["Should’ve gone to Bali.", "flat:I said Bali. I SAID Bali."], ["The snowman’s looking at me.", "sly:He thinks you’re cold."],
  ],
  camp: [
    ["Whose turn to cook?", "flat:We’ve got one marshmallow."], ["Who snores?", "flat:You set off two avalanches."], ["Look at those lights!", "sly:It’s the sky’s disco."], ["shock:What was that howl?", "flat:That was dinner. My tummy."], ["One tent. How many of us?", "shock:I’m not sleeping next to feet!"],
    ["The snags are ready!", "flat:Those are the tent pegs."], ["I’ll take first watch.", "flat:You’re already asleep."], ["Sing us a campfire song!", "shock:Remember the avalanche!"], ["I’m warm on one side only.", "flat:Rotate. Like a chook."], ["Early start tomorrow.", "shock:How early is early?"],
  ],
  ridge: [
    ["Left is a long way down.", "flat:And right?"], ["What a sunrise!", "flat:Somebody forgot the coffee."], ["shock:Nobody push!", "sly:Nobody was. Until now."], ["Is that the top?", "flat:No. That’s the top’s little brother."], ["I can see for miles!", "shock:I can see MY LIFE!"],
    ["Walk in a straight line.", "sly:Not after last night."], ["Say cheese!", "shock:DON’T step back!"], ["We’re above the clouds!", "flat:And the shops."], ["That flag’s close!", "sly:Close to a very steep bit."], ["It’s so romantic up here.", "flat:Please hold somebody else."],
  ],
  prints: [
    ["Somebody’s got big feet.", "shock:WHO, though?"], ["Six toes. Is that normal?", "flat:Five. One’s a pebble."], ["Let’s follow them!", "shock:Let’s NOT follow them!"], ["Which way was it going?", "flat:To the cave. With the eyes."], ["Hello, Mister Yeti!", "shock:Don’t wake him up!"],
    ["Probably just a bird.", "flat:How big is your bird?"], ["shock:The cave just blinked.", "sly:Caves don’t blink. Run."], ["Size 94, I’d say.", "flat:Imagine the socks."], ["Is it friendly?", "sly:Go and ask. We’ll wait."], ["This one’s still warm.", "shock:WHY did you check?"],
  ],
};
/** Something only this character would say, wherever they are, or only in the places named after the two lines. */
export const OWN = {
  fedora: ["This mountain ain’t big enough.", "flat:It’s got its own weather."], vader: ["Get down! And boogie!", "shock:Just the first bit!", "avalanche ridge ledge"], t800: ["I’m chilled to the bone.", "flat:You’re ONLY bone."], hover: ["We call this shorts weather.", "flat:You’re blue.", "blizzard wall ridge camp"],
  ring: ["Flamingos go south for winter.", "flat:We noticed. This is up."], saber: ["Snow is just nature’s glitter.", "flat:I’ve got it in my ears."], flux: ["shock:My cheese has gone hard.", "sly:Still smells the same."], fin: ["I’m more of a beach fish.", "flat:Sharks are never “beach fish”."],
  specs: ["I’ll magic us to the top!", "shock:We’re still a frog from last time!"], shield: ["My lot loved an ice age.", "sly:Did they, though?"], hammer: ["Permission to abandon ship!", "flat:It’s a mountain."], batsig: ["Everybody huddle in my fur!", "flat:It’s got a sandwich in it.", "blizzard cave camp"],
  slipper: ["My bees want to go home.", "shock:They told you that?"], moonbike: ["My snakes have gone stiff.", "sly:Suits you. Very spiky."], ticket: ["Smells like Mum’s place.", "shock:Your mum lives HERE?", "prints cave blizzard camp"], gauntlet: ["Hurry up, I’ve got bingo at six.", "shock:Wait for us, Nana!"],
  chocs: ["This wind is ruining my set.", "flat:It’s been up since 1974."], tricorn: ["Frogs freeze solid, you know.", "sly:Promises, promises."], top: ["Cold? Come here for a cuddle!", "shock:NO! No cuddles!"], pills: ["Is there bamboo at the top?", "flat:There’s a flag. Don’t eat it."],
};
