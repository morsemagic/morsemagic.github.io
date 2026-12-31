// Chapter Four, Svartalfheim (80 meters): the words, the stages, and what the dwarves have to say about their equipment. The map is in svartalfheim.js.
Object.assign(RUNES, {
  QTH: { lesson: 12, page: "qth", gaps: [15, 9, 5, 3], effect: "Home, once: full S. It rests.",
    reveal: ["QTH. It asks: where are you?", "Send it back with a place, and it means: this is where I am. For most folks, it's home."], power: "In battle, QTH takes you home once, back to full strength. And from the MENU, it takes you back to the tree." },
  RIG: { lesson: 13, page: "rig", gaps: [15, 9, 5, 3], effect: "Next 3 strikes hit 1 harder.",
    reveal: ["RIG. It's your radio.", "People will tell you what they're using. All you have to do is ask."], power: "In battle, RIG turns up the power. Your next three strikes hit 1 harder." },
  ANT: { lesson: 14, page: "ant", gaps: [15, 9, 5, 3], effect: "Miss the next? Try it again.",
    reveal: ["ANT. It's short for: antenna.", "It's what your radio is plugged into, and what everybody has an opinion about."], power: "In battle, ANT gives you better ears. If you miss the next word, you get another go before it counts." },
  XCVR: { lesson: 15, page: "xcvr", gaps: [15, 9, 5, 3], effect: "Hits 3. Copy next: 3 S back.",
    reveal: ["XCVR. It's short for: transceiver.", "It's a transmitter and a receiver in one box. X stands in for trans, because life is short."], power: "In battle, XCVR works both ways. It hits for 3, and if you copy the next word solid, you get 3 S-units back." },
});

STAGES.push(...[
  { name: "deep", at: [5, 5], words: 12, goal: "Find the four brothers", target: () => spot("n") },
  { name: "forge", at: [16, 10], words: 13, goal: "See EITRI at his anvil", target: () => spot("i") },
  { name: "eleven", at: [31, 10], words: 14, goal: "Ask about antennas", target: () => spot("z") },
  { name: "pike", at: [37, 21], words: 15, goal: "Try the pool, out west", target: () => spot("p") },
  { name: "hoard", at: [17, 21], words: 16, goal: "Call on FAFNIR", target: () => spot("f") },
  { name: "shaft", at: [5, 22], words: 16, goal: "Raise the mast", target: () => spot("1", 0, -3) },
  { name: "stars", at: [16, 4], words: 16, goal: "Eighty meters is open!", target: null },
].map(stage => ({ ...stage, realm: "svartalfheim" })));

Object.assign(FORMS, {
  shelf: [{ label: "QTH", left: 14, wide: 110, most: 8 }, { label: "RIG", left: 132, wide: 110, most: 8 }],
  poll: [{ label: "DE", left: 14, wide: 110, most: 8 }, { label: "ANT", left: 132, wide: 110, most: 8 }],
  station: [{ label: "QTH", left: 8, wide: 74, most: 6 }, { label: "RIG", left: 86, wide: 84, most: 7 }, { label: "ANT", left: 174, wide: 74, most: 6 }],
});

/** The tree in Vanaheim, once seventeen meters is open. */
async function climbDown() {
  await say("", "You put your ear to the bark. Nothing new from up above. This one's coming through the roots. Clink. Clink. Clink.");
  await say("ELMER", "That's eighty meters. SVARTALFHEIM. BROKK's people. The finest smiths there are.");
  await say("ELMER", "Eighty's a night band. That's all right. Down there, it's always night.");
  if (await choose([{ label: "CLIMB DOWN" }, { label: "NOT YET" }], { wide: 200, back: true }) !== 0) return say("ELMER", "No rush. It isn't getting any darker.");
  advance("deep");
  await say("", "You climb down until the daylight's the size of a coin. Then you climb down until somebody spends it.");
  await travel("svartalfheim");
  await say("", "Somewhere up ahead, somebody walks into a wall, and apologizes to it.");
  await say("ELMER", "They blew out most of the lamps, to save on oil. Now nobody knows where they are. It's been like that for forty winters.");
  await say("ELMER", "There's four brothers in the big hall who might. Mind your head. It's all built for BROKK.");
}

/** The tags on the shelf, or in the pile: what's been claimed so far. */
function tagBoard(heads, tags) {
  rect(20, 6, 216, 114, INK); rect(22, 8, 212, 110, "#efe6cc"); for (let i = 0; i < 6; i++) rect(22, 34 + i * 15, 212, 1, "#c9b98c");
  const x = heads.length > 2 ? [28, 98, 176] : [32, 136];
  heads.forEach((head, i) => text(head, x[i], 14, "#8a5a34"));
  tags.slice(-6).forEach((tag, n) => tag.forEach((words, i) => text(words, x[i], 24 + n * 15, i ? INK : "#5a6389")));
}
/** Somebody describes what they've got: where they are, their rig, and with a third part, their antenna. Adds it to tags. */
async function describe(tags, parts, how) {
  const heads = ["QTH", "RIG", "ANT"].slice(0, parts.length);
  await fillIn(parts.length > 2 ? FORMS.station : FORMS.shelf, parts, heads.map((head, i) => `${head} ${parts[i]}`).join(" "), how);
  tags.push(parts);
  sfx("rune");
}

REALMS.svartalfheim.talk = {
  async ELMER() {
    const who = "ELMER";
    if (reached("stars")) return say(who, "Four down. Up next it gets cold. JOTUNHEIM. Giants. They're friendly. They just don't know how to say goodbye. The tree's all snow just now. I'll tell you when it clears.");
    if (reached("shaft")) return say(who, "There's the mast, and there's the sky. All it needs is somebody to hold the ropes.");
    if (reached("hoard")) return say(who, "I've known a lot of fellows like FAFNIR. Most of them just needed a bigger garage.");
    if (reached("pike")) return say(who, "Follow the west tunnel to the pool. If the fish talks first, let it finish.");
    if (reached("eleven")) return say(who, "Antennas? I'd wait outside, if I were you. I AM waiting outside.");
    if (reached("forge")) return say(who, "EITRI's at the far end. When he starts in about his radios, find somewhere to sit.");
    return say(who, "Four brothers, big hall. They've got their hands full. You'll see.");
  },
  async NORDRI() {
    const who = "NORDRI";
    if (reached("stars")) return say(who, "Holding up a mast is much better than holding up a roof. For one thing, people wave.");
    if (reached("forge")) return say(who, "Still north! If you ever need to know, just ask. QTH. I've got nothing BUT time.");
    await say("", "There's a dwarf in each corner of the hall. They've all got both arms over their heads.");
    await say(who, "Forgive me if I don't shake hands. I'm NORDRI. That's SUDRI, down the south end. VESTRI's west, and AUSTRI's east.");
    await say(who, "We hold up the sky. The roof just happened to be in the way.");
    await say(who, "Everybody else down here is lost. THRAIN went out for milk, forty winters ago. That's him, in the east tunnel. He's been there the whole time.");
    await say(who, "We're the only four who know where we are. That's because we haven't moved.");
    await say("SUDRI", "They won't ASK, that's the trouble. They'd sooner walk into a wall than ask the way.");
    await say("SUDRI", "My wife says it isn't only dwarves.");
    await say(who, "And there's a word for it. Three letters. You can ask with it, and you can answer with it.");
    if (!save.runes.QTH) await lesson("QTH", who);
    await say(who, "Now go on, ask THRAIN. He'll hear you from here. Everybody hears everybody. It's a cave.");
    await call("QTH", "Ask him: QTH");
    await say("THRAIN", "My QTH? Well, it's... hold on. There's a lamp. There's a boot. That's MY boot.");
    await say("THRAIN", "And I can smell cabbage. That's THURSDAY. That's MY HOUSE!");
    await say("", "He's been eleven steps from his own front door. Down the tunnel it opens, and a voice asks him about the milk.");
    sfx("rune");
    advance("forge");
    await wait(1.2);
    await say(who, "Forty winters, and all anybody had to do was ask him.");
    await say(who, "The tunnel's clear now. EITRI's at the end of it, at his anvil. He makes the radios. He'll tell you.");
    await say(who, "And mind the BIRDIE. Most mines have a canary. Ours whistles.");
  },
  async SUDRI() { return say("SUDRI", reached("stars") ? "South line's nice and tight! I can see the MOON from here. Did you know it moves?" : reached("shaft") ? "A mast? With ropes? That you have to stand still and HOLD? I've been training for this my whole life." : "I hold up the south end. My nose has itched since the bands went quiet. I don't suppose you'd... no. No, it's all right."); },
  async VESTRI() { return say("VESTRI", reached("stars") ? "Somebody asked me who I am today. I said, I'm one of the guys." : "I'm the west one. We took turns once. It went badly. Mind the crack."); },
  async AUSTRI() { return say("AUSTRI", reached("stars") ? "The sun came up! On MY side! They're all so jealous." : "East. Somebody told me the sun comes up over here. I've been watching. I'll let you know."); },
  async ALVIS() {
    if (reached("stars")) return say("", "It's only a statue. But when the band's busy, you could swear it's leaning in to get a word.");
    return say("", "A statue. The plaque says: ALVIS. HE GOT TALKING ON EIGHTY, AND FORGOT ABOUT THE SUNRISE. He looks as if he was just getting to the good part.");
  },
  async THRAIN() {
    const who = "THRAIN";
    if (reached("stars")) return say(who, "I went out for milk again today. I was back in ten minutes! They'd all come to the door to watch.");
    if (reached("forge")) return say(who, "She kept my supper warm. It's more of a brick now. I ate it. I know when I'm lucky.");
    await say(who, "Lost? ME? No, no. I'm just having a look round.");
    return say(who, "I've been having a look round for forty winters. I'm sure it's just past that rock. It's always just past that rock.");
  },
  async EITRI() {
    const who = "EITRI";
    if (reached("stars")) return say(who, "Nine hundred radios, and tonight I heard one of them on the air. ONE. I had to go and stand in the tunnel for a bit.");
    if (reached("shaft")) return say(who, "He gave them BACK? All of them? And he said what he thought of the dials? What did he SAY?");
    if (reached("eleven")) return say(who, "The bridge is out. They're all over there, arguing. Don't let them draw you a diagram.");
    await say(who, "Mind the anvil. Who sent you? BROKK? He's got my TONGS, you know.");
    await say(who, "He's my brother. I made THOR's hammer. BROKK pumped the bellows. A fly bit him, he stopped for ONE second, and the handle came out short.");
    await say(who, "Finest hammer there ever was, and all anybody says is: isn't the handle a bit short?");
    await say(who, "So I make radios now. Nine hundred of them. The best in nine worlds. Go ahead. Ask me about them.");
    await say("", "He waits. You get the feeling he's been waiting for some time.");
    await say(who, "Nobody ever asks. There's a word for it, and nobody's said it to me in forty winters.");
    if (!save.runes.RIG) await lesson("RIG", who);
    await call("RIG", "Ask him: RIG");
    await say(who, "Well! Since you ASK!");
    await say("", "It takes him an hour and ten minutes. He draws on the wall. You've never seen anyone so happy.");
    return mendRigs();
  },
  async SIF() {
    const who = "SIF";
    if (reached("stars")) return say(who, "They've put up three more since breakfast, dear. All different. They all work. Nobody can stand it.");
    if (reached("shaft")) return say(who, "You go on up, dear. I'll bring the wire. It's no trouble. I bring it everywhere.");
    if (reached("pike")) return say(who, "The pool's down the west tunnel. FAFNIR's just past it. He was such a tidy boy.");
    await say("", "GLOIN and OIN are shouting at each other across a table. There's a drawing on it. It's been corrected so often that it's mostly holes.");
    await say(who, "Don't mind them, dear. It's about antennas.");
    await say("", "She's sitting in a pool of light. It takes you a moment to see that it's her hair. It goes down to the floor, and round the chair twice.");
    await say(who, "Gold wire. SLIM cut off the real thing while I was asleep. He thought it was funny. So the lads made me this. It grows!");
    await say(who, "And it's resonant on eighty. I get MIDGARD when I brush it.");
    await say(who, "There are ten of them in the club, dear, and they've got eleven opinions. DORI has two.");
    if (!save.runes.ANT) await lesson("ANT", who);
    await say(who, "Go on, ask them. Somebody ought to write it down.");
    await call("ANT", "Ask them: ANT");
    return poll();
  },
  async GLOIN() { return say("GLOIN", reached("stars") ? "OIN's LOOP works. I'll say that for it. I'll say it HERE. Don't tell him I said it." : reached("pike") ? "UP? We were going to put one up. We just hadn't finished agreeing." : "A DIPOLE! A flat wire, up high, fed in the middle. Anything else is just showing off."); },
  async OIN() { return say("OIN", reached("stars") ? "GLOIN's DIPOLE got clear to ALFHEIM last night. I didn't tell HIM that. He'd only be pleased." : reached("pike") ? "There's no WIRE, anyway. FAFNIR bought it all. He said it was for a project." : "A LOOP! It hasn't got any ends. That's two less things to go wrong."); },
  async DORI() {
    const who = "DORI";
    if (reached("stars")) return say(who, "I put one up! Then I put up the other one. I've never been so happy. Or have I?");
    if (reached("pike")) return say(who, "I've decided to get out of the way. I may decide to get back in it.");
    return say(who, "I'd let you by. But if I go left, I'll wish I'd gone right. So I'm standing here until I'm sure.");
  },
  async ANDVARI() {
    const who = "ANDVARI";
    if (reached("shaft")) return say(who, "He sent me one of his receivers! I've got it down here with me. ...No. No, it doesn't work any more.");
    if (reached("hoard")) return say(who, "REGIN's at the end of the tunnel. Tell him the word. And don't let FAFNIR sell you anything. He won't. But don't let him.");
    if (!reached("pike")) return say("", "Something large goes by under the water. It seems to have a beard.");
    await say("", "A very large fish looks up at you. It's got a beard.");
    await say(who, "Don't stare. I'm a dwarf. I'm also a pike. It's a long story, and there's a net in it.");
    await say(who, "I was rich once. Then SLIM came by, and I wasn't. My gold went to FAFNIR. And do you know what he spent it on? RADIOS.");
    await say(who, "He was a nice lad. He bought one. Then he wanted a better one. Then he needed one for parts.");
    await say("", "You don't say anything. You know how it goes.");
    await say(who, "Now he's got nine hundred, and all the wire there is, and he's lying on top of it. He's grown SCALES. That's what comes of never letting go of anything.");
    await say(who, "He won't see a soul. But he can't resist one word. It's a thing that sends AND receives. Two things in one skin. I can relate.");
    if (!save.runes.XCVR) await lesson("XCVR", who);
    await call("XCVR", "Say it back: XCVR");
    sfx("rune");
    advance("hoard");
    await wait(1.2);
    await say("REGIN", "Did somebody say XCVR? You'd better come through. That's all he ever talks about.");
    await say(who, "That's REGIN, his brother. He's worried sick. He only looks like that because of the hood.");
  },
  async REGIN() {
    const who = "REGIN";
    if (reached("stars")) return say(who, "He came to supper! He brought the radio. He let me turn the KNOB.");
    if (reached("shaft")) return say(who, "Look at him. I'd forgotten he had elbows.");
    if (reached("hoard")) return say(who, "He's through there. Talk softly, and don't touch anything. I touched one once. We don't mention it.");
    return say(who, "My brother isn't seeing anybody. He's counting. He's been counting for eleven winters. Please don't say a number.");
  },
  async FAFNIR() {
    const who = "FAFNIR";
    if (reached("stars")) return say(who, "I've worked eleven stations with it! Just the one radio! I keep saying the number, and it's such a SMALL number, and I like it so much.");
    if (reached("shaft")) return say(who, "I'll be up directly. I just want to give this a bit of a dust first. It's been waiting a long time.");
    return claims();
  },
  async PILE() { return say("", "Radios. They've been stacked right up to the roof, and there's no getting past. A little tag on each one says: MINE."); },
  async MAST() {
    if (reached("stars")) return ragchew();
    if (reached("shaft")) return raiseMast();
    return say("", "The stump of a mast, and a hole in the roof that goes up, and up, and up. There's one star at the top of it. The rest of the mast is on the floor.");
  },
  async TREE() { return ride(); },
  async FIRE() { return TALK.FIRE("You warm your hands. A dwarf goes by, says good night, and comes back past the other way. Your signal's at full strength.", "Off in the tunnels, something starts to whistle again. Good practice."); },
  async DOOR() { return say("", reached("stars") ? "There's a new sign on the door. It says: QTH. Under that, smaller, it says: WIPE YOUR FEET." : "The door's shut. Through it you can hear somebody explaining to somebody else why they need a third one."); },
  async ANVIL() { return say("", "There's a sign on the anvil: THE HANDLE IS THE RIGHT LENGTH."); },
  async STALL() { return say("", reached("eleven") ? "There are some gaps on the shelf now. EITRI keeps stopping to look at them, and smiling." : "Radios in for repair. All the tags fell off years ago. They're on the floor. Somebody's swept them into a neat little heap."); },
  async COUNTER() { return say("", reached("stars") ? "The drawing's gone. There's a tablecloth on the table. There's CAKE on the tablecloth." : "It might be a drawing of an antenna. It might be a drawing of a fight."); },
  async BARREL() { return say("", reached("shaft") ? "An empty crate. Somebody's written THANK YOU on the lid." : "Radios, all the way up. This one still has the ribbon on it."); },
  async LAMP() { return say("", reached("stars") ? "Every lamp in the place is lit. You can see where you've been, and where you're going. It's a lovely feeling." : "One small lamp, turned down low. A note says: OIL COSTS MONEY."); },
  async RATATOSKR() { return say("RATATOSKR", reached("stars") ? "They keep asking me my QTH! I've never HAD one! I said: the TREE! ALL of it!" : "I took a wrong turn in the roots. In the spring. I've been going very SLOWLY ever since, in case of walls."); },
};

/** Three rigs with no tags on them. Ask where they live, and what they've got. */
async function mendRigs() {
  const who = "EITRI", tags = [], page = push({ draw(t) { cavern(t); tagBoard(["QTH", "RIG"], tags); }, press() {}, tap() {} });
  await say(who, "There is ONE thing. Folks send me their radios to mend. And all the tags fell off. I don't know whose is whose.");
  await say(who, "You ask them. They'll send their QTH, and then what's the matter with their RIG. Write it on a tag.");
  for (const [word, note, parts, after] of [
    ["QTH", "Ask the first: QTH", ["WELL", "WET"], "That's NORI. He lives down a well. EITRI hangs the radio up by the fire, next to some socks."],
    ["RIG", "Ask the next: RIG", ["CLIFF", "FELL"], "Ah. EITRI puts all of it in a bucket, and writes CLIFF on the bucket."],
    ["QTH", "And the last: QTH", ["INN", "PINT"], "That isn't a radio. But they asked nicely. EITRI sends one round."],
  ]) {
    await call(word, note);
    await describe(tags, parts, { ask: "Two boxes. QTH and RIG." });
    await say("", after);
  }
  drop(page);
  await say(who, "Look at that. Tags! I'm nearly organized.");
  await say(who, "I'll tell you what I don't understand, though. I've made nine hundred. And I've never heard a single one of them on the air.");
  await say(who, "There's a fellow in the west tunnel who buys them all. He pays in gold. He never once asked me what they DO.");
  await say(who, "And the rest have got nothing to plug them into. They're all across the bridge, arguing about it. Here, I'll wind it out for you.");
  sfx("anvil");
  advance("eleven");
}

/** Three dwarves, four answers. */
async function poll() {
  const votes = [], page = push({ draw(t) { cavern(t); tagBoard(["DE", "ANT"], votes); }, press() {}, tap() {} });
  for (const [name, ant, after] of [
    ["GLOIN", "DIPOLE", "GLOIN folds his arms. He'd like it written larger."],
    ["OIN", "LOOP", "OIN says that a LOOP can't come to an end. Neither, says SIF, can OIN."],
    ["DORI", "LOOP", "DORI agrees with OIN. That's two for the LOOP! OIN does a small dance."],
    ["DORI", "DIPOLE", "DORI also agrees with GLOIN. That's four answers, from three dwarves."],
  ]) {
    await fillIn(FORMS.poll, [name, ant], `DE ${name} ANT ${ant}`, { ask: votes.length ? "Another! Log it." : "Who says what? Log it." });
    votes.push([name, ant]);
    sfx("rune");
    await say("", after);
  }
  drop(page);
  const who = "SIF";
  await say(who, "Now ask them the other thing, dear. Ask them which one is UP.");
  await say("", "It goes very quiet. Somebody coughs.");
  await say("GLOIN", "Up? Well. We hadn't got as far as UP.");
  await say(who, "Forty winters. Boys, the best antenna is the one that's UP. My grandmother used a bedspring. She worked ASGARD.");
  await say("", "GLOIN looks at OIN. OIN looks at his boots. DORI looks at both of them, and then at both of his boots.");
  await say("OIN", "We can't, though. There isn't any wire. FAFNIR bought it all.");
  await say(who, "He's down the west tunnel, dear, past the pool. He doesn't see visitors. I'd have a word with the fish first.");
  sfx("rune");
  advance("pike");
}

/** The lost property office. Describe it, and it's yours. */
async function claims() {
  const who = "FAFNIR", tags = [];
  await say("", "You thought it was a cave with radios in it. It isn't. It's radios, with a bit of cave round the edges.");
  await say("", "Then the heap opens one eye.");
  await say(who, "MINE.");
  await say("ELMER", "Evening, FAFNIR. That's a lot of radios. Which one do you use?");
  await say(who, "...USE?");
  await say("", "You can see that it's a new idea, and that he doesn't care for it.");
  await say(who, "They'd get SCRATCHED.");
  await say("ELMER", "Some of these aren't even yours. You borrowed them.");
  await say(who, "Then let them ask! If it's really theirs, they can DESCRIBE it. Nobody ever can. Nobody ever LISTENS that long.");
  const page = push({ draw(t) { cavern(t); tagBoard(["QTH", "RIG", "ANT"], tags); }, press() {}, tap() {} });
  await say("ELMER", "Three boxes. Where it lives, what it is, and what it's plugged into. Get all three, and he's got to hand it over.");
  for (const [word, note, parts, after] of [
    ["QTH", "Who's first? QTH", ["PANTRY", "HEATER", "WIRE"], "It weighs ninety pounds, and it glows. THRAIN's whole family used to sit round it. FAFNIR pushes it over with one claw."],
    ["RIG", "Ask the next: RIG", ["ATTIC", "TOASTER", "LOOP"], "It IS a toaster. OIN says it's a very good receiver, too, if you don't mind crumbs. FAFNIR had been wondering about the crumbs."],
    ["ANT", "And the next: ANT", ["RIDGE", "TINY", "DIPOLE"], "It's the size of a loaf. GLOIN carried it up a mountain once, so that he could complain about the view."],
  ]) {
    await call(word, note);
    await describe(tags, parts, { ask: tags.length ? "Get all three. Log it." : "Three boxes. Log it." });
    await say("", after);
  }
  drop(page);
  await say(who, "That's THREE! There's a GAP! I can see the WALL!");
  await say(who, "No more! NO more! If you want the rest, you can come up here and TAKE them!");
  await mustWin("fafnir");
  await say("", "His scales start to fall off, one at a time. They tinkle. They aren't scales. They're price tags.");
  await say("", "Underneath there's a small dwarf in a cardigan, blinking. He's got one old radio in his lap.");
  await say(who, "This was my first. My dad and I built it, at the kitchen table. It took us all winter.");
  await say(who, "I never sent a thing on it. I was going to put up a proper antenna first. And then I thought, maybe a better radio...");
  await say("", "He puts one finger on the key. It shakes. It's the first thing he's ever sent.");
  await describe(tags, ["HEARTH", "FIRST", "NONE"], { ask: "Take your time. Log it." });
  await say("ELMER", "ANT: NONE. Well, now. That's the easiest thing in the world to fix.");
  await say(who, "Take them. All of them. Take the wire! Only... could somebody stop a minute, and show me how it goes?");
  sfx("rune");
  advance("shaft");
  await say("", "By suppertime, everybody in the tunnels is carrying something home. And everybody's telling somebody about it.");
  await say("ELMER", "There's a mast lying down in that shaft, north of the big hall. And I know four guys who can hold it up.");
}

/** Afterwards, the band's open all night. Everybody tells you where they are, and what they've got. */
async function ragchew() {
  const entries = save.log, tags = [], page = push({ draw(t) { cavern(t); tagBoard(["QTH", "RIG", "ANT"], tags); }, press() {}, tap() {} });
  await say("", "The wire hums. Eighty's open, and nobody's in a hurry.");
  while (await choose([{ label: "CALL CQ" }, { label: "THAT'S ALL FOR NOW" }], { wide: 200, back: true }) === 0) {
    const sign = deepCall(), rst = dial(["5NN", "5NN", "599", "579", "559", "449"]), name = dial(DWARVES), gap = GAPS[typicalStep(save.runes)];
    await call("CQ", "Call: CQ");
    await contact(entries, { call: sign, rst, who: name }, { band: "80M", name, gap, ask: "An answer! Log it." });
    entries.splice(0, entries.length - 60);
    store();
    await call(...dial([["QTH", "Ask them: QTH"], ["RIG", "Ask them: RIG"], ["ANT", "Ask them: ANT"], ["XCVR", "Ask them: XCVR"]]));
    await describe(tags, [dial(PLACES), dial(SETS), dial(WIRES)], { gap, ask: "And their station. Log it." });
    await call("TNX", "Back to them: TNX");
  }
  drop(page);
}

/** Four guys, one mast, and a wire that grows. */
async function raiseMast() {
  const who = "ELMER";
  play(null);
  const night = push({
    up: 0, wire: 0, glow: 0, moon: 0, out: -1, near: -1, small: false, caption: "",
    draw(t) {
      rect(0, 0, W, H, "#1a1630");
      for (let y = 0; y < 150; y++) { const half = 52 + y * 0.42 + Math.sin(y * 0.3) * 3 + Math.sin(y * 0.11) * 5; rect(128 - half, y, half * 2, 1, y < 50 ? "#0e1635" : y < 100 ? "#0b1029" : "#090d20"); }          // the shaft, and the sky at the top of it
      for (const s of stars) { const x = 78 + s.x * 0.4, y = s.y * 0.7; rect(x, y, 1, 1, s.s > 0.6 && Math.sin(t * 2 + s.x) > 0 ? "#ffffff" : "#8c9ac8"); }
      if (this.moon) { const y = 60 - this.moon * 32; disc(170, y, 13, 13, "#f4f1e4"); disc(170, y, 12, 12, "#fffbe8"); for (const [dx, dy, r] of [[-4, -3, 3], [5, 2, 2], [-1, 6, 2]]) disc(170 + dx, y + dy, r, r, "#ddd8c0"); }
      rect(0, 138, W, H - 138, "#4a425e"); rect(0, 138, W, 1, "#6d6488");
      for (const [x, size] of [[12, 26], [28, 16], [240, 28], [224, 15]]) for (let n = 0; n < size; n++) { const wide = Math.min(n * 0.7, 6) + 1; rect(x - wide / 2, 138 - size + n, wide, 1, this.glow > 0.4 ? "#6fe0e8" : "#4a9ab8"); }
      const a = (1 - this.up) * 1.45, tipX = 128 + Math.sin(a) * 104, tipY = 138 - Math.cos(a) * 104, mid = k => [128 + (tipX - 128) * k, 138 + (tipY - 138) * k];
      for (const [x, y] of [[60, 136], [92, 142], [164, 142], [196, 136]]) line(x, y - 9, ...mid(0.72), "#c9ced8");
      line(128, 138, tipX, tipY, "#8a5a34", 4); line(128, 138, tipX, tipY, "#b98552", 1);
      if (this.wire) for (const s of [-1, 1]) for (let i = 0; i < 74 * this.wire; i++) rect(tipX + s * i, tipY + 3 + i * i / 120, 1, 1, (this.out > 0 || this.near > 0) && Math.sin(t * 14 - i * 0.3) > 0.3 ? "#fffbe0" : GOLD);
      for (const [name, x, y, dir] of [["NORDRI", 52, 124, "right"], ["VESTRI", 84, 130, "right"], ["AUSTRI", 156, 130, "left"], ["SUDRI", 188, 124, "left"]]) person(x, y + (this.up > 0 && this.up < 1 ? Math.round(Math.sin(t * 12 + x)) : 0), BROTHERS[name], dir);
      person(20, 126, FOLK.ELMER); FOLK.SIF.beast(212, 126, t); person(234, 134, FOLK.EITRI);
      if (this.small) { person(112, 144, FAFNIR); radio(128, 150, 14, 9, CASES[0], true); person(34, 142, HEROES[save.hero], "right"); } else person(112, 144, HEROES[save.hero]);
      for (const [from, color] of [[this.out, ORANGE], [this.near, "#ffffff"]]) if (from >= 0) for (let n = 0; n < 4; n++) {
        const r = from === this.out ? (now() - from) * 60 - n * 16 : 190 - (now() - from) * 45 - n * 14;
        if (r > 8 && r < 240) for (let b = 0; b < 6.28; b += 3 / r) { const x = tipX + Math.cos(b) * r, y = tipY + Math.sin(b) * r * 0.7; if (y < 136) rect(x, y, 1, 1, color); }
      }
      if (this.glow < 1) { pen.globalAlpha = 0.3 * (1 - this.glow); rect(0, 0, W, H, "#05060f"); pen.globalAlpha = 1; } else for (const f of flakes) if (Math.sin(t * 1.5 + f.x) > 0.2) rect(f.x, f.y, 1 + f.v % 2, 1 + f.v % 2, f.v % 3 ? "#8ff0d8" : GOLD);
      if (this.caption) { panel(); rows(wrap(this.caption)); }
    },
    press() {}, tap() {},
  });
  const caption = async (words, seconds) => { night.caption = words; aloud(words); await wait(seconds); };
  await say(who, "Now, a mast won't stand up on its own. It needs ropes, and something to hold the ropes. In the trade, we call those guys.");
  await say("NORDRI", "We're guys.");
  await say(who, "I was hoping you'd say that.");
  await say("", "NORDRI takes the north line, and SUDRI takes the south. AUSTRI and VESTRI spit on their hands.");
  await say(who, "Hold on. If you're all out here, who's holding up the roof?");
  await say("NORDRI", "...It turns out the roof was fine.");
  sfx("anvil");
  night.caption = "Heave!";
  await animate(3.4, k => { night.up = k * k * (3 - 2 * k); });
  sfx("rune");
  night.caption = "";
  await say("GLOIN", "It's leaning.");
  await say("OIN", "It's UP, GLOIN.");
  await say("SIF", "And here's your wire. Take as much as you need, dear. It grows.");
  await animate(1.6, k => { night.wire = k; });
  await say("EITRI", "And that's one of MINE it's plugged into! Go on. Don't mind me. I'm only going to stand here and hold my breath.");
  await callOut("To all nine: CQ");
  night.out = now();
  await caption("Your call goes up the shaft, and out under the stars.", 3.5);
  night.out = -1;
  night.near = now();
  await caption("Wait.", 1.6);
  night.caption = "";
  const entries = save.log, tags = [];
  await contact(entries, { call: "Q1IRON", rst: "5NN", who: "BROKK" }, { band: "80M", ask: "Somebody's there! Log it." });
  await say("EITRI", "IRON. I only know one fellow with a call like that. Ask him where he is! Ask him!");
  await call("QTH", "Ask him: QTH");
  await describe(tags, ["FORGE", "TONGS", "NAIL"], { ask: "Get all of it. Log it." });
  await say("EITRI", "RIG: TONGS? He's sending with a pair of TONGS?");
  await say("", "EITRI takes off his glasses, and wipes them, and puts them back on.");
  await say("EITRI", "Those are MY tongs. That's BROKK. Forty winters, and he's kept my tongs.");
  await say("", "You move over. The two of them have a lot to say, and they say all of it. Mostly, it's about a handle.");
  await say(who, "One more, before the moon's up. But not you, this time. Him.");
  night.small = true;
  await say("", "FAFNIR sits down with his radio. He sends CQ. It takes him a good while. Nobody minds.");
  night.near = -1;
  night.out = now();
  await caption("Everybody listens.", 3);
  night.out = -1;
  night.near = now();
  await caption("...", 2);
  night.caption = "";
  await contact(entries, { call: "Q1WREN", rst: "559", who: "WREN" }, { band: "80M", ask: "Log it for him." });
  await describe(tags, ["NEST", "FIRST", "TREE"], { ask: "And her station. Log it." });
  await say("", "WREN. It's her FIRST, too.");
  await say("FAFNIR", "Somebody ANSWERED. Nine hundred radios... and I only needed one.");
  await call("TNX", "Show him how: TNX");
  night.near = -1;
  play("thaw");
  await caption("The moon comes up over the top of the shaft. Down in the tunnels, somebody lights a lamp. Then everybody does.", 0.5);
  await animate(5, k => { night.moon = k; night.glow = k; });
  await wait(1);
  drop(night);
  if (!calm.matches) await animate(4, k => world.thaw = 1 + k * k * 620);
  advance("stars");
  world.thaw = 0;
  save.beaten = [];
  await say("NORDRI", "Hold still, everybody. I want to hear this.");
  await say("", "Up and down the tunnels, for the first time in forty winters, they're all asking each other the same thing.");
  await hear("QTH", 3);
  await wait(0.6);
  await say(who, "And every one of them's home. Four down, five to go.");
  await ending(4);
}
