// Everything that isn't walking: dialogue, choices, sending, lessons and battles. Each waits for the player and returns what they did.
const scenes = [];
const push = scene => (scenes.push(scene), scene);
const drop = scene => { const i = scenes.indexOf(scene); if (i >= 0) scenes.splice(i, 1); };
const front = () => scenes.at(-1);
const tweens = [];
/** Runs step(0..1) every frame for so many seconds. */
const animate = (seconds, step) => new Promise(done => tweens.push({ from: now(), seconds, step, done }));

const LINE = 28, PANEL = 166;
function wrap(words, wide = LINE) {
  const lines = [""];
  for (const word of words.split(" ")) {
    const last = lines.at(-1);
    if (last && last.length + 1 + word.length > wide) lines.push(word); else lines[lines.length - 1] = last ? `${last} ${word}` : word;
  }
  return lines;
}
const panel = name => { box(0, PANEL, W, 72); if (name) { const w = name.length * 8 + 12; rect(10, PANEL - 5, w, 12, PAPER); text(name, 16, PANEL - 3, INK); } };
/** In Alfheim nobody speaks. They hold up a slate. */
const slate = name => { rect(0, PANEL, W, 72, INK); rect(2, PANEL + 1, W - 4, 70, "#8a5a34"); rect(2, PANEL + 1, W - 4, 2, "#b98552"); rect(7, PANEL + 6, W - 14, 60, "#22332f"); const w = name.length * 8 + 12; rect(10, PANEL - 5, w, 12, "#b98552"); text(name, 16, PANEL - 3, INK); };
const LOUD = ["DIT", "DAH", "SLIM"];                                             // the only ones who make a sound there
const hushes = who => realm.hush && who && !LOUD.includes(who);
const board = who => (hushes(who) ? slate : panel)(who);
const rows = (lines, color = PAPER) => lines.forEach((words, i) => text(words, 16, PANEL + 10 + i * 15, color));
const aloud = words => { document.getElementById("aloud").textContent = words; };                       // for screen readers

/** Someone speaks. Resolves when the player has read it. Nobody's name means the storyteller. */
function say(who, words, { fast = false } = {}) {
  const lines = wrap(words), hushed = hushes(who);
  aloud(who ? `${who}: ${words}` : words);
  return new Promise(done => {
    let page = 0, shown = 0, last = now(), blip = 0;
    const current = () => lines.slice(page * 4, page * 4 + 4), size = () => current().join("").length;
    const scene = push({
      next: true,
      draw(t) {
        const was = Math.floor(shown);
        shown = Math.min(size(), shown + (now() - last) * (fast ? 260 : 48));
        last = now();
        if (Math.floor(shown) > was && t - blip > 0.07) { sfx(hushed ? "chalk" : "talk"); blip = t; }
        board(who);
        let left = Math.floor(shown);
        rows(current().map(row => { const part = row.slice(0, Math.max(0, left)); left -= row.length; return part; }));
        if (shown >= size() && Math.sin(t * 6) > -0.3) text("▼", W - 18, PANEL + 58, GOLD);
      },
      press(action) {
        if (action !== "ok" && action !== "back") return;
        if (shown < size()) { shown = size(); return; }
        if (++page * 4 < lines.length) { shown = 0; return; }
        drop(scene);
        done();
      },
      tap() { this.press("ok"); },
    });
  });
}

/** Pick one. Options are { label, note }. A note can have two lines, and gone means it's faded out.
 *  keyed(key, pasted) and tapped(x, y) turn typing, pasting or a tap somewhere else into an option's number, or -1. Resolves with its number, or -1 for back. */
function choose(options, { head = "", cols = 1, x = 28, y = PANEL + 8 + (head ? 16 : 0), wide = 116, tall = 16, back = false, again = null, start = 0, noteColor = DIM, keyed = null, tapped = null, frame = () => panel() } = {}) {
  aloud(`${head} ${options.map(option => option.label).join(", ")}`);
  return new Promise(done => {
    const spotOf = i => ({ x: x + i % cols * wide, y: y + Math.floor(i / cols) * tall });
    const pick = i => { sfx("ok"); drop(scene); done(i); };
    const scene = push({
      options, head, cols, back, again, at: Math.min(start, options.length - 1),
      type(key, pasted = false) { const i = keyed?.(key, pasted) ?? -1; if (i >= 0) pick(i); return i >= 0; },
      draw(t) {
        const { at } = this;
        frame(t);
        if (head) text(head, 16, PANEL + 9, GOLD);
        if (again) text(touching ? "  AGAIN" : "R AGAIN", W - 72, PANEL + 9, DIM);
        options.forEach((option, i) => { const p = spotOf(i); text(option.label, p.x, p.y, option.gone ? "#4d5680" : i === at ? "#ffffff" : "#b9c3e0"); if (i === at) text("▶", p.x - 11 + (Math.sin(t * 7) > 0 ? 1 : 0), p.y, GOLD); });
        const { note } = options[at];
        note?.split("\n").forEach((line, i, all) => text(line, 16, PANEL + 55 + i * 11 - (all.length - 1) * 5, noteColor));
      },
      press(action) {
        const move = { up: -cols, down: cols, left: cols > 1 ? -1 : 0, right: cols > 1 ? 1 : 0 }[action];
        if (move) { const next = this.at + move; if (options[next]) this.at = next; else if (cols === 1) this.at = (next + options.length) % options.length; sfx("move"); }
        if (action === "ok") pick(this.at);
        if (action === "back" && back) { drop(scene); done(-1); }
        if (action === "again") again?.();
      },
      tap(px, py) {
        if (again && (py < PANEL - 4 || py < PANEL + 20 && px > W - 84)) return again();
        const hot = tapped?.(px, py) ?? -1;
        if (hot >= 0) return pick(hot);
        const far = i => { const p = spotOf(i); return Math.abs(py - p.y - 4) + (px < p.x - 14 || px > p.x + wide - 12 ? 40 : 0); };
        const best = options.map((_, i) => i).sort((a, b) => far(a) - far(b))[0];
        if (far(best) < 14) pick(best);
      },
    });
  });
}

/** On a tablet the keyboard is drawn over the picture. A phone has it on the console (deck.js). */
const KEY = { wide: 24.4, tall: 23, left: 6, top: () => 235 - padRows().length * 23 };
const sameReport = (a, b) => a.replaceAll("N", "9") === b.replaceAll("N", "9");
/** The forms you fill in while you listen: what each box is called, where it is, and how many letters it holds. same is for when two ways of writing it mean the same. */
const FORMS = {
  contact: [{ label: "CALL", left: 14, wide: 146, most: 8 }, { label: "RST", left: 170, wide: 72, most: 3, same: sameReport }],
  named: [{ label: "CALL", left: 8, wide: 98, most: 7 }, { label: "RST", left: 112, wide: 56, most: 3, same: sameReport }, { label: "NAME", left: 174, wide: 74, most: 6 }],
  order: [{ label: "HOW MANY", left: 8, wide: 66, most: 3 }, { label: "WHAT", left: 80, wide: 92, most: 6 }, { label: "FER", left: 178, wide: 70, most: 6 }],
  thanks: [{ label: "CALL", left: 14, wide: 134, most: 7 }, { label: "TNX FER", left: 158, wide: 84, most: 4 }],
};
/**
 * They send, and you log it, the way people do on a park or a summit: typing while it's still coming in. listen plays it, and ? plays it again.
 * _ stands for a letter you missed. Resolves with what you typed, and how many times you asked again.
 * With a form there's a box for each part. Then typed is a list, listen gets the number of the box you asked about, and filled is what's in them already.
 */
function takeDown(listen, ask = "Log what you hear.", { form = null, filled = null } = {}) {
  const boxes = form?.map(({ label }) => label);
  aloud(boxes ? `${ask} ${boxes.join(", ")}` : ask);
  return new Promise(done => {
    const typed = filled ? [...filled] : (boxes ?? [""]).map(() => ""), most = form ? form.map(box => box.most) : [8], places = form ? form.map(({ left, wide }) => [left, wide]) : [[26, 204]];
    let again = 0, pad = false, empty = 0;
    const blank = () => typed.findIndex(words => !words.replace(/_+$/, "")), ready = () => blank() < 0;
    const scene = push({
      copying: true, boxes, typed, at: Math.max(0, blank()),
      draw(t) {
        pad = touching && !deck.on();
        const large = pad || boxes ? 2 : 3, top = KEY.top(), y = pad ? top - 20 : boxes ? 201 : 191;
        if (pad) box(0, top - 40, W, 278 - top); else panel();
        text(now() < empty && !ready() ? boxes ? "Every box needs something." : "Nothing yet. _ is a gap." : ask, 16, pad ? top - 35 : PANEL + 8, GOLD);
        places.forEach(([left, wide], i) => {
          const on = i === this.at, scale = typed[i].length * 8 * large > wide - 4 ? 1.5 : large, x = left + wide / 2 - typed[i].length * 4 * scale;
          rect(left, y - 4, wide, 7 * large + 8, on || !boxes ? DIM : "#39415f"); rect(left + 1, y - 3, wide - 2, 7 * large + 6, "#05080f");       // the entry in your log
          if (boxes && pad && !typed[i]) text(boxes[i], left + 1 + Math.min(5, (wide - boxes[i].length * 8) / 2), y + 3, "#39415f");
          text(typed[i], x, y + (large - scale) * 3, "#ffffff", scale);
          if (on && Math.sin(t * 6) > 0) rect(Math.min(left + wide - 3, x + typed[i].length * 8 * scale + 1), y, 2, 7 * large, GOLD);
        });
        if (boxes && !pad) places.forEach(([left], i) => text(boxes[i], left, y - 13, i === this.at ? PAPER : DIM));
        if (!pad) return text(touching ? boxes ? "Tap a box. ? plays it again" : "? plays it again. _ is a gap" : !boxes || ready() ? "? hear it again  ENTER done" : "? again  SPACE next  _ gap", 16, PANEL + 57, DIM);
        padRows().forEach((keys, row) => [...keys].forEach((key, col) => {
          const word = "<?!".includes(key), kx = KEY.left + col * KEY.wide, ky = top + row * KEY.tall;
          rect(kx, ky, KEY.wide - 2, KEY.tall - 2, key === "!" ? "#2c6b57" : word ? "#39415f" : "#1b2650");
          centered({ "<": "←", "!": "OK" }[key] ?? key, ky + 7, PAPER, 1, kx + KEY.wide / 2 - 1);
        }));
      },
      type(key) {
        const i = this.at;
        if (key === "Backspace") { if (typed[i]) typed[i] = typed[i].slice(0, -1); else this.at = Math.max(0, i - 1); }
        else if (key === "?" || key === "/") { again++; listen(boxes ? i : undefined); }
        else if (boxes && (key === " " || key === "Tab")) { if (typed[i] || key === "Tab") this.at = (i + 1) % boxes.length; }
        else if (key === "-" || /^[a-z0-9_ ]$/i.test(key)) typed[i] = (typed[i] + key.toUpperCase().replace(/[ -]/, "_")).slice(0, most[i]);
        else return false;
        return true;
      },
      press(action) {
        if (boxes && (action === "left" || action === "right")) this.at = (this.at + (action === "left" ? boxes.length - 1 : 1)) % boxes.length;
        if (action !== "ok") return;
        if (!ready()) { if (this.at === blank()) empty = now() + 2; else this.at = blank(); return; }
        hush();
        drop(scene);
        const said = typed.map(words => words.replace(/_+$/, ""));
        done({ typed: boxes ? said : said[0], again });
      },
      tap(x, y) {
        const i = places.findIndex(([left, wide]) => x >= left && x < left + wide);
        if (!pad) { if (y > 184 && i >= 0) this.at = i; return; }
        const top = KEY.top(), key = padRows()[Math.floor((y - top) / KEY.tall)]?.[Math.floor((x - KEY.left) / KEY.wide)];
        if (y < top) { if (y > top - 28 && i >= 0) this.at = i; }
        else if (key === "!") this.press("ok"); else if (key) this.type(key === "<" ? "Backspace" : key);
      },
    });
    listen();
  });
}

/**
 * They send a message, and you fill in a form while they do. want is what belongs in each box, and whole is what they send.
 * Only the boxes you missed come round again. After the third try somebody helps.
 */
async function fillIn(form, want, whole, { gap = 5, ask = "Log what they send." } = {}) {
  const volume = 0.3;
  let good = form.map(() => false);
  for (let tries = 1; ; tries++) {
    const missing = () => want.filter((_, i) => !good[i]), said = missing().length === want.length ? whole : missing().join(" ");
    const { typed } = await takeDown(i => hear(i === undefined ? said : want[i], gap, { volume }), tries > 1 ? "Once more, just that." : ask, { form, filled: want.map((words, i) => good[i] ? words : "") });
    good = form.map(({ same = (a, b) => a === b }, i) => same(typed[i], want[i]));
    if (good.every(Boolean)) return;
    sfx("fizzle");
    const wrong = form.flatMap(({ label }, i) => good[i] ? [] : [`${label}: you wrote ${typed[i]}.`]).join(" ");
    if (tries < 3) await say("", `${wrong} You ask again, and they send it again. Everybody does.`);
    else { await say("", `${wrong} It was ${missing().join(" and ")}. Hear it one more time.`); return void await hear(missing().join(" "), gap, { volume }); }
  }
}

/** The player sends a word on their key. note is what the panel tells them. */
async function send(word, gap = 3, note = `Send ${word}`) {
  aloud(note);
  const mine = push({
    sending: true, oops: 0,
    draw(t) {
      panel();
      text(note, 16, PANEL + 9, GOLD);
      text(touching ? "  AGAIN" : "R AGAIN", W - 72, PANEL + 9, DIM);
      const plate = (x, w, label, lever) => { const on = keyer.held.has(lever); rect(x, PANEL + 26, w, 34, on ? "#434b69" : "#97a2c2"); rect(x, PANEL + (on ? 28 : 26), w, 30, on ? "#97a2c2" : "#66708f"); centered(label, PANEL + (on ? 40 : 38), on ? INK : PAPER, 1, x + w / 2); };
      if (save.key === "hammer") plate(16, 224, touching ? "HOLD ANYWHERE" : "SPACE BAR", "key");
      else { const [left, right] = levers(); plate(16, 108, left === "dit" ? "← DIT" : "← DAH", left); plate(132, 108, right === "dah" ? "DAH →" : "DIT →", right); }
      if (now() < this.oops) { rect(16, PANEL + 26, 224, 34, INK); centered(save.key === "hammer" ? "Your key is the SPACE BAR" : "Use the ← and → keys", PANEL + 39, GOLD); }
    },
    press(action) {
      if (action === "again" && !keyer.marks.length) hear(word, gap);
      if (action === "back") script(openMenu, true);
    },
    tap() {},
  });
  const verdict = judge(await keyer.take(word, gap), word, save.line);
  save.line = verdict.line;
  drop(mine);
  quietUntil = now() + 0.35;                                                     // so the last tap of a word doesn't also press a button
  return verdict;
}
const coach = ({ hint, heard }) => hint === "few" ? "Too short. Send it all in one go." : hint === "same" ? "Make your dahs longer: about three dits each."
  : heard.includes("_") ? "Not quite. Listen again." : `Not quite. I heard ${heard}.`;

/** Which marks to light: yours while you send, the tone's while you listen. */
const lights = scene => scene.frozen ?? (keyer.word && keyer.marks.length ? keyer.progress() : Array(tone.lit).fill("on"));

/** Where lessons happen: under the village mast, or somewhere that suits the world you're in. */
function classroom(t) {
  if (realm.room) realm.room(t, 146);
  else { sky(t, 0.8, 150); hills(140, "#1b2650", 2); rect(0, 146, W, 94, "#d3dfef"); rect(0, 146, W, 2, "#ffffff"); }
}
/** After every third miss: a rest, and a way to change keys or stop for now. */
async function breather() { if (await choose([{ label: "TRY AGAIN" }, { label: "MENU" }], { head: "Take your time." })) await openMenu(); }
/** Hear it, then send it, until it's right. Nobody is waved through, and nobody is hurried. */
const drillOn = (scene, caption) => async (what, gap, ask) => {
  for (let tries = 1; ; tries++) {
    scene.frozen = null;
    caption("Listen.");
    await hear(what, gap);
    const verdict = await send(what, gap, ask);
    if (verdict.right) { scene.frozen = marksOf(what).map(() => "on"); return; }
    scene.frozen = keyer.progress();
    sfx("fizzle");
    caption(coach(verdict));
    await wait(2);
    if (tries % 3 === 0) { caption(""); await breather(); }
  }
};
const listOf = letters => letters.length === 1 ? letters[0] : `${letters.slice(0, -1).join(", ")} and ${letters.at(-1)}`;

// ---- A lesson, in the order the videos teach it: hear it, see it, learn the new letters, then close the gaps.
async function lesson(key, teacher) {
  const rune = RUNES[key], word = wordOf(key), tune = music.name;
  play(null);
  const scene = push({
    word, show: false, gap: 3, eased: 3, gold: false, spark: 0, caption: "", frozen: null,
    draw(t) {
      classroom(t);
      rect(126, 26, 4, 122, "#5b3d28"); rect(126, 26, 1, 122, "#7d583c"); rect(88, 52, 80, 2, "#8e98b4"); rect(100, 38, 56, 2, "#8e98b4");
      const last = tone.marks[tone.lit - 1], sounding = tone.since >= 0, own = keyer.held.size > 0;
      waves(127, 30, sounding ? tone.since : -1);
      raven("dah", 88, 28, sounding && last?.long || keyer.held.has("dah"), false, 2, true); raven("dit", 146, 36, sounding && !last?.long || keyer.held.has("dit") || own && keyer.held.has("key"), true, 2, true);
      if (this.show) {
        const target = this.gold ? 1 : this.gap;
        this.eased += (target - this.eased) * 0.14;
        const shake = this.spark > now() && !calm.matches ? Math.round(Math.random() * 2) : 0;
        stones(this.word, 100 + shake, { gap: this.eased, states: lights(this), gold: this.gold });
        if (this.spark > now()) for (let i = 0; i < 16; i++) { const k = 1 - (this.spark - now()) / 0.4; rect(W / 2 + Math.cos(i * 1.7) * k * 90, 118 + Math.sin(i * 2.3) * k * 34, 2, 2, i % 2 ? "#ffffff" : GOLD); }
      }
      board(this.caption && !keyer.word && teacher);
      rows(wrap(this.caption));
    },
    press() {}, tap() {},
  });
  const caption = words => { scene.caption = words; aloud(words); };
  const drill = drillOn(scene, caption);

  caption("Listen. Don't count. Just let it ring.");
  await wait(1.4);
  await hear(word);
  caption("That was one word. Here it is again.");
  await wait(1.4);
  await hear(word);
  await wait(0.5);
  scene.show = true;
  tone.lit = 0;
  for (const words of rune.reveal) await say(teacher, words.replace("*", word));
  const fresh = newLetters(key, save.runes);
  let known = false;
  await say(teacher, !fresh.length ? "You've met every sound in it. Do you know it as one word already?" : `The new sound${fresh.length > 1 ? "s are" : " is"} ${listOf(fresh)}. Do you know ${fresh.length > 1 ? "them" : "it"} already?`);
  scene.caption = "";
  known = await choose([{ label: "TEACH ME" }, { label: "I KNOW THIS ONE" }], { wide: 200 }) === 1;
  if (!known) for (const letter of fresh) {
    Object.assign(scene, { word: letter, gap: 3, frozen: null });
    tone.lit = 0;
    caption(`${letter} says ${spoken(letter)}.`);
    await wait(0.3);
    await voice(`v_${letter.toLowerCase()}`);
    await voice(`r_${letter.toLowerCase()}`);
    await wait(0.4);
    for (let round = 0; round < 2; round++) await drill(letter, 3, round ? `Again: ${letter}` : `Send ${letter}`);
    await wait(0.4);
  }
  Object.assign(scene, { word, frozen: null, eased: known ? 3 : rune.gaps[0], gap: known ? 3 : rune.gaps[0] });
  tone.lit = 0;
  if (!known) await say(teacher, "Now we forge it. Every strike brings the letters closer, until it rings as one word.");
  for (const gap of known ? rune.gaps.slice(-1) : rune.gaps) {
    Object.assign(scene, { gap, frozen: null });
    await wait(0.5);
    await drill(word, gap, `Strike! Send ${word}`);
    scene.spark = now() + 0.4;
    sfx("anvil");
    await wait(0.7);
  }
  Object.assign(scene, { gold: true, spark: now() + 0.4 });
  save.runes[key] = Object.assign(newRecord(), known && { step: 2 });
  save.hp = most();
  store();
  caption("");
  sfx("rune");
  await wait(1.2);
  await say("", `You forged the rune ${word}!`);
  await say("", rune.power);
  drop(scene);
  play(tune);
}

/**
 * The ten numbers. Each is five sounds, and each follows from the last, so the chart draws itself as you hear them.
 */
async function numbers(teacher) {
  const tune = music.name, done = [];
  play(null);
  const scene = push({
    at: null, frozen: null, caption: "",
    draw(t) {
      classroom(t);
      rect(38, 6, 180, 138, INK); rect(40, 8, 176, 134, "#111a3c");
      "1234567890".split("").forEach((digit, i) => {
        const y = 12 + i * 13, now = digit === this.at, seen = done.includes(digit), states = now ? lights(this) : [];
        lantern(38 - 24 + (i % 2) * 4, y + 6, seen, t);
        if (!seen && !now) return text("?", 52, y, "#39415f");
        text(digit, 52, y, now ? "#ffffff" : GOLD);
        let x = 78;
        [...MORSE[digit]].forEach((mark, n) => { const wide = mark === "-" ? 21 : 7, state = states[n]; rect(x, y + 1, wide, 5, state === "on" ? ORANGE : state === "off" ? "#1a1f3a" : now ? "#434b69" : "#97a2c2"); if (state === "off") rect(x + wide / 2 - 1, y - 1, 2, 9, PAPER); x += wide + 5; });
      });
      board(this.caption && !keyer.word && teacher);
      rows(wrap(this.caption));
    },
    press() {}, tap() {},
  });
  const caption = words => { scene.caption = words; aloud(words); }, drill = drillOn(scene, caption);
  await say(teacher, "Every number is five sounds. No more, no less. Do you know them already?");
  scene.caption = "";
  const known = await choose([{ label: "TEACH ME" }, { label: "I KNOW MY NUMBERS" }], { wide: 200 }) === 1;
  const hints = { 1: "One. One dit, then dahs to make five.", 2: "Two. Two dits. See how this goes?", 3: "Three. Three dits, then dahs.", 4: "Four. Only one dah left.", 5: "Five. All dits. That's halfway!", 6: "Six. Now it turns around. One dah.", 7: "Seven. Two dahs, then dits.", 8: "Eight. Three dahs.", 9: "Nine. Only one dit left.", 0: "Zero. All dahs. That's the lot!" };
  for (const digit of known ? "" : "1234567890") {
    caption("Listen.");
    await hear(digit);
    scene.at = digit;
    tone.lit = 0;
    caption(hints[digit]);
    await wait(0.4);
    await voice(`r_${digit}`);
    await wait(0.9);
    await drill(digit, 3, `Send ${digit}`);
    done.push(digit);
    sfx("ok");
    await wait(0.35);
  }
  if (known) for (const digit of "1234567890") { done.push(digit); sfx("ok"); await wait(0.15); }
  scene.at = null;
  caption("Ten lanterns, all lit!");
  sfx("rune");
  await wait(2);
  drop(scene);
  play(tune);
}

// ---- Battle. You send to strike. They send, and you write down what you heard.
const most = () => 8 + Object.keys(save.runes).length;
async function battle(kind) {
  const foe = { ...FOES[kind], left: FOES[kind].hp, face: null, masked: false }, tune = music.name;
  const scene = push({
    word: "", show: false, marks: true, gap: 3, eased: 3, caption: "", frozen: null, shake: 0, flash: 0, bolt: 0, ward: false, loud: false,
    draw(t) {
      if (foe.room) foe.room(t);
      else {
        sky(t, foe.sea ? 1 : 0.5, 150);
        if (foe.sea) { rect(0, 116, W, 60, "#16305f"); for (let i = 0; i < 26; i++) rect((i * 47 + t * 9) % W, 120 + i * 13 % 34, 9, 1, "#3d6db5"); }
        else { hills(118, "#1b2650", 1); hills(134, "#2c3d70", 5, 6); rect(0, 138, W, 40, "#d3dfef"); rect(0, 138, W, 1, "#ffffff"); }
      }
      const jolt = this.shake > now() && !calm.matches ? Math.round(Math.sin(now() * 70) * 3) : 0, sounding = this.loud && tone.since >= 0;
      if (foe.left > 0) foe.draw(W / 2 + jolt, 84, t, sounding);
      if (this.flash > now()) for (let i = 0; i < 12; i++) line(W / 2, 84, W / 2 + Math.cos(i * 0.53) * 46, 84 + Math.sin(i * 0.53) * 40, i % 2 ? "#ffffff" : GOLD, 2);
      if (this.bolt > now()) { let x = W / 2 + 20; for (let y = 14; y < 84; y += 10) { const nx = x + (y / 10 % 2 ? 14 : -18); line(x, y, nx, y + 10, "#ffffff", 3); x = nx; } }
      if (sounding) waves(W / 2, 84, tone.since, 48, 8);
      text(foe.name, 10, 8, PAPER);
      for (let i = 1; i < foe.lives; i++) { const x = 16 + foe.name.length * 8 + i * 9, y = 14 - Math.floor(t * 6 + i) % 2; disc(x, 11, 3, 4, "#e2552a"); disc(x, y - 2, 1, 3, "#fff0a8"); }      // the times it can still come back
      const pip = Math.min(9, Math.floor(236 / foe.hp));
      for (let i = 0; i < foe.hp; i++) { rect(10 + i * pip, 19, pip - 2, 5, INK); rect(11 + i * pip, 20, pip - 4, 3, i < foe.left ? "#ff5a6e" : "#39415f"); }
      if (this.show) { this.eased += (this.gap - this.eased) * 0.2; stones(this.word, 101, { gap: this.eased, states: lights(this), marks: this.marks }); }
      rect(0, 144, W, 19, INK);                                                  // your health is an S-meter
      text("S", 6, 149, this.ward ? GOLD : PAPER);
      const each = Math.min(15, Math.floor((W - 54) / most()));
      for (let i = 0; i < most(); i++) { rect(18 + i * each, 148, each - 2, 9, this.ward ? GOLD : "#39415f"); rect(19 + i * each, 149, each - 4, 7, i < save.hp ? i < 9 ? "#3ce0a0" : "#ff5a6e" : INK); }
      const meter = save.hp > 9 ? `+${save.hp - 9}0` : String(save.hp);
      text(meter, W - 4 - Math.max(3, meter.length) * 8, 149, PAPER);
      panel();
      rows(wrap(this.caption));
    },
    press() {}, tap() {},
  });
  const tell = async (words, seconds = 1.5) => { scene.caption = words; aloud(words); await wait(seconds); };
  let solid = false;                                                             // nothing falls until you've copied one thing solid
  const strike = async (hurt, big) => {
    if (foe.masked) { scene.shake = now() + 0.2; sfx("fizzle"); return tell("It hits the mask, not the man. Copy who he's sending as.", 2); }
    const last = !solid && foe.left <= hurt;
    foe.left = Math.max(solid ? 0 : 1, foe.left - hurt);
    scene.shake = scene.flash = now() + (big ? 0.5 : 0.3); sfx(big ? "fist" : "hit"); await wait(0.5);
    if (last) await tell(`${foe.name} hangs on! Copy one solid to finish it.`, 2);
    if (foe.left <= 0 && foe.lives > 1) { solid = clean = false; foe.hits++; sfx("slow"); await tell(foe.rises[--foe.lives - 1], 3); foe.left = foe.hp; sfx("ward"); }          // it comes back angrier, and it takes another solid copy
  };
  const reveal = (word, gap) => Object.assign(scene, { word, gap, eased: gap, show: true, frozen: null });
  play(foe.song ?? (foe.sea ? "serpent" : "battle"));
  await say("", foe.intro);

  let slow = 0, last = "", turn = 0, rally = true, chosen = 0, broken = false, glanced = false;          // a broken ward needs a solid copy before QRL raises another, and only one near miss in a row glances off
  let aim = false, clean = false, asked = false, named = false;                          // RST doubles a strike, 5NN needs a clean copy, DE asks who's there, and your name hits hardest once
  let promised = false, rushedIn = false;                                                // CPY turns the next solid copy into a blow, and FER gives you one more go before they answer
  let home = true, power = 0, ears = false, tuned = false;                               // QTH takes you home once, RIG makes three strikes harder, ANT gives you a second go at a copy, and XCVR pays you for one
  const taken = new Set();                                                               // the runes a hoarder is lying on, until you copy something solid
  let grabbed = false;
  while (true) {
    // Your turn: pick a rune and send it.
    const known = Object.keys(save.runes), keys = known.filter(key => key !== "NUM" || !save.runes["5NN"]), few = keys.length <= 4;          // 5NN does what 599 does, in fewer sounds
    scene.caption = "";
    chosen = await choose(keys.map(key => ({ label: few ? `${key} ${RUNES[key].short}` : key === "CALL" ? "NAME" : wordOf(key), note: RUNES[key].effect, gone: taken.has(key) || key === "SOS" && foe.deep })), few ? { cols: 2, wide: 118, start: chosen } : { ...(keys.length > 12 ? { cols: 5, wide: 47 } : { cols: 4, wide: 58 }), x: 24, start: chosen });
    const key = keys[chosen], word = wordOf(key), record = save.runes[key];
    if (taken.has(key)) { await tell(`${foe.name} is lying on your ${word}. Copy one solid, and you'll get it back.`, 2.4); continue; }
    if (key === "SOS" && foe.deep) { await tell("THOR can't hear you down here. There's half a mountain in the way. Try QTH.", 2.8); continue; }
    if (key === "SOS" && (save.hp > most() / 2 || !rally)) { await tell(rally ? "SOS is for real trouble only. You're not there yet." : "Thor already came once. This one's up to you.", 2.6); continue; }
    reveal(word, 3);                                                             // you send a word as one sound, however far apart you still need its letters to copy it
    scene.marks = record.step < 2;                                               // once you know a word, you send it from memory
    tone.lit = 0;
    if (record.step < 2) { await hear(word); await wait(0.2); }
    let verdict = await send(word);
    if (!verdict.right) { scene.frozen = keyer.progress(); scene.marks = true; sfx("fizzle"); await tell(`${coach(verdict)} One more try.`, 1.8); scene.frozen = null; await hear(word); verdict = await send(word); }
    scene.frozen = keyer.progress();
    await wait(0.35);
    scene.show = false;
    if (!verdict.right) { await tell("A shaky fist, but it lands.", 1); await strike(1); }
    else {
      record.sent++;
      const tight = verdict.spread > 0 && verdict.spread < 6;                    // the letters ran together as one sound
      if (key === "SOS") {
        rally = false;
        await tell("THOR hears you!", 0.8);
        scene.bolt = now() + 0.6; sfx("thunder"); await strike(3, true);
        save.hp = most();
        await tell("Your signal is back to full strength.");
      } else {
        const report = key === "NUM" || key === "5NN", first = key === "CALL" && !named;
        let hurt = first ? 4 : key === "CQ" || key === "CALL" ? 2 : report && clean || key === "XCVR" ? 3 : 1;
        if (tight) hurt++;
        if (power && !foe.masked) { hurt++; power--; }
        if (aim && key !== "RST" && !foe.masked) { hurt *= 2; aim = false; }
        await tell(first ? `${word}! That's YOU. Nobody else can send it.` : report ? clean ? `${word}! You heard it clearly. It lands hard.` : `${word}? You haven't copied it clearly yet.` : tight ? "GOOD FIST! It rang as one word." : `${word}! It lands.`, first || report ? 1.8 : 0.9);
        await strike(hurt, tight || hurt > 2);
        if (first && !foe.masked) named = true;
        if (key === "QRL" && broken) await tell("You asked. Now listen. Copy one solid, then ask again.", 2.4);
        else if (key === "QRL") { scene.ward = true; sfx("ward"); await tell("You asked first. The next blow won't touch you."); }
        if (key === "QRS") { slow = 2; sfx("slow"); await tell(foe.fast ? "RATATOSKR: Oh... this... is nice." : `${foe.name} slows right down.`); }
        if (key === "RST") { aim = true; sfx("ward"); await tell("You take a reading. Your next strike lands double.", 1.9); }
        if (key === "CPY") { promised = true; sfx("ward"); await tell("You're all ears. Copy the next one solid, and it hits for 4.", 2.2); }
        if (key === "TNX" && !clean) await tell("Thanks for what? You haven't copied it yet.", 1.9);
        else if (key === "TNX") { save.hp = Math.min(most(), save.hp + 3); sfx("ward"); await tell("Thanks for the copy! It does you good. You get 3 S-units back.", 2.2); }
        if (key === "QTH" && foe.left > 0) {
          if (!home) await tell("You've been home once already. It's still there.", 1.9);
          else if (save.hp === most()) await tell("Home? You've only just left. Save it for when you're tired.", 2.2);
          else { home = false; save.hp = most(); foe.left = Math.min(foe.hp, foe.left + 3); sfx("ward"); await tell(`Home! You're back to full strength. ${foe.name} has a bit of a rest, too.`, 2.4); }
        }
        if (key === "RIG") { power = 3; sfx("ward"); await tell("More power! Your next three strikes hit 1 harder.", 1.9); }
        if (key === "ANT") { ears = true; sfx("ward"); await tell("Up goes the antenna. If you miss the next one, you get another go.", 2.2); }
        if (key === "XCVR") { tuned = true; sfx("ward"); await tell("That's the sending half. Copy the next one solid for the receiving half.", 2.2); }
        if (foe.hoards && foe.left > 0) {
          taken.add(key);
          if (!grabbed) { grabbed = true; await tell(`${foe.name} snatches your ${word}! "MINE!" Copy one solid to get it back.`, 2.6); }
          else if (taken.size > 7) { taken.clear(); await tell("That's more than he can hold! It all slides off again.", 2); }          // so there's always something left to send
        }
        if (key === "FER" && foe.left > 0 && !rushedIn) { rushedIn = true; sfx("ok"); await tell("So quick to send that you get to go again!", 1.6); continue; }
        if (key === "DE") { asked = true; sfx("ward"); await tell(foe.masks ? "Who's there? The next name will be one from your log." : "Who's there? The next one will be a word you know.", 1.9); }
      }
    }
    if (foe.left <= 0) break;

    // Their turn: they send, and you copy it.
    turn++;
    rushedIn = false;
    const fair = turn === 1 || asked || !solid && foe.left === 1, strange = !fair && (known.length === 1 ? turn % 2 === 0 : Math.random() < foe.surprise);
    asked = false;
    const sent = foe.sends ? foe.sends(save.runes, fair) : strange ? pickSurprise(save.runes) : wordOf(last = pickWord(save.runes, last));
    const theirs = known.find(key => wordOf(key) === sent), mine = save.runes[theirs];
    const step = mine ? mine.step : typicalStep(save.runes), rushed = foe.fast && !slow;
    const pace = { gap: slow ? GAPS[Math.max(0, step - 1)] : rushed ? 3 : GAPS[step], wpm: rushed ? 26 : 15, fade: foe.fade };
    if (slow) slow--;
    if (turn === 1 && !reached("bridge")) {
      scene.caption = "";
      await say("DIT", "Kra! Now YOU copy. Type each letter as it comes in.");
      await say("DIT", "Missed one? Type ? and they'll send it again. Everybody does it.");
    }
    if (foe.masks) { foe.masked = true; foe.face = theirs === "CALL" ? HEROES[save.hero] : FOLK[dial(["SVEN", "HILDA", "DELLING", "BROKK", "SIGNY", "ELMER", "OLGA"])]; sfx("slow"); }
    const line = foe.lines?.[foe.lives - 1] ?? foe.line;
    let asks = 0;
    await tell(theirs === "CALL" && foe.masks ? "He puts on YOUR face! Whose name does he send?" : line ?? (rushed ? "RATATOSKR chatters as fast as he can!" : `${foe.name} sends. Copy it.`), line ? 1.5 : 0.9);
    scene.loud = true;
    const listen = () => takeDown(() => { const noise = foe.noise?.(), { volume = 0.13 } = noise || {}; hear(sent, pace.gap, { ...pace, over: noise && { ...noise, volume: volume / 2 ** asks++ } }); });          // ask again, and whoever's on top of you moves off a little
    let { typed, again } = await listen();
    if (ears && !compare(typed, sent).right) {
      scene.loud = false;
      sfx("ward");
      await tell("Not quite. But your antenna pulls it in again. Have another go.", 2.2);
      scene.loud = true;
      again++;
      ({ typed } = await listen());
    }
    ears = false;
    scene.loud = false;
    const copied = compare(typed, sent), meaning = SURPRISES[sent] ? ` ${sent}: ${SURPRISES[sent]}.` : "";
    if (copied.near && mine) mine.streak = 0;
    const moved = !mine || copied.near ? 0 : grade(mine, copied.right);
    scene.marks = true;
    clean = copied.right;
    if (copied.right) {
      glanced = false;
      broken = false;
      solid = true;
      const slips = foe.masked;
      Object.assign(foe, { masked: false, face: null });
      reveal(sent, pace.gap);
      tone.lit = marksOf(sent).length;
      if (slips) await tell(theirs === "CALL" ? "That's MY name! The mask cracks right across." : `${sent}! The mask slips. ${CALLS[sent] ? `That's ${CALLS[sent]}'s name, not his.` : "Nobody's ever heard of them."}`, 2.4);
      await tell((again ? "Solid copy. You block it." : "SOLID COPY, first time! You turn it right back.") + meaning, meaning ? 3 : 1.5);
      scene.show = false;
      if (promised) { promised = false; await tell("CPY! You said you'd copy it, and you did.", 1.6); await strike(4, true); }
      else if (!again) await strike(1);
      if (tuned) { save.hp = Math.min(most(), save.hp + 3); sfx("ward"); await tell("XCVR works both ways! You get 3 S-units back.", 1.8); }
      if (taken.size && foe.left > 0) await tell(`${foe.name} lets go. You get ${taken.size > 1 ? "all your words" : "your word"} back.`, 1.4);
      tuned = false;
      taken.clear();
      if (moved > 0) { sfx("ward"); await tell(mine.step === GAPS.length - 1 ? `${sent} rings as ONE SOUND now!` : `You know ${sent} better. Its letters move closer.`, 2); }
    } else {
      promised = tuned = false;
      const hurt = Math.max(foe.hits + (taken.size >> 1) - (copied.near ? 1 : 0), +glanced);          // the more he's holding, the harder he hits
      glanced = !hurt;
      if (!hurt) await tell("Nearly all of it! It glances off.", 1.3);
      else if (scene.ward) { scene.ward = false; broken = true; sfx("ward"); await tell("Your ward takes the blow, and breaks."); }
      else { save.hp = Math.max(0, save.hp - hurt); scene.shake = now() + 0.3; sfx("hurt"); await tell(`It gets through. You lose ${hurt} S-unit${hurt > 1 ? "s" : ""}.`, 1.3);
        if (foe.reflects && foe.left < foe.hp) { foe.left = Math.min(foe.hp, foe.left + foe.reflects); await tell("Your strike bounces back, and it feeds on it!", 1.6); } }
      if (save.hp > 0) {
        reveal(sent, pace.gap);
        scene.frozen = marksOf(sent).map(mark => copied.hits[mark.letter] ? "on" : "off");                       // the letters you caught are lit
        await tell(`You wrote ${typed}. It was ${sent}.${meaning}`, meaning ? 3.2 : 2.2);
        scene.frozen = null;
        tone.lit = 0;
        scene.caption = "Hear it again:";
        await wait(0.3);
        await hear(sent, scene.gap);
        await wait(0.8);
        scene.show = false;
      }
    }
    if (foe.left <= 0 || save.hp <= 0) break;
  }
  play(null);
  const won = save.hp > 0;
  if (won) { sfx("win"); save.hp = Math.min(most(), save.hp + 3); await tell(`${foe.name} ${foe.ends ?? "gives in."}`, 1.8); }
  else { sfx("fade"); await tell("QSB! Your signal fades out...", 2); await say("", `You come to in ${foe.bed ?? "the snow"}. The little raven is pulling your hair. No harm done.`); save.hp = most(); }
  store();
  drop(scene);
  play(tune);
  return won;
}
