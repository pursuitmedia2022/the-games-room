// Builds a self-contained mock.html from mock.src.html + the live piece drawings.
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL(".", import.meta.url);
const pieces = readFileSync(new URL("../../site/js/lib/chesspieces.js", here), "utf8").replace(/^export /m, "");
writeFileSync(new URL("mock.html", here), readFileSync(new URL("mock.src.html", here), "utf8").replace("/*PIECES*/", pieces));
