// Svartalfheim, home of the dwarf smiths, on 80 meters, where it's always night. The map, who lives there, and what goes wrong in it.
// ^ rock  T crystal  . floor  , pebbles  : path  ~ water  = EITRI's bridge  R house  H wall  D door  L lamp  M mast  F fire  A anvil  S shelf  C table  B radios, in heaps  Y the tree's roots
const SVARTALFHEIM = `
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
^^^^^^^^^^^^^.......^^^^^^^^^^^^^^^^^^^^^^^^
^^.......^^^.T....,..^^^^^^^^.............^^
^.T.YYYY..^^....M...T^^^^^^^.TRRR.L..RRR.T.^
^...YYYY.T^^...,:.L..^^^^^^^..RRR..,.RRR...^
^.,..:....^^^T..:..T^^^^^^^^..HDH....HDH...^
^..,.:.e..^^^^^^1^^^^^^^^^^^.....t..L.....T^
^..L.:..F.^^^^^^:^^^^^^^^^^^...::::::::..,.^
^.T..:....^^....:....^^^^^^^......:........^
^^.T.:..,^^..T.n:..L..^^^^^^..FiA.:..SSSSLT^
^^^^^:^^^^^..L..:.,...^^^^^^......:........^
^^^^^:^^^^^.w.,.:...a.^^^^^^.T.,..:.,....T.^
^^^^^:::::::::::::::::o::1:::::::::...,...^^
^^^^^^k^^^^..v..:.....^^^^^^^^^^^^:^^^^^^^^^
^^^^^^:^^^^...,.:,.r..^^~~~~~~~~~~=~~~~~~~~~
^^^^^^:^^^^.T..u:.L...^^~~~~~~~~~~=~~~~~~~~~
^^^^^^:^^^^^........T^^^^^^^^^^^^^:^^^^^^^^^
^^....:....^^^^^^^^^^^^^^^^^^.....:.......^^
^.BB..:..BB.^^........^^^^^^...L..:,.....T.^
^.B...:.L.B.^.T,...,.T.^^^^^....,.:.xCCCy..^
^..L..:.....^..L....,L.^^^^^......:......LT^
^.....::::::q:::::::::::2:d:::::::::::z..,.^
^B....:..B..^.,.~p~~...^^^^^.T.............^
^BB..f...BB.^..~~~~~~..^^^^^^.T..,..L...T.^^
^.B....,..B.^T.~~~~~~.T^^^^^^^^^^^^^^^^^^^^^
^.B......BB.^..~~~~~~..^^^^^^^^^^^^^^^^^^^^^
^.BB....BB..^...~~~~...^^^^^^^^^^^^^^^^^^^^^
^..BBB.BB...^^T......T^^^^^^^^^^^^^^^^^^^^^^
^^.........^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^`;

Object.assign(COLORS, {
  gloom: { land: "#5d5672", spot: "#4e4762", path: "#968aa2", dirt: "#7f748c", leaf: "#4a9ab8", deep: "#2f6684", cap: "#6a6386", sand: "#968aa2", grain: "#7f748c", roof: "#746c8c", thatch: "#8f87a8", crystal: true, bloom: ["#8a82a4", "#7a7294", "#a29abc"], rock: ["#3a3450", "#2a253c", "#4c4566", "#423b5a", "#1b1729"] },
  starlit: { land: "#6f7a92", spot: "#5e6880", path: "#d6c49a", dirt: "#b8a478", leaf: "#6fe0e8", deep: "#3f9cc0", cap: "#8a92b8", sand: "#d6c49a", grain: "#b8a478", roof: "#8f88b0", thatch: "#b4acd4", crystal: true, bloom: ["#8ff0d8", "#ffd75e", "#c8b0ff"], rock: ["#4f5478", "#3a3e5e", "#676d96", "#5a5f86", "#262a44"] },
});

/** One old radio: a case, a round dial and two knobs. */
function radio(x, y, wide, tall, color, lit = false) {
  rect(x, y, wide, tall, INK); rect(x + 1, y + 1, wide - 2, tall - 2, color); rect(x + 1, y + 1, wide - 2, 1, "#ffffff44");
  const r = Math.max(1, Math.floor(tall / 2) - 2); disc(x + r + 3, y + Math.floor(tall / 2), r, r, lit ? "#fff0a8" : "#c9c3b0"); rect(x + r + 3, y + Math.floor(tall / 2) - r + 1, 1, r, INK);
  for (const at of [5, 2]) if (wide > 10) rect(x + wide - at - 1, y + tall - 4, 2, 2, INK);
  if (wide > 14) rect(x + wide - 7, y + 3, 5, 1, INK);
}
const CASES = ["#7a5a3a", "#5a6f7a", "#6a7a54", "#8a5a5a", "#5f5a86", "#94824e"];
/** A heap of them, w wide and h tall, standing on y. */
function heap(x, y, w, h, seed, t = 0) {
  const r = dice(seed * 7919 + 13);
  for (let top = 0; top < h;) { const tall = 6 + (r() * 3 | 0); for (let at = r() * -4; at < w - 5;) { const wide = 10 + (r() * 9 | 0); radio(x + at, y - top - tall, Math.min(wide, w - at + 3), tall, CASES[r() * 6 | 0], Math.sin(t * 0.7 + at + top * 3) > 0.93); at += wide + 1; } top += tall; }
}

/** The four who hold up the sky, or the roof, whichever comes first. */
const BROTHERS = {
  NORDRI: { layers: ["beard", "horns"], b: "#e6ebf6", h: "#e6ebf6", c: "#4f7fb5", d: "#365a86" },
  SUDRI: { layers: ["beard", "horns"], b: "#d2622a", h: "#d2622a", c: "#b5503a", d: "#803626" },
  VESTRI: { layers: ["beard", "horns"], b: "#8a6a4a", h: "#8a6a4a", c: "#5a8a5a", d: "#3f653f" },
  AUSTRI: { layers: ["beard", "horns"], b: "#f0c95a", h: "#f0c95a", c: "#7a5ac0", d: "#553c92" },
};
for (const [name, look] of Object.entries(BROTHERS)) FOLK[name] = { speaks: true, beast(x, y, t) {
  person(x, y, look);
  if (!reached("stars")) for (const at of [0, 13]) { rect(x + at - 1, y - 5, 5, 18, INK); rect(x + at, y - 2, 3, 14, look.c); rect(x + at, y - 5, 3, 3, INKS.s); }          // both arms up
} };
/** The dwarf under the scales, and the lady with the hair. */
const FAFNIR = { layers: ["beard", "bald"], b: "#c9ced8", h: "#c9ced8", c: "#7a8a5a", d: "#5a6840" };
const SIF = { layers: ["hair", "braids"], h: "#ffd75e", c: "#3f8a86", d: "#2a625f", s: "#f4dcc8" };
Object.assign(FOLK, {
  ALVIS: { layers: ["beard", "hat"], b: "#a9a6ba", h: "#8b889e", c: "#8b889e", d: "#6e6b82", s: "#b9b6c8", y: "#77748a", e: "#6e6b82" },          // he's stone
  THRAIN: { layers: ["beard", "hood"], b: "#b98a5a", c: "#8a6f9a", d: "#665072" },
  EITRI: { layers: ["beard", "bald"], b: "#c9622a", h: "#c9622a", c: "#6b4a30", d: "#4a3220" },
  GLOIN: { layers: ["beard", "hat"], b: "#dfe3ea", h: "#a8405c", c: "#a8405c", d: "#7a2c46" },
  OIN: { layers: ["beard", "hat"], b: "#dfe3ea", h: "#3d7a78", c: "#3d7a78", d: "#2a5756" },
  DORI: { layers: ["beard", "hair"], b: "#6a4a2a", h: "#6a4a2a", c: "#a8405c", d: "#3d7a78" },
  SIF: { speaks: true, beast(x, y, t) {
    pen.globalAlpha = 0.16 + Math.sin(t * 2) * 0.03; disc(x + 8, y + 8, 20, 17, GOLD); pen.globalAlpha = 1;
    for (let i = 0; i < 26; i++) rect(x + 8 + Math.cos(i * 0.36 + 0.8) * 13, y + 14 + Math.sin(i * 0.36 + 0.8) * 4, 3, 2, i % 3 ? "#ffd75e" : "#e0b030");          // down to the floor, and round twice
    person(x, y, SIF); for (const at of [1, 13]) rect(x + at, y + 7, 2, 9, "#ffd75e");
  } },
  REGIN: { layers: ["beard", "hood"], b: "#4a4a5a", c: "#5a5f7a", d: "#40445a" },
  /** A dwarf who's sometimes a pike. */
  ANDVARI: { beast(x, y, t) {
    const up = Math.round(Math.sin(t * 1.6) * 1.5);
    y += up; disc(x + 8, y + 7, 6, 7, INK); disc(x + 8, y + 7, 5, 6, "#6f9a5a"); for (const [dx, dy] of [[5, 4], [10, 3], [8, 9], [12, 8]]) rect(x + dx, y + dy, 2, 1, "#4a7040");
    rect(x + 7, y - 2, 3, 3, "#4a7040"); for (const s of [3, 10]) { rect(x + s, y + 4, 3, 3, GOLD); rect(x + s + 1, y + 5, 1, 1, INK); } rect(x + 4, y + 9, 9, 2, "#3a5a30"); for (let i = 0; i < 5; i++) rect(x + 4 + i * 2, y + 11, 1, 3 - Math.abs(i - 2), "#eef1f6");
    rect(x, y + 13 - up, 16, 3, "#1f4a8c"); rect(x + 1 + up, y + 13 - up, 6, 1, "#8fb6e8"); rect(x + 9 - up, y + 14 - up, 5, 1, "#8fb6e8");
  } },
  /** Somebody's been stacking radios in the tunnel. */
  PILE: { beast(x, y) { heap(x - 1, y + 16, 18, 28, 5); } },
  /** He's a dragon until he lets go of things. */
  FAFNIR: { beast(x, y, t) {
    if (reached("shaft")) { radio(x + 14, y + 8, 12, 8, CASES[0], true); return person(x, y, FAFNIR); }
    const breath = Math.sin(t * 1.2) > 0 ? 1 : 0, g = "#4f8a5a", d = "#2f5c40", l = "#8fc48a";
    heap(x - 26, y + 18, 70, 14, 21, t);
    for (let i = 0; i < 13; i++) { const a = i / 12, px = x + 38 - a * 52, py = y + 3 + Math.sin(a * 6.5) * 5 - breath; disc(px, py, 7 - Math.abs(a - 0.5) * 6, 6 - Math.abs(a - 0.5) * 5 | 0, INK); disc(px, py, 6 - Math.abs(a - 0.5) * 6, 5 - Math.abs(a - 0.5) * 5 | 0, i % 2 ? g : d); }
    disc(x - 12, y + 3 - breath, 9, 6, INK); disc(x - 12, y + 3 - breath, 8, 5, g); disc(x - 18, y + 5 - breath, 5, 3, l); rect(x - 14, y - breath, 4, 2, GOLD); rect(x - 12, y - breath, 1, 2, INK); rect(x - 21, y + 4 - breath, 1, 1, INK); for (const at of [-8, -4]) line(x + at, y - 2 - breath, x + at + 4, y - 8 - breath, "#c9c3b0", 1);
  } },
});

chart("svartalfheim", SVARTALFHEIM, {
  room: cavern,
  under: { 1: ":", 2: ":", o: ":", d: ":", q: ":", k: ":", z: ":", p: "~" }, floor: { S: ".", C: ".", B: "." },
  song: () => reached("stars") ? "thaw" : "svartalfheim",
  gate: { x: 5, y: 4 }, heart: [16, 3], season: () => reached("stars") ? "starlit" : "gloom", next: "starlit", bridge: () => reached("eleven"),
  foes: { 1: { kind: "birdie", awake: () => reached("forge") }, 2: { kind: "loop", awake: () => reached("pike") } },
  /** Iron plates on chains. EITRI winds them out when he's in a good mood. */
  span(x, y, t, open) {
    for (const at of [1, 13]) for (let i = 0; i < 4; i++) rect(x + at, y + i * 4, 2, 3, "#8d95a8");
    if (open) for (let i = 0; i < 2; i++) { rect(x + 1, y + i * 8, 14, 7, "#39415f"); rect(x + 1, y + i * 8, 14, 1, "#97a2c2"); for (const at of [3, 12]) rect(x + at, y + 3 + i * 8, 1, 1, "#c9ced8"); }
  },
  props: {
    ...PROPS,
    R(x, y, c) {                                    // a front door, cut into the rock
      rect(x + 1, y + 6, 46, 42, INK); rect(x + 2, y + 7, 44, 41, c.roof); rect(x + 2, y + 7, 44, 3, c.thatch); for (const at of [3, 14, 31, 42]) { rect(x + at, y + 11, 4, 37, c.thatch); rect(x + at + 3, y + 11, 1, 37, INK); }
      disc(x + 24, y + 8, 13, 7, INK); disc(x + 24, y + 8, 12, 6, c.roof); rect(x + 20, y + 5, 9, 3, c.thatch); rect(x + 23, y + 3, 3, 7, c.thatch);
      disc(x + 24, y + 37, 8, 9, INK); rect(x + 16, y + 38, 17, 10, INK); disc(x + 24, y + 38, 6, 8, "#8a5a34"); rect(x + 18, y + 39, 13, 9, "#8a5a34"); rect(x + 24, y + 32, 1, 16, "#5a3a24"); rect(x + 28, y + 40, 2, 2, GOLD);
      for (const at of [8, 36]) { rect(x + at, y + 22, 5, 7, INK); rect(x + at + 1, y + 23, 3, 5, GOLD); }
    },
    L(x, y, c, t) { lantern(x, y, true, t); },
    M(x, y, c, t) {
      if (!reached("stars")) { rect(x + 6, y + 2, 5, 12, "#6b4a30"); rect(x + 6, y + 2, 2, 12, "#93694a"); rect(x + 3, y + 13, 11, 3, "#4d567a"); disc(x + 8, y, 3, 2, "#93694a"); return line(x - 9, y + 13, x + 22, y + 10, "#93694a", 3); }          // the rest of it is lying on the floor
      for (const [dx, dy] of [[-17, -7], [33, -7], [-17, 25], [49, 9]]) line(x + 8, y - 34, x + dx, y + dy, "#c9ced8");          // each brother has the end of one
      rect(x + 7, y - 46, 3, 60, "#8a5a34"); rect(x + 7, y - 46, 1, 60, "#b98552"); rect(x + 3, y + 13, 11, 3, "#4d567a");
      for (const s of [-1, 1]) for (let i = 0; i < 26; i++) rect(x + 8 + s * i, y - 44 + i * i / 30, 1, 1, Math.sin(t * 3 + i * 0.5) > 0.6 ? "#fffbe0" : GOLD);
    },
    S(x, y) { rect(x, y + 1, 16, 15, "#4a3220"); rect(x, y + 1, 16, 1, "#93694a"); rect(x, y + 8, 16, 1, "#93694a"); const n = Math.round((x + world.camera().cx) / TILE); if (!reached("eleven") || n % 2) { radio(x + 1, y - 5, 14, 7, CASES[n % 6]); radio(x + 1, y + 2, 13, 7, CASES[(n + 2) % 6]); } },
    C(x, y) { rect(x, y + 3, 16, 12, "#4a3220"); rect(x, y + 3, 16, 4, "#93694a"); rect(x, y + 8, 16, 1, "#2c1c10"); rect(x + 3, y + 2, 8, 4, PAPER); line(x + 4, y + 4, x + 9, y + 3, "#c23a3a"); },          // a drawing of an antenna. Everybody's corrected it
    B(x, y, c, t) {
      if (!reached("shaft")) return heap(x, y + 16, 16, 20, Math.round((x + world.camera().cx) / TILE) * 31 + Math.round((y + world.camera().cy) / TILE), t);
      rect(x + 2, y + 6, 12, 9, INK); rect(x + 3, y + 7, 10, 7, "#8a5a34"); rect(x + 3, y + 9, 10, 1, "#5a3a24"); rect(x + 4, y + 7, 8, 1, "#3a2618");          // an empty crate
    },
  },
  folk() {
    const up = reached("stars"), free = reached("shaft"), talked = reached("hoard");
    return [
      { name: "ELMER", ...(free ? { x: 18, y: 5 } : reached("hoard") ? { x: 8, y: 20 } : spot("e")) },
      ...(up ? [["NORDRI", 14, 2], ["SUDRI", 18, 2], ["VESTRI", 14, 4], ["AUSTRI", 19, 3]] : [["NORDRI", spot("n")], ["SUDRI", spot("u")], ["VESTRI", spot("w")], ["AUSTRI", spot("a")]].map(([name, { x, y }]) => [name, x, y])).map(([name, x, y]) => ({ name, x, y })),
      { name: "THRAIN", ...(reached("forge") ? spot("t") : spot("o")) }, { name: "ALVIS", ...spot("v") }, { name: "EITRI", ...spot("i") },
      { name: "GLOIN", ...spot("x") }, { name: "OIN", ...spot("y") }, { name: "SIF", ...spot("z") }, { name: "DORI", ...(reached("pike") ? { x: 35, y: 20 } : spot("d")) },
      { name: "ANDVARI", ...spot("p") }, { name: "REGIN", ...(free ? { x: 7, y: 23 } : talked ? spot("q", 1, -1) : spot("q")) }, { name: "FAFNIR", ...spot("f") },
      ...(free ? [] : [{ name: "PILE", ...spot("k") }]), { name: "RATATOSKR", ...spot("r") },
    ];
  },
  extras(add, cx, cy, t, season) {                  // the other end of the tree: roots, coming down through the roof
    add(4, () => {
      const x = 6 * TILE - cx, y = 5 * TILE - cy, r = dice(41);
      for (let i = 0; i < 13; i++) { let at = x + (i - 6) * 3, wide = 7 - Math.abs(i - 6) * 0.7; const lean = (i - 6) * 0.42 + r() - 0.5; for (let n = 0; n < 78; n += 2) { rect(at - wide / 2, y - 78 + n, wide, 2, i % 3 ? "#5b3d28" : "#7d583c"); at += lean * n / 78; wide = Math.max(1, wide - 0.06); } }
      for (let n = 0; n < 5; n++) if (Math.sin(t * 2 - n) > 0.3) rect(x - 1 + Math.sin(n * 2) * 5, y - 66 + n * 13, 3, 3, GOLD);          // she's humming
    });
  },
  weather(t, cx, cy, season) {
    if (season === "starlit") for (const f of flakes) { if (Math.sin(t * 1.5 + f.x) > 0) rect((f.x - cx % W + W * 4) % W, (f.y - cy % H + H * 4) % H, 1 + f.v % 2, 1 + f.v % 2, ["#8ff0d8", "#ffffff", GOLD][f.v % 3]); }          // glow-worms
    else for (const f of flakes) if (f.v > 28) rect((f.x - cx % W + W * 4) % W, (f.y + t * 90 - cy + H * 40) % H, 1, 3, "#8fb6e8");          // drips
  },
  /** It's dark down here. You see best near a lamp, or near your own. */
  shade(cx, cy, t, season) {
    if (season !== "gloom") return;
    const { fx, fy } = world.camera(), flicker = Math.sin(t * 9) + Math.sin(t * 13), lights = [[fx * TILE - cx + 8, fy * TILE - cy + 6, 70]];
    for (let y = Math.max(0, Math.floor(cy / TILE) - 3); y < Math.min(ROWS, (cy + H) / TILE + 3); y++) for (let x = Math.max(0, Math.floor(cx / TILE) - 3); x < Math.min(COLS, (cx + W) / TILE + 3); x++) if ("LF".includes(MAP[y][x])) lights.push([x * TILE - cx + 8, y * TILE - cy + 2, (MAP[y][x] === "F" ? 54 : 44) + flicker]);
    pen.globalAlpha = 0.3;
    for (const reach of [1, 0.72]) for (let y = 0; y < H; y += 2) {           // two layers of dark, each with a hole round every light
      const lit = [];
      for (const [lx, ly, r] of lights) { const dy = y - ly, half = (r * reach) ** 2 - dy * dy; if (half > 0) { const w = Math.sqrt(half); lit.push([lx - w, lx + w]); } }
      let at = 0;
      for (const [from, to] of lit.sort((a, b) => a[0] - b[0])) { if (from > at) rect(at, y, Math.min(W, from) - at, 2, "#05060f"); at = Math.max(at, Math.round(to)); if (at >= W) break; }
      if (at < W) rect(at, y, W - at, 2, "#05060f");
    }
    pen.globalAlpha = 1;
  },
});

/** A smithy under the ground, for lessons and fights. */
function cavern(t, low = 138) {
  ["#171326", "#1c1830", "#221d3a", "#292344", "#312a50", "#3a325c"].forEach((color, i) => rect(0, i * low / 6, W, low / 6 + 1, color));
  const r = dice(99);
  for (let i = 0; i < 15; i++) { const x = i * 18 + r() * 9, long = 12 + r() * 30; for (let n = 0; n < long; n++) rect(x - (1 - n / long) * 6, n, (1 - n / long) * 12, 1, i % 2 ? "#0f0c1c" : "#14101f"); }          // rock, hanging down
  for (const [x, size] of [[14, 22], [30, 15], [236, 24], [220, 14]]) for (let n = 0; n < size; n++) { const wide = Math.min(n * 0.7, 6) + 1; rect(x - wide / 2, low - size + n, wide, 1, "#4a9ab8"); rect(x - wide / 2, low - size + n, 1, 1, "#d8f6ff"); }
  const glow = 0.12 + (Math.sin(t * 7) + Math.sin(t * 11)) * 0.015;
  pen.globalAlpha = glow; for (const s of [40, 28, 17]) disc(58, low - 12, s, s * 0.8 | 0, "#ff7a3a"); pen.globalAlpha = 1;
  rect(42, low - 26, 32, 26, "#120e1c"); disc(58, low - 26, 16, 9, "#120e1c"); disc(58, low - 13, 11, 10, "#7a2a1a"); disc(58, low - 9, 9, 7 + (Math.sin(t * 8) > 0), "#e2552a"); disc(58, low - 6, 6, 4, "#ffd78a");
  rect(178, low - 40, 44, 3, "#6b4a30"); rect(178, low - 20, 44, 3, "#6b4a30"); for (const [x, y, w, c, on] of [[180, 50, 18, 0, 1], [200, 49, 20, 1, 0], [181, 30, 21, 4, 0], [204, 30, 16, 5, 1]]) radio(x, low - y, w, 10, CASES[c], on && Math.sin(t + x) > -0.6);
  rect(0, low, W, H - low, "#4a425e"); rect(0, low, W, 1, "#6d6488"); for (let i = 0; i < 40; i++) rect((i * 47) % W, low + 4 + i * 13 % 90, 5, 1, "#3c354e");
}

// ---- Where dwarves live, what they've got, and what it's plugged into. Every letter here has been taught by the end of the fourth lesson.
const PLACES = ["FORGE", "WELL", "CLIFF", "INN", "ATTIC", "CELLAR", "TOWER", "SHED", "ISLE", "COAST", "HILL", "NORTH", "CAVE", "GARAGE", "PORCH", "RIDGE", "VALLEY", "LODGE", "RIVER"];
const SETS = ["OLD", "NEW", "TINY", "HOT", "HEATER", "SPARE", "GREEN", "HEAVY", "FIRST", "LAST", "RED", "TOASTER", "WOODEN", "RENTED", "CHEAP", "COSTLY", "SHINY"];
const WIRES = ["WIRE", "DIPOLE", "LOOP", "YAGI", "WHIP", "FENCE", "LADDER", "NAIL", "TREE", "SPOON", "STRING", "FLAG", "ROOF", "TOWER"];
const DWARVES = ["NORI", "ORI", "DAIN", "NAIN", "THROR", "FILI", "NAR", "LONI", "VILI", "HANNAR", "AI", "LIT", "VIT", "NIDI", "FRAR"];
const deepCall = () => `Q4${Array.from({ length: dial([2, 3]) }, () => dial("CLRSTNDWPFXYHIGAV")).join("")}`;

Object.assign(FOES, {
  birdie: { name: "BIRDIE", hp: 14, hits: 1, room: cavern, bed: "a coal bucket", ends: "tucks its head under its wing.", line: "It whistles right over the top! Copy the LOW one.", intro: "A BIRDIE! It's a whistle your own radio makes. Nobody can find it, and nobody can make it stop.",
    noise: () => ({ words: Array.from({ length: 16 }, () => dial("EISH5")).join(""), pitch: 2.3 }),
    sends(records, fair) { return barter(this, records, fair, 0.5, ["CHEEP", "TWEET", "PERCH", "ECHO", "NEST", "SEED", "HOOT", "HERON", "CROW", "OWL", "HEN", "SHELL", "FLEW"]); },
    small(x, y, t) { const hop = Math.abs(Math.sin(t * 5)) * 3 | 0; y -= hop; disc(x, y, 6, 6, INK); disc(x, y, 5, 5, "#ffe14a"); disc(x + 3, y + 1, 3, 3, "#e0b52a"); rect(x - 8, y - 1, 4, 2, "#b5652a"); rect(x - 3, y - 3, 2, 2, INK); rect(x - 2, y + 6, 1, 3 + hop, "#b5652a"); rect(x + 1, y + 6, 1, 3 + hop, "#b5652a"); },
    draw(cx, cy, t, loud) {
      const swing = Math.sin(t * 1.8) * 4, y = "#ffe14a", d = "#d9a82a", l = "#fff5a8", beak = "#b5652a";
      line(cx, 0, cx + swing, cy - 52, "#8d95a8", 2); cx += swing;
      disc(cx, cy - 50, 5, 4, "#c9ced8"); for (let i = -4; i <= 4; i++) { const x = i / 4 * 46; for (let n = 0; n < 96; n += 2) { const bow = Math.min(1, Math.sqrt(1 - ((Math.max(0, 40 - n)) / 41) ** 2)); if (i % 2) rect(cx + x * bow, cy - 46 + n, 1, 2, "#5a6289"); } }
      for (let i = 0; i < 5; i++) line(cx + 14 + i * 2, cy + 20, cx + 38, cy + 26 + i * 4, i % 2 ? d : y, 3);
      disc(cx + 2, cy + 12, 25, 23, INK); disc(cx + 2, cy + 12, 24, 22, y); disc(cx - 3, cy + 18, 16, 14, l); disc(cx + 13, cy + 12 + (loud ? Math.sin(t * 40) * 3 : 0), 12, 10, d); for (let i = 0; i < 3; i++) line(cx + 8 + i * 5, cy + 10, cx + 12 + i * 5, cy + 18, y, 1);
      disc(cx - 8, cy - 16, 19, 17, INK); disc(cx - 8, cy - 16, 18, 16, y); disc(cx - 12, cy - 22, 10, 7, l); for (let i = 0; i < 4; i++) line(cx - 8, cy - 31, cx - 14 + i * 5, cy - 41 + Math.abs(i - 1.5) * 3, d, 2);
      for (const s of [-1, 1]) { disc(cx - 9 + s * 9, cy - 18, 4, 5, "#ffffff"); disc(cx - 10 + s * 9, cy - 17, 2, 3, INK); }
      if (loud) { for (let n = 0; n < 10; n++) { rect(cx - 22 - n * 1.4, cy - 14 - n * 0.7, 9, 1, beak); rect(cx - 22 - n * 1.2, cy - 4 + n * 0.5, 9, 1, beak); } disc(cx - 19, cy - 8, 6, 4, "#7a1a2a"); }
      else for (let n = 0; n < 9; n++) rect(cx - 21 - n, cy - 14 + n / 2, 8, 11 - n, beak);
      for (const s of [-8, 8]) { rect(cx + s, cy + 34, 3, 9, beak); rect(cx + s - 4, cy + 42, 11, 3, beak); }
      rect(cx - 48, cy + 45, 97, 4, "#8d95a8"); for (const i of [-3, -1, 1, 3]) rect(cx + i / 4 * 46 + (i > 0 ? 8 : -8), cy - 8, 1, 54, "#c9ced8");
      if (loud) for (let i = 0; i < 4; i++) { const k = (t * 1.4 + i / 4) % 1; rect(cx - 44 - k * 40, cy - 14 - Math.sin(k * 7 + i) * 12 - i * 4, 3, 3, l); rect(cx - 42 - k * 40, cy - 22 - Math.sin(k * 7 + i) * 12 - i * 4, 1, 9, l); }
    } },
  loop: { name: "GROUND LOOP", hp: 15, hits: 1, room: cavern, bed: "a coal bucket", ends: "lets go of its own tail, and the humming stops.", line: "It hums. Copy the word on top of the hum.", intro: "A GROUND LOOP! It lives in the ground. It's in a loop. It hums.",
    noise: () => ({ words: "TTTTTTTTTTTT", pitch: 0.4, volume: 0.2 }),
    sends(records, fair) { return barter(this, records, fair, 0.5, ["LOOP", "RING", "ROD", "EARTH", "WIRE", "CIRCLE", "AGAIN", "ROOTS", "DIRT", "RADIAL", "SPIRAL", "COIL", "SIXTY", "DRAIN", "HOLE"]); },
    small(x, y, t) { for (let i = 0; i < 10; i++) { const a = t * 3 + i * 0.6; disc(x + Math.cos(a) * 7, y + 2 + Math.sin(a) * 4, 3, 2, i === 9 ? "#e8a08a" : i % 2 ? "#b5705a" : "#94543f"); } },
    draw(cx, cy, t, loud) {
      const spin = t * (loud ? 2.6 : 0.8), at = a => [cx + Math.cos(a) * 42, cy + 4 + Math.sin(a) * 30], hum = loud ? Math.sin(t * 50) * 2 : 0;
      disc(cx, cy + 42, 52, 9, "#2b2540");
      for (let i = 0; i < 46; i++) { const a = spin + i / 46 * 5.75, [x, y] = at(a), fat = 9 + Math.sin(i / 46 * Math.PI) * 3 - (i < 6 ? (6 - i) * 1.2 : 0); disc(x + hum, y, fat + 1, fat, INK); }
      for (let i = 0; i < 46; i++) { const a = spin + i / 46 * 5.75, [x, y] = at(a), fat = 9 + Math.sin(i / 46 * Math.PI) * 3 - (i < 6 ? (6 - i) * 1.2 : 0); disc(x + hum, y, fat, fat - 1, i % 4 === 0 ? "#8a4a3a" : i > 26 && i < 32 ? "#e0a08a" : "#c27a62"); disc(x + hum - 2, y - 3, fat / 2, 2, i % 4 === 0 ? "#a8604c" : "#dc9a80"); }
      const [hx, hy] = at(spin + 5.85);
      disc(hx + hum, hy, 15, 13, INK); disc(hx + hum, hy, 14, 12, "#d08a70"); for (const s of [-1, 1]) { disc(hx + s * 6 + hum, hy - 5, 4, 4, "#ffffff"); disc(hx + s * 6 + hum, hy - 4, 2, 2, INK); } if (loud) disc(hx + hum, hy + 6, 7, 4, "#5a1a2a"); else rect(hx - 6 + hum, hy + 5, 13, 3, "#5a1a2a");
      for (let x = -30; x <= 30; x++) rect(cx + x, cy + 4 + Math.sin(x * 0.42 + t * 12) * (loud ? 11 : 4), 1, 2, loud ? "#ffe08a" : "#6d6488");          // sixty times a second, for ever
    } },
  fafnir: { name: "FAFNIR", hp: 34, hits: 4, hoards: true, deep: true, room: cavern, bed: "a heap of packing straw", song: "fafnir", ends: "opens his claws, one at a time, and lets go.", line: "\"MINE!\" Copy it.", intro: "FAFNIR! He started with one radio. It got out of hand. The more he holds, the harder he hits.",
    sends(records, fair) { return barter(this, records, fair, 0.45, ["HOARD", "HEAP", "SHELF", "GARAGE", "ATTIC", "CLOSET", "CELLAR", "SHED", "CRATES", "SPARES", "DEALS", "NEVER", "SCALES", "GREED", "STASH", "TROVE", "EVERY"]); },
    draw(cx, cy, t, loud) {
      const g = "#4f8a5a", d = "#2f5c40", l = "#9fd08a", horn = "#d8d0b8", breath = Math.sin(t * 1.3) * 2;
      heap(cx - 92, cy + 56, 184, 22, 3, t);
      for (let i = 0; i < 40; i++) { const a = i / 39, x = cx + 78 - a * 118 + Math.sin(a * 9) * 6, y = cy + 32 - Math.sin(a * 3.1) * 14 + Math.cos(a * 11) * 6, r = 5 + Math.sin(a * 3.14) * 13; disc(x, y, r + 1, r * 0.8 + 1 | 0, INK); disc(x, y, r, r * 0.8 | 0, i % 3 ? g : d); if (i % 3 === 0) { line(x, y - r * 0.8, x + 4, y - r * 0.8 - 7, horn, 2); } if (i % 5 === 2) { rect(x - 3, y + 1, 9, 6, PAPER); rect(x - 1, y + 3, 5, 1, "#c23a3a"); } }          // price tags
      for (const s of [-1, 1]) { const x = cx - 12 + s * 34; disc(x, cy + 42, 11, 7, INK); disc(x, cy + 41, 10, 6, g); for (let i = -1; i < 2; i++) rect(x + i * 6 - 1, cy + 44, 3, 7, horn); }
      cx -= 10; cy += breath;
      for (const s of [-1, 1]) for (let i = 0; i < 22; i++) disc(cx + s * (13 + i * 0.9), cy - 34 - i * 0.9 + i * i / 60, 4 - i / 7 | 0, 3 - i / 9 | 0, i % 4 ? horn : "#a89e80");
      disc(cx, cy - 18, 29, 21, INK); disc(cx, cy - 18, 28, 20, g); disc(cx, cy - 27, 18, 8, "#6aa56f"); for (const [dx, dy] of [[-15, -8], [15, -8], [-21, -16], [21, -16], [0, -33]]) disc(cx + dx, cy + dy, 3, 2, d);
      for (const s of [-1, 1]) { disc(cx + s * 13, cy - 21, 8, 7, "#c9ced8"); disc(cx + s * 13, cy - 21, 7, 6, GOLD); rect(cx + s * 13 - 1, cy - 26, 3, 11, INK); line(cx + s * 5, cy - 31, cx + s * 21, cy - 29 - (loud ? 3 : 0), d, 3); } rect(cx - 5, cy - 22, 11, 2, "#c9ced8");          // reading glasses
      const open = loud ? 15 : 3;
      disc(cx, cy + 3, 23, 10, INK); disc(cx, cy + 2, 22, 9, l); for (const s of [-1, 1]) { disc(cx + s * 7, cy - 3, 3, 2, d); if (!loud) for (let n = 0; n < 6; n++) { const k = (t * 0.5 + n / 6) % 1; pen.globalAlpha = 0.5 * (1 - k); disc(cx + s * (9 + k * 14), cy - 6 - k * 26, 2 + k * 4 | 0, 1 + k * 3 | 0, "#b9c4dc"); pen.globalAlpha = 1; } }
      rect(cx - 17, cy + 7, 35, open, "#5a1026"); for (let i = 0; i < 6; i++) { rect(cx - 16 + i * 6, cy + 7, 3, 5, "#ffffff"); if (loud) rect(cx - 13 + i * 6, cy + 17, 3, 5, "#ffffff"); } disc(cx, cy + 9 + open, 18, 4, l);
    } },
});
