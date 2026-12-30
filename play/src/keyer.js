// Your key. The hammer is a straight key: hold it as long as you like. The twin blades are paddles: they make even dits and dahs for you.
const keyer = {
  word: null,            // what you've been asked to send, or null when the key is asleep
  gap: 3, marks: [], want: [], held: new Set(), running: false, next: null, last: null, finish: null,

  /** Waits for the player to send a word. Resolves with the marks they made. */
  take(word, gap) {
    Object.assign(this, { word, gap, marks: [], want: marksOf(word), next: null, last: null, running: false });
    this.held.clear();
    return new Promise(done => this.finish = done);
  },
  down(lever) {
    if (!this.word || this.held.has(lever) || this.full()) return;
    hush();
    this.held.add(lever);
    if (lever === "key") { this.marks.push({ down: now() }); sidetone(true); return; }
    this.next = lever;
    if (!this.running) this.element();
  },
  up(lever) {
    if (!this.held.delete(lever) || lever !== "key" || !this.word) return;
    this.marks.at(-1).up = now();
    sidetone(false);
  },
  /** Paddles: one even dit or dah, then another for as long as a lever is held. Squeeze both and they take turns. */
  element() {
    const other = this.last === "dit" ? "dah" : "dit";
    const lever = this.next ?? (this.held.has(other) ? other : this.held.has(this.last) ? this.last : null);
    if (!lever || !this.word || this.full()) { this.running = false; return; }
    Object.assign(this, { running: true, next: null, last: lever });
    const long = lever === "dah", length = long ? 3 * DIT : DIT, down = now();
    this.marks.push({ down, up: down + length, long });
    sidetone(true);
    setTimeout(() => {
      sidetone(false);
      setTimeout(() => this.element(), DIT * 1000 / RATE);
    }, length * 1000 / RATE);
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
