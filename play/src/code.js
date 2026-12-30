// The save code: six letters and numbers to write down, that bring your game back on any device.
// It holds who you are, your key, how far the story has gone and how well you know each word. You start again from the last place the story moved on.
const SIGNS = "BCDFGHJKMNPQRSTVWXYZ34679";                                        // no vowels, so it never spells anything, and nothing that looks like something else
const TWINS = { 2: "Z", 5: "S", 8: "B", U: "V" };                                 // if you read one of these, you meant the other
const CHECK = 379, SHIFT = [7, 19, 3, 22, 12, 16];                                // a prime, so one wrong letter never gets through; SHIFT only makes neighboring codes look different
const WORDS = ["CQ", "QRL", "QRS", "SOS"];                                        // in the order they're learned. Chapter Two needs a new EDITION, so old codes keep working
const EDITION = 0;

/** Number to digits and back, in whatever mix of sizes. */
const pack = parts => parts.reduce((sum, [value, size]) => sum * size + value, 0);
const unpack = (sum, sizes) => sizes.reduceRight((values, size) => { values.unshift(sum % size); sum = Math.floor(sum / size); return values; }, []);
const SIZES = [...WORDS.map(() => 5), 4, 2, 2, 16, 4];

function saveCode(game) {
  const values = [...WORDS.map(word => game.runes[word] ? game.runes[word].step + 1 : 0), game.hero, +(game.key === "blades"), +(game.hand === "left"), game.stage, EDITION];
  const sum = pack(values.map((value, i) => [value, SIZES[i]])) * CHECK + 1;
  return unpack(sum, SHIFT.map(() => SIGNS.length)).map((digit, i) => SIGNS[(digit + SHIFT[i]) % SIGNS.length]).join("");
}
/** One typed character as it appears in codes, or "" if it's never in one. */
const sign = typed => { const char = TWINS[typed.toUpperCase()] ?? typed.toUpperCase(); return char.length === 1 && SIGNS.includes(char) ? char : ""; };

/** What a code stands for, or null if it isn't one. */
function readCode(typed) {
  const signs = [...typed].map(sign).join("");
  if (signs.length !== SHIFT.length) return null;
  const sum = pack([...signs].map((char, i) => [(SIGNS.indexOf(char) - SHIFT[i] + SIGNS.length) % SIGNS.length, SIGNS.length]));
  if (sum % CHECK !== 1) return null;
  const values = unpack(Math.floor(sum / CHECK), SIZES), steps = values.slice(0, WORDS.length), [hero, blades, left, stage, edition] = values.slice(WORDS.length);
  const known = steps.filter(step => step).length;
  if (edition !== EDITION || !STAGES[stage] || hero >= HEROES.length || known < STAGES[stage].words || steps.slice(0, known).includes(0) || pack(values.map((value, i) => [value, SIZES[i]])) !== Math.floor(sum / CHECK)) return null;
  const [x, y] = STAGES[stage].at;
  return { stage, x, y, hero, key: blades ? "blades" : "hammer", hand: left ? "left" : "right",
    runes: Object.fromEntries(WORDS.slice(0, known).map((word, i) => [word, Object.assign(newRecord(), { step: steps[i] - 1 })])) };
}
