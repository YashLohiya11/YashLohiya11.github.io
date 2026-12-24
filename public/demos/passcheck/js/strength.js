// ============================================================
// Passcheck: how many guesses would this password take?
//
// Counting character types isn't enough. "Password123!" has all four
// and falls at once, because crackers don't try characters at random.
// They try leaked passwords first, then the usual changes: a capital
// letter, @ for a, a year or 123 on the end.
//
// So this splits the password into the pieces a cracker would try,
// prices each piece in guesses, and keeps the cheapest way to build
// the whole password. The idea follows zxcvbn (Wheeler, USENIX
// Security 2016). This is a small version written from scratch.
//
// No page code in here, so the tests can run it with Node.
// ============================================================

const COMMON =
  typeof COMMON_PASSWORDS !== "undefined" ? COMMON_PASSWORDS : require("./common-passwords.js").COMMON_PASSWORDS;
const RANK = new Map(COMMON.map((word, i) => [word, i + 1]));
const LONGEST_COMMON = Math.max(...COMMON.map((w) => w.length));

// A fast offline attack on a stolen, weakly hashed password.
const GUESSES_PER_SECOND = 1e10;
const MAX_SCORED = 64; // longer passwords are strong anyway; keeps typing smooth

const LETTERS = "abcdefghijklmnopqrstuvwxyz";
const SEQUENCES = [LETTERS, "01234567890", "qwertyuiop", "asdfghjkl", "zxcvbnm", "1qaz2wsx3edc4rfv5tgb", "!@#$%^&*()"];
const BACKWARDS = SEQUENCES.map((s) => [...s].reverse().join(""));

const SWAPS = { "@": "a", 4: "a", 8: "b", 3: "e", 9: "g", 1: "i", "!": "i", 0: "o", $: "s", 5: "s", 7: "t" };

// ---- Pricing one piece ------------------------------------------------

const classOf = (ch) =>
  /[a-z]/.test(ch) ? "lower" : /[A-Z]/.test(ch) ? "upper" : /[0-9]/.test(ch) ? "digit" : "symbol";
const CLASS_SIZE = { lower: 26, upper: 26, digit: 10, symbol: 33 };

function choose(n, k) {
  let r = 1;
  for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i;
  return r;
}

// Ways to capitalise a word: none, first letter, last letter and all capitals come first.
function capitalVariants(word) {
  const upper = (word.match(/[A-Z]/g) || []).length;
  if (upper === 0) return 1;
  const letters = (word.match(/[A-Za-z]/g) || []).length;
  if (upper === letters || (upper === 1 && /^[A-Z]|[A-Z]$/.test(word))) return 2;
  let ways = 0;
  for (let k = 1; k <= Math.min(upper, letters - upper); k++) ways += choose(letters, k);
  return Math.max(ways, 2);
}

function commonPassword(piece) {
  if (piece.length < 3 || piece.length > LONGEST_COMMON) return null;
  const lower = piece.toLowerCase();
  let best = null;
  const consider = (word, extra) => {
    const rank = RANK.get(word);
    if (rank && (!best || rank * extra < best.cost)) best = { cost: rank * extra, word };
  };
  consider(lower, 1);
  consider([...lower].reverse().join(""), 2);
  const swapped = [...lower].filter((ch) => SWAPS[ch]).length;
  if (swapped) {
    const plain = [...lower].map((ch) => SWAPS[ch] || ch).join("");
    consider(plain, 2 ** swapped);
    consider(plain.replace(/i/g, (ch, at) => (/[1!]/.test(lower[at]) ? "l" : ch)), 2 ** swapped * 2);
  }
  if (!best) return null;
  return { guesses: best.cost * capitalVariants(piece), why: "common password", word: best.word };
}

function sequence(piece) {
  if (piece.length < 3) return null;
  const lower = piece.toLowerCase();
  const forwards = SEQUENCES.some((s) => s.includes(lower));
  if (!forwards && !BACKWARDS.some((s) => s.includes(lower))) return null;
  const start = /^[a1q!0z9]/.test(lower) ? 4 : /^\d/.test(lower) ? 10 : 26;
  return { guesses: start * piece.length * (forwards ? 1 : 2) * capitalVariants(piece), why: "sequence" };
}

function repeat(piece) {
  if (/^(.)\1{2,}$/.test(piece)) return { guesses: CLASS_SIZE[classOf(piece[0])] * piece.length, why: "repeat" };
  const m = piece.match(/^(.{2,}?)\1+$/);
  if (!m) return null;
  return { guesses: estimate(m[1]).guesses * (piece.length / m[1].length), why: "repeat" };
}

function date(piece) {
  if (/^(19|20)\d\d$/.test(piece)) return { guesses: 120, why: "year" };
  const m = piece.match(/^(\d{1,2})([-/.]?)(\d{1,2})\2((?:19|20)?\d\d)$/);
  if (!m) return null;
  const [a, b] = [Number(m[1]), Number(m[3])];
  const valid = (a >= 1 && a <= 31 && b >= 1 && b <= 12) || (a >= 1 && a <= 12 && b >= 1 && b <= 31);
  return valid ? { guesses: 365 * 100 * (m[2] ? 4 : 1), why: "date" } : null;
}

// Letters that read like a word or name. Our list only has common passwords, but a
// cracker's list has around a million words, names and places, so assume it's in there.
const WORD_LIST = 1e6;
const readsLikeWord = (piece) =>
  piece.length >= 4 &&
  /[aeiouy]/i.test(piece) &&
  !/[^aeiouy]{5,}|q(?!u)|(.)\1\1/i.test(piece);

// A word with one or two swapped characters, like Tr0ub4dor.
function swappedWord(piece) {
  if (!/^[A-Z]?[^A-Z]{4,}$/.test(piece)) return null;
  const swapped = [...piece].filter((ch) => SWAPS[ch]).length;
  if (!swapped || swapped > 2 || swapped > piece.length / 3) return null;
  const plain = [...piece].map((ch) => SWAPS[ch] || ch).join("");
  if (!/^[A-Za-z]+$/.test(plain) || !readsLikeWord(plain)) return null;
  return { guesses: Math.min(26 ** piece.length, WORD_LIST) * 2 ** swapped * capitalVariants(piece), why: "word or name" };
}

// No pattern: every character has to be tried.
function bruteForce(piece) {
  if (/^([A-Z]?[a-z]+|[A-Z]+)$/.test(piece)) {
    const wordlike = readsLikeWord(piece);
    const letters = 26 ** piece.length;
    return {
      guesses: (wordlike ? Math.min(letters, WORD_LIST) : letters) * capitalVariants(piece),
      why: wordlike ? "word or name" : "random letters",
    };
  }
  let guesses = 1;
  let changes = 0; // how often the kind of character changes
  for (let i = 0; i < piece.length; i++) {
    guesses *= CLASS_SIZE[classOf(piece[i])];
    if (i && classOf(piece[i]) !== classOf(piece[i - 1])) changes++;
  }
  const all = 95 ** piece.length;
  if (piece.length >= 4 && changes >= piece.length / 3) guesses = all; // no usual shape to try first
  else if (changes) guesses *= 4 * 3 ** changes * choose(piece.length - 1, changes);
  return { guesses: Math.min(guesses, all), why: piece.length === 1 ? "single character" : "random" };
}

function pricePiece(piece) {
  const found = [commonPassword(piece), sequence(piece), repeat(piece), date(piece), swappedWord(piece)].filter(Boolean);
  const options = [...found, bruteForce(piece)];
  return options.reduce((a, b) => (b.guesses < a.guesses ? b : a));
}

// ---- The whole password ------------------------------------------------

const PASSPHRASE_WORDS = 20000; // everyday words people pick for passphrases

// Cheapest way to split the password into pieces. n pieces can come in n! orders,
// so more pieces cost more. best[end][n] = cheapest way to cover `end` characters with n pieces.
function estimate(pw) {
  if (!pw) return { guesses: 0, pieces: [] };

  // Words joined by one repeated separator ("correct horse battery staple") are guessed word by word.
  const sep = pw.match(/^[A-Za-z]+([ \-_.])[A-Za-z]+(?:\1[A-Za-z]+)+$/);
  if (sep) {
    const words = pw.split(sep[1]).map((w) => ({ text: w, guesses: Math.min(pricePiece(w).guesses, PASSPHRASE_WORDS), why: "word" }));
    let guesses = 33;
    words.forEach((w, i) => (guesses *= w.guesses * (i + 1)));
    return { guesses, pieces: words };
  }

  const n = pw.length;
  const best = Array.from({ length: n + 1 }, () => []);
  best[0][0] = { product: 1 };
  for (let end = 1; end <= n; end++) {
    for (let start = 0; start < end; start++) {
      const piece = { text: pw.slice(start, end), ...pricePiece(pw.slice(start, end)) };
      best[start].forEach((before, count) => {
        const product = before.product * piece.guesses;
        const now = best[end][count + 1];
        if (!now || product < now.product) best[end][count + 1] = { product, piece, start, count };
      });
    }
  }
  let winner = null;
  let orders = 1;
  best[n].forEach((state, count) => {
    orders = 1;
    for (let i = 2; i <= count; i++) orders *= i;
    if (!winner || state.product * orders < winner.guesses) winner = { guesses: state.product * orders, count };
  });
  const pieces = [];
  for (let end = n, count = winner.count; end > 0; count--) {
    const state = best[end][count];
    pieces.unshift(state.piece);
    end = state.start;
  }
  return { guesses: Math.max(1, winner.guesses), pieces };
}

const HOUR = 3600;
const DAY = 24 * HOUR;
const YEAR = 365 * DAY;

// Level = how long the password holds out, not how many boxes it ticks.
const LEVELS = [
  { label: "Weak", key: "weak", below: HOUR },
  { label: "Fair", key: "fair", below: 30 * DAY },
  { label: "Good", key: "good", below: 10 * YEAR },
  { label: "Strong", key: "strong", below: 10000 * YEAR },
  { label: "Excellent", key: "excellent", below: Infinity },
];

function checkRules(pw, pieces) {
  const has = (...why) => pieces.some((p) => why.includes(p.why));
  return {
    length: pw.length >= 12,
    cases: /[a-z]/.test(pw) && /[A-Z]/.test(pw),
    number: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
    common: !has("common password"),
    pattern: !has("sequence", "repeat", "year", "date"),
  };
}

function checkPassword(pw) {
  const { guesses, pieces } = estimate(pw.slice(0, MAX_SCORED));
  const seconds = guesses / 2 / GUESSES_PER_SECOND; // on average, half the guesses are needed
  const score = pw ? LEVELS.findIndex((l) => seconds < l.below) + 1 : 0;
  return { score, level: LEVELS[score - 1] || null, seconds, guesses, pieces, rules: checkRules(pw, pieces) };
}

function formatDuration(seconds) {
  if (seconds < 1) return "less than a second";
  if (seconds > 1e6 * YEAR) return "more than a million years";
  const units = [["year", YEAR], ["day", DAY], ["hour", HOUR], ["minute", 60], ["second", 1]];
  const [name, size] = units.find(([, s]) => seconds >= s);
  const value = Math.round(seconds / size);
  return `${value.toLocaleString("en")} ${name}${value === 1 ? "" : "s"}`;
}

if (typeof module !== "undefined") module.exports = { checkPassword, estimate, formatDuration, LEVELS };
