const { chromium } = require('playwright'); const fs = require('fs');
const R = '/home/user/the-games-room/site';
const CARDS = () => C;
const Q = `<path d="M70,52 A32,32 0 1,1 116,76 Q107,81 107,92 V100 H91 V90 Q91,72 104,65 A16,16 0 1,0 86,52 Z" fill="#0d0c0a" stroke="#e2c07f" stroke-width="3" stroke-linejoin="round"/><circle cx="99" cy="119" r="10" fill="#0d0c0a" stroke="#e2c07f" stroke-width="3"/>`;
const S = { h: "M50,92 C10,62 4,36 22,22 C36,12 48,20 50,32 C52,20 64,12 78,22 C96,36 90,62 50,92Z", s: "M50,6 C90,40 96,62 78,74 C66,82 56,76 53,70 L60,94 H40 L47,70 C44,76 34,82 22,74 C4,62 10,40 50,6Z" };
const cd = (r, k, c) => `<g transform="rotate(${r} 100 190)"><rect x="68" y="34" width="64" height="94" rx="7" fill="#0d0c0a" stroke="#e2c07f" stroke-width="3"/><path d="${S[k]}" transform="translate(84 64) scale(.32)" fill="${c}"/></g>`;
const C = cd(-15, 'h', '#d3142f') + cd(13, 's', '#e2c07f');
const F = fs.readdirSync('/tmp/w/svg3').sort(); const T = F.filter((x) => x.includes('-1-')), B = F.filter((x) => x.includes('-2-')), D = F.filter((x) => x.includes('-3-'));
const still = (f) => fs.readFileSync('/tmp/w/svg3/' + f, 'utf8').replace(/animation(-delay)?:/g, 'x$1:');
const js = (s) => ({ contentType: 'text/javascript', body: s });
async function run(b, i, t, homeOnly) {
  const p = await b.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 2 });
  await p.route('**/hubs/party-games.svg', (r) => r.fulfill({ contentType: 'image/svg+xml', body: still(T[t]) }));
  await p.route('**/hubs/classic-games.svg', (r) => r.fulfill({ contentType: 'image/svg+xml', body: still(B[i]) }));
  await p.route('**/hubs/casino-games.svg', (r) => r.fulfill({ contentType: 'image/svg+xml', body: still(D[i]) }));
  await p.route('**/games/hubs.js', (r) => {
    const s = fs.readFileSync(R + '/js/games/hubs.js', 'utf8').replace('name: "Party Games"', 'name: "Trivia Games"').replace('name: "Classic Games"', 'name: "Board Games"').replace('name: "Casino Games"', 'name: "Card & Casino"').replace('games: ["holdem"', 'games: ["last-card","holdem"').replace('"final-reel", "last-card",', '"final-reel",')
      .replace(/games: \["timeline".*\]/, 'games: ["timeline","one-take","sound-check","the-ladder","odd-one-out","lie-detector","double-bill","close-call"]')
      .replace('"outrank"]', '"outrank","doodle-duel","inside-job","phony","spectrum"]');
    r.fulfill(js(s));
  });
  await p.route('**/lib/emblems.js', (r) => r.fulfill(js(fs.readFileSync(R + '/js/lib/emblems.js', 'utf8') + `\nEMBLEM.party=${JSON.stringify(Q)};EMBLEM.casino=${JSON.stringify(CARDS())};`)));
  const go = async (h) => { await p.goto('http://127.0.0.1:8787/?nowelcome=1' + h); await p.reload(); await p.waitForTimeout(3800); };
  await go('#/');
  await p.screenshot({ path: `/tmp/w/set-${'CDEFGH'[i]}.png` });
  if (homeOnly) return p.close();
  const c = await p.$$('.pcard');
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(600); await c[2].screenshot({ path: `/tmp/w/card-c${i + 1}.png` });
  await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(600); await c[1].screenshot({ path: `/tmp/w/card-b${i + 1}.png` });
  await go('#/hub/casino'); await p.screenshot({ path: `/tmp/w/hub-c${i + 1}.png` });
  await go('#/hub/classic'); await p.screenshot({ path: `/tmp/w/hub-b${i + 1}.png` });
  await p.close();
}
(async () => { const b = await chromium.launch(); await Promise.all([0, 1, 2, 3, 4, 5].map((i) => run(b, i, i, true))); await b.close(); })();
