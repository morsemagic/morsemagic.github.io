// Morse itself: what each letter sounds like, when each mark starts, and whether what you sent was the word.
const MORSE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
};
const LETTER = Object.fromEntries(Object.entries(MORSE).map(([letter, code]) => [code, letter]));
const DIT = 0.08;      // seconds: 15 words per minute, the speed of every Morse Magic lesson

/** When every mark starts and ends, in seconds. gap is the silence between letters, in dits; 3 is normal. */
function timeline(text, gap, dit = DIT) {
  const marks = [];
  let at = 0;
  text.split(" ").forEach((word, w) => {
    if (w) at += gap * 7 / 3;
    [...word].forEach((char, c) => {
      if (c) at += gap;
      [...MORSE[char]].forEach((mark, m) => {
        if (m) at += 1;
        const long = mark === "-", size = long ? 3 : 1;
        marks.push({ start: at * dit, end: (at + size) * dit, long });
        at += size;
      });
    });
  });
  return { marks, length: at * dit };
}

/** A word's marks in order, each with the number of the letter it belongs to. */
const marksOf = word => [...word].flatMap((char, letter) => [...MORSE[char]].map(mark => ({ long: mark === "-", letter })));

/** How a letter is said out loud: C is "dah-di-dah-dit". */
const spoken = letter => [...MORSE[letter]].map((mark, i, all) => mark === "-" ? "dah" : i === all.length - 1 ? "dit" : "di").join("-");

const mean = list => list.reduce((sum, n) => sum + n, 0) / list.length;

/**
 * Was this the word? sent is a list of { down, up, long }, in seconds. Paddles know long; a straight key leaves it out.
 * Any speed is fine: a straight key passes when every dah is clearly longer than every dit.
 * limit is this player's line between a dit and a dah, for words that are all one kind.
 */
function judge(sent, word, limit = 0.18) {
  const want = marksOf(word), size = mark => mark.up - mark.down, hand = sent.some(mark => mark.long === undefined);
  let line = limit, right = false;
  if (sent.length === want.length) {
    const dits = sent.filter((_, i) => !want[i].long).map(size), dahs = sent.filter((_, i) => want[i].long).map(size);
    if (!hand) right = sent.every((mark, i) => mark.long === want[i].long);
    else if (dits.length && dahs.length) {
      right = Math.min(...dahs) > Math.max(...dits) * 1.25;
      if (right) line = Math.sqrt(Math.min(...dahs) * Math.max(...dits));
    } else right = dits.length ? Math.max(...dits) < limit * 1.3 : Math.min(...dahs) > limit * 0.8;
  }
  if (hand && !right) {                  // find the line between short and long: the biggest jump in length
    const sizes = sent.map(size).sort((a, b) => a - b);
    let jump = 1.6;
    sizes.forEach((s, i) => { if (i && s / sizes[i - 1] > jump) { jump = s / sizes[i - 1]; line = Math.sqrt(s * sizes[i - 1]); } });
  }
  const long = mark => mark.long ?? size(mark) > line;
  const short = sent.filter(mark => !long(mark)).map(size);
  const dit = short.length ? mean(short) : mean(sent.map(size)) / 3;
  const silence = sent.map((mark, i) => i ? (mark.down - sent[i - 1].up) / dit : 0);

  let heard = "", code = "";
  sent.forEach((mark, i) => {
    if (silence[i] > 2.2) { heard += LETTER[code] ?? "_"; code = ""; }
    code += long(mark) ? "-" : ".";
  });
  heard += LETTER[code] ?? "_";

  const between = silence.filter((_, i) => i && want[i] && want[i].letter !== want[i - 1].letter);
  const mixed = want.some(m => m.long) && want.some(m => !m.long);
  const hint = right ? "" : sent.length < want.length ? "few" : hand && mixed && sent.every(m => long(m) === long(sent[0])) ? "same" : "other";
  return { right, heard, hint, line: right && hand ? line : limit, spread: right && between.length ? mean(between) : 0 };
}
