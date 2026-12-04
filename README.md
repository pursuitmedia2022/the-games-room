# The Games Room

Eight quick trivia and party games in one place, covering general knowledge, history, science, geography, sport, music, and film and TV.

| Game | Type | How it plays |
| --- | --- | --- |
| ⚡ One Take | Classic | 60-second quickfire. 10 points a right answer, a streak bonus every 3 in a row, and a wrong answer costs 3 seconds. Pick a subject or a mixed bag. |
| 🖼️ Picture This | Classic | A picture is hidden under 16 tiles that clear one by one. Answer early. Each tile still covering it is worth 10. |
| ✅ True or False | Classic | 15 statements, 8 seconds each. Faster right answers score up to 50. Pick a subject. |
| 🎧 Sound Check | New | All music. Round 1 music trivia, round 2 Name the Decade, round 3 Who's That? (guess the artist from clues). |
| 🗓️ Timeline | New | Tap four events from oldest to newest. 6 rounds. |
| 🧩 Odd One Out | New | Four answers, three share a link. Spot the odd one. |
| 🎯 Close Call | New | Number questions answered with a slider. The closer you are, the more you score. |
| 🪜 The Ladder | New | Ten rungs, each harder and worth more. Bank your points or climb. A wrong answer drops you to the safe rung. |

The three classics are rebuilt from the games in The Collection, opened up from film-only to every subject.

## Running it

It's a static site with no build step. Everything the browser loads is in `site/`.

```bash
npm run dev      # serves site/ at http://127.0.0.1:8787
npm test         # in a second terminal: plays every game start to finish in a headless browser
npm run deploy   # publishes to Cloudflare as the Worker "the-games-room" (needs wrangler login)
```

Personal bests are saved in the player's browser for now. Shared leaderboards like The Collection's can be added with a Worker and KV later.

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
| `questions.js` | One Take, The Ladder, Sound Check round 1. Multiple choice, by subject, with difficulty 1 to 3. |
| `truefalse.js` | True or False |
| `pictures.js` | Picture This (emoji for now; an entry can use `img` for a real picture) |
| `music.js` | Sound Check rounds 2 and 3 |
| `timeline.js` | Timeline |
| `oddoneout.js` | Odd One Out |
| `closecall.js` | Close Call |

Subjects are listed in `subjects.js`. Scores are always whole tens.
