// Chapter Three, Vanaheim (17 meters): the words, the stages, and what everyone says, usually all at once. The map is in vanaheim.js.
Object.assign(RUNES, {
  CPY: { lesson: 9, page: "cpy", gaps: [15, 9, 5, 3], effect: "A promise. Copy, and hit 4.",
    reveal: ["CPY. It's short for: copy.", "It means: I heard you, and I understood."], power: "In battle, CPY is a promise. Copy the next one solid, and it hits for 4." },
  TNX: { lesson: 10, page: "tnx", gaps: [15, 9, 5, 3], effect: "After a copy: 3 S-units.",
    reveal: ["TNX. It means: thanks.", "You'll hear THX too. But an N is over sooner than an H, so most folks send TNX. Either one's polite."], power: "In battle, TNX does you good. Say it after a solid copy, and you get 3 S-units back." },
  FER: { lesson: 11, page: "fer", gaps: [15, 9, 5, 3], effect: "Quick! You go again.",
    reveal: ["FER. It means: for.", "An E is one dit. An O is three dahs. It sounds the same, and it's over sooner. You'll hear it both ways."], power: "In battle, FER is so quick to send that you get to go again." },
});

STAGES.push(...[
  { name: "port", at: [5, 7], words: 9, goal: "Find the harbor master", target: () => spot("n") },
  { name: "toll", at: [5, 18], words: 10, goal: "See KVASIR at the bridge", target: () => spot("v") },
  { name: "office", at: [25, 11], words: 11, goal: "Visit the telegraph office", target: () => spot("f") },
  { name: "orders", at: [36, 7], words: 12, goal: "Take orders at the counter", target: () => ({ x: 19, y: 13 }) },
  { name: "gold", at: [19, 14], words: 12, goal: "Settle up with GULLVEIG", target: () => spot("g") },
  { name: "pier", at: [24, 15], words: 12, goal: "Call CQ from the pier", target: () => ({ x: 5, y: 26 }) },
  { name: "summer", at: [5, 25], words: 12, goal: "Listen at the tree", target: () => realm.gate },
].map(stage => ({ ...stage, realm: "vanaheim" })));

/** The tree in Alfheim, once thirty meters is open. */
async function climbAgain() {
  await say("", "You put your ear to the bark. This time it isn't a hum. It's a roar. A whole town, all talking at once.");
  await say("ELMER", "That's seventeen meters. VANAHEIM, where the traders live. Finest daytime band there is.");
  await say("ELMER", "They've sold everything to everybody, twice. And in forty winters, nobody's checked one order.");
  if (await choose([{ label: "CLIMB UP" }, { label: "NOT YET" }], { wide: 200, back: true }) !== 0) return say("ELMER", "Suit yourself. They'll still be shouting tomorrow.");
  advance("port");
  await say("", "You climb until it's warm. Then you climb until it's loud.");
  await travel("vanaheim");
  await say("DAH", "KRA!");
  await say("", "Nobody hears him. Nobody here hears anything.");
  await say("ELMER", "One rule on seventeen. No contests. It's a gentlemen's agreement. So they haggle instead.");
}

/** The order book on the counter. */
function orderBook(orders) {
  rect(20, 6, 216, 114, INK); rect(22, 8, 212, 110, "#efe6cc"); for (let i = 0; i < 6; i++) rect(22, 34 + i * 15, 212, 1, "#c9b98c");
  text("HOW MANY", 28, 14, "#8a5a34"); text("WHAT", 106, 14, "#8a5a34"); text("FER", 176, 14, "#8a5a34");
  orders.slice(-6).forEach(({ many, what, who }, i) => { text(many, 28, 24 + i * 15, INK); text(what, 106, 24 + i * 15, INK); text(who, 176, 24 + i * 15, "#5a6389"); });
}
/** One order: how many, what, and who it's FER. Adds it to orders. */
async function takeOrder(orders, { many, what, who }, how) {
  await fillIn(FORMS.order, [many, what, who], `${many} ${what} FER ${who}`, how);
  orders.push({ many, what, who });
  sfx("rune");
}

REALMS.vanaheim.talk = {
  async ELMER() {
    const who = "ELMER";
    if (reached("summer")) return say(who, "Three down. Next door's underground. SVARTALFHEIM, all dwarf smiths. BROKK's cousins. Put your ear to the tree, and climb down. Don't touch anything.");
    if (reached("pier")) return say(who, "Everybody's got what they asked for. Go on out to the end, and see who's there.");
    if (reached("gold")) return say(who, "Mind that one. She's been burned before.");
    if (reached("orders")) return say(who, "Write it down, then tell them you've got it. That's the whole secret of marriage, too. So I'm told.");
    if (reached("office")) return say(who, "FREYA's just over the bridge. Don't wake the cats.");
    if (reached("toll")) return say(who, "KVASIR's past the market, at the drawbridge. He knows everything. Try not to let him start.");
    return say(who, "NJORD's down on the quay. You'll hear him. Everybody hears him. Nobody listens.");
  },
  async NJORD() {
    const who = "NJORD";
    if (reached("summer")) return say(who, "I SAID NINE, AND NINE CAME! ...Sorry. I don't have to shout any more, do I?");
    if (reached("pier")) return say(who, "BOATS! LOOK AT THEM! AND ONLY ONE OF THEM IS FULL OF GOATS!");
    if (reached("toll")) return say(who, "GO AND SEE KVASIR! AT THE BRIDGE! DID YOU GET... YES! YOU DID! I KEEP FORGETTING!");
    await say(who, "WHAT? SPEAK UP! IT'S MARKET DAY!");
    await say("", "It's always market day.");
    await say(who, "I'M THE HARBOR MASTER! SO I ORDERED NINE BOATS!");
    await say("", "Behind him, a GOAT is eating a sail.");
    await say(who, "BOATS, I SAID! THEY SENT GOATS! NINE OF THEM! AND NOBODY SAID A WORD!");
    await say("SKADI", "He's one to talk. I picked my husband by his feet. I thought he was somebody else.");
    await say(who, "They're very GOOD feet.");
    await say(who, "That's the trouble with this town! You say a thing, and nobody tells you if they HEARD it!");
    await say(who, "There's a word for that. Three letters! It would have saved me nine goats!");
    if (!save.runes.CPY) await lesson("CPY", who);
    await say(who, "LET'S TRY IT! I'll tell you a thing, and you tell me you heard it. READY? ...BOATS.");
    await call("CPY", "Tell him: CPY");
    await say(who, "SKADI! SOMEBODY HEARD ME!");
    await say("SKADI", "WHAT?");
    await say("", "The GOAT has finished the sail. Now it's looking at the notes in your hand.");
    await mustWin("goat");
    advance("toll");
    await say(who, "It's not only me! It's everybody! Every order in the market comes out wrong. Somebody must know why.");
    await say(who, "KVASIR would! He knows everything. He's at the drawbridge, past the market. TELL HOENIR TO LET YOU IN!");
    await say("", "Up at the gate, HOENIR steps aside. Somebody else has decided.");
  },
  async SKADI() {
    const who = "SKADI";
    if (reached("summer")) return say(who, "Nine nights I'm up there, nine nights he's down here. Every night we call each other. Best our marriage has ever been.");
    return say(who, "I like mountains. He likes gulls. So we tried nine nights of each. Nobody got a wink of sleep.");
  },
  async TOR() { return say("TOR", reached("pier") ? "She came home by herself! And she smells WONDERFUL." : "I ordered ROPE. They sent SOAP. Cleanest ship you ever saw. She slid off on Tuesday."); },
  async GOAT() { return say("GOAT", reached("pier") ? "Meh. She missed the boat. She's not sorry." : "Meh."); },
  async HOENIR() {
    const who = "HOENIR";
    if (reached("summer")) return say(who, "I decided something today! I had the soup.");
    if (reached("toll")) return say(who, "I was sent here to be a chief. It was a trade. They've wanted their money back ever since.");
    await say(who, "Can you come in? Hmm. That's a big question. Let somebody else decide.");
    return say(who, "Try NJORD, down on the quay. He decides things all the time. Loudly.");
  },
  async KVASIR() {
    const who = "KVASIR";
    if (reached("summer")) return say(who, "Forty-one people have thanked me today. I'm keeping a list. It's a much nicer list than the old one.");
    if (reached("office")) return say(who, "The bridge is down. Mind the middle. It's all talk over there, and it's all at once.");
    await say(who, "The bridge is up. It's staying up.");
    await say(who, "I know everything there is to know. The gods made peace once, and both sides spat in a bucket to seal it. I'm what was in the bucket.");
    await say(who, "So people ask me things. All day long. I tell them. They go.");
    await say(who, "And I've let this bridge down eleven thousand times. Do you know what nobody has ever said?");
    if (!save.runes.TNX) await lesson("TNX", who);
    await say("", "He folds his arms, and lifts one eyebrow, the way your mother used to.");
    await say(who, "Well? What do we SAY?");
    await call("TNX", "Tell him: TNX");
    await say("", "KVASIR has to look at the water for a while.");
    await say(who, "Eleven thousand and one. That's the one I'll remember.");
    sfx("rune");
    advance("office");
    await wait(1.2);
    await say(who, "You want to know who's making all the mistakes. That's the wrong question. Ask who's BUYING them.");
    await say(who, "Start with FREYA, across the bridge. She keeps the telegraph office. Every order goes through her.");
  },
  async FREYA() {
    const who = "FREYA";
    if (reached("summer")) return say(who, "A message came for me today. All of it! It said TNX. It cost me nothing, and I've had it framed.");
    if (reached("orders")) return say(who, "How many, what, and FER whom. The counter's in the middle of the market. You can't miss it. Everybody else does.");
    await say(who, "One moment. The cats are out on a delivery.");
    await say("", "Two very large cats are asleep in front of a cart full of telegrams. The top one is from last spring.");
    await say(who, "My brother FREY wrote to me about you. You must have made an impression. It took him four slates.");
    await say(who, "You've come about the mistakes. I'll show you one. ONE OX. That's all it says. One ox for WHOM?");
    await say(who, "I charge by the mark, you see. One coin a dit, three a dah. So folks leave bits off, to save money. And the first bit they leave off is FOR.");
    await say(who, "It's a tiny little word, and it costs twenty! There's an O in it. That's three dahs, just sitting there.");
    await say(who, "But there's another way to spell it. Twelve. And nobody has ever been confused by it.");
    if (!save.runes.FER) await lesson("FER", who);
    await call("FER", "Show her: FER");
    sfx("rune");
    await say(who, "Twenty down to twelve! Now they can all afford to say who it's FER.");
    advance("orders");
    await say(who, "Go and take the counter in the market. How many, what, and FER whom. Write it all down, and then TELL them you've got it.");
    await say(who, "I'd love to see just one thing get where it's going.");
  },
  async CAT() { return say("", reached("summer") ? "The cat has delivered something. It would like you to know that. It's lying down again now." : "The cat opens one eye. You've interrupted a delivery."); },
  async COUNTER() {
    if (reached("summer")) return moreOrders();
    if (reached("pier")) return say("", "A clean counter, and a full order book. Every line has a tick beside it.");
    if (reached("gold")) return say("", "The order book's full. All but the last line is ticked. She's by her stall, tapping her foot.");
    if (!reached("orders")) return say("", "A long counter, a stack of blank order forms, and a sign: BACK IN FIVE MINUTES. There's moss on it.");
    return takeOrders();
  },
  async GULLVEIG() {
    const who = "GULLVEIG";
    if (!reached("gold")) { await say(who, "Wrong size? Wrong color? Wrong ANIMAL? I'll take it off your hands, dear. One coin."); return say("", "The sign on her stall says: MISTAKES BOUGHT AND SOLD. She's doing very well."); }
    await say(who, "There you are, dear. Let's you and I make a little bargain. You put down that pencil, and I'll buy it. One coin.");
    await mustWin("gullveig");
    await say("", "The fire goes out. There's nobody in it but a little old woman in a very big hat, blowing on her fingers.");
    await say(who, "Three times. They always do it three times. And I always come back, because there's always another mistake.");
    await say(who, "But not today. I've looked everywhere. I couldn't find ONE.");
    await say("", "She shuts up her stall. Then everything she ever bought trots, rolls and floats home.");
    sfx("rune");
    advance("pier");
    await say("", "Out in the harbor somebody is shouting. It's NJORD. For once, he's shouting because he's happy.");
    await say("ELMER", "There's a mast at the end of that pier. Best daytime band in nine worlds, and not a soul on it. Shall we?");
  },
  async MAST() {
    if (reached("summer")) return moreCalls();
    if (reached("pier")) return openSeventeen();
    return say("", "A fine tall mast, with a gull on it. Nobody's called from here in forty winters. Nobody would have heard.");
  },
  async TREE() { return reached("summer") && !reached("deep") ? climbDown() : ride(); },
  async FIRE() { return TALK.FIRE("Somebody hands you a fish on a stick. Your signal comes back up to full strength.", "Off in the market, the babble starts up again. Good practice."); },
  async ODD() { return say("ODD", reached("summer") ? "An OX is a fine thing. But he doesn't say much. I miss the FOX's ideas." : reached("gold") ? "One OX, FER ODD! That's me! My name's ODD. It really is." : "I ordered an OX. They sent a FOX. He won't pull a cart. But he's full of ideas."); },
  async FOX() { return say("", "The FOX looks at your key. You get the feeling it knows a better way."); },
  async OX() { return say("", "The OX looks at you for a long time, and decides to say nothing. You wish more people would."); },
  async ROLF() { return say("ROLF", reached("gold") ? "Two DOORS! One for coming in, and one for going out. I kept the BOAR. He holds them open." : "I ordered a DOOR. They sent a BOAR. Mind you, nobody's broken in since."); },
  async BOAR() { return say("", "The BOAR is guarding the place where a door would be. It takes the job seriously."); },
  async SOREN() { return say("SOREN", reached("gold") ? "Nine EELS! I only wanted one. But nine's what I said, and nine's what you copied. Fair's fair." : "I ordered EELS. They sent WHEELS. I've tried them boiled. I've tried them fried."); },
  async RATATOSKR() { return say("RATATOSKR", reached("summer") ? "Somebody LISTENED to a whole message today! The WHOLE thing! I had to sit down." : "I went slow. Like you showed me. Now everybody ELSE is too fast. Is this what it was LIKE?"); },
  async STALL() { return say("", reached("summer") ? "The sign says: ASK US ANYTHING. WE'LL SAY IT BACK TO YOU." : "Turnips, candles, left shoes. The sign says: NO REFUNDS. NO RETURNS. NO LISTENING."); },
  async BARREL() { return say("", reached("pier") ? "A barrel marked HERRING. It's herring! You've never been so pleased to see one." : "A barrel marked HERRING. It's full of EARRINGS."); },
  async DOOR() { return say("", "CLOSED FOR LUNCH, says the note on the door. It doesn't say which day."); },
};

/** Three honest orders, and one that isn't. */
async function takeOrders() {
  const orders = [], page = push({ draw(t) { quay(t); orderBook(orders); }, press() {}, tap() {} });
  await say("", "You take down the sign, sharpen the pencil, and open the order book.");
  await say("ELMER", `Three boxes this time. They'll send how many, then what, then FER, and who it's for. Type while you listen. ${touching ? "Tap a box to go back to it." : "The SPACE BAR takes you to the next box."}`);
  await say("ELMER", "Miss one? You know what to do. A ? in that box, and they'll send only that.");
  for (const [order, after] of [
    [{ many: "1", what: "OX", who: "ODD" }, "The FOX trots out. An OX trots in. They nod to each other at the door."],
    [{ many: "9", what: "EELS", who: "SOREN" }, "SOREN hands back nine WHEELS. One of them has a bite out of it."],
    [{ many: "2", what: "DOORS", who: "ROLF" }, "Two DOORS arrive. The BOAR holds one of them open."],
  ]) {
    await takeOrder(orders, order, { ask: orders.length ? "Next! Write it down." : "An order! Write it down." });
    await call("CPY", "Tell them: CPY");
    await say("", after);
  }
  await say("", "The market's gone quiet. People are looking at what's in their hands. It's what they ASKED for.");
  await say("", "One more order. It's a very sweet voice.");
  await takeOrder(orders, { many: "99", what: "ERRORS", who: "SELF" }, { ask: "One more! Write it down." });
  await say("ELMER", "Ninety-nine ERRORS? Who in the nine worlds would order ERRORS?");
  await say("GULLVEIG", "I would, dear. I'm nearly out.");
  await say("GULLVEIG", "Every wrong OX, every wrong DOOR. I buy them for one coin, and sell them back for ten. It was a LOVELY little business.");
  await say("GULLVEIG", "And then you come along. CPY! CPY! CPY! Have you any idea what that's COST me?");
  await say("GULLVEIG", "Come and see me at my stall, dear. We'll settle up.");
  drop(page);
  advance("gold");
}

/** Afterwards, you can take orders for as long as you like. */
async function moreOrders() {
  const orders = [], page = push({ draw(t) { quay(t); orderBook(orders); }, press() {}, tap() {} });
  await say("", "There's a line all the way to the bridge. It's a very polite line.");
  while (await choose([{ label: "TAKE AN ORDER" }, { label: "THAT'S ALL FOR NOW" }], { wide: 200, back: true }) === 0) {
    await takeOrder(orders, { many: String(2 + Math.floor(Math.random() * 98)), what: dial(GOODS), who: dial(NAMES) }, { gap: GAPS[save.runes.FER.step] });
    await call("CPY", "Tell them: CPY");
  }
  drop(page);
}
/** And you can work stations from the pier. Everyone gives you a name now. */
async function moreCalls() {
  const entries = save.log, page = push({ draw(t) { quay(t); logPage(entries); }, press() {}, tap() {} });
  await say("", "The gull moves over for you. Seventeen meters is wide open.");
  while (await choose([{ label: "CALL CQ" }, { label: "THAT'S ALL FOR NOW" }], { wide: 200, back: true }) === 0) {
    await call("CQ", "Call: CQ");
    const name = dial(NAMES);
    await contact(entries, { call: farCall(), rst: dial(["5NN", "5NN", "599", "579", "559", "449", "339"]), who: name }, { band: "17M", name, gap: GAPS[save.runes.FER.step], ask: "An answer! Log it." });
    entries.splice(0, entries.length - 60);
    store();
    await call("TNX", "Back to them: TNX");
  }
  drop(page);
}

/** You call, and somebody new answers. Then everybody who owes you a word sends it. */
async function openSeventeen() {
  const who = "ELMER";
  play(null);
  const day = push({
    sun: 0, out: -1, near: -1, caption: "",
    draw(t) {
      ["#28507a", "#2f5d8a", "#3a6d99", "#4a7fa6", "#6694ae", "#8fabae"].forEach((color, i) => rect(0, i * 19, W, 20, color));
      const glow = 20 + this.sun * 6, sea = 112;
      disc(204, 50, glow, glow, this.sun > 0.4 ? "#ffd75e" : "#d8c08a"); disc(204, 50, glow - 4, glow - 4, this.sun > 0.4 ? "#fff0a8" : "#e6d19a");
      if (this.sun > 0.2) for (const [x, dy, r] of [[-8, -5, 3], [6, 4, 3], [2, -11, 2], [-3, 9, 2], [11, -4, 2], [-13, 3, 1]]) disc(204 + x, 50 + dy, r, r, "#b5702a");
      rect(0, sea, W, H - sea, this.sun > 0.4 ? "#3f9ac4" : "#3d7a9f"); for (let i = 0; i < 48; i++) rect((i * 47 + t * 5) % W, sea + 4 + i * 13 % 122, 8, 1, this.sun > 0.4 ? "#d8f0f8" : "#7fb0c8");
      for (const [x, y] of [[112, 142], [186, 128]]) longship(x, y, t + x);
      rect(0, 138, 74, 3, "#b98552"); rect(0, 141, 74, 7, "#6b4a30"); for (const x of [10, 38, 66]) rect(x, 148, 4, 60, "#4a3220"); for (let x = 5; x < 74; x += 9) rect(x, 138, 1, 10, "#4a3220");
      PROPS.M(56, 122); if (!this.sun) { rect(61, 78, 6, 4, "#ffffff"); rect(59, 76, 3, 3, "#ffffff"); rect(57, 77, 2, 1, GOLD); rect(64, 78, 3, 1, "#8d95a8"); }          // the gull
      person(36, 122, HEROES[save.hero], "right"); person(10, 122, FOLK.ELMER);
      for (const [from, color] of [[this.out, ORANGE], [this.near, "#ffffff"]]) if (from >= 0) for (let n = 0; n < 4; n++) {
        const r = from === this.out ? (now() - from) * 60 - n * 16 : 190 - (now() - from) * 45 - n * 14;
        if (r > 8 && r < 240) for (let a = 0; a < 6.28; a += 3 / r) { const x = 64 + Math.cos(a) * r, y = 84 + Math.sin(a) * r * 0.7; if (y < 136) rect(x, y, 1, 1, color); }
      }
      if (this.sun < 1) { pen.globalAlpha = 0.34 * (1 - this.sun); rect(0, 0, W, H, "#d8c08a"); pen.globalAlpha = 1; }
      if (this.caption) { panel(); rows(wrap(this.caption)); }
    },
    press() {}, tap() {},
  });
  const caption = async (words, seconds) => { day.caption = words; aloud(words); await wait(seconds); };
  await say("", "The boards creak. The gull looks you over, and decides you'll do.");
  await say(who, "You've never called from up here. Seventeen goes a LONG way. You could get anybody.");
  await callOut("To all nine: CQ");
  day.out = now();
  await caption("Your call goes out past the boats, and over the edge of the world.", 3.5);
  day.out = -1;
  day.near = now();
  await caption("Wait.", 1.6);
  day.caption = "";
  await say(who, "Somebody new! They'll send a call, a report, then OP and a name. OP's the operator. That's three boxes.");
  const entries = save.log;
  await contact(entries, { call: "Q3DX", rst: "5NN", who: "TED" }, { band: "17M", name: "TED", ask: "Who is it? Log it." });
  await say("", "TED. You've never met a TED. He's clear around the far side of the world. He says it's already tomorrow there, and it went fine.");
  await call("TNX", "Back to him: TNX");
  await say("", "You reach over to close the log. Then you stop. There's somebody else.");
  for (const [sign, word, name, after] of [                                       // each of them is thanking you for something you did
    ["Q1WREN", "QRS", "WREN", "WREN. The first voice you ever heard. She asked you to slow down, and you did."],
    ["Q2OWL", "RST", "SIGNY", "SIGNY. Nobody had asked how she was in forty winters. Then you did."],
    ["Q1COD", "CQ", "ARNE", "ARNE. He was lost in the fog, with nothing to steer by. Then somebody called CQ. It was you."],
  ]) {
    await fillIn(FORMS.thanks, [sign, word], `DE ${sign} TNX FER ${word}`, { ask: name === "WREN" ? "Thanks for what? Log it." : "Another! Log it." });
    sfx("rune");
    entries.push({ call: sign, rst: "5NN", who: name, band: "17M" });
    await say("", after);
  }
  await say("", "You put down your key for a minute. There's something in your eye. It's the salt air.");
  await say(who, "Gets me too. And I've only got the one.");
  play("thaw");
  await caption("The haze lifts off the water. Behind it, the whole band is open.", 0.5);
  await animate(5, k => { day.sun = k; });
  await wait(1);
  drop(day);
  if (!calm.matches) await animate(4, k => world.thaw = 1 + k * k * 620);
  advance("summer");
  world.thaw = 0;
  save.beaten = [];
  await say("NJORD", "SEVENTEEN METERS IS OPEN! DID EVERYBODY GET THAT?");
  await say("", "It goes quiet. Then, for the first time in forty winters, all of VANAHEIM answers at once.");
  await hear("CPY", 3);
  await wait(0.6);
  await say(who, "Three down. Six to go.");
  await ending(3);
}
