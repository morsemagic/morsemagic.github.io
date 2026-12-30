// What the game remembers about each word. The better you know it, the closer its letters are sent, the way the lessons do it.
const GAPS = [15, 9, 5, 3];            // silence between letters, in dits. 3 is normal spacing: one sound.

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

/** Words nobody has taught you, in letters you know. You can't guess them, so you have to copy them. Some mean something on the air. */
const SURPRISES = { CL: "I'm closing down", QSL: "yes, I got it", QSO: "a contact", COOL: "", SOLO: "", ROLL: "", COLOR: "", CROSS: "" };
function pickSurprise(records, random = Math.random) {
  const words = Object.keys(records), letters = [...new Set(words.join(""))], any = list => list[Math.floor(random() * list.length)];
  const real = Object.keys(SURPRISES).filter(word => !words.includes(word) && [...word].every(letter => letters.includes(letter)));
  if (real.length && random() < 0.75) return any(real);
  for (;;) { const group = Array.from({ length: letters.length > 3 ? 3 : 2 }, () => any(letters)).join(""); if (!words.includes(group)) return group; }
}

/** How well did you copy it? hits says which letters you caught, in order. near means all but one, in a word of three or more. */
function compare(typed, sent) {
  const best = Array.from({ length: sent.length + 1 }, () => Array(typed.length + 1).fill(0));          // the most letters that line up, from here to the end
  for (let i = sent.length - 1; i >= 0; i--) for (let j = typed.length - 1; j >= 0; j--) best[i][j] = sent[i] === typed[j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const hits = Array(sent.length).fill(false);
  for (let i = 0, j = 0; i < sent.length && j < typed.length;) if (sent[i] === typed[j]) { hits[i++] = true; j++; } else if (best[i + 1][j] >= best[i][j + 1]) i++; else j++;
  const wrong = Math.max(sent.length, typed.length) - best[0][0];
  return { right: wrong === 0, near: wrong === 1 && sent.length > 2, hits };
}
