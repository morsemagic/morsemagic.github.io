// Alfheim, home of the light elves, on 30 meters, where voices aren't allowed. The map, who lives there, and what goes bump in it.
// ^ rock  T birch  . moss  , flowers  : path  ~ water  = footbridge  s sand  R roof  H wall  D door  L lantern  F fire  Y the tree's roots  O the stone ring
const ALFHEIM = `
^^^^^^^^^^^^^^^^^^^^^^^~~~^^^^^^^^^^^^^^^^^^
^TTTTTTTTTTTTTTTTTTTTT^~~~^TTTTTTTTTTTTTTTT^
^TTT..TTTTTT...TTTTTTT^~~~^TTTT........TTTT^
^TTT....,.......,..TTT^~~~^TT.....RRR....TT^
^T..................TT^~~~^T......RRR....,T^
^T.L..L...L..L..L....T^~~~^T..,...HDH.....T^
^T..,....d.........n.T^~~~^T.......:......T^
^T..:::::::::::1:::::::===::::::2:::......T^
^T......:..........n.T^~~~^T.......:...,..T^
^T.L..L.:.L..L..L....T^~~~^T..,....:......T^
^T..,...:..........,.T^~~~^T.......:..k...T^
^T......:.....RRR....T^~~~^T.......:...,..T^
^TT.....:.....RRR...TT^~~~^TT......:.....TT^
^TT...,.:.....HDH..TTT^~~~^TTT.....:....TTT^
^TTT....::::::::..TTTT^~~~^TTTTT...:..TTTTT^
^^^^^^^^g^^^^^^^^^^^^^^~~~^^^^^^^^^f^^^^^^^^
^TTTTTT.:.TTTTTTTTTTTT^~~~^TTTTTTT.:.TTTTTT^
^TTT....:....,...TTTTT^~~~^TTT.....:....TTT^
^TT..,..:...w.....TTTT^~~~^TT...,..2.....TT^
^T......:..........TTT^~~~^T.......:......T^
^T..,...:.........,..T^~~~^T......OOO.....T^
^T.r....:............T^~~~^T..,...OOO.....T^
^T......:......YYYY..T^~~~^T......OOO..,..T^
^T..F...:......YYYY..T^~~~^T..............T^
^T.e....:::::::::....T^~~~^TT............TT^
^T..,..............,.T^~~~^T.ssssssssssss.T^
^TT...............,.TT^~~~~~~~~~~~~~~~~~~~~~
^TTTT....,.......TTTTT^~~~~~~~~~~~~~~~~~~~~~
^TTTTTTTTTTTTTTTTTTTTT^~~~~~~~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^~~~~~~~~~~~~~~~~~~~~~`;

Object.assign(COLORS, {
  dusk: { birch: true, land: "#34527a", spot: "#45679a", path: "#9a9ccb", dirt: "#7e81b4", leaf: "#cdb95a", deep: "#8f8040", cap: "#f3e7a0", sand: "#9a96bb", grain: "#7d7aa3", roof: "#6d4fb0", thatch: "#c7b6f2", rock: ["#3d4270", "#2b2f55", "#5c6397", "#4c5284", "#1f2342"] },
  dawn: { birch: true, land: "#8cc7a6", spot: "#6fae8c", path: "#f0e4c4", dirt: "#d1c096", leaf: "#f0d455", deep: "#b99a34", cap: "#fff6c0", sand: "#f0e2c0", grain: "#d3c094", roof: "#9068dc", thatch: "#f1e6ff", rock: ["#8088b8", "#646b9c", "#a6aed8", "#929acb", "#4d5484"] },
});
Object.assign(FOLK, {
  SIGNY: { layers: ["hood", "ears"], c: "#5a7ac8", d: "#3f589a", s: "#f4dcc8" },
  DELLING: { layers: ["hair", "ears"], h: "#f4f1e4", c: "#d9b23c", d: "#a88424", s: "#f4dcc8" },
  ENN: { layers: ["hair", "ears"], h: "#7fd0a0", c: "#2f8a6a", d: "#20634c", s: "#f4dcc8" },
  FREY: { layers: ["beard", "wings", "ears"], b: "#f0c95a", w: "#cfe8a0", c: "#4d9a4a", d: "#35703a", s: "#f4dcc8" },
  TUVA: { layers: ["braids", "ears"], h: "#d8c4ff", c: "#8a5ac0", d: "#643f94", s: "#f4dcc8" },
  OSK: { layers: ["hair", "ears"], h: "#a86a3a", c: "#c25a7a", d: "#8f3f58", s: "#f4dcc8" },
});

/** One lantern on a post. */
function lantern(x, y, lit, t) {
  rect(x + 7, y - 2, 2, 18, "#4a3a6a"); rect(x + 5, y + 14, 6, 2, "#4a3a6a"); rect(x + 3, y - 12, 10, 12, INK); rect(x + 4, y - 11, 8, 10, lit ? GOLD : "#39415f"); rect(x + 5, y - 14, 6, 2, "#4a3a6a");
  if (lit) { rect(x + 6, y - 9, 4, 6, "#fffbe0"); pen.globalAlpha = 0.16 + Math.sin(t * 3 + x) * 0.03; disc(x + 8, y - 6, 15, 15, GOLD); pen.globalAlpha = 1; }
}
chart("alfheim", ALFHEIM, {
  hush: true, room: glade,                          // nobody speaks here: they write on slates
  under: { g: ":", f: ":", 1: ":", 2: ":" }, song: () => reached("dawn") ? "thaw" : "alfheim",
  gate: { x: 16, y: 23 }, heart: [35.5, 21], season: () => reached("dawn") ? "dawn" : "dusk", next: "dawn", bridge: () => reached("hall"),
  foes: { 1: { kind: "moth", awake: () => reached("twins") }, 2: { kind: "wisp", awake: () => reached("hall") } },
  /** A plank footbridge. Until the brothers let you across, most of it is missing. */
  span(x, y, t, open) { for (let i = 0; i < 4; i++) if (open || i === 1) { rect(x + i * 4, y + 1, 3, 14, "#8a5a34"); rect(x + i * 4, y + 1, 3, 1, "#b98552"); } for (const at of [0, 14]) rect(x, y + at, 16, 2, "#5a3a24"); },
  props: {
    ...PROPS,
    R(x, y, c) {                                    // elves live in mushrooms
      rect(x + 8, y + 26, 32, 22, "#e6dcf0"); rect(x + 8, y + 26, 5, 22, "#b9aed0"); rect(x + 19, y + 32, 10, 16, INK); rect(x + 20, y + 33, 8, 15, "#5a3f8a"); rect(x + 26, y + 40, 1, 2, GOLD);
      for (const at of [11, 32]) { rect(x + at, y + 32, 6, 7, INK); rect(x + at + 1, y + 33, 4, 5, GOLD); }
      disc(x + 24, y + 18, 24, 12, INK); disc(x + 24, y + 16, 23, 12, c.roof); rect(x + 1, y + 24, 46, 4, INK); rect(x + 3, y + 24, 42, 2, "#d9cdee");
      for (const [sx, sy, r] of [[12, 14, 4], [26, 9, 3], [36, 17, 4], [22, 19, 2]]) disc(x + sx, y + sy, r, r - 1, c.thatch);
    },
    L(x, y, c, t) { lantern(x, y, reached("twins"), t); },
    O(x, y, c, t) {                                 // nine stones and a loop of wire
      const warm = reached("dawn") ? 8 : 0;
      for (let a = 0; a < 6.28; a += 0.05) rect(x + 24 + Math.cos(a) * 21, y + 18 + Math.sin(a) * 13, 1, 1, warm ? GOLD : "#c98a5a");
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2 - 1.57, sx = x + 24 + Math.cos(a) * 21, sy = y + 24 + Math.sin(a) * 14, tall = 13 + i * 5 % 4;
        rect(sx - 4, sy - tall, 8, tall + 1, INK); rect(sx - 3, sy - tall + 1, 6, tall - 1, "#8f97be"); rect(sx - 3, sy - tall + 1, 2, tall - 1, "#c3cae6");
        if (warm) rect(sx - 1, sy - tall + 4, 2, 5, GOLD);
      }
    },
  },
  folk() {
    const list = [
      { name: "ELMER", ...(reached("ring") ? { x: 33, y: 19 } : spot("e")) },
      { name: "SIGNY", ...(reached("lamps") ? { x: 7, y: 14 } : spot("g")) },
      { name: "DELLING", ...spot("d") }, { name: "ENN", ...spots.n[0] }, { name: "ENN", ...spots.n[1] },
      { name: "FREY", ...(reached("ring") ? { x: 34, y: 14 } : spot("f")) },
      { name: "TUVA", ...spot("w") }, { name: "OSK", ...spot("k") }, { name: "RATATOSKR", ...spot("r") },
    ];
    return list;
  },
  extras(add, cx, cy, t, season) { add(23, () => yagidrasil(17 * TILE - cx, 24 * TILE - cy, 118, "spring", 1)); },
  weather(t, cx, cy, season) {                      // fireflies
    if (season === "dusk") for (const f of flakes) if (Math.sin(t * 2 + f.x) > 0.1) rect((f.x + Math.sin(t * 0.6 + f.v) * 16 - cx % W + W * 4) % W, (f.y + Math.cos(t * 0.5 + f.x) * 12 - cy % H + H * 4) % H, 2, 2, Math.sin(t * 2 + f.x) > 0.7 ? "#fffbe0" : GOLD);
  },
});

/** A clearing in the birches at dusk, for lessons and fights. */
function glade(t, low = 138) {
  sky(t, 0.45, 150);
  hills(low - 14, "#1d2c56", 6, 8);
  for (let i = 0; i < 9; i++) { const x = i * 31 + i * i % 7; rect(x, 30 + i % 3 * 9, 5, low, i % 2 ? "#8c95ba" : "#b4bbd8"); for (let y = 44; y < low; y += 17) rect(x + (y + i) % 3, y + i * 5 % 11, 3, 1, INK); disc(x + 2, 30 + i % 3 * 9, 17, 9, "#4e4a3c"); disc(x, 28 + i % 3 * 9, 14, 7, "#6b6340"); }
  rect(0, low, W, H - low, COLORS.dusk.land); rect(0, low, W, 1, "#6d8fc4");
  for (const f of flakes) if (f.y < low && Math.sin(t * 2 + f.x) > 0.3) rect(f.x + Math.sin(t * 0.6 + f.v) * 12, f.y, 2, 2, GOLD);
}

// ---- What goes bump. Each one is something 30 meters really does to you.
const dial = list => list[Math.floor(Math.random() * list.length)];
/** Call signs in the nine worlds start with Q, then the world, then who. No country on Earth has call signs that start with Q, so these can't be anyone's. */
const CALLS = { Q2LED: "DELLING", Q1POLE: "SVEN", Q2NE: "ENN", Q2OWL: "SIGNY", Q2SOW: "FREY", Q1COD: "ARNE", Q1DENT: "BROKK", Q1PET: "LEIF" };
const strangeCall = () => `Q${dial([1, 2])}${Array.from({ length: dial([2, 3, 3]) }, () => dial("CLRSTNDWP")).join("")}`;
Object.assign(FOES, {
  moth: { name: "MOTH", hp: 12, hits: 1, room: glade, bed: "the moss", ends: "flutters off, full of numbers.", line: "MOTH flaps out some numbers. Copy them.", intro: "A MOTH comes for the light! It eats numbers.",
    sends: (records, fair) => fair ? "599" : Array.from({ length: 3 }, () => dial("1234567890")).join(""),
    small(x, y, t) { const f = Math.abs(Math.sin(t * 9)) * 7; for (const s of [-1, 1]) { disc(x + s * (3 + f / 2), y - 1, 1 + f / 2, 5, "#c8f0c0"); disc(x + s * (2 + f / 2), y + 4, 1 + f / 3, 3, "#7fc0a0"); } rect(x - 1, y - 5, 3, 11, "#4a3a2a"); },
    draw(cx, cy, t, loud) {
      const flap = loud ? 6 + Math.sin(t * 26) * 6 : 3 + Math.sin(t * 4) * 5;
      for (const s of [-1, 1]) {
        disc(cx + s * (25 - flap / 2), cy - 8, 22 - flap / 2, 19, "#7fc0a0"); disc(cx + s * (25 - flap / 2), cy - 9, 19 - flap / 2, 16, "#c8f0c0");
        disc(cx + s * (19 - flap / 3), cy + 18, 13 - flap / 3, 16, "#7fc0a0"); disc(cx + s * (19 - flap / 3), cy + 17, 10 - flap / 3, 13, "#a6dcb4"); line(cx + s * 20, cy + 30, cx + s * 27, cy + 46, "#7fc0a0", 4);
        text(s < 0 ? "5" : "9", cx + s * (26 - flap / 2) - 8, cy - 17, "#2f6b52", 2);
        for (let i = 0; i < 9; i++) line(cx + s * (3 + i), cy - 24 - i * 1.6, cx + s * (3 + i) + 2, cy - 25 - i * 2.2, "#f3e7a0", 1);
      }
      disc(cx, cy, 6, 24, "#4a3a2a"); disc(cx, cy - 18, 8, 7, "#6b5640"); for (const s of [-1, 1]) { disc(cx + s * 4, cy - 19, 3, 3, "#ffffff"); rect(cx + s * 4 - 1, cy - 19, 2, 3, INK); }
      if (loud) rect(cx - 2, cy - 13, 5, 4, INK);
    } },
  wisp: { name: "WISP", hp: 13, hits: 1, surprise: 0.4, fade: true, room: glade, bed: "the moss", ends: "goes out like a candle.", line: "WISP fades in and out. Copy it.", intro: "A WISP drifts in. Its signal comes and goes. Hams call that QSB.",
    small(x, y, t) { pen.globalAlpha = 0.45 + 0.4 * Math.sin(t * 2.4 + x) ** 2; disc(x, y, 5, 6, "#8fe8ff"); disc(x, y - 5, 2, 4, "#8fe8ff"); disc(x, y + 1, 3, 3, "#ffffff"); pen.globalAlpha = 1; },
    draw(cx, cy, t, loud) {
      pen.globalAlpha = loud ? strength(now() - tone.begin) : 0.5 + 0.3 * Math.sin(t * 1.6);
      cy += Math.sin(t * 2) * 4 | 0;
      disc(cx, cy + 8, 25, 25, "#2f7fae"); for (let i = 0; i < 14; i++) disc(cx + Math.sin(t * 3 + i * 0.6) * (i * 0.7), cy - 6 - i * 3, 21 - i * 1.4, 4, i % 2 ? "#56b8dc" : "#2f7fae");
      disc(cx, cy + 9, 19, 19, "#8fe8ff"); disc(cx, cy + 11, 12, 13, "#dffaff");
      for (const s of [-1, 1]) { disc(cx + s * 8, cy + 6, 4, 5, INK); rect(cx + s * 8, cy + 3, 2, 2, "#ffffff"); }
      disc(cx, cy + 18, loud ? 5 : 3, loud ? 5 : 1, INK);
      pen.globalAlpha = 1;
    } },
  slim: { name: "SLIM", hp: 20, hits: 3, room: glade, bed: "the moss", song: "slim", masks: true, ends: "takes a bow.", line: "He sends a call sign. Whose is it?", intro: "SLIM, the pirate! He has a mask for every name, and every name is stolen.",
    /** Fair is a call that's in your log. Once he's losing, he tries yours. */
    sends(records, fair) { for (;;) { const name = this.stolen(fair); if (name !== this.last) return this.last = name; } },          // never the same one twice running
    stolen(fair) { return this.left <= this.hp / 2 && Math.random() < 0.35 ? wordOf("CALL") : fair ? dial(["Q2LED", "Q1POLE", "Q2NE"]) : Math.random() < 0.5 ? dial(Object.keys(CALLS)) : strangeCall(); },
    draw(cx, cy, t, loud) {
      const sway = Math.sin(t * 1.4) * 3 | 0, coat = "#26634a", dark = "#17402f";
      for (let i = 0; i < 46; i++) { const half = 9 + i * 0.36; rect(cx - half + sway * (1 - i / 46), cy + 2 + i, half * 2, 1, i % 9 === 8 ? dark : coat); }
      rect(cx - 1 + sway, cy + 6, 2, 40, dark); for (let i = 0; i < 4; i++) rect(cx + 3 + sway, cy + 12 + i * 9, 2, 2, GOLD);
      for (const s of [-1, 1]) { line(cx + s * 10 + sway, cy + 7, cx + s * 27, cy + 20 + Math.sin(t * 2 + s) * 4, coat, 5); }
      for (const [s, look] of [[-1, "SVEN"], [1, "SIGNY"]]) person(cx + s * 32 - 8, cy + 14 + Math.sin(t * 2 + s) * 4, FOLK[look]);       // the masks he isn't wearing
      if (this.face) { pen.save(); pen.translate(cx + sway - 32, cy - 50); pen.scale(4, 4); pen.beginPath(); pen.rect(0, 0, 16, 13); pen.clip(); person(0, 0, this.face); pen.restore(); return; }
      cx += sway;
      rect(cx - 9, cy - 34, 18, 36, "#e8c4a4"); rect(cx - 9, cy - 34, 4, 36, "#c99c7c"); rect(cx - 6, cy + 2, 12, 3, "#e8c4a4"); rect(cx - 3, cy + 5, 6, 2, "#e8c4a4");
      rect(cx - 19, cy - 37, 38, 4, INK); rect(cx - 11, cy - 54, 22, 18, dark); rect(cx - 11, cy - 41, 22, 3, GOLD); line(cx + 8, cy - 44, cx + 21, cy - 62, "#c8f0c0", 3);
      for (const s of [-1, 1]) { rect(cx + s * 5 - 2, cy - 23, 5, 4, "#ffffff"); rect(cx + s * 5 + (s > 0 ? 0 : -1), cy - 23, 2, 4, "#2f8a6a"); line(cx + s * 2, cy - 27, cx + s * 8, cy - 30, "#7a3a1a", 2); }
      line(cx, cy - 20, cx + 3, cy - 12, "#c99c7c", 2);
      if (loud) rect(cx - 6, cy - 8, 12, 6, "#5a1026"); else { rect(cx - 7, cy - 6, 14, 2, "#8a3a3a"); rect(cx + 6, cy - 8, 2, 2, "#8a3a3a"); }
      for (let i = -1; i < 2; i++) rect(cx + i * 5, cy - 9, 1, 8, "#a86a5a");                    // old stitches
    } },
});
