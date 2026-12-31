// Your key. The hammer is a straight key: hold it as long as you like. The twin blades are paddles: they make even dits and dahs for you.
const EARLY = 0.015;                                       // seconds: how far ahead a paddle's next sound is written down, so a busy page can't make it late
const keyer = {
  word: null,            // what you've been asked to send, or null when the key is asleep
  gap: 3, marks: [], want: [], held: new Set(), sure: {}, waiting: [], extra: 0, owed: 0, wary: false, pause: 0, due: 0, running: false, last: null, finish: null,

  /** Waits for the player to send a word. Resolves with the marks they made. */
  take(word, gap) {
    Object.assign(this, { word, gap, marks: [], want: marksOf(word), waiting: [], extra: 0, owed: 0, due: 0, last: null, running: false });
    clearTimeout(this.pause);
    this.held.clear();
    return new Promise(done => this.finish = done);
  },
  /** hold is how long a dit's lever stays down before it surely isn't a tap, in seconds. It's 0 for a real paddle, which always repeats at once.
      wary is for a touch screen, where thumbs are slow: until we know better, take everyone for a slow tapper. */
  down(lever, hold = 0, wary = false) {
    if (!this.word || this.held.has(lever)) return;
    if (lever !== this.last) this.owed = 0;
    if (this.owed && !this.wants(lever)) { this.owed--; save.slow[lever] = true; return; }          // a slow tap sounded twice, and this is the tap the second one was for
    if (this.full()) return;
    hush();
    this.held.add(lever);
    if (lever === "key") { this.marks.push({ down: now() }); sidetone(true); return; }
    Object.assign(this, { extra: 0, wary });
    this.sure[lever] = hold && now() + hold + (lever === "dah" ? DIT : 0);           // people press longer for a dah
    this.waiting.push(lever);                                // every tap counts, in order, however fast they come
    if (!this.running) this.element();
  },
  up(lever) {
    if (!this.held.delete(lever) || !this.word) return;
    if (lever !== "key") { if (now() < this.sure[lever]) this.owed += this.extra; this.extra = 0; return; }
    this.marks.at(-1).up = now();
    sidetone(false);
  },
  wants(lever) { return this.want[this.marks.length + this.waiting.length]?.long === (lever === "dah"); },
  /** When a paddle that's still down may repeat. Inside a letter it's at once, on the beat, so all five dits of a 5 are even. Only somebody known to tap slowly gets time to let go first.
      After the last one there's always a moment to let go, and between letters too, even when the next letter starts the same way: the T after a Q. */
  again(lever) {
    const n = this.marks.length + this.waiting.length, more = this.wants(lever) && this.want[n].letter === this.want[n - 1]?.letter;
    if (!this.sure[lever] || more && !(save.slow[lever] ?? this.wary)) return 0;
    return Math.max(this.sure[lever], more ? 0 : this.due + 0.09);
  },
  /** Paddles: one even dit or dah, then another for as long as a lever is held. Squeeze both and they take turns. */
  element(onBeat = false) {
    clearTimeout(this.pause);
    const other = this.last === "dit" ? "dah" : "dit", tapped = this.waiting.shift();
    const lever = tapped ?? [other, this.last].find(lever => this.held.has(lever)), early = tapped || !lever ? 0 : this.again(lever) - now();
    if (early > 0) { this.running = false; this.pause = setTimeout(() => this.element(), early * 1000 / RATE); return; }
    if (!lever || !this.word || this.full()) { this.running = false; return; }
    if (!tapped) { this.extra++; if (this.sure[lever] && now() >= this.sure[lever]) save.slow[lever] = false; }           // still down after all this time: that's holding, not a slow tap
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
