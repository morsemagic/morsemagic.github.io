// Chapter Two, Alfheim (30 meters): the words, the stages and what everyone writes on their slates. The map is in alfheim.js.
Object.assign(RUNES, {
  RST: { lesson: 5, page: "rst", gaps: [15, 9, 5, 3], effect: "A reading. Next hit doubles.",
    reveal: ["RST. It asks: how well do you hear me?", "R is readability, one to five. S is strength, one to nine. T is tone, one to nine."], power: "In battle, RST takes a reading. Your next strike lands double." },
  NUM: { word: "599", title: "Numbers", lesson: 6, page: "numbers", gaps: [15, 9, 5, 3], taught: "1234567890", effect: "Hits 3 after a solid copy.",
    reveal: ["599. Loud, clear, and a lovely tone.", "It's the report everybody hopes for, and nearly everybody gets."], power: "In battle, 599 hits hard, but only right after a solid copy. You can't say it's clear if you didn't hear it." },
  "5NN": { lesson: 7, page: "5nn", gaps: [15, 9, 5, 3], effect: "Hits 3 after a solid copy.",
    reveal: ["5NN. It's the same 599, with an N for each nine.", "A nine is five sounds. An N is two."], power: "In battle, 5NN takes the place of 599. Same punch, half the work." },
  DE: { lesson: 8, page: "de", gaps: [15, 9, 5, 3], effect: "Who's there? A known word.",
    reveal: ["DE. It means: from.", "It's how you say: this is me."], power: "In battle, DE asks who's there. The next thing they send will be a word you know." },
  CALL: { course: "W4PEW", title: "Your Call Sign", page: "call-sign", gaps: [15, 9, 5, 3], also: "WP", effect: "Your name. Hits 4, once.",
    reveal: ["*. That's you.", "You'll send it more than any other word there is."], power: "In battle, your name is the one strike nobody else has. It hits hardest the first time." },
});

STAGES.push(...[
  { name: "hush", at: [16, 24], words: 4, goal: "Meet the gatekeeper", target: () => spot("g") },
  { name: "lamps", at: [8, 16], words: 5, goal: "See DELLING by the lamps", target: () => spot("d") },
  { name: "twins", at: [10, 7], words: 6, goal: "Go east to the footbridge", target: () => spots.n[0] },
  { name: "hall", at: [21, 7], words: 7, goal: "Go and see FREY", target: () => spot("f") },
  { name: "name", at: [35, 14], words: 8, goal: "Tell FREY who you are", target: () => spot("f") },
  { name: "ring", at: [35, 14], words: 9, goal: "Listen at the stone ring", target: () => ({ x: 35, y: 20 }) },
  { name: "pirate", at: [35, 19], words: 9, goal: "Unmask the pirate", target: () => ({ x: 35, y: 20 }) },
  { name: "answer", at: [35, 19], words: 9, goal: "Call CQ from the ring", target: () => ({ x: 35, y: 20 }) },
  { name: "dawn", at: [35, 19], words: 9, goal: "Alfheim is on the air!", target: null },
].map(stage => ({ ...stage, realm: "alfheim" })));

/** Goes to another world, through the tree. */
async function travel(name, x, y) {
  const dark = push({ k: 0, draw() { pen.globalAlpha = this.k; rect(0, 0, W, H, INK); pen.globalAlpha = 1; }, press() {}, tap() {} });
  await animate(0.6, k => dark.k = k);
  visit(name);
  save.realm = name;
  Object.assign(hero, { x, y, to: null, path: [], dir: "down" });
  Object.assign(save, { x, y });
  store();
  play(realm.song());
  await animate(0.6, k => dark.k = 1 - k);
  drop(dark);
}
/** The tree in Midgard, once forty meters is open. */
async function climb() {
  if (reached("hush")) { if (await choose([{ label: "CLIMB TO ALFHEIM" }, { label: "STAY IN MIDGARD" }], { wide: 200, back: true }) === 0) await travel("alfheim", 16, 24); return; }
  await say("", "You put your ear to the bark. Under all the voices there's a second hum, higher up. Thin and quick, like rain on glass.");
  await say("ELMER", "You hear it too? That's thirty meters. ALFHEIM, where the light elves live. Lovely folks.");
  await say("ELMER", "They went quiet the same winter we did. Quieter than usual, I mean. You'll see.");
  if (await choose([{ label: "CLIMB UP" }, { label: "NOT YET" }], { wide: 200, back: true }) !== 0) return say("ELMER", "No hurry. It's a tree. It'll wait.");
  advance("hush");
  await say("", "You climb until the snow stops. Then the wind stops. Then everything stops.");
  await travel("alfheim", 16, 24);
  await say("DAH", "KRA!");
  await say("", "Every elf in Alfheim turns around and puts a finger to their lips.");
  await say("ELMER", "Should have said. No voices on thirty meters. It's the law. Dits, dahs, or chalk.");
  await say("ELMER", "Two hundred watts, tops. And wipe your feet.");
}

/** Sends everything you'd say when you call: CQ, DE, and your name. */
async function callOut(first) {
  await call("CQ", first);
  await call("DE", "Now: DE");
  await call(wordOf("CALL"), `And: ${wordOf("CALL")}`);
}

/** The page of the log on the screen while you work. */
function logPage(entries) {
  rect(20, 6, 216, 114, INK); rect(22, 8, 212, 110, "#efe6cc"); for (let i = 0; i < 6; i++) rect(22, 34 + i * 15, 212, 1, "#c9b98c");
  text("CALL", 32, 14, "#8a5a34"); text("RST", 108, 14, "#8a5a34"); text("WHO", 152, 14, "#8a5a34");
  entries.slice(-6).forEach(({ call, rst, who }, i) => { text(call, 32, 24 + i * 15, INK); text(rst, 108, 24 + i * 15, INK); text(who, 152, 24 + i * 15, "#5a6389"); });
}
const sameReport = (a, b) => a.replaceAll("N", "9") === b.replaceAll("N", "9");
/**
 * One contact: they send DE, their call and your report, and you log it. Only what you missed comes round again. After the third try somebody helps.
 * Adds it to entries.
 */
async function contact(entries, { call: sign, rst, who }, { gap = 5, ask = "Log what they send." } = {}) {
  const want = [sign, rst], volume = 0.3;
  let filled = ["", ""];
  for (let tries = 1; ; tries++) {
    const missing = want.filter((_, i) => !filled[i]);
    const { typed } = await takeDown(i => hear(i === undefined ? missing.length > 1 ? `DE ${sign} ${rst}` : missing[0] : want[i], gap, { volume }), tries > 1 ? "Once more, just that." : ask, { boxes: ["CALL", "RST"], filled });
    const good = [typed[0] === sign, sameReport(typed[1], rst)];
    if (good[0] && good[1]) break;
    filled = want.map((words, i) => good[i] ? words : "");
    sfx("fizzle");
    const wrong = want.flatMap((words, i) => good[i] ? [] : [`${["CALL", "RST"][i]}: you wrote ${typed[i]}.`]).join(" ");
    if (tries < 3) await say("", `${wrong} You ask again, and they send it again. Everybody does.`);
    else { await say("", `${wrong} It was ${want.filter((_, i) => !good[i]).join(" and ")}. Hear it one more time.`); await hear(want.filter((_, i) => !good[i]).join(" "), gap, { volume }); break; }
  }
  entries.push({ call: sign, rst, who, band: "30M" });
  sfx("rune");
}

REALMS.alfheim.talk = {
  async ELMER() {
    const who = "ELMER";
    if (reached("dawn")) return say(who, "Seven to go. VANAHEIM's next door. Everybody talks, and nobody checks. Bring a pencil.");
    if (reached("answer")) return say(who, "Same as before. Call. Only now, when somebody sends a name, it's theirs.");
    if (reached("ring")) return say(who, "Write it all down. A log's got a better memory than me. And I've got two ravens.");
    if (reached("hall")) return say(who, "Who are you? Good question. I've had a few names myself. Pick one and stick to it. I never could.");
    if (reached("twins")) return say(who, "The brothers at the bridge? Nice lads. You can't tell them apart. Neither can they.");
    if (reached("lamps")) return say(who, "DELLING's up past the gate. He counts things. Mostly the same ten.");
    return say(who, "SIGNY keeps the gate, up the path. Walk softly. Softer than that.");
  },
  async SIGNY() {
    const who = "SIGNY";
    if (reached("dawn")) return say(who, "Somebody LAUGHED on this path today. Out loud. I let it go.");
    if (reached("lamps")) return say(who, "Through you go. On your toes, please.");
    await say(who, "SHH.");
    await say("", "She turns the slate over.");
    await say(who, "You walk like a giant. Can you hear me, at least?");
    await say(who, "Not yes or no! How WELL do you hear me? There's a word for asking.");
    if (!save.runes.RST) await lesson("RST", who);
    await say(who, "Now you ask me.");
    await call("RST", "Ask her: RST");
    await say("", "Nobody has asked her that in forty winters. She has to sit down for a moment.");
    await say(who, "Very well, thank you. But I can't say HOW well. The answer goes in numbers, and our numbers went dark.");
    await say(who, "Go and see DELLING, up at the lanterns. The gate's open. QUIETLY.");
    sfx("rune");
    advance("lamps");
  },
  async DELLING() {
    const who = "DELLING";
    if (reached("dawn")) return say(who, "Someone in MIDGARD gave me a three three nine. An honest report! I'm having it framed.");
    if (reached("twins")) return say(who, reached("ring") ? "I'll be here with the lamp oil. If you hear me on the air, give me a wave." : "East, over the footbridge. The brothers will see you across.");
    if (!reached("lamps")) return say(who, "The gate first, friend. SIGNY likes to be asked.");
    await say(who, "Ten lanterns. Ten numbers. All dark.");
    await say(who, "It was moths. First they ate the light. Then they ate the numbers. I've been counting on my fingers, and I'm running out.");
    await say(who, "Send me each number, and I'll light its lamp.");
    if (!save.runes.NUM) { await numbers(who); await say(who, "Ten for ten! Now three together. It's what everybody wants to hear."); await lesson("NUM", who); }
    await say(who, "Can't hear somebody at all? Give them a five nine nine. Then ask them to say everything again. It's only polite.");
    await say(who, "SIGNY's still waiting for her report. Send it down the path.");
    await call("599", "Tell her: 599");
    await say("", "Far off at the gate, a small stern elf does one small dance step.");
    await say("", "Then something big comes flapping out of the dark, toward the light.");
    await mustWin("moth");
    advance("twins");
    await say(who, "They always come back. But now, so do the numbers.");
    await say(who, "Go east, to the footbridge. FREY lives on the far side. He used to open the door to anybody.");
  },
  async ENN() {
    const who = "ENN";
    if (reached("dawn")) return say(who, "We worked the same fellow twice. He thought it was the same fellow twice.");
    if (reached("hall")) { await say(who, "After you."); return say(who, "No, after YOU."); }
    if (!reached("twins")) return say(who, "The bridge is shut. It's too dark to count the planks.");
    await say(who, "This is my brother, ENN.");
    await say(who, "And this is my brother, ENN.");
    await say(who, "The bridge won't hold you. Not with all that on your back.");
    await say("", "You're carrying a five, a nine and another nine.");
    await say(who, "Nines are HEAVY. Four dahs and a dit. Each!");
    await say(who, "So we stand in for them. One ENN for each nine. Everybody does it, and everybody knows.");
    if (!save.runes["5NN"]) await lesson("5NN", who);
    await say(who, "Light as a feather. Send it, and walk.");
    await call("5NN", "Cross with: 5NN");
    sfx("rune");
    advance("hall");
    await say(who, "I did the first N.");
    await say(who, "I did the second.");
  },
  async FREY() {
    const who = "FREY";
    if (reached("dawn")) return say(who, "The door's open. It stays open. Just say who you are.");
    if (reached("ring")) return say(who, "The ring's just south, by the water. Call, and log everyone who answers.");
    if (!reached("hall")) return say(who, "WHO GOES THERE?");
    if (!reached("name")) {
      await say(who, "WHO GOES THERE?");
      await say("", "It's a very big slate.");
      await say(who, "They all knock. They all give a name. And it's never the right one. So now I ask it properly.");
      await say(who, "There's a word that goes in front of your name. Start with that.");
      if (!save.runes.DE) await lesson("DE", who);
      advance("name");
      await say(who, "DE. From. Good! From WHOM?");
    }
    if (!save.runes.CALL) {
      await say("", "Everyone looks at you. Even the ravens.");
      await say("ELMER", "Well, that's the question, isn't it? A name on the air is a call sign. Letters and a number, and only one of each in the world.");
      await say("ELMER", "There's a fellow in MIDGARD who teaches this. Listen to his.");
      await wait(0.3);
      await hear("W4PEW", 9);
      await wait(0.4);
      await hear("W4PEW", 3);
      await wait(0.4);
      await say("ELMER", "W4PEW. That's JET. You never have to ask who it is. Now, what about yours?");
      if (!save.call) save.call = await nameYourself();
      store();
      const { call: mine } = save;
      if (mine === "Q2NEW") await say(who, "No name yet? Then have this one, fresh off the slate. Q2NEW. In the nine worlds, every call starts with Q. It's never been anybody's. Till now.");
      else await say(who, `${mine}. That's a fine one. It looks well on you.`);
      await lesson("CALL", who);
    }
    await say(who, "Now, all of it, properly. WHO GOES THERE?");
    await call("DE", "Answer: DE");
    await call(wordOf("CALL"), `Now: ${wordOf("CALL")}`);
    sfx("rune");
    await say(who, `${wordOf("CALL")}! Well, come in, come in! Why didn't you SAY so?`);
    await say(who, "Sorry about the door. This place was a gift, you know. I'd lost a tooth.");
    await say("", "He opens the guest book, and turns it around so you can read it.");
    await say(who, "SVEN, from MIDGARD, signed in on Tuesday. SVEN's never left his antenna. DELLING signed twice in one night. In two different hands.");
    await say(who, "Somebody's going round in other people's names. So we stopped answering anybody. And that was the end of thirty meters.");
    await say(who, "But YOU'VE got good ears. Go down to the stone ring. Call, and write down everyone who answers. A log doesn't care about a nice smile.");
    advance("ring");
  },
  async RING() {
    if (!reached("ring")) return say("", "Nine tall stones, with a loop of wire around them. It's an antenna. Of course it's an antenna.");
    if (reached("dawn")) return practice();
    if (reached("answer")) return openThirty();
    if (!reached("pirate")) await checkIn();
    await mustWin("slim");
    await say("", "The mask comes off. There's another mask under it. And another. And then just a thin, tired fellow, with old stitch marks on his lips.");
    await say("SLIM", "You wrote it DOWN. Nobody ever writes it down.");
    await say("SLIM", "Here, take them. They never did fit.");
    await say("", "Names go up off the water like sparks, and fly home. When you look down again, there's nobody there.");
    await say("ELMER", "Skinny fellow? Clever? Can't sit still?");
    await say("", "ELMER looks at the lake for a long time.");
    await say("ELMER", "We were brothers once. More or less. Never mind. You've got a band to open.");
    advance("answer");
  },
  async TREE() { if (await choose([{ label: "DOWN TO MIDGARD" }, { label: "STAY IN ALFHEIM" }], { wide: 200, back: true }) === 0) await travel("midgard", 44, 9); },
  async FIRE() { await TALK.FIRE(); },
  async LAMP() { return say("", reached("twins") ? "It's burning nicely. If you look closely, there's a number in the flame." : "A dark lantern. Something has eaten the light right out of it."); },
  async DOOR() { return say("", "There's a note on the door: PLEASE KNOCK IN MORSE."); },
  async TUVA() { return say("TUVA", reached("dawn") ? "I said a word out loud this morning! It was OOPS." : "My grandmother said a word out loud once. We still don't say which."); },
  async OSK() { return say("OSK", reached("dawn") ? "I got an answer! I got an ANSWER! I forgot to write it down." : "GUNNAR came up from MIDGARD once and ran three hundred watts. We still write about it."); },
  async RATATOSKR() { return say("RATATOSKR", reached("dawn") ? "They let me carry the log to the other worlds! I only read it a LITTLE." : "TheyMakeMeWRITEIt AllOfIt EverySingleWord AndIKeepRunningOutOfSla"); },
};

/** The elves check in, one by one, and one of them isn't an elf. */
async function checkIn() {
  const entries = [], page = push({ draw(t) { glade(t); logPage(entries); }, press() {}, tap() {} });
  await say("", "Nine tall stones, with a loop of wire around them. You clip on your key and open a clean page.");
  await say("ELMER", "Every call in the nine worlds starts with Q. Then the world, then who. Q1 is MIDGARD. Q2 is right here.");
  await say("ELMER", `They'll send DE, then their call, then your report. It goes in two boxes. Type while you listen. ${touching ? "Tap a box to go back to it." : "The SPACE BAR takes you to the next box."}`);
  await say("ELMER", "Missed one? Type ? in that box, and they'll send only that. Now call.");
  await callOut("Call: CQ");
  for (const [other, after] of [
    [{ call: "Q2LED", rst: "5NN", who: "DELLING" }, "Q2LED. That's DELLING. Up past the bridge, somebody waves a lantern."],
    [{ call: "Q1POLE", rst: "559", who: "SVEN" }, "Q1POLE. That's SVEN, all the way down in MIDGARD! His wife must have let him keep the antenna."],
    [{ call: "Q2NE", rst: "579", who: "ENN" }, "Q2NE. That's ENN. Or it's ENN. It's one of them, anyway."],
  ]) {
    await contact(entries, other, { ask: entries.length ? "Another one! Log it." : "An answer! Log it." });
    await say("", after);
    await call("5NN", "Back to them: 5NN");
  }
  await say("", "One more. It's a nice, easy signal. Smooth as butter.");
  await contact(entries, { call: "Q2LED", rst: "5NN", who: "DELLING" }, { ask: "One more! Log it." });
  await wait(0.6);
  await say("DIT", "Kra! KRA!");
  await say("", "Q2LED is already in your log. And DELLING is standing right behind you, holding a can of lamp oil.");
  await say("DELLING", "That wasn't me.");
  await say("", "Out on the lake somebody laughs. Out LOUD.");
  await say("SLIM", "Well, well! Somebody finally wrote it down.");
  await say("SLIM", "The name's SLIM. This week. I once worked half the world from Cray Island. Lovely place. There's no such place.");
  await say("SLIM", "Nobody ever checks! That's the beauty of it. Go on, then. Ask me who I am.");
  save.log.push(...entries.slice(0, 3));
  drop(page);
  advance("pirate");
}

/** Afterwards, anyone can sit at the ring and work stations for as long as they like. */
async function practice() {
  const entries = save.log, page = push({ draw(t) { glade(t); logPage(entries); }, press() {}, tap() {} });
  await say("", "The ring hums. Thirty meters is full of people.");
  while (await choose([{ label: "CALL CQ" }, { label: "THAT'S ALL FOR NOW" }], { wide: 200, back: true }) === 0) {
    await call("CQ", "Call: CQ");
    const sign = Math.random() < 0.4 ? dial(Object.keys(CALLS)) : strangeCall();
    await contact(entries, { call: sign, rst: dial(["5NN", "5NN", "599", "579", "559", "449", "339"]), who: CALLS[sign] ?? "" }, { gap: GAPS[save.runes.CALL.step], ask: "An answer! Log it." });
    entries.splice(0, entries.length - 60);
    store();
    await call("5NN", "Back to them: 5NN");
  }
  drop(page);
}

/** The first call with your name on it. */
async function openThirty() {
  const who = "ELMER";
  play(null);
  const night = push({
    sun: 0, out: -1, near: -1, caption: "",
    draw(t) {
      sky(t, 0.4 + this.sun, 150);
      if (this.sun) { const y = 150 - this.sun * 58; disc(200, y, 20, 20, "#ffd75e"); disc(200, y, 16, 16, "#fff0a8"); for (const [x, dy] of [[-6, -3], [5, 4], [2, -8], [-2, 7]]) disc(200 + x, y + dy, 2, 2, "#b5702a"); }
      hills(140, "#1d2c56", 6, 9); rect(0, 140, W, 100, this.sun > 0.5 ? "#5f9fc4" : "#1f4a8c");
      for (let i = 0; i < 40; i++) rect((i * 47 + t * 5) % W, 144 + i * 13 % 92, 7, 1, this.sun ? "#fff0a8" : "#4f86cf");
      for (let i = 0; i < 15; i++) if (this.sun * 17 > i) { const x = 82 + i * 7 % 15 * 12, y = 136 + i * 5 % 4; pen.globalAlpha = 0.3; disc(x + 1, y + 1, 5, 5, GOLD); pen.globalAlpha = 1; rect(x, y, 3, 3, "#fff0a8"); rect(x, 144 + i % 3, 3, 8, "#ffd75e88"); }
      disc(24, 178, 62, 34, "#24405f"); disc(24, 180, 60, 34, COLORS.dusk.land); REALMS.alfheim.props.O(6, 106, COLORS.dusk, t);
      person(22, 146, HEROES[save.hero], "up");
      for (const [from, color] of [[this.out, ORANGE], [this.near, "#8fe8ff"]]) if (from >= 0) for (let n = 0; n < 4; n++) {
        const r = from === this.out ? (now() - from) * 60 - n * 16 : 190 - (now() - from) * 45 - n * 14;
        if (r > 8 && r < 240) for (let a = 0; a < 6.28; a += 3 / r) { const x = 30 + Math.cos(a) * r, y = 128 + Math.sin(a) * r * 0.7; if (y < 146) rect(x, y, 1, 1, color); }
      }
      if (this.caption) { panel(); rows(wrap(this.caption)); }
    },
    press() {}, tap() {},
  });
  const caption = async (words, seconds) => { night.caption = words; aloud(words); await wait(seconds); };
  await say(who, "Go on, then. Tell all nine worlds who's calling. No masks this time.");
  await callOut("To all nine: CQ");
  night.out = now();
  await caption("Your call goes out over the water, with your name on it.", 3.5);
  await caption("...", 2.5);
  night.out = -1;
  night.near = now();
  await caption("Wait.", 1.6);
  const mine = wordOf("CALL");
  for (let tries = 1; ; tries++) {
    night.caption = "";
    const { typed } = await takeDown(() => hear(mine, 5, { volume: 0.12 + tries * 0.06 }), "Someone's there! Copy it.");
    if (typed === mine) break;
    if (tries > 2) { await say(who, `Listen to it again. That's ${mine}. That's YOU.`); await hear(mine, 5, { volume: 0.36 }); await wait(0.5); break; }
    await say(who, "Hush. Listen again. You know this one.");
  }
  await say("", `${mine}. It isn't an echo. Somebody out there is calling YOU.`);
  const entries = save.log;
  await contact(entries, { call: "Q1WREN", rst: "5NN", who: "WREN" }, { ask: "Who is it? Log it." });
  await say("", "Q1WREN. You've heard that fist before. It's the first voice that ever answered you, the one who asked you to slow down.");
  await say("", "She isn't slow any more.");
  await call("5NN", "Back to her: 5NN");
  await say("", "Two names. Two reports. Both ways. That's a contact. And this time, they called YOU.");
  night.caption = "";
  play("thaw");
  await caption("One by one, all around the lake, the lights come on.", 0.5);
  await animate(5, k => { night.sun = k; });
  await wait(1);
  drop(night);
  if (!calm.matches) await animate(4, k => world.thaw = 1 + k * k * 420);
  advance("dawn");
  world.thaw = 0;
  save.beaten = [];
  await say("", "FREY opens his mouth. Every elf in Alfheim turns to look at him. He closes it again, and picks up his slate.");
  await say("FREY", "HOORAY.");
  await say(who, "That's thirty meters. Two down, seven to go.");
  await say(who, "And now they know who's calling.");
  await ending(2);
  await showCode("DONE");
}
