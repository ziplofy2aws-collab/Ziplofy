/**
 * Lightweight input checks for the AI theme wizard — flags keyboard-mash
 * gibberish and profanity so junk never lands in the site profile/prompt.
 * Heuristic by design: legit short answers ("gym", "spa", "B2B") must pass.
 */

export type InputFlag = 'gibberish' | 'profanity' | null;

/** Common English + Hinglish profanity — matched on word boundaries. */
const PROFANITY = [
  'fuck', 'fucking', 'fucked', 'fucker', 'shit', 'shitty', 'bitch', 'bitches',
  'asshole', 'bastard', 'dick', 'dickhead', 'pussy', 'cunt', 'whore', 'slut',
  'porn', 'nude', 'nudes', 'sex', 'sexy',
  'madarchod', 'bhenchod', 'behenchod', 'chutiya', 'chutiya', 'lodu', 'loda',
  'randi', 'harami', 'kamina', 'kameena', 'gaandu', 'gandu', 'bhosdike', 'bosdi',
  'mc', 'bc',
];

const PROFANITY_RE = new RegExp(
  `\\b(${PROFANITY.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`,
  'i'
);

/** Common keyboard-row mashes. */
const KEYBOARD_MASH_RE =
  /(asdf|qwer|zxcv|hjkl|lkjh|poiu|wasd|mnbv|qwerty|asdfg|zxcvb|fghj|dfgh|sdfg|jkl;|ghjk|asdg|lkj|qaz|wsx|plm|jhgf|gfds|hjk)/i;

/** Normalize leetspeak so "f*ck", "sh1t" etc. still match. */
function normalizeLeetspeak(text: string): string {
  return text
    .replace(/[*#]/g, 'u')
    .replace(/[@4]/g, 'a')
    .replace(/[1!|]/g, 'i')
    .replace(/0/g, 'o')
    .replace(/3/g, 'e')
    .replace(/[$5]/g, 's')
    .replace(/7/g, 't')
    .replace(/8/g, 'b');
}

export function flagUserInput(raw: string): InputFlag {
  const text = raw.trim();
  if (!text) return null;
  const lower = text.toLowerCase();

  if (PROFANITY_RE.test(lower) || PROFANITY_RE.test(normalizeLeetspeak(lower))) {
    return 'profanity';
  }

  const lettersOnly = lower.replace(/[^a-z]/g, '');

  // Same character repeated 4+ times ("aaaaa", "!!!!" handled below by symbols).
  if (/(.)\1{3,}/.test(lower)) return 'gibberish';

  // Keyboard-row mashing.
  if (KEYBOARD_MASH_RE.test(lettersOnly)) return 'gibberish';

  // Repeated chunk inside one word ("asdg…asdg", "blahblah"). Gap ≥ 4 keeps
  // periodic words like "mississippi" safe. Checked per-token so legit
  // multi-word answers that reuse a word ("Book services, Book appointments")
  // don't trip it.
  for (const token of lower.split(/\s+/)) {
    const word = token.replace(/[^a-z]/g, '');
    if (word.length < 8) continue;
    for (let i = 0; i <= word.length - 4; i++) {
      const chunk = word.slice(i, i + 4);
      const again = word.indexOf(chunk, i + 4);
      if (again !== -1) return 'gibberish';
    }
  }

  // Same token repeated — "test test test", "a a a a".
  const tokens = lower.split(/\s+/).filter(Boolean);
  if (tokens.length >= 3 && new Set(tokens).size === 1) return 'gibberish';
  const wordCounts = new Map<string, number>();
  for (const w of lower.match(/[a-z]{3,}/g) || []) {
    const n = (wordCounts.get(w) || 0) + 1;
    if (n >= 3) return 'gibberish';
    wordCounts.set(w, n);
  }

  if (lettersOnly.length >= 5) {
    // No vowels at all in a 5+ letter string ("xkjfgh", "bcdef").
    if (!/[aeiou]/.test(lettersOnly)) return 'gibberish';
    // Consonant run of 7+ ("asdfghjk", "qwrtzxcv").
    if (/[^aeiou]{7,}/.test(lettersOnly)) return 'gibberish';
    // Extremely low vowel ratio on longer strings.
    const vowels = (lettersOnly.match(/[aeiou]/g) || []).length;
    if (lettersOnly.length >= 8 && vowels / lettersOnly.length < 0.15) {
      return 'gibberish';
    }
  }

  // Symbol soup — less than half alphanumeric on a 6+ char message ("@#$%^&").
  if (text.length >= 6) {
    const alnum = (text.match(/[a-z0-9]/gi) || []).length;
    if (alnum / text.length < 0.5) return 'gibberish';
  }

  return null;
}
