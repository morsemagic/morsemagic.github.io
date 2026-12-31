// Chapter One, Midgard (40 meters): the words, the stages, and what everyone says. Chapters Two to Four are in saga2.js to saga4.js, and DESIGN.md has the other five worlds.
const RUNES = {
  CQ: { lesson: 1, page: "cq", gaps: [15, 9, 5, 3], short: "strike", effect: "Call out. Hits hardest.",
    reveal: ["CQ. Say it out loud: seek you.", "It means: is anybody out there?"], power: "In battle, CQ is your strongest strike." },
  QRL: { lesson: 2, page: "qrl", gaps: [15, 9, 5, 3], short: "ward", effect: "Ask first. Blocks a miss.",
    reveal: ["QRL. It asks: is this frequency in use?", "Sent back to you, it means: yes, it is."], power: "In battle, QRL wards you. If you miss the next word, it won't hurt." },
  QRS: { lesson: 3, page: "qrs", gaps: [15, 9, 5, 3], short: "slow", effect: "They send slower, twice.",
    reveal: ["QRS. Please send more slowly.", "Nobody minds being asked. Everybody was new once."], power: "In battle, QRS makes a foe send slower, two times." },
  SOS: { lesson: 4, page: "sos", gaps: [15, 9, 5, 3, 1], short: "rally", effect: "Real trouble only: half S.",
    reveal: ["SOS. Send help.", "It's for real trouble only. Never practice it on the air."], power: "In battle, SOS calls THOR, once. Only when you're down to half strength." },
};

// at is where a save code puts you, and words is how many you must know by then.
const STAGES = [
  { name: "wake", at: [5, 16], words: 0, goal: "Talk to the old man", target: () => folk()[0] },
  { name: "key", at: [6, 15], words: 0, goal: "See BROKK at the forge", target: () => folk()[1] },
  { name: "cq", at: [19, 14], words: 0, goal: "Go back to ELMER", target: () => folk()[0] },
  { name: "call", at: [6, 15], words: 1, goal: "Call CQ at the mast", target: () => ({ x: 7, y: 13 }) },
  { name: "bridge", at: [7, 14], words: 1, goal: "Go east to the bridge", target: () => spot("h") },
  { name: "grove", at: [27, 14], words: 2, goal: "Find YAGIDRASIL", target: () => spot("q") },
  { name: "shore", at: [44, 17], words: 3, goal: "Follow the path south", target: () => spot("a") },
  { name: "mend", at: [48, 29], words: 4, goal: "Return to YAGIDRASIL", target: () => ({ x: 44, y: 7 }) },
  { name: "spring", at: [44, 8], words: 4, goal: "Listen at the tree", target: () => ({ x: 44, y: 7 }) },
].map(stage => ({ ...stage, realm: "midgard" }));
const stageOf = name => STAGES.findIndex(stage => stage.name === name);
const reached = name => save.stage >= stageOf(name);
const advance = name => { save.stage = Math.max(save.stage, stageOf(name)); store(); };

/** A scripted fight: lose, and you simply get up and go again. */
const mustWin = async kind => { while (!await battle(kind)) await say("DIT", "Kra! Up you get. Again!"); };

const TALK = {
  async ELMER() {
    const who = "ELMER";
    if (reached("spring")) return say(who, reached("hush") ? "Took the short way. You go on. I'll be up there before you are." : "Hear that? That's a band with people on it. Eight more to go, friend. When you're ready, put your ear to the tree.");
    if (reached("mend")) return TALK.TREE();
    if (reached("bridge")) {
      await say(who, "East, over the bridge. Mind HEIMDALL. He's touchy about manners.");
      return TALK.FIRE();
    }
    if (reached("call")) return say(who, "Go on up to the mast and call. Somebody has to call first.");
    if (reached("cq")) {
      await say(who, "That's a fine key. Now put it down a minute. Ears first, hands second.");
      if (!save.runes.CQ) await lesson("CQ", who);
      advance("call");
      await say(who, "There. You didn't learn two letters. You learned a word.");
      return say(who, "Now go to the mast behind me and call it. Out loud, to everybody. Somebody has to call first.");
    }
    if (reached("key")) return say(who, "BROKK's just east, past the houses. Follow the banging.");
    await say(who, "Evening. Pull up some snow.");
    await say(who, "Forty winters I've sat by this mast, listening. Not a peep.");
    await say(who, "Folks call me ELMER. The little raven's DIT. The big one's DAH. They hear better than I do.");
    await say(who, "They say you've got good ears. What you haven't got is a key. Go see BROKK at the forge. Tell that dwarf I sent you.");
    advance("key");
  },
  async BROKK() {
    const who = "BROKK";
    if (!reached("key")) return say(who, "Busy! See the old man by the fire.");
    if (reached("cq")) await say(who, "Back already? Everybody comes back. Nobody owns just one key.");
    else { await say(who, "ELMER sent you? He still owes me for the last one."); await say(who, "Fine. Choose your weapon."); }
    const pick = await choose([{ label: "THE HAMMER" }, { label: "THE TWIN BLADES" }], { head: "Your key?", wide: 200, start: save.key === "hammer" ? 0 : 1 });
    save.key = pick ? "blades" : "hammer";
    if (pick) await say(who, `Paddles. Your thumb makes dits, your finger makes dahs. Hold one and it repeats, nice and even. ${touching ? "Touch the left or right side of the screen." : "Use the ← and → keys."}`);
    else await say(who, `A straight key. Tap for a dit, hold for a dah. You make every sound yourself. ${touching ? "Press anywhere on the screen." : "Use the SPACE BAR."}`);
    if (reached("cq")) return;
    await say(who, "No charge. The first key's always free. It's the next thirty that cost you.");
    advance("cq");
  },
  async MAST() {
    if (!reached("call")) return say("", "A wire on a pole. It hasn't carried a word in forty winters.");
    if (reached("bridge")) return say("", "The village mast hums a little. That's new.");
    await say("", "You clip your key to the old wire.");
    await call("CQ", "Call CQ");
    await say("", "...");
    await say("", "Nobody answers. But something heard you.");
    await mustWin("static");
    advance("bridge");
    await say("ELMER", "That was STATIC. It's what moves in when folks move out.");
    await say("ELMER", "This mast is thirty feet. YAGIDRASIL is nine hundred. She used to carry nine worlds, one for every band, until somebody cut her feedline.");
    await say("ELMER", "Cross the Bifrost. Find her. Mend her. Then call again, and we'll see who's out there.");
  },
  async FIRE(rest = "You sit by the fire. Your signal comes back up to full strength.", stir = "Out in the dark, something starts to crackle again. Good practice.") {
    await say("", rest);
    save.hp = most();
    if (reached("bridge") && save.beaten.length) { save.beaten = []; await say("", stir); }
    store();
  },
  async HEIMDALL() {
    const who = "HEIMDALL";
    if (reached("grove")) return say(who, reached("spring") ? "Busy bridge today. Everyone asks first. I could weep." : "The bridge is clear. Thank you for asking.");
    if (!reached("bridge")) return say(who, "HALT. No key, no word, no crossing. See the old man by the fire.");
    await say(who, "HALT. I hear the grass grow. I hear wool grow on sheep. And I heard YOU, stomping up to MY bridge.");
    await say(who, "Did you ask if it was in use?");
    const said = await choose([{ label: "YES" }, { label: "...NO" }], { wide: 200 });
    await say(who, said ? "An honest one. That's rare. There's a word for asking." : "I hear everything, friend. You did not. There's a word for asking.");
    if (!save.runes.QRL) await lesson("QRL", who);
    await say(who, "Now ask me properly.");
    await call("QRL", "Ask him: QRL");
    await say(who, "...");
    await say(who, "No. It's all clear. Go ahead.");
    sfx("rune");
    advance("grove");
    await wait(1.2);
    await say(who, "Forty winters on this bridge. You're the first one who asked.");
  },
  async RATATOSKR() {
    const who = "RATATOSKR", fast = { fast: true };
    if (reached("shore")) return say(who, reached("spring") ? "I... take... my... time... now. It's GREAT!" : "Follow the path south. Someone's been calling from the fog. I was always... too fast... to listen.");
    await say(who, "HiHiHiNewFace! IRunMessagesUpTheTree AndDownTheTree AllDayLong GotOneForTheEagle GotOneForTheDragon GotOneForYouWantIt?", fast);
    await say(who, "TheyAllSay SomethingCutTheFeedline AndItFellInTheSea AndIHaveThePartYouNeed ButNobodyEverLetsMeFinish!", fast);
    await choose([{ label: "HUH?" }, { label: "SAY AGAIN?" }], { wide: 200 });
    await say(who, "SeeEverybodySaysThat! There'sAWordForItYouKnow! ItMeansSlowDown! NobodyEverSendsItToMe!", fast);
    if (!save.runes.QRS) await lesson("QRS", who);
    await say(who, "NowMakeMe!", fast);
    await mustWin("ratatoskr");
    advance("shore");
    await say(who, "You know... nobody ever asked me to slow down. They just stopped listening.");
    await say(who, "Here. My best acorn. It's ceramic.");
    sfx("rune");
    await say("", "You got the ACORN INSULATOR!");
    await say(who, "The feedline fell in the sea, south of here. Take the path. And listen, when you get there.");
  },
  async HILDA() {
    const who = "HILDA";
    if (reached("spring")) return say(who, "He's on the air every evening now. I can hear him laughing from the garden.");
    if (reached("mend")) return say(who, "Forty winters late, and he wants supper.");
    if (!reached("shore")) return say(who, "Shh. I'm listening.");
    await say(who, "Shh. Listen.");
    await wait(0.5);
    await hear("SOS", 1, { volume: 0.12 });
    await wait(0.6);
    await hear("SOS", 1, { volume: 0.12 });
    await say(who, "There. Every night, out of the fog. My ARNE's boat went out the winter the bands went quiet.");
    await say(who, "It's the one word everybody knows, and nobody wants to hear.");
    if (!save.runes.SOS) await lesson("SOS", who);
    await say(who, "He can't see us in this. But he can hear. Call him, so he knows which way home is.");
    await call("CQ", "Into the fog: CQ");
    await say("", "Far out, a bell rings. A boat is turning.");
    await say("", "Then the sea stands up.");
    await mustWin("serpent");
    advance("mend");
    sfx("rune");
    await say("ARNE", "I heard a CQ. First one in forty winters. So I steered for it.");
    await say("HILDA", "You're late.");
    await say("ARNE", "Traffic.");
    await say("ARNE", "That serpent had this wrapped around its neck. Ninety fathoms of coax. Any use to you?");
    sfx("rune");
    await say("", "You got the FEEDLINE!");
    await say("ARNE", "YAGIDRASIL? Then what are you standing here for? Go!");
  },
  async ARNE() { return say("ARNE", reached("spring") ? "Worked three islands before breakfast. She says that's not an excuse." : "Go on, the tree's waiting. I'm not going anywhere. She's made that clear."); },
  async TREE() {
    if (reached("spring")) return climb();
    if (!reached("mend")) {
      await say("", "YAGIDRASIL, the World Antenna. Nine hundred feet, and cold as iron.");
      return say("", reached("shore") ? "The acorn fits. But the feedline is gone, torn off clean." : "The feedline is cut. There's a hole where an insulator should be, about the size of an acorn.");
    }
    return finale();
  },
  async SIGN() { return say("", reached("spring") ? "NOVIK. Population 74. Everybody starts here." : "NOVIK. Population 73. Everybody starts here."); },
  async ANVIL() { return say("", "Still warm. There's a sign: NO, I WILL NOT LOOK AT YOUR OLD ONE."); },
  async DOOR() { return say("", "Someone inside is asking what you need another radio for. You decide not to knock."); },
  async SVEN() { return say("SVEN", reached("spring") ? "She says I can put up a second one!" : "My antenna's sixty feet. My wife says it's coming down. We've been married fifty years, so we're both right."); },
  async OLGA() {
    if (reached("spring")) { await say("OLGA", "ELMER? There's nobody here by that name, dear."); return say("OLGA", "Just an old fellow with one eye and two ravens, who turns up now and then when someone's ready to learn."); }
    return say("OLGA", "He told me it was a flagpole.");
  },
  async GUNNAR() { return say("GUNNAR", reached("spring") ? "I opened the manual. Did you know this thing has a second button?" : "Forty winters I've had this rig. Never once opened the manual."); },
  async LEIF() { return say("LEIF", reached("spring") ? "I talked to a kid across the sea! He has a dog too!" : "Is it true you could talk to someone across the whole world? Just with beeps?"); },
};

REALMS.midgard.talk = TALK;

/** Sending a word in the world, outside a fight. It waits until you get it, with help. */
async function call(word, note) {
  const scene = push({ word, frozen: null, caption: "", draw() { stones(word, 96, { gap: 3, states: lights(this) }); if (this.caption) { panel(); rows(wrap(this.caption)); } }, press() {}, tap() {} });
  tone.lit = 0;
  for (let tries = 1; ; tries++) {
    const verdict = await send(word, 3, note);
    if (verdict.right) break;
    scene.frozen = keyer.progress();
    scene.caption = coach(verdict);
    await wait(1.9);
    Object.assign(scene, { frozen: null, caption: "" });
    if (tries % 3 === 0) await breather();
    await hear(word);
  }
  sfx("ward");
  scene.frozen = marksOf(word).map(() => "on");
  await wait(0.7);
  drop(scene);
}

async function finale() {
  const who = "ELMER";
  play(null);
  await say(who, "I took the short way. Don't ask.");
  await say(who, "Acorn goes there. Feedline goes there. Righty tighty.");
  sfx("anvil");
  world.glow = 0;
  await animate(2.4, k => world.glow = k * 8);
  await say(who, "There. Forty winters, and she's warm again.");
  await say(who, "Go on, then. Somebody has to call first.");
  const night = push({
    sun: 0, out: -1, near: -1, caption: "", light: 0.25,
    draw(t) {
      sky(t, this.light + this.sun, 200);
      if (this.sun) { const y = 205 - this.sun * 70; disc(196, y, 22, 22, "#ffd75e"); disc(196, y, 18, 18, "#fff0a8"); for (const [x, dy, r] of [[-7, -4, 3], [5, 3, 2], [2, -9, 2], [-3, 8, 2]]) disc(196 + x, y + dy, r, r, "#b5702a"); }
      hills(186, "#1b2650", 3, 10); rect(0, 186, W, 54, this.sun ? "#8fb6d8" : "#5a6fa0");
      yagidrasil(100, 200, 150, "winter", 8);
      for (const [from, color] of [[this.out, ORANGE], [this.near, "#8fe8ff"]]) if (from >= 0) for (let n = 0; n < 4; n++) {
        const r = from === this.out ? (now() - from) * 60 - n * 16 : 190 - (now() - from) * 45 - n * 14;
        if (r > 8 && r < 240) for (let a = 0; a < 6.28; a += 3 / r) { const x = 100 + Math.cos(a) * r, y = 60 + Math.sin(a) * r * 0.7; if (y < 180) rect(x, y, 1, 1, color); }
      }
      if (this.caption) { panel(); rows(wrap(this.caption)); }
    },
    press() {}, tap() {},
  });
  const caption = async (words, seconds) => { night.caption = words; aloud(words); await wait(seconds); };
  await call("CQ", "To all nine: CQ");
  night.out = now();
  await caption("Your call goes out over the snow, and over the sea, and up.", 4);
  await caption("...", 2.5);
  await say(who, "Give it a minute.");
  await caption("...", 2.5);
  await say(who, "Call again. Nobody ever made a contact by calling once.");
  night.caption = "";
  await call("CQ", "Again: CQ");
  night.out = now();
  await caption("...", 3);
  night.out = -1;
  night.near = now();
  await caption("Wait.", 1.6);
  for (let tries = 1, volume = 0.13; ; tries++) {
    const words = CHAPTERS[0].words, listen = () => hear("QRS", 9, { volume });
    let answer;
    if (tries <= 3) answer = (await takeDown(listen, "Someone's there! Copy it.")).typed;
    else { listen(); answer = words[await choose(words.map(label => ({ label })), { head: "Which one is it?", cols: 2, wide: 118, again: listen })]; }      // nobody gets stuck here
    hush();
    if (answer === "QRS") break;
    volume = Math.min(0.4, volume + 0.12);
    await say(who, tries < 3 ? "Hush. Listen again." : "It's a word you know. Listen once more.");
  }
  await say("", "QRS. Please send more slowly.");
  await say(who, "...");
  await say(who, "Well, how about that.");
  await say(who, "First voice in forty winters, and it's somebody new. Learning it, same as you.");
  await say(who, "You know what to do. Slow it down for them.");
  night.caption = "";
  await call("CQ", "Nice and slow: CQ");
  night.out = now();
  music.name = null;
  play("thaw");
  await caption("The aurora wakes. The sun comes up, and there are spots on it.", 0.5);
  await animate(5, k => { night.sun = k; });
  await wait(1);
  drop(night);
  if (!calm.matches) await animate(4, k => world.thaw = 1 + k * k * 420);
  advance("spring");
  world.thaw = 0;
  delete world.glow;
  save.beaten = [];
  await say(who, "That's forty meters open. Midgard's on the air.");
  await say(who, "Eight bands to go. Next time, somebody's going to ask who you are. You'll want a word for that.");
  await ending(1);
}

const CHAPTERS = [
  { title: "ONE", words: ["CQ", "QRL", "QRS", "SOS"], moral: ["Somebody had to", "call first."], open: "40 METERS OPEN. 8 BANDS TO GO.", next: ["Chapter Two is open:", "put your ear to the tree."],
    after: "We're not done with this tree yet. Go on, put your ear to the tree. There's somebody on the next band up. They're whispering." },
  { title: "TWO", words: ["RST", "NUM", "5NN", "DE"], moral: ["Now they know", "who's calling."], also: () => `and ${wordOf("CALL")}, your own name`, open: "30 METERS OPEN. 7 BANDS TO GO.", next: ["Chapter Three is open:", "put your ear to the tree."],
    after: "VANAHEIM's next. Head back west, and put your ear to the tree. You'll hear them, all right. They don't whisper." },
  { title: "THREE", words: ["CPY", "TNX", "FER"], moral: ["And now you know", "they heard you."], also: () => "and write down who it's FER", open: "17 METERS OPEN. 6 BANDS TO GO.", next: ["Chapter Four is open:", "put your ear to the tree."],
    after: "SVARTALFHEIM's next. Go back up the path, and put your ear to the tree. Down low, this time. It's coming from the roots." },
  { title: "FOUR", words: ["QTH", "RIG", "ANT", "XCVR"], moral: ["The best antenna is", "the one that's up."], also: () => "and every one of them's home", open: "80 METERS OPEN. 5 BANDS TO GO.", next: ["Next, Chapter Five:", "WX, or Weather Reports"],
    after: "JOTUNHEIM's next. I put my ear to the tree this morning, and all I got was snow. They're not on the air yet. Stay and talk a while." },
];
/** The card, the save code, and then ELMER. He's the guide, so the last thing you hear is him telling you where to go next. */
async function ending(chapter) {
  const { title, words, moral, open, next, also, after } = CHAPTERS[chapter - 1], wide = words.map(key => wordOf(key).length * 16), space = Math.min(30, (240 - wide.reduce((a, b) => a + b)) / words.length);
  const card = push({ next: true,
    draw(t) {
      sky(t, 1, 240);
      centered(`END OF CHAPTER ${title}`, 34, GOLD);
      moral.forEach((line, i) => centered(line, 58 + i * 16, PAPER, 1.5));
      centered("You can hear and send", 104, PAPER);
      let x = W / 2 - (wide.reduce((a, b) => a + b) + space * (words.length - 1)) / 2;
      words.forEach((key, i) => { text(wordOf(key), x, 120, ORANGE, 2); x += wide[i] + space; });
      if (also) centered(also(), 142, PAPER);
      centered(open, 160, DIM);
      next.forEach((line, i) => centered(line, 180 + i * 12, PAPER));
      centered("Learn along at", 210, DIM); centered("morsemagic.github.io", 221, GOLD);
    },
    press(action) { if (action === "ok" || action === "back") { drop(card); card.done(); } }, tap() { this.press("ok"); },
  });
  await new Promise(done => card.done = done);
  await showCode("DONE");
  await say("ELMER", after);
}
