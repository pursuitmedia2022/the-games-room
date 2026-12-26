// What the King says from his bath in Kings Cup, The King's Bathwater (lib/bathstage.js). {n} is the player's name. Short: they float next to him.
export const BATH = {
  hello: ["Do you mind? I'm soaking.", "Close the door. There's a draught.", "Nobody look below the foam.", "This is a private bath, you know."],
  // a card that isn't a King, by its rank
  1: ["Drink up. I've got all night.", "A waterfall! In my bathroom!"],
  2: ["Point the finger, {n}.", "Ooh. Who don't you like?"],
  3: ["Unlucky, {n}.", "Just you, {n}. How sad."],
  4: ["Mind the floor. It's wet.", "Don't lick anything down there."],
  5: ["Bottoms up, gentlemen.", "Not me. I'm a king, not a guy."],
  6: ["Cheers, ladies.", "Ladies first. Finally."],
  7: ["Not that hand. I was using it.", "Hands up! Not you, duck."],
  8: ["Choose wisely, {n}.", "My mate is a duck."],
  9: ["Nothing rhymes with loofah.", "I rhyme 'tub' with 'tub'."],
  10: ["My category is soap.", "I'd say ducks. I always say ducks."],
  11: ["My rule is: knock first.", "A new law! I'll have it stamped."],
  12: ["Is that a question?", "Who wants to know?"],
  // a King: each one tips more drink into the bath
  k1: ["Was that beer? In my bath?", "Excuse me! I'd only just rinsed!"],
  k2: ["It's gone a funny colour.", "The duck is feeling unwell."],
  k3: ["Something just touched my leg.", "It's more drink than bath now."],
  k4: ["You're not going to drink that?", "Oh no. {n}. I've been in here for days."],
  done: ["That was mostly feet.", "{n}. I wee in there.", "Well, now I'm cold."],
};
