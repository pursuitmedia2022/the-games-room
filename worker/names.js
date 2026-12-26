// Name checks for self sign-up (Kevin 2026-12-12): usernames, display names and high-score names are seen by other
// players, so obvious slurs and swearing are refused. Kept short on purpose: it catches the common words and their
// l33t spellings, it isn't a full moderation system.
const BAD = ["fuck", "shit", "cunt", "nigg", "fagg", "faggot", "retard", "whore", "slut", "nazi", "hitler", "porn", "wank",
  "twat", "kike", "chink", "bitch", "pussy", "penis", "vagina", "dildo", "cock", "asshole", "arsehole", "rapist", "paedo", "pedo"];
const OK_WORDS = ["peacock", "hancock", "cockpit", "cocktail", "shuttlecock", "woodcock", "scunthorpe", "cockatoo", "cockroach", "cockney", "cockle", "hitchcock", "babcock", "shitake", "shiitake"]; // innocent words that contain a bad one
const RESERVED = new Set(["admin", "administrator", "root", "support", "help", "system", "staff", "moderator", "mod", "owner",
  "banker", "dealer", "host", "gamesroom", "thegamesroom", "games-room", "the-games-room", "guest", "null", "undefined",
  "api", "login", "logout", "signup", "me", "you", "everyone", "anonymous", "pursuitmedia", "pursuit-media",
  "kevin"]);

const LEET = { 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", "@": "a", $: "s", "!": "i", "|": "i" };
const squash = (s) => String(s || "").toLowerCase().replace(/[0-9@$!|]/g, (c) => LEET[c] || c).replace(/[^a-z]/g, "");

/** True when the name contains a word we don't allow on screen. */
export function rudeName(name) {
  let s = squash(name);
  for (const w of OK_WORDS) s = s.split(w).join("");
  return BAD.some((w) => s.includes(w));
}

/** Checks a new username. Returns an error sentence, or "" when it's fine. */
export function usernameProblem(u) {
  if (!/^[a-z0-9._-]{3,20}$/.test(u)) return "Usernames are 3 to 20 letters or numbers (dots, dashes and underscores are fine too).";
  if (!/[a-z]/.test(u)) return "Usernames need at least one letter.";
  if (RESERVED.has(u) || RESERVED.has(u.replace(/[._-]/g, ""))) return "That username is taken.";
  if (rudeName(u)) return "Please pick a different username.";
  return "";
}
