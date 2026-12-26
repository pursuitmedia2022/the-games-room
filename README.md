# The Games Room

Ten quick trivia and party games in one place, covering general knowledge, history, science, geography, sport, music, and film and TV.

| Game | Type | How it plays |
| --- | --- | --- |
| 🎬 Final Reel | Classic | 1 to 8 players. Roll the die, race round the reel and win a piece in every subject. Hold all 7, then answer the Final Reel question to win. |
| 📺 Live at Eight (id `one-take`) | Classic | A live TV quiz where everyone stands on a trapdoor. One wrong answer drops you through the floor. |
| 🖼️ Picture This | Classic | A picture is hidden under 16 tiles that clear one by one. Answer early. Each tile still covering it is worth 10. |
| 🕵️ Lie Detector | Classic | The Truth Machine: truth or lie? Every wrong call pours gunge into your tank, and the third gunges you. Faster right answers score up to 50. With phones it is twelve tests, and a gunging costs half your points. |
| ⚖️ Double Bill | Classic | Two options, one question. Pick left or right before the clock runs out. |
| 🎧 Sound Check | New | All music. Round 1 music trivia, round 2 Name the Decade, round 3 Who's That? (guess the artist from clues). |
| 🗓️ Timeline | New | Tap four events from oldest to newest. 6 rounds. |
| 🧩 Odd One Out | New | Odd One Overboard: hot air balloons sinking over sharks. Three of four crates belong together; throw the odd one out to climb. Highest after ten rounds wins. |
| 🎯 Close Call | New | Number questions answered with a slider. The closer you are, the more you score. |
| 🏛️ Sum of the Gods | New | Maths on Mount Olympus. Every player is a god on a marble column: make Zeus's number, choose a Mortal, Hero or God sum, then chop the heads off the Hydra. 1 to 8 players. |
| 🪜 The Ladder | New | Ten rungs, each harder and worth more. Bank your points or climb. A wrong answer drops you to the safe rung. |

The five classics are rebuilt from the Games Night games in The Collection, opened up from film-only to every subject.

Built for a TV first: everything scales up on big screens, and the arrow keys (or a TV remote) move between controls.

## Playing together

Every game works for one player on the TV, or for up to 8 players using their phones as controllers.

1. On the TV, press **Open a room** on the home screen. It shows a 4-letter room code and a QR code.
2. Each player opens `/play` on their phone (or scans the QR code), types the code and their name.
3. Pick any game. Everyone answers on their own phone at the same time; the TV shows the question, who has answered, and the scores.

Final Reel also works without phones: pick the number of players and pass the remote.

## High scores

Every game has one online high score board for everyone who plays. Party players go on the board under their phone names; a solo player types a name when their score makes the top 20. If the server can't be reached, the board falls back to the scores saved on that device.

## How it's built

- `site/`: the whole front end, plain HTML, CSS and JavaScript modules with no build step. `site/play.html` is the phone controller.
- Quiz screens on TV and computer use three columns (picture | question and answers | leaderboard), set up by `site/js/lib/qside.js` and the `.q3` rules in `site/css/app.css`.
- `worker/index.js`: a Cloudflare Worker that serves `site/`, plus two Durable Objects:
  - `Room`, one per room code: holds the TV's and phones' WebSocket connections and passes messages between them.
  - `Leaderboard`, one per game: the high score table, in SQLite.

## Running it

```bash
npm install
npm run dev      # the Worker and site at http://127.0.0.1:8787 (rooms and high scores work locally)
npm test         # in a second terminal: plays every game solo, then as a TV with three phones
npm run deploy   # publishes to Cloudflare as the Worker "the-games-room" (run `npx wrangler login` once first)
```

`npm run dev:static` serves just the site with no server: every game still works single-player, and high scores are kept on the device.

## Rebranding

All branding lives in three places:

- `site/js/brand.js`: the name, tagline and logo path. Set `logo` to an image in `site/brand/` and it replaces the text name in the header.
- `site/css/theme.css`: every colour, the fonts, corner radius and shadows, as CSS variables, with light and dark palettes. Each game card has its own colour, `--game-1` to `--game-8`.
- `site/brand/`: the logo and icon files.
- Fonts are loaded in `site/index.html` (currently Fraunces and Inter from Google Fonts).

Nothing else in the app hard-codes a colour or font.

## Adding questions

All content is plain data in `site/js/data/`:

| File | Used by |
| --- | --- |
| `questions.js` | Live at Eight, Final Reel, The Ladder, Sound Check round 1. Multiple choice, by subject, with difficulty 1 to 3. |
| `truefalse.js` | Lie Detector |
| `pictures.js` | Picture This (emoji for now; an entry can use `img` for a real picture) |
| `music.js` | Sound Check rounds 2 and 3 |
| `timeline.js` | Timeline (and Double Bill's "Which came first?" pairs) |
| `doublebill.js` | Double Bill |
| `oddoneout.js` | Odd One Out |
| `closecall.js` | Close Call |

Subjects are listed in `subjects.js`. Scores are always whole tens.
