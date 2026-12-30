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
const rows = (lines, color = PAPER) => lines.forEach((words, i) => text(words, 16, PANEL + 10 + i * 15, color));
const aloud = words => { document.getElementById("aloud").textContent = words; };                       // for screen readers

/** Someone speaks. Resolves when the player has read it. Nobody's name means the storyteller. */
function say(who, words, { fast = false } = {}) {
  const lines = wrap(words);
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
        if (Math.floor(shown) > was && t - blip > 0.07) { sfx("talk"); blip = t; }
        panel(who);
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

/** Pick one. Options are { label, note }. A note can have two lines.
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
        options.forEach((option, i) => { const p = spotOf(i); text(option.label, p.x, p.y, i === at ? "#ffffff" : "#b9c3e0"); if (i === at) text("▶", p.x - 11 + (Math.sin(t * 7) > 0 ? 1 : 0), p.y, GOLD); });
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

/**
 * They send, and you log it, the way people do on a park or a summit: typing while it's still coming in. listen plays it, and ? plays it again.
 * _ stands for a letter you missed. Resolves with what you typed, and how many times you asked again.
 */
function takeDown(listen, ask = "Log what you hear.") {
  aloud(ask);
  return new Promise(done => {
    let typed = "", again = 0, pad = false, empty = 0;
    const wide = 24.4, tall = 23, left = 6, top = 166;
    const scene = push({
      copying: true,
      draw(t) {
        pad = touching && !deck.on();
        const scale = pad ? 2 : 3, y = pad ? 146 : 191, x = W / 2 - typed.length * 4 * scale;
        if (pad) box(0, 126, W, 112); else panel();
        text(!typed && now() < empty ? "Nothing yet. _ is a gap." : ask, 16, pad ? 131 : PANEL + 8, GOLD);
        rect(26, y - 4, 204, 7 * scale + 8, DIM); rect(27, y - 3, 202, 7 * scale + 6, "#05080f");                  // the entry in your log
        text(typed, x, y, "#ffffff", scale);
        if (Math.sin(t * 6) > 0) rect(x + typed.length * 8 * scale + 1, y, 2, 7 * scale, GOLD);
        if (!pad) return text(touching ? "? plays it again. _ is a gap" : "? hear it again  ENTER done", 16, PANEL + 57, DIM);
        PAD.forEach((keys, row) => [...keys].forEach((key, col) => {
          const word = "<?!".includes(key), kx = left + col * wide, ky = top + row * tall;
          rect(kx, ky, wide - 2, tall - 2, key === "!" ? "#2c6b57" : word ? "#39415f" : "#1b2650");
          centered({ "<": "←", "!": "OK" }[key] ?? key, ky + 7, PAPER, 1, kx + wide / 2 - 1);
        }));
      },
      type(key) {
        if (key === "Backspace") typed = typed.slice(0, -1);
        else if (key === "?" || key === "/") { again++; listen(); }
        else if (/^[a-z0-9_ ]$/i.test(key)) typed = (typed + key.toUpperCase().replace(" ", "_")).slice(0, 8);
        else return false;
        return true;
      },
      press(action) {
        if (action !== "ok") return;
        const said = typed.replace(/_+$/, "");
        if (!said) { empty = now() + 2; return; }
        hush();
        drop(scene);
        done({ typed: said, again });
      },
      tap(x, y) {
        const key = pad && PAD[Math.floor((y - top) / tall)]?.[Math.floor((x - left) / wide)];
        if (key === "!") this.press("ok"); else if (key) this.type(key === "<" ? "Backspace" : key);
      },
    });
    listen();
  });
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

// ---- A lesson, in the order the videos teach it: hear it, see it, learn the new letters, then close the gaps.
async function breather() { if (await choose([{ label: "TRY AGAIN" }, { label: "MENU" }], { head: "Take your time." })) await openMenu(); }        // after every third miss: a rest, and a way to change keys or stop for now
async function lesson(word, teacher) {
  const rune = RUNES[word], tune = music.name;
  play(null);
  const scene = push({
    word, show: false, gap: 3, eased: 3, gold: false, spark: 0, caption: "", frozen: null,
    draw(t) {
      sky(t, 0.8, 150);
      hills(140, "#1b2650", 2); rect(0, 146, W, 94, "#d3dfef"); rect(0, 146, W, 2, "#ffffff");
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
      panel(this.caption && !keyer.word && teacher);
      rows(wrap(this.caption));
    },
    press() {}, tap() {},
  });
  const caption = words => { scene.caption = words; aloud(words); };
  /** Hear it, then send it, until it's right. Nobody is waved through, and nobody is hurried. */
  const drill = async (what, gap, ask) => {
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

  caption("Listen. Don't count. Just let it ring.");
  await wait(1.4);
  await hear(word);
  caption("That was one word. Here it is again.");
  await wait(1.4);
  await hear(word);
  await wait(0.5);
  scene.show = true;
  tone.lit = 0;
  for (const words of rune.reveal) await say(teacher, words);
  const fresh = [...new Set(word)].filter(letter => !Object.keys(save.runes).join("").includes(letter));
  let known = false;
  await say(teacher, fresh.length === 1 ? `The new sound is ${fresh[0]}. Do you know it already?` : `The new sounds are ${fresh.slice(0, -1).join(", ")} and ${fresh.at(-1)}. Do you know them already?`);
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
  save.runes[word] = Object.assign(newRecord(), known && { step: 2 });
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

// ---- Battle. You send to strike. They send, and you write down what you heard.
const most = () => 8 + Object.keys(save.runes).length;
async function battle(kind) {
  const foe = { ...FOES[kind], left: FOES[kind].hp }, tune = music.name;
  const scene = push({
    word: "", show: false, marks: true, gap: 3, eased: 3, caption: "", frozen: null, shake: 0, flash: 0, bolt: 0, ward: false, loud: false,
    draw(t) {
      sky(t, foe.sea ? 1 : 0.5, 150);
      if (foe.sea) { rect(0, 116, W, 60, "#16305f"); for (let i = 0; i < 26; i++) rect((i * 47 + t * 9) % W, 120 + i * 13 % 34, 9, 1, "#3d6db5"); }
      else { hills(118, "#1b2650", 1); hills(134, "#2c3d70", 5, 6); rect(0, 138, W, 40, "#d3dfef"); rect(0, 138, W, 1, "#ffffff"); }
      const jolt = this.shake > now() && !calm.matches ? Math.round(Math.sin(now() * 70) * 3) : 0, sounding = this.loud && tone.since >= 0;
      if (foe.left > 0) foe.draw(W / 2 + jolt, 84, t, sounding);
      if (this.flash > now()) for (let i = 0; i < 12; i++) line(W / 2, 84, W / 2 + Math.cos(i * 0.53) * 46, 84 + Math.sin(i * 0.53) * 40, i % 2 ? "#ffffff" : GOLD, 2);
      if (this.bolt > now()) { let x = W / 2 + 20; for (let y = 14; y < 84; y += 10) { const nx = x + (y / 10 % 2 ? 14 : -18); line(x, y, nx, y + 10, "#ffffff", 3); x = nx; } }
      if (sounding) waves(W / 2, 84, tone.since, 48, 8);
      text(foe.name, 10, 8, PAPER);
      for (let i = 0; i < foe.hp; i++) { rect(10 + i * 9, 19, 7, 5, INK); rect(11 + i * 9, 20, 5, 3, i < foe.left ? "#ff5a6e" : "#39415f"); }
      if (this.show) { this.eased += (this.gap - this.eased) * 0.2; stones(this.word, 101, { gap: this.eased, states: lights(this), marks: this.marks }); }
      rect(0, 144, W, 19, INK);                                                  // your health is an S-meter
      text("S", 6, 149, this.ward ? GOLD : PAPER);
      for (let i = 0; i < most(); i++) { rect(18 + i * 15, 148, 13, 9, this.ward ? GOLD : "#39415f"); rect(19 + i * 15, 149, 11, 7, i < save.hp ? i < 9 ? "#3ce0a0" : "#ff5a6e" : INK); }
      text(save.hp > 9 ? `+${save.hp - 9}0` : String(save.hp), W - 28, 149, PAPER);
      panel();
      rows(wrap(this.caption));
    },
    press() {}, tap() {},
  });
  const tell = async (words, seconds = 1.5) => { scene.caption = words; aloud(words); await wait(seconds); };
  let solid = false;                                                             // nothing falls until you've copied one thing solid
  const strike = async (hurt, big) => {
    const last = !solid && foe.left <= hurt;
    foe.left = Math.max(solid ? 0 : 1, foe.left - hurt);
    scene.shake = scene.flash = now() + (big ? 0.5 : 0.3); sfx(big ? "fist" : "hit"); await wait(0.5);
    if (last) await tell(`${foe.name} hangs on! Copy one solid to finish it.`, 2);
  };
  const reveal = (word, gap) => Object.assign(scene, { word, gap, eased: gap, show: true, frozen: null });
  play(kind === "serpent" ? "serpent" : "battle");
  await say("", foe.intro);

  let slow = 0, last = "", turn = 0, rally = true, chosen = 0, broken = false;           // a broken ward needs a solid copy before QRL raises another
  while (true) {
    // Your turn: pick a rune and send it.
    const words = Object.keys(save.runes);
    scene.caption = "";
    chosen = await choose(words.map(word => ({ label: `${word} ${RUNES[word].short}`, note: RUNES[word].effect })), { cols: 2, wide: 118, start: chosen });
    const word = words[chosen], record = save.runes[word], gap = GAPS[record.step];
    if (word === "SOS" && (save.hp > most() / 2 || !rally)) { await tell(rally ? "SOS is for real trouble only. You're not there yet." : "Thor already came once. This one's up to you.", 2.6); continue; }
    reveal(word, gap);
    scene.marks = record.step < 2;                                               // once you know a word, you send it from memory
    tone.lit = 0;
    if (record.step < 2) { await hear(word, gap); await wait(0.2); }
    let verdict = await send(word, gap);
    if (!verdict.right) { scene.frozen = keyer.progress(); scene.marks = true; sfx("fizzle"); await tell(`${coach(verdict)} One more try.`, 1.8); scene.frozen = null; await hear(word, gap); verdict = await send(word, gap); }
    scene.frozen = keyer.progress();
    await wait(0.35);
    scene.show = false;
    if (!verdict.right) { await tell("A shaky fist, but it lands.", 1); await strike(1); }
    else {
      record.sent++;
      const tight = verdict.spread > 0 && verdict.spread < 6;                    // the letters ran together as one sound
      if (word === "SOS") {
        rally = false;
        await tell("THOR hears you!", 0.8);
        scene.bolt = now() + 0.6; sfx("thunder"); await strike(3, true);
        save.hp = most();
        await tell("Your signal is back to full strength.");
      } else {
        await tell(tight ? "GOOD FIST! It rang as one word." : `${word}! It lands.`, 0.9);
        await strike((word === "CQ" ? 2 : 1) + (tight ? 1 : 0), tight);
        if (word === "QRL" && broken) await tell("You asked. Now listen. Copy one solid, then ask again.", 2.4);
        else if (word === "QRL") { scene.ward = true; sfx("ward"); await tell("You asked first. The next blow won't touch you."); }
        if (word === "QRS") { slow = 2; sfx("slow"); await tell(foe.fast ? "RATATOSKR: Oh... this... is nice." : `${foe.name} slows right down.`); }
      }
    }
    if (foe.left <= 0) break;

    // Their turn: they send, and you copy it.
    turn++;
    const surprise = turn === 1 || !solid && foe.left === 1 ? false : words.length === 1 ? turn % 2 === 0 : Math.random() < foe.surprise;
    const sent = surprise ? pickSurprise(save.runes) : pickWord(save.runes, last);
    if (!surprise) last = sent;
    const step = surprise ? Math.min(2, ...words.map(word => save.runes[word].step)) : save.runes[sent].step, rushed = foe.fast && !slow;
    const pace = { gap: slow ? GAPS[Math.max(0, step - 1)] : rushed ? 3 : GAPS[step], wpm: rushed ? 26 : 15 };
    if (slow) slow--;
    if (turn === 1 && !reached("bridge")) {
      scene.caption = "";
      await say("DIT", "Kra! Now YOU copy. Type each letter as it comes in.");
      await say("DIT", "Missed one? Type ? and they'll send it again. Everybody does it.");
    }
    await tell(rushed ? "RATATOSKR chatters as fast as he can!" : `${foe.name} sends. Copy it.`, 0.9);
    scene.loud = true;
    const { typed, again } = await takeDown(() => hear(sent, pace.gap, pace));
    scene.loud = false;
    const copied = compare(typed, sent), meaning = SURPRISES[sent] ? ` ${sent}: ${SURPRISES[sent]}.` : "";
    if (copied.near) save.runes[sent] && (save.runes[sent].streak = 0);
    const moved = surprise || copied.near ? 0 : grade(save.runes[sent], copied.right);
    scene.marks = true;
    if (copied.right) {
      broken = false;
      solid = true;
      reveal(sent, pace.gap);
      tone.lit = marksOf(sent).length;
      await tell((again ? "Solid copy. You block it." : "SOLID COPY, first time! You turn it right back.") + meaning, meaning ? 3 : 1.5);
      scene.show = false;
      if (!again) await strike(1);
      if (moved > 0) { sfx("ward"); await tell(save.runes[sent].step === GAPS.length - 1 ? `${sent} rings as ONE SOUND now!` : `You know ${sent} better. Its letters move closer.`, 2); }
    } else {
      const hurt = foe.hits - (copied.near ? 1 : 0);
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
  if (won) { sfx("win"); save.hp = Math.min(most(), save.hp + 3); await tell(`${foe.name} ${kind === "static" ? "fades to a hiss." : kind === "lid" ? "slinks off to listen for once." : "gives in."}`, 1.8); }
  else { sfx("fade"); await tell("QSB! Your signal fades out...", 2); await say("", "You come to in the snow. The little raven is pulling your hair. No harm done."); save.hp = most(); }
  store();
  drop(scene);
  play(tune);
  return won;
}
