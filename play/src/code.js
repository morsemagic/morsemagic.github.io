// The save code: six letters and numbers to write down, that bring your game back on any device.
// It holds who you are, your key, how far the story has gone and how well you know the words. You start again from the last place the story moved on.
// Chapter One has room for every word on its own. From Chapter Two on, the words share: one level for the chapters before, and one for this chapter.
// Your call sign doesn't fit, so the game asks for it again.
const SIGNS = "BCDFGHJKMNPQRSTVWXYZ34679";                                        // no vowels, so it never spells anything, and nothing that looks like something else
const TWINS = { 2: "Z", 5: "S", 8: "B", U: "V" };                                 // if you read one of these, you meant the other
const CHECK = 379, SHIFT = [7, 19, 3, 22, 12, 16];                                // a prime, so one wrong letter never gets through; SHIFT only makes neighboring codes look different
const WORDS = ["CQ", "QRL", "QRS", "SOS"];                                        // Chapter One's, in the order they're learned
const FIRST = 0, LATER = 1;                                                       // which kind of code it is. It's the last thing packed, so any code can be asked

/** Number to digits and back, in whatever mix of sizes. */
const pack = parts => parts.reduce((sum, [value, size]) => sum * size + value, 0);
const unpack = (sum, sizes) => sizes.reduceRight((values, size) => { values.unshift(sum % size); sum = Math.floor(sum / size); return values; }, []);
const SIZES = [...WORDS.map(() => 5), 4, 2, 2, 16, 4], LATER_SIZES = [4, 4, 2, 4, 2, 2, 200, 4];
/** How many words you knew when a stage's chapter began. */
const wordsBefore = stage => STAGES.find(other => other.realm === STAGES[stage].realm).words;

function saveCode(game) {
  const you = [game.hero, +(game.key === "blades"), +(game.hand === "left"), game.stage];
  let values = [...WORDS.map(word => game.runes[word] ? game.runes[word].step + 1 : 0), ...you, FIRST], sizes = SIZES;
  if (game.stage > stageOf("spring")) {
    const steps = Object.keys(RUNES).filter(word => game.runes[word]).map(word => game.runes[word].step), before = wordsBefore(game.stage);
    const level = list => list.length ? Math.round(list.reduce((a, b) => a + b, 0) / list.length) : 0;
    values = [level(steps.slice(0, before)), level(steps.slice(before)), +(steps.length > STAGES[game.stage].words), ...you, LATER];
    sizes = LATER_SIZES;
  }
  const sum = pack(values.map((value, i) => [value, sizes[i]])) * CHECK + 1;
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
  const packed = Math.floor(sum / CHECK), later = packed % 4 === LATER, sizes = later ? LATER_SIZES : SIZES, values = unpack(packed, sizes);
  if (packed % 4 > LATER || pack(values.map((value, i) => [value, sizes[i]])) !== packed) return null;
  const [hero, blades, left, stage] = values.slice(-5), words = Object.keys(RUNES), place = STAGES[stage];
  if (!place || hero >= HEROES.length || later !== stage > stageOf("spring")) return null;
  let steps;
  if (later) {
    const [old, young, extra] = values, before = wordsBefore(stage), known = place.words + extra;
    if (known > words.length || known === before && young) return null;
    steps = words.slice(0, known).map((_, i) => i < before ? old : young);
  } else {
    const known = values.slice(0, WORDS.length).filter(step => step).length;
    if (known < place.words || values.slice(0, known).includes(0)) return null;
    steps = values.slice(0, known).map(step => step - 1);
  }
  const [x, y] = STAGES[stage].at;
  return { stage, realm: place.realm, x, y, hero, key: blades ? "blades" : "hammer", hand: left ? "left" : "right",
    runes: Object.fromEntries(steps.map((step, i) => [words[i], Object.assign(newRecord(), { step })])) };
}
