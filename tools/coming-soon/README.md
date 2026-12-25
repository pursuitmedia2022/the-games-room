# Coming-soon game concepts
Mock for Hold'em/Craps/Gin Rummy concepts. To render, copy mock.html + cast.js into site/_cs/, run `npx serve site`, open /_cs/mock?s=holdem-a (scenes: holdem-a/b/c/phone, craps-a/b/c/phone, gin-a/b/c/phone, cast).

## Built
- Hold'em (2026-12-13): site/js/games/table/holdem.js (TV), site/js/phone/holdem.js (phone), site/js/lib/holdem.js
  (hand ranking, side pots, character brains), site/js/lib/tablecast.js (Dealer, Shark, Lou, Tex, Lady Luck + craps cast),
  site/css/holdem.css. Layout = scene holdem-a rail C with Kevin's later tweaks (seats near the edge, bet number above
  the chips, gold pill bubbles). Test: node tests/hubgames.mjs <base> [shots] holdem.

Deploy note (2026-12-13): Cloudflare builds every pushed branch. The work branch's preview builds fail, and a commit
that already failed there doesn't get a fresh production build. Push to the production branch first (or only).

The concept mock (mock.html + cast.js) now lives only in the project files (games-room/coming-soon/src/).
