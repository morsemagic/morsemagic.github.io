// Your key. The hammer is a straight key: hold it as long as you like. The twin blades are paddles: they make even dits and dahs for you.
const EARLY = 0.015;                                       // seconds: how far ahead a paddle's next sound is written down, so a busy page can't make it late
const keyer = {
  word: null,            // what you've been asked to send, or null when the key is asleep
  gap: 3, marks: [], want: [], held: new Set(), sure: {}, waiting: [], pause: 0, due: 0, running: false, last: null, tap: null, finish: null,

  /** Waits for the player to send a word. Resolves with the marks they made. */
  take(word, gap) {
    Object.assign(this, { word, gap, marks: [], want: marksOf(word), waiting: [], due: 0, last: null, tap: null, running: false });
    clearTimeout(this.pause);
    this.held.clear();
    return new Promise(done => this.finish = done);
  },
  /** hold is how long a dit's lever stays down before it surely isn't a tap, in seconds. It's 0 for a real paddle, which always repeats at once. */
  down(lever, hold = 0) {
    if (!this.word || this.held.has(lever) || this.full()) return;
    hush();
    this.held.add(lever);
    if (lever === "key") { this.marks.push({ down: now() }); sidetone(true); return; }
    if (this.tap === lever && this.wants(lever)) save.holds = false;     // a second tap for a second dit: a tapper
    this.tap = null;
    this.sure[lever] = hold && now() + hold + (lever === "dah" ? DIT : 0);           // people press longer for a dah
    this.waiting.push(lever);                                // every tap counts, in order, however fast they come
    if (!this.running) this.element();
  },
  up(lever) {
    if (!this.held.delete(lever) || !this.word) return;
    if (lever !== "key") { if (now() < this.sure[lever]) this.tap = lever; return; }
    this.marks.at(-1).up = now();
    sidetone(false);
  },
  wants(lever) { return this.want[this.marks.length + this.waiting.length]?.long === (lever === "dah"); },
  /** When a paddle that's still down may repeat. Some players tap once for every dit, and need time to let go. Others hold through all five dits of a 5, and need each one on the beat.
      The keyer learns which you are. Holders still get a moment to let go after the last one. */
  again(lever) {
    if (!this.sure[lever] || save.holds && this.wants(lever)) return 0;
    return Math.max(this.sure[lever], this.wants(lever) ? 0 : this.due + 0.09);
  },
  /** Paddles: one even dit or dah, then another for as long as a lever is held. Squeeze both and they take turns. */
  element(onBeat = false) {
    clearTimeout(this.pause);
    const other = this.last === "dit" ? "dah" : "dit", tapped = this.waiting.shift();
    const lever = tapped ?? [other, this.last].find(lever => this.held.has(lever)), early = tapped || !lever ? 0 : this.again(lever) - now();
    if (early > 0) { this.running = false; this.pause = setTimeout(() => this.element(), early * 1000 / RATE); return; }
    if (!lever || !this.word || this.full()) { this.running = false; return; }
    if (!tapped && this.sure[lever] && now() >= this.sure[lever]) save.holds = true;           // still down after all this time: a holder
    const long = lever === "dah", down = Math.max(this.due, now() - (onBeat ? 0.03 : 0)), up = down + (long ? 3 * DIT : DIT);       // a page that's a little late still keeps the beat
    blip(down, up, down !== this.due);
    this.marks.push({ down, up, long });
    Object.assign(this, { running: true, last: lever, due: up + DIT });
    this.pause = setTimeout(() => this.element(true), (this.due - EARLY - now()) * 1000 / RATE);
  },
  full() { return this.marks.length >= this.want.length && this.marks.at(-1).up !== undefined; },
  /** How far you are, for the pictures: which marks are sent, and which of them were right as far as we can tell. */
  progress() {
    return this.marks.map((mark, i) => {
      const long = mark.long ?? ((mark.up ?? now()) - mark.down > save.line);
      return mark.up === undefined ? "on" : long === this.want[i]?.long ? "on" : "off";
    });
  },
  /** Called every frame. You're done when you've sent enough marks, or gone quiet. */
  tick() {
    const last = this.marks.at(-1);
    if (!this.word || !last?.up || this.held.has("key") || this.running && !this.full()) return;
    const quiet = now() - last.up;
    if (quiet < (this.full() ? 0.12 : 2.4)) return;
    this.word = null;
    this.held.clear();
    sidetone(false);
    this.finish(this.marks);
  },
};
