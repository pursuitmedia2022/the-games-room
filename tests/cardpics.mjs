// The small logos on a TV's menu cards are made from today's logos (tools/tv/cards.py makes them). Usage: node tests/cardpics.mjs
import fs from "node:fs"; import { createHash } from "node:crypto";
import { CARD_PICS } from "../site/js/data/cardpics.js";
const site = new URL("../site", import.meta.url).pathname, bad = [];
for (const [src, stamp] of Object.entries(CARD_PICS)) {
  if (!fs.existsSync(site + src)) bad.push(`${src} is gone`);
  else if (createHash("sha1").update(fs.readFileSync(site + src)).digest("hex").slice(0, 8) !== stamp) bad.push(`${src} has changed since its small copy was made`);
  if (!fs.existsSync(`${site}/_tv/card${src}`)) bad.push(`${src} has no small copy`);
}
console.log(bad.length ? bad.join("\n") + "\nRun tools/tv/cards.py" : `Card pictures: all ${Object.keys(CARD_PICS).length} good`); process.exit(bad.length ? 1 : 0);
