// What Dickie Velour, the host, says beside the board (games/table/rich-pickings.js). Two short lines at most, about 60 letters in all.
// {n} somebody's name, {a} an answer, {k} an amount of money, {c} a category.
export const DICKIE = {
  hello: ["Good evening! I’m Dickie Velour. You’re welcome.", "Hello, gorgeous. And hello to the rest of you."],
  again: ["Back for more? You people have no shame.", "Again? I’ve only just sat down."],
  read: ["Ooh, I know this one. No, I don’t.", "Take your time. I’m paid by the hour.", "I wrote this one in the bath.", "My mother would get this. She’s a goat.", "Easy! Well, it’s easy with the answer in my hand.", "Think hard. I’ve seen some of you think. Harder.", "Careful. That’s real pretend money.", "Fingers on buzzers. Your own buzzers, please.", "I had this one tattooed. I can’t show you where.", "Nobody look at me. I’m only here for the lighting.", "Oh, this one’s good. Drumroll. No? Suit yourselves.", "If you don’t know, look confident. It’s how I got this job."],
  think: ["Hands up if you’re panicking. Just me?", "Take your time. My moustache isn’t going anywhere."],
  hurry: ["Tick tock! My hair is wilting.", "Hurry up, love. I’ve got a perm at four.", "Quickly! The spotlight’s melting my glue."],
  lead: ["{n} is in front! Everybody else, try harder.", "{n} takes the lead. I’d like to be adopted.", "Look at {n}, out in front! {k} and still no taste."],
  minus: ["{n} now owes me money. I know where you live.", "{n} is below zero. That takes real talent.", "{k}, {n}! You’d be richer in bed."],
  one: ["Eyes on the board, hands on your buzzers.", "Here we go! It’s not my money, so be brave."],
  two: ["Round two. Everything’s worth double!", "Double the money now. Try not to look so scared."],
  pick: ["{n}, pick a square. Any square. Not that one.", "Your pick, {n}. Take your time. No, hurry up.", "{n} has the board. God help us.", "Go on, {n}. Something you actually know."],
  buzz: ["{n} thinks they know!", "{n}! That was quick. Suspiciously quick.", "Yes, {n}? Speak up, love.", "{n} got there first. Now what?"],
  right: ["Correct! That’s {k} for {n}.", "Yes, {n}! {k}, and don’t spend it on hats.", "“{a}” is right. {k} to {n}!", "{n} is right. I’m as surprised as you are."],
  big: ["{k}! My moustache just stood up.", "Yes! {k}! {n}, will you marry me?"],
  wrong: ["“{a}”? No. That’s {k} gone.", "“{a}”, {n}? Have a sit down. Minus {k}.", "No. But you said it so nicely, {n}.", "“{a}”? Security has been told."],
  slow: ["Too slow, {n}! I’ve grown another sideburn.", "Nothing, {n}? You pressed the button, love."],
  over: ["Anybody else?", "Can anybody do better?"],
  nobody: ["Nobody? I’ve had funerals livelier than this.", "Not one of you. I could hear my own trousers.", "Silence. It was “{a}”, since you didn’t ask."],
  double: ["Only {n} can answer, and it’s worth {k}!"],
  bell: ["That’s the bell! Leave the rest, they’re boring."],
  last: ["Last question! You’re betting your own money.", "One more. Risk it all! It’s not my money."],
  bet: ["The subject is {c}. How brave are you feeling?"],
  reveal: ["Let’s see your answers. Poorest first, sorry."],
  win: ["{n} wins with {k}! I taught you everything you know.", "It’s {n}! Somebody hold my glasses, I’m crying."],
  draw: ["It’s a draw! So really, I win."],
};
/** The tour before the first question: [which part of the screen is lit, what he says, what the phones say]. The games' own words, so keep them plain. */
export const TOUR = [
  ["wall", "This is the board. Six subjects, and more money means a harder question.", "Look at the board on the TV"],
  ["tile", "When it’s your turn, pick a square. That’s what the question is worth.", "You’ll pick squares here, on your phone"],
  ["row", "The question comes up on the big board. Wait for the light, then hit your buzzer!", "Try your buzzer!"],
  ["podiums", "This is your podium. Get it right, you win the money. Get it wrong, you lose it.", "Your money is on your podium"],
  ["", "Two boards, then one last question where you bet your money. The richest wins!", "The most money wins"],
];
