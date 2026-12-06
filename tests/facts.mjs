// Every key in data/facts.js must be the exact text of a real question, so no facts are silently lost when a question is reworded.
import { FACTS } from "../site/js/data/facts.js";
import { QUESTIONS } from "../site/js/data/questions.js";
const texts = new Set(Object.values(QUESTIONS).flat().map((q) => q.q));
for (const m of ["truefalse", "doublebill", "closecall"]) {
  const mod = await import(`../site/js/data/${m}.js`);
  for (const v of Object.values(mod)) if (Array.isArray(v)) v.flat().forEach((x) => x && (x.q || x.s) && texts.add(x.q || x.s));
    else if (v && typeof v === "object") Object.values(v).flat().forEach((x) => x && (x.q || x.s) && texts.add(x.q || x.s));
}
const bad = Object.keys(FACTS).filter((k) => !texts.has(k));
if (bad.length) { console.error("Facts for unknown questions:\n" + bad.join("\n")); process.exit(1); }
console.log(`facts ok: ${Object.keys(FACTS).length} questions have facts`);
