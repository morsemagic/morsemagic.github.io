// Vanaheim, home of the traders, on 17 meters, where everybody talks and nobody checks. The map, who lives there, and what goes wrong in it.
// ^ wall  T apple tree  . grass  , flowers  : paving  ~ water  = drawbridge  s sand  P boards  R roof  H wall  D door  S stall  C the counter  B barrel  M mast  F fire  Y the tree's roots
const VANAHEIM = `
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
^TTTTTTTTTTT^TTTTTTTTTTTTTT^~~~^TTTTTTTTTTT^
^TTT...TTTTT^TTT..TT..TT.TT^~~~^TTT....TTTT^
^TT.......TT^.RRR..RRR..RRR^~~~^TT..RRR...T^
^T....,....T^.RRR..RRR..RRR^~~~^T...RRR..,T^
^T.YYYY....T^.HDH..HDH..HDH^~~~^T...HDH...T^
^T.YYYY..,.T^..:....:....:.^~~~^T....:....T^
^T...:.....T^::::::::::::::^~~~^T..f.:cc..T^
^T..,:.....T^:SS::r::SS::::^~~~^T....:....T^
^T...:..e..T^::::::::::::::^~~~^T..,.:.,..T^
^T...:..F...^:::o::::::::v:^~~~^T....:....T^
^T...:::::::h:::::::::::::::===2::::::....T^
^T...:.....T^::::::::::::::^~~~^T..,......T^
^T.,.:...,.T^:::::CCCC:::::^~~~^T.....,...T^
^T...:...1.T^:l:::::::::SSS^~~~^TT.......TT^
^TT..:....TT^:::::::q::::g:^~~~^TTT..,..TTT^
^T...:..,..T^::SS::::::::::^~~~^TTTTTTTTTTT^
^T...:.....T^^^^^^^^^^^^^^^^~~~^^^^^^^^^^^^^
^sais:ssassB^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
^ssan:sastBs^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
^PPPPPPPPPPP^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~P~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~P~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~P~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~P~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~P~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~M~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~`;

Object.assign(COLORS, {
  haze: { apple: "#c9a24a", land: "#a9a465", spot: "#8f8b50", path: "#d8c08a", dirt: "#bfa56c", leaf: "#8a8f3c", deep: "#5f6629", cap: "#a8ad58", sand: "#e6d19a", grain: "#cbb47c", roof: "#a85a3c", thatch: "#c47f58", rock: ["#9a7f5a", "#7d6546", "#b89a70", "#a98c64", "#5c4a33"] },
  summer: { apple: "#e2456a", land: "#5fb54c", spot: "#459a3b", path: "#ecd6a0", dirt: "#d3b97e", leaf: "#3a9a3f", deep: "#236b2d", cap: "#62bd58", sand: "#f4e3b0", grain: "#d9c48c", roof: "#d4573a", thatch: "#f09a6a", bloom: ["#ffffff", "#ffd75e", "#e2456a"], rock: ["#c2a67c", "#a38860", "#dcc49c", "#cfb48a", "#7d6546"] },
});

// ---- Beasts, nearly all of them delivered by mistake.
const legs = (x, y, color, ...at) => at.forEach(dx => rect(x + dx, y + 12, 2, 4, color));
const BEASTS = {
  goat(x, y, t) {
    const nod = Math.sin(t * 2.3) > 0.5 ? 1 : 0;
    legs(x, y, "#b9b09a", 3, 5, 9, 11); rect(x + 2, y + 7, 11, 6, INK); rect(x + 3, y + 7, 9, 5, "#f0ece0"); rect(x + 3, y + 10, 9, 2, "#d3ccb8"); rect(x + 1, y + 6, 2, 2, "#f0ece0");
    rect(x + 9, y + 2 + nod, 6, 7, INK); rect(x + 10, y + 3 + nod, 4, 5, "#f0ece0"); rect(x + 12, y + 4 + nod, 1, 1, INK); rect(x + 10, y + nod, 1, 3, "#8a7a5a"); rect(x + 13, y + nod, 1, 3, "#8a7a5a"); rect(x + 12, y + 8 + nod, 2, 3, "#d3ccb8");
  },
  fox(x, y, t) {
    disc(x + 2, y + 9 + Math.sin(t * 3), 3, 2, "#d8642a"); rect(x, y + 8 + Math.sin(t * 3), 2, 2, "#ffffff"); legs(x, y, "#3a2618", 4, 6, 9, 11); rect(x + 4, y + 8, 9, 5, "#d8642a"); rect(x + 5, y + 12, 6, 1, "#ffffff");
    disc(x + 12, y + 6, 3, 3, "#d8642a"); rect(x + 9, y + 1, 2, 3, "#d8642a"); rect(x + 13, y + 1, 2, 3, "#d8642a"); rect(x + 12, y + 7, 3, 2, "#ffffff"); rect(x + 12, y + 5, 1, 1, INK); rect(x + 15, y + 7, 1, 1, INK);
  },
  boar(x, y, t) {
    legs(x, y, "#2e221a", 3, 5, 10, 12); disc(x + 7, y + 8, 6, 4, "#5a4438"); for (let i = 0; i < 5; i++) rect(x + 3 + i * 2, y + 3 + i % 2, 1, 2, "#2e221a");
    disc(x + 12, y + 9, 3, 3, "#6e5444"); rect(x + 14, y + 9, 2, 3, "#c98a7a"); rect(x + 13, y + 11, 1, 2, "#ffffff"); rect(x + 11, y + 7, 1, 1, INK); rect(x + 10, y + 4, 2, 2, "#5a4438");
  },
  ox(x, y, t) {
    legs(x, y, "#5a3a24", 1, 4, 9, 12); rect(x, y + 4, 14, 9, INK); rect(x + 1, y + 5, 12, 7, "#9a6238"); rect(x + 3, y + 6, 4, 4, "#f0e2c8");
    rect(x + 9, y + 2, 7, 8, INK); rect(x + 10, y + 3, 5, 6, "#8a5430"); rect(x + 8, y + 1, 2, 2, "#f3ead0"); rect(x + 15, y + 1, 1, 2, "#f3ead0"); rect(x + 10, y + 7, 5, 2, "#e0b99a"); rect(x + 11, y + 4, 1, 1, "#ffffff"); rect(x + 14, y + 4, 1, 1, "#ffffff");
  },
  cat(x, y, t) {                                    // each one pulls half a cart, when it's awake
    const breath = Math.sin(t * 1.4) > 0 ? 1 : 0;
    disc(x + 8, y + 10 - breath / 2, 7, 5, INK); disc(x + 8, y + 10 - breath / 2, 6, 4, "#8f97b0"); for (const at of [5, 8, 11]) rect(x + at, y + 7, 1, 3, "#5f6780");
    disc(x + 4, y + 8, 4, 3, "#a6aec6"); rect(x + 1, y + 3, 2, 3, "#a6aec6"); rect(x + 6, y + 3, 2, 3, "#a6aec6"); rect(x + 2, y + 8, 2, 1, INK); rect(x + 5, y + 8, 2, 1, INK); line(x + 11, y + 14, x + 15, y + 11, "#8f97b0", 2);
  },
};
Object.assign(FOLK, {
  NJORD: { layers: ["beard", "hat"], b: "#eef1f6", h: "#2f6f8f", c: "#2f8fa8", d: "#1f6478" },
  SKADI: { layers: ["hood"], c: "#e6eef9", d: "#a9bdd4", s: "#f4dcc8" },
  HOENIR: { layers: ["beard", "hair"], b: "#a8794a", h: "#a8794a", c: "#b7b0a0", d: "#857f70" },
  KVASIR: { layers: ["beard", "bald"], b: "#f4f1e4", h: "#f4f1e4", c: "#7a5ac0", d: "#553c92" },
  FREYA: { layers: ["hair", "braids"], h: "#f7d774", c: "#c23a5a", d: "#8c2440", s: "#f4dcc8" },
  ODD: { layers: ["hair"], h: "#3a2a1a", c: "#4d8a4a", d: "#35633a" },
  ROLF: { layers: ["beard", "bald"], b: "#6a4a2a", h: "#6a4a2a", c: "#a8405c", d: "#7a2c46" },
  SOREN: { layers: ["beard", "hat"], b: "#d2a24a", h: "#6b4a30", c: "#3f6fb5", d: "#2c4f86" },
  TOR: { layers: ["beard", "horns"], b: "#d2622a", h: "#d2622a", c: "#3d7a78", d: "#2a5756" },
  GULLVEIG: { layers: ["hood"], c: "#e0b030", d: "#a67a18", s: "#e8c4a4" },
  GOAT: { beast: BEASTS.goat }, FOX: { beast: BEASTS.fox }, BOAR: { beast: BEASTS.boar }, OX: { beast: BEASTS.ox }, CAT: { beast: BEASTS.cat },
});

const AWNINGS = ["#c23a3a", "#3f6fb5", "#2f8a6a", "#7a5ac0"];
chart("vanaheim", VANAHEIM, {
  room: quay,
  under: { h: ":", 2: ":", o: ":", l: ":", q: ":", g: ":", v: ":", r: ":", a: "s", i: "s", n: "s", t: "s" }, floor: { S: ":", C: ":", B: "s", M: "P" },
  song: () => reached("summer") ? "thaw" : "vanaheim",
  gate: { x: 5, y: 6 }, heart: [5, 26], season: () => reached("summer") ? "summer" : "haze", next: "summer", bridge: () => reached("office"),
  foes: { 1: { kind: "goat", awake: () => reached("toll") }, 2: { kind: "babble", awake: () => reached("office") } },
  /** A drawbridge. Until somebody thanks KVASIR, it stands straight up on his side. */
  span(x, y, t, open) {
    if (open) { planks(x, y); for (const at of [0, 14]) rect(x, y + at, 16, 2, "#5a3a24"); }
    else if (ground(Math.round((x + world.camera().cx) / TILE) - 1, 11) === ":") { rect(x, y - 22, 6, 36, INK); rect(x + 1, y - 21, 4, 34, "#9a6d42"); for (let i = 0; i < 8; i++) rect(x + 1, y - 18 + i * 4, 4, 1, "#5a3a24"); }
  },
  props: {
    ...PROPS,
    S(x, y, c, t) {                                 // a market stall, under a striped awning
      const at = Math.round((x + world.camera().cx) / TILE), color = AWNINGS[at % 4];
      rect(x, y + 4, 16, 12, "#6b4a30"); rect(x, y + 4, 16, 2, "#93694a"); for (let i = 0; i < 4; i++) disc(x + 2 + i * 4, y + 3, 1, 1, ["#e2456a", "#c9a24a", "#4fae50", "#8a5ac0"][(i + at) % 4]);
      rect(x, y - 12, 1, 18, "#5a3a24"); rect(x + 15, y - 12, 1, 18, "#5a3a24");
      for (let i = 0; i < 4; i++) { rect(x + i * 4, y - 15, 4, 8, i % 2 ? PAPER : color); disc(x + i * 4 + 1, y - 7, 1, 1, i % 2 ? PAPER : color); }
    },
    C(x, y) { rect(x, y + 1, 16, 14, "#5a3a24"); rect(x, y + 1, 16, 4, "#b98552"); rect(x, y + 6, 16, 1, "#3a2618"); rect(x + 4, y, 7, 4, PAPER); rect(x + 5, y + 1, 5, 1, DIM); rect(x + 5, y + 3, 3, 1, DIM); },
    B(x, y) { disc(x + 8, y + 9, 5, 6, INK); disc(x + 8, y + 9, 4, 6, "#8a5a34"); rect(x + 4, y + 6, 9, 1, "#39415f"); rect(x + 4, y + 11, 9, 1, "#39415f"); disc(x + 8, y + 3, 4, 1, "#b98552"); },
  },
  folk() {
    const home = reached("pier"), square = reached("gold");
    return [
      { name: "ELMER", ...(home ? spot("n", 2) : reached("orders") ? { x: 17, y: 14 } : spot("e")) },
      { name: "NJORD", ...spot("n") }, { name: "SKADI", ...spot("i") }, { name: "TOR", ...spot("t") },
      { name: "HOENIR", ...(reached("toll") ? spot("h", -1, -1) : spot("h")) },
      { name: "KVASIR", ...spot("v") }, { name: "FREYA", ...spot("f") }, { name: "CAT", ...spots.c[0] }, { name: "CAT", ...spots.c[1] },
      { name: "ODD", ...spot("o") }, { name: square ? "OX" : "FOX", ...spot("o", 1) }, { name: "ROLF", ...spot("l") }, { name: "BOAR", ...spot("l", 1) }, { name: "SOREN", ...spot("q") },
      { name: "RATATOSKR", ...spot("r") },
      ...(home ? [] : [{ name: "GULLVEIG", ...spot("g") }]), ...(home ? spots.a.slice(0, 1) : spots.a).map(at => ({ name: "GOAT", ...at })),
    ];
  },
  extras(add, cx, cy, t, season) {
    add(6, () => yagidrasil(5 * TILE - cx, 7 * TILE - cy, 104, "spring", 2));
    if (reached("pier")) for (const [x, y] of [[8, 22], [14, 24], [9, 27], [20, 21], [22, 26], [30, 23]]) add(y, () => longship(x * TILE - cx, y * TILE - cy, t + x));       // some of the nine boats
  },
  /** Everybody talking at once. It stops when they start listening. */
  weather(t, cx, cy, season) {
    if (season !== "haze") return;
    for (let i = 0; i < 11; i++) {
      const beat = 9 + t * 0.55 + i * 0.37, k = beat % 1, r = dice(Math.floor(beat) * 7919 + i * 104729 + 1), x = 13 * TILE + r() * 208 - cx, y = 8 * TILE + r() * 130 - cy - k * 10, wide = 12 + r() * 14 | 0;
      if (x < -30 || x > W || y < 16 || y > H || k > 0.8) continue;
      rect(x + 1, y, wide - 2, 10, INK); rect(x, y + 1, wide, 8, INK); rect(x + 1, y + 1, wide - 2, 8, PAPER); rect(x + 4, y + 9, 3, 3, INK); rect(x + 5, y + 8, 1, 3, PAPER);
      for (let n = 0; n < (wide - 4) / 4; n++) rect(x + 3 + n * 4, y + 3 + (r() * 3 | 0), 2, 2, DIM);
    }
  },
});

/** The quay on market day, for lessons and fights. */
function quay(t, low = 138) {
  ["#28507a", "#2f5d8a", "#3a6d99", "#4a7fa6", "#6694ae", "#8fabae"].forEach((color, i) => rect(0, i * (low - 22) / 6, W, (low - 22) / 6 + 1, color));
  for (const [x, y, r] of [[34, 44, 15], [212, 38, 18], [150, 30, 10]]) { const at = (x + t * 1.5) % (W + 60) - 30; disc(at, y, r, 4, "#7fa3b8"); disc(at - 5, y - 3, r / 2 | 0, 3, "#94b4c4"); }
  rect(0, low - 24, W, 24, "#2f6f9f"); for (let i = 0; i < 22; i++) rect((i * 47 + t * 6) % W, low - 22 + i * 13 % 20, 8, 1, "#5f9fc4");
  for (const [x, color] of [[26, "#8c4a4a"], [230, "#5a6f94"]]) { rect(x, low - 52, 2, 34, "#4a3220"); for (let i = 0; i < 20; i++) rect(x - 13 + i / 5, low - 50 + i, 27 - i / 3, 1, i % 6 < 3 ? color : "#c9c3b0"); disc(x, low - 17, 17, 3, "#5a3a24"); }
  rect(0, low, W, H - low, "#8a6a44"); for (let y = low; y < H; y += 6) { rect(0, y, W, 1, "#6b4f30"); for (let i = 0; i < 6; i++) rect((i * 53 + y * 17) % W, y, 1, 6, "#6b4f30"); }
}

// ---- What the traders deal in, and who for. Every letter here has been taught by the end of the third lesson.
const GOODS = ["EELS", "DOORS", "OXEN", "ROPES", "POTS", "SLEDS", "SPOONS", "STOOLS", "SEEDS", "SWORDS", "TOWELS", "ROSES", "TOYS", "PLOWS", "CROWNS", "PENS", "FOXES"];
const NAMES = ["ODD", "TOR", "ROLF", "SOREN", "FREY", "TED", "NED", "OTTO", "ROY", "DOT", "NELL", "CLEO", "PETE", "ELLEN", "FRED", "STEN"];
const farCall = () => `Q3${Array.from({ length: dial([2, 3]) }, () => dial("CLRSTNDWPFXY")).join("")}`;
/** What everybody else on the band is saying, while you're trying to copy one of them. */
const chatter = () => Array.from({ length: 9 }, () => dial([...GOODS, ...NAMES, "FER", "TNX"])).join(" ");
/** A word from the list you could know, or something you couldn't. Never the same one twice running. */
const barter = (foe, records, fair, odd, goods) => { for (;;) { const word = fair || Math.random() > odd ? wordOf(pickWord(records, foe.last)) : dial(goods); if (word !== foe.last) return foe.last = word; } };

Object.assign(FOES, {
  goat: { name: "GOAT", hp: 13, hits: 1, room: quay, bed: "a heap of nets", ends: "wanders off to eat a hat.", line: "GOAT burps up something it ate. Copy it.", intro: "The GOAT has seen your notes. It looks hungry.",
    sends(records, fair) { return barter(this, records, fair, 0.6, ["ROPE", "CORN", "POTS", "SPOON", "DOOR", "SEEDS", "TREES", "ROSES", "COD", "PEN", "SLED", "TOWEL"]); },
    small: (x, y, t) => BEASTS.goat(x - 8, y - 9, t),
    draw(cx, cy, t, loud) {
      const fur = "#f0ece0", shade = "#cfc7b2", horn = "#8a7a5a", chew = loud ? Math.sin(t * 24) * 3 : Math.sin(t * 5) * 2;
      disc(cx, cy + 38, 38, 17, shade); disc(cx, cy + 34, 34, 15, fur); for (const s of [-1, 1]) rect(cx + s * 20 - 4, cy + 44, 9, 12, shade);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 26; i++) disc(cx + s * (9 + Math.sin(i / 14) * 24), cy - 24 - i * 1.1 + Math.max(0, i - 18) * 2, 5 - i / 7 | 0, 4 - i / 9 | 0, i % 5 < 2 ? "#6e6046" : horn);
        line(cx + s * 16, cy - 10, cx + s * 35, cy - 2, shade, 6); line(cx + s * 18, cy - 9, cx + s * 32, cy - 3, "#e0a9a0", 2);
      }
      disc(cx, cy - 8, 18, 20, fur); disc(cx, cy - 22, 11, 6, "#ffffff");
      for (const s of [-1, 1]) { disc(cx + s * 9, cy - 10, 5, 4, GOLD); rect(cx + s * 9 - 4, cy - 11, 8, 3, INK); line(cx + s * 4, cy - 17, cx + s * 14, cy - 15, shade, 2); }
      disc(cx + chew, cy + 9, 12, 9, "#e6dcc6"); for (const s of [-1, 1]) rect(cx + s * 4 - 1 + chew, cy + 5, 3, 2, "#8a6a5a");
      if (loud) rect(cx - 6 + chew, cy + 11, 13, 7, "#5a2a2a"); else { rect(cx - 7 + chew, cy + 12, 14, 2, "#8a6a5a"); rect(cx + 5 + chew, cy + 10, 15, 11, PAPER); for (let i = 0; i < 3; i++) rect(cx + 8 + chew, cy + 12 + i * 3, 9, 1, DIM); }       // somebody's telegram
      for (let i = 0; i < 12; i++) rect(cx - 5 + i / 3 + chew / 2, cy + 18 + i, 10 - i * 0.7, 1, shade);
    } },
  babble: { name: "BABBLE", hp: 14, hits: 1, room: quay, bed: "a heap of nets", ends: "stops, and listens. It's the first time.", line: "Two at once! Copy the LOW one.", intro: "BABBLE! It's everybody in the market, all at the same time. Hams call it QRM.",
    noise: () => ({ words: chatter() }),
    sends(records, fair) { return barter(this, records, fair, 0.35, GOODS); },
    small(x, y, t) { for (const [i, color] of ["#8c5a94", "#4a7a94", "#94724a"].entries()) { const a = t * 2 + i * 2.1, px = x + Math.cos(a) * 5, py = y + Math.sin(a) * 4; disc(px, py, 5, 4, INK); disc(px, py, 4, 3, color); rect(px - 2, py, 4, 1 + (Math.sin(t * 11 + i * 2) > 0), PAPER); } },
    draw(cx, cy, t, loud) {
      const mouths = [[-30, -22, 15, "#7a4a86"], [28, -26, 16, "#3f7288"], [-36, 10, 14, "#8a6a40"], [36, 8, 15, "#8a4a54"], [-14, 32, 14, "#4a7a5c"], [18, 33, 13, "#5a5a96"], [0, -2, 23, "#a85a78"]];
      mouths.forEach(([dx, dy, r, color], i) => {
        const x = cx + dx + Math.sin(t * 2 + i * 1.7) * 3, y = cy + dy + Math.cos(t * 1.7 + i * 2.3) * 3, main = i === 6, open = main ? loud ? 11 : 2 : 2 + Math.abs(Math.sin(t * 7 + i * 1.3)) * r * 0.4 | 0;
        for (let n = 0; n < 7; n++) rect(x - r * 0.5 - n, y + r * 0.6 + n, 7 - n, 1, INK);
        disc(x, y, r + 1, r * 0.8 + 1 | 0, INK); disc(x, y, r, r * 0.8 | 0, color); disc(x, y + 1, r * 0.6 | 0, open, "#3a1026"); rect(x - r * 0.4, y + 1 - open, r * 0.8, Math.min(3, open), "#ffffff"); if (open > 5) disc(x, y + open - 2, r * 0.35 | 0, 2, "#d8687a");
      });
    } },
  gullveig: { name: "GULLVEIG", hp: 10, lives: 3, hits: 3, room: quay, bed: "a heap of nets", song: "gullveig", ends: "sits down in the ashes, and counts her buttons.", intro: "GULLVEIG, who buys mistakes! They've burned her three times, and she's always come back.",
    lines: ["\"Last offer, dear!\" Copy it.", "She shouts over the market! Copy the LOW one.", "\"Let's talk terms, dear.\" Copy it."],
    rises: ["The ashes glow, and heap up, and cough. \"TWICE burned, dear. Twice back.\"", "She burns right down to nothing. Then the ashes put their hat back on. \"Where were we, dear?\""],
    noise() { return this.lives === 2 && { words: chatter() }; },
    sends(records, fair) { return barter(this, records, fair, 0.45, ["ERRORS", "COSTS", "SOLD", "FEES", "OFFER", "LESS", "DEEDS", "SPEND", "OWED", "SELLS"]); },
    draw(cx, cy, t, loud) {
      const gold = "#e0b030", dark = "#a67a18", light = "#ffe08a", sway = Math.sin(t * 1.6) * 2 | 0;
      for (let i = 0; i < 26; i++) { const x = cx - 50 + i * 4, tall = (14 + Math.abs(Math.sin(t * 5 + i * 1.9)) * 20) * (0.55 + 0.3 * (this.lives ?? 3) / 3) * (1.35 - Math.abs(i - 13) / 15); disc(x, cy + 52 - tall * 0.55, 4, tall * 0.55 | 0, i % 3 ? "#e2552a" : "#c23a1a"); disc(x, cy + 54 - tall * 0.35, 2, tall * 0.35 | 0, "#ffc85a"); }
      for (let i = 0; i < 50; i++) { const half = 10 + i * 0.44; rect(cx - half + sway * (1 - i / 50), cy + 2 + i, half * 2, 1, i % 8 === 7 ? dark : gold); }
      for (let i = 0; i < 7; i++) disc(cx - 12 + i * 4 + sway, cy + 6 + Math.sin(i / 6 * Math.PI) * 7, 2, 2, i % 2 ? light : "#e2456a");          // a necklace that was somebody else's
      const tip = Math.sin(t * 2.2) * 5;                                                                                                // the scales are never quite level
      for (const s of [-1, 1]) { line(cx + s * 11 + sway, cy + 9, cx + s * 30, cy + 12 + s * tip, dark, 5); const px = cx + s * 36, py = cy + 14 + s * tip; line(px, py, px - 8, py + 14, light, 1); line(px, py, px + 8, py + 14, light, 1); disc(px, py + 15, 10, 2, dark); disc(px, py + 14, 9, 1, light); disc(px - s * 2, py + 11, 3, 2, s > 0 ? gold : "#6b4a30"); }
      cx += sway;
      disc(cx, cy - 16, 13, 16, "#e8c4a4"); disc(cx - 4, cy - 14, 8, 13, "#f2d4b8"); for (const s of [-1, 1]) { disc(cx + s * 7, cy - 9, 3, 2, "#e08a8a"); disc(cx + s * 5, cy - 18, 3, loud ? 3 : 1, "#ffffff"); rect(cx + s * 5 - 1, cy - 18, 2, loud ? 3 : 1, INK); line(cx + s * 2, cy - 24, cx + s * 9, cy - 25, "#b9b9c4", 2); disc(cx + s * 13, cy - 8, 2, 3, light); }
      rect(cx - 1, cy - 15, 3, 5, "#d0a080"); if (loud) { disc(cx, cy - 5, 7, 4, "#5a1026"); rect(cx - 5, cy - 8, 11, 2, "#ffffff"); rect(cx + 1, cy - 8, 2, 2, GOLD); } else for (let i = -6; i < 7; i++) rect(cx + i, cy - 6 - (i * i > 20 ? 2 : i * i > 8 ? 1 : 0), 1, 2, "#a83a4a");
      disc(cx, cy - 31, 25, 4, dark); disc(cx, cy - 32, 24, 3, gold); disc(cx, cy - 40, 14, 9, gold); rect(cx - 14, cy - 37, 29, 4, "#7a2c46"); for (let i = 0; i < 4; i++) disc(cx - 10 + i * 7, cy - 35, 2, 2, light); line(cx + 9, cy - 42, cx + 20, cy - 58, "#c8f0c0", 3);
    } },
});
