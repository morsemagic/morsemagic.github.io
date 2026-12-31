// What the game remembers about each word. The better you know it, the closer its letters are sent, the way the lessons do it.
const GAPS = [15, 9, 5, 3];            // silence between letters, in dits. 3 is normal spacing: one sound.

/** What's really sent for a word in the game. CALL is your own call sign, and NUM is 599 (a plain number would jump the line in a JavaScript object). */
const wordOf = key => key === "CALL" ? save.call || "Q2NEW" : key === "NUM" ? "599" : key;
/** Every letter and number the player has been taught. */
const lettersOf = records => [...new Set(Object.keys(records).map(wordOf).join("") + (records.NUM ? "1234567890" : "") + (records.CALL ? "WP" : ""))];

/** The letters a word's lesson has to teach, because nobody has yet. also is for letters the word doesn't have, but the people you'll hear next do. */
const newLetters = (key, records) => { const { taught = "", also = "" } = RUNES[key], known = lettersOf(records) + taught; return [...new Set(wordOf(key) + also)].filter(letter => !known.includes(letter)); };

const newRecord = () => ({ step: 1, streak: 0, copied: 0, missed: 0, sent: 0 });

/** Marks one listen right or wrong. Returns 1 when the letters just moved closer, -1 when they moved apart, else 0. */
function grade(record, right) {
  const was = record.step;
  if (right) {
    record.copied++;
    if (++record.streak >= 2 && record.step < GAPS.length - 1) { record.step++; record.streak = 0; }
  } else {
    record.missed++;
    record.streak = 0;
    record.step = Math.max(0, record.step - 1);
  }
  return record.step - was;
}

/** Picks what to send next: weaker words come up more often, and never the same one twice in a row if there's a choice. */
function pickWord(records, last, random = Math.random) {
  const words = Object.keys(records).filter((word, _, all) => all.length === 1 || word !== last);
  const weight = word => 1 + (GAPS.length - 1 - records[word].step) * 1.5;
  let roll = random() * words.reduce((sum, word) => sum + weight(word), 0);
  return words.find(word => (roll -= weight(word)) < 0) ?? words.at(-1);
}

/** How well you know your words, going by the middle one. Words that aren't runes are spaced by it. */
function typicalStep(records) {
  const steps = Object.values(records).map(({ step }) => step).sort((a, b) => a - b);
  return steps[(steps.length - 1) >> 1];
}

/** Words nobody has taught you, in letters you know. You can't guess them, so you have to copy them. Some mean something on the air. */
const SURPRISES = {
  CL: "I'm closing down", QSL: "yes, I got it", QSO: "a contact", COOL: "", SOLO: "", ROLL: "", COLOR: "", CROSS: "",
  QRT: "I'm going off the air", QRO: "more power", LOST: "", SLOT: "", QRN: "static on the band", NR: "number", TNT: "", NOT: "", SNORT: "", COTTON: "",
  RED: "", TREE: "", ELDER: "", SEND: "", NEST: "", CODE: "", TEST: "a contest", ES: "and", NET: "a group on the air", STONE: "", CLOSE: "",
  QRP: "low power", RPT: "say that again", PWR: "power", OP: "operator", NW: "now", OWL: "", TOWER: "", SPEED: "", TWO: "", WREN: "", SLEEP: "", CROW: "",
  DX: "a long way off", RX: "receiver", TX: "transmitter", XYL: "the wife", COPY: "CPY, spelled out", COFFEE: "what every radio runs on", FOX: "", FROST: "", FLY: "", YES: "", FLOOR: "", SOFT: "", SORRY: "", PROXY: "", FERRY: "",
  HW: "how do you copy me?", HR: "here", HPE: "hope", HELLO: "", THOR: "", HORSE: "", HI: "a ham laughing", GL: "good luck", GE: "good evening", GOING: "", NIGHT: "", EIGHTY: "", LIGHT: "", WHISPER: "",
  AGN: "again", GA: "go ahead", RAIN: "", TEXAS: "", OHIO: "", OREGON: "", HAWAII: "", CANADA: "", SIGNAL: "", STATIC: "", RAGCHEW: "a nice long talk", VY: "very", RCVR: "receiver", OVER: "", EVENING: "", RAVEN: "", GRAVY: "",
};
function pickSurprise(records, random = Math.random) {
  const words = Object.keys(records).map(wordOf), letters = lettersOf(records), any = list => list[Math.floor(random() * list.length)];
  const real = Object.keys(SURPRISES).filter(word => !words.includes(word) && [...word].every(letter => letters.includes(letter)));
  if (real.length > 12 || real.length && random() < 0.75) return any(real);
  for (;;) { const group = Array.from({ length: letters.length > 3 ? 3 : 2 }, () => any(letters)).join(""); if (!words.includes(group)) return group; }
}

/** How well did you copy it? hits says which letters you caught, in order. near means all but one, in a word of three or more. 599 and 5NN are the same report, so either will do. */
function compare(typed, sent) {
  if (/^\d(99|NN)$/.test(sent) && typed.replaceAll("N", "9") === sent.replaceAll("N", "9")) typed = sent;
  const best = Array.from({ length: sent.length + 1 }, () => Array(typed.length + 1).fill(0));          // the most letters that line up, from here to the end
  for (let i = sent.length - 1; i >= 0; i--) for (let j = typed.length - 1; j >= 0; j--) best[i][j] = sent[i] === typed[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const hits = Array(sent.length).fill(false);
  for (let i = 0, j = 0; i < sent.length && j < typed.length;) if (sent[i] === typed[j]) { hits[i++] = true; j++; } else if (best[i + 1][j] >= best[i][j + 1]) i++; else j++;
  const wrong = Math.max(sent.length, typed.length) - best[0][0];
  return { right: wrong === 0, near: wrong === 1 && sent.length > 2, hits };
}
