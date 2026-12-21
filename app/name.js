// The assistant's name. It is the wake word and the label people see, and it
// can be changed in the dashboard. Wake matching is lowercase.
const DEFAULT_NAME = "Althaf";
const LEGACY_DEFAULT_NAMES = new Set(["syam", "shyam"]);
// Windows speech mishears some names. Alternates keep the wake word reliable.
const ALIASES = {
  althaf: ["al thaf"],
  jarvis: ["jar vis", "service"],
};
const GREETINGS = ["hey", "hi", "hello", "okay", "ok"];
const clean = (name) =>
  String(name || "")
    .replace(/\s+/g, " ")
    .trim();
const isLegacyDefault = (name) =>
  LEGACY_DEFAULT_NAMES.has(clean(name).toLowerCase());
const valid = (name) => /^[\p{L}][\p{L} .'-]{1,23}$/u.test(name);
const names = (name) => {
  const lower = clean(name).toLowerCase() || DEFAULT_NAME.toLowerCase();
  return [...new Set([lower, ...(ALIASES[lower] || [])])];
};
const wakePhrases = (name) =>
  names(name).flatMap((n) => GREETINGS.map((g) => g + " " + n));
module.exports = {
  DEFAULT_NAME,
  names,
  wakePhrases,
  clean,
  valid,
  isLegacyDefault,
};
