// The worlds: walking around, and Midgard, the first one. The others are in alfheim.js, vanaheim.js and svartalfheim.js.
// ^ rock  T pine  . snow  , tuft  : path  ~ water  = the Bifrost  s sand  R roof  H wall  D door  M mast  F fire  A anvil  Y Yagidrasil
// Small letters are people and 1 2 are foes; each world's folk() and foes say who.
const MIDGARD = `
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^^^^^^^^^^^^^^^^^^^^^^
^^^TTTT^^^TTTTTTT^^^TTTTT^^^^~~~~^^^TTTT^^^^^^^TTTTT^^^^
^TTT..TTTTT.....TTTTT...TTT^^~~~~^^TT..TTTT^^TTT...TTT^^
^TT.,....T........T..,..TT^^^~~~~^^T....,.TTTT..,....TT^
^T..RRR.....RRR.........TTT^^~~~~^T..,................T^
^T..RRR..,..RRR....,....TT^^^~~~~^T.................,.TT
^T..HDH..v..HDH.o.......TT^^^~~~~^TT.......YYYY.......TT
^T...:...:...:..........TTT^^~~~~^T...,....YYYY...,...TT
^TT..:...:...:....,......TT^^~~~~^T.........::........TT
^T...:::::::::...........TT^^~~~~^TT........::...,....TT
^T..,....:......RRR......TT^^~~~~^T..,......::........TT
^T.......:......RRR.,....TT^^~~~~^T.........::.......TTT
^TT......:......HDHA.....TT^^~~~~^TT........::...,...TTT
^T.....M.:...,...:.b......TT.~~~~...........::........TT
^T....e..::::::::::::::::1::h====:::::::::::::........TT
^T.....F......n.......,..TT^.~~~~....,......::.......TTT
^TT..@....,.....g........TT^^~~~~^TT........::...,..TTTT
^T...........i.....,.....TT^^~~~~^TTTT......::.....TTTTT
^TT...,..T......TT......TTT^^~~~~^^TTTTTTTTTqTTTTTTTTT^^
^TTTT..TTTTT..TTTTTT..TTTTT^^~~~~^^^^TTTTTTT2TTTTTTT^^^^
^^TTTTTTTTTTTTTTTTTTTTTTTT^^^~~~~^^^TT..TTT.:..TTTT..T^^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^TT..,....:.......,.T^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^T........:.........T^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^TT....,..:.....2...T^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^T........::....,..TT^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^TT.......,::......TT^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^TTTTTTT....::...TTTT^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~^^^^TTTTTTTTTT1TTTTTT^^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~^sssssssssssssssssss^^
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~ssssssssssssssssssssss
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~ssssssssssssssasssssss
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~~~ssssssssssssssssss~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~~~~~~ssssssssssss~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~~~~~~~~~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~~~~~~~~~~~~~~~~~~~~~~~
^^^^^^^^^^^^^^^^^^^^^^^^^^^^^~~~~~~~~~~~~~~~~~~~~~~~~~~~`;
const TILE = 16;
const REALMS = {};                                  // every world: its map, who's there, how it looks
let realm, MAP, COLS, ROWS, spots;                  // the one you're in
/** Adds a world. under says what a letter or number on the map is standing on, if it isn't plain land. */
function chart(name, drawing, rest) {
  const map = drawing.trim().split("\n"), spots = {};
  map.forEach((row, y) => [...row].forEach((char, x) => { if (/[a-z0-9@]/.test(char) && char !== "s") (spots[char] ??= []).push({ x, y }); }));
  REALMS[name] = { name, map, spots, ...rest };
}
function visit(name) { realm = REALMS[name]; ({ map: MAP, spots } = realm); COLS = MAP[0].length; ROWS = MAP.length; }
const ground = (x, y) => { const char = MAP[y]?.[x] ?? "^"; return realm.under[char] ?? (/[a-z@]/.test(char) && char !== "s" ? "." : char); };
const spot = (char, dx = 0, dy = 0) => ({ x: spots[char][0].x + dx, y: spots[char][0].y + dy });

/** Everyone on the map right now. Where people stand depends on how far the story has gone. */
const folk = () => realm.folk();
const foesLeft = () => Object.entries(realm.foes).filter(([, foe]) => foe.awake()).flatMap(([char, { kind }]) => spots[char].map(at => ({ ...at, kind, id: `${realm.name === "midgard" ? "" : realm.name + " "}${at.x},${at.y}` })))
  .filter(foe => !save.beaten.includes(foe.id));
const solid = (x, y) => "^TRHDMFAY~LOSCB".includes(ground(x, y)) || ground(x, y) === "=" && !realm.bridge() || folk().some(p => p.x === x && p.y === y);
/** What to do next, and where. If that's in another world, the way there is through the tree. */
const quest = () => STAGES[save.stage].realm === realm.name ? STAGES[save.stage] : { goal: "Go through YAGIDRASIL", target: () => realm.gate };

// ---- Tiles
const COLORS = {
  winter: { land: "#dde7f4", spot: "#b9cae3", path: "#a4b0cb", dirt: "#8a97b6", leaf: "#1f5c56", deep: "#173f42", cap: "#ffffff", sand: "#cbc0b2", grain: "#b0a494", roof: "#e9f0fa", thatch: "#a3b3d0" },
  spring: { land: "#63b045", spot: "#478f38", path: "#cfae72", dirt: "#ab8850", leaf: "#2f8a3c", deep: "#1d6230", cap: "#4fae50", sand: "#ecd9a0", grain: "#cfb877", roof: "#b9803f", thatch: "#8a5a2a", bloom: ["#ffd75e", "#ff9ab0", "#ffffff"] },
};
const ROCK = ["#4d567a", "#394062", "#69739a", "#5a6389", "#2b3150"];
const tiles = new Map();
function tile(char, season, n) {
  const id = char + season + n;
  if (!tiles.has(id)) tiles.set(id, paint(TILE, TILE, () => {
    const c = COLORS[season], r = dice(n * 31 + char.charCodeAt(0));
    const speckle = (color, count) => { for (let i = 0; i < count; i++) rect(r() * 15, r() * 15, 2, 1, color); };
    rect(0, 0, 16, 16, char === "s" ? c.sand : char === ":" ? c.path : c.land);
    if (char === "s") speckle(c.grain, 7);
    else if (char === ":") { speckle(c.dirt, 8); speckle(c.land, 3); }
    else speckle(c.spot, 3);
    if (char === ",") for (const [x, y] of [[3, 9], [5, 7], [7, 10], [10, 5]]) { rect(x, y, 1, 4, c.deep); if (c.bloom) rect(x, y - 1, 2, 2, c.bloom[x % 3]); }
    if (char === "T" && c.birch) {
      rect(6, 7, 4, 9, "#e9ecf4"); rect(9, 7, 1, 9, "#a9b0c8"); rect(6, 10, 1, 1, INK); rect(8, 13, 1, 1, INK);
      disc(8, 5, 7, 4, c.deep); disc(7, 4, 6, 3, c.leaf); for (let i = 0; i < 5; i++) rect(2 + r() * 10, 1 + r() * 6, 2, 1, c.cap);
    } else if (char === "T" && c.apple) {
      rect(7, 11, 3, 5, "#6b4a30"); disc(8, 6, 7, 6, c.deep); disc(7, 5, 6, 5, c.leaf); for (let i = 0; i < 4; i++) rect(2 + r() * 10, 2 + r() * 8, 2, 2, c.apple); rect(4, 2, 4, 1, c.cap);
    } else if (char === "T" && c.crystal) {
      for (const [x, y, half] of [[4, 8, 2], [12, 9, 2], [8, 2, 3]]) for (let row = y; row < 16; row++) { const wide = Math.min(half, (row - y) / 2 | 0); rect(x - wide, row, wide * 2 + 1, 1, c.deep); rect(x - wide, row, wide + 1, 1, c.leaf); if (row < 13) rect(x - wide, row, 1, 1, "#d8f6ff"); }
    } else if (char === "T") {
      rect(7, 13, 3, 3, "#5a3a24");
      for (const [y, half] of [[1, 2], [4, 4], [7, 6], [10, 7]]) { rect(8 - half, y + 1, half * 2, 3, c.deep); rect(8 - half + 1, y, half * 2 - 2, 3, c.leaf); rect(8 - half + 1, y, half, 1, c.cap); }
    }
    if (char === "^") {
      const [face, low, light, side, foot] = c.rock ?? ROCK;
      rect(0, 0, 16, 16, face);
      rect(0, 11, 16, 5, low); rect(1, 3, 8, 8, light); rect(8, 6, 7, 8, side); rect(2 + n, 1, 6, 2, c.cap); rect(9, 5, 4, 1 + n % 2, c.cap); rect(0, 15, 16, 1, foot);
    }
  }));
  return tiles.get(id);
}
function water(x, y, t, deep) {
  rect(x, y, 16, 16, "#1f4a8c");
  const shift = Math.floor(t * 3 + deep) % 4;
  for (let i = 0; i < 3; i++) rect(x + (i * 7 + shift * 2 + deep * 5) % 13, y + 3 + i * 5, 4, 1, "#4f86cf");
}
function bifrost(x, y, t, open) {
  ["#ff5a6e", "#ff9a4a", "#ffd75e", "#5fd07a", "#4fa8f0", "#9a7af0"].forEach((color, i) => {
    if (open) rect(x, y + 1 + i * 2.5, 16, 3, color);
    else for (let j = i % 2 * 3; j < 16; j += 6) if (Math.sin(t * 2 + i + x + j) > 0.2) rect(x + j, y + 2 + i * 2, 1, 1, color);
  });
}
const PROPS = {
  R(x, y, c) {                                                             // a longhouse, 3 x 3 tiles
    rect(x + 3, y + 28, 42, 20, "#6b4a30"); for (let i = 0; i < 7; i++) rect(x + 3 + i * 6, y + 28, 1, 20, "#4a3220");
    rect(x + 19, y + 32, 10, 16, INK); rect(x + 20, y + 33, 8, 15, "#8a5a34"); rect(x + 26, y + 40, 1, 2, GOLD); rect(x + 8, y + 34, 6, 6, INK); rect(x + 9, y + 35, 4, 4, GOLD); rect(x + 34, y + 34, 6, 6, INK); rect(x + 35, y + 35, 4, 4, GOLD);
    for (let i = 0; i < 26; i++) { const inset = Math.max(0, 9 - i / 2); rect(x + inset, y + 5 + i, 48 - inset * 2, 1, i > 23 ? "#3a2618" : i % 5 === 4 ? c.thatch : c.roof); }
    line(x + 8, y + 8, x + 2, y, "#6b4a30", 2); line(x + 38, y + 8, x + 44, y, "#6b4a30", 2);
  },
  M(x, y) {                                                                // the village mast, a tired wire on a pole
    rect(x + 7, y - 40, 3, 56, "#6b4a30"); rect(x + 7, y - 40, 1, 56, "#93694a");
    for (const s of [-1, 1]) for (let i = 0; i < 20; i++) rect(x + 8 + s * i, y - 38 + i * i / 22, 1, 1, "#39415f");
    rect(x + 3, y + 13, 11, 3, "#4d567a");
  },
  F(x, y, c, t) {
    rect(x + 2, y + 11, 12, 3, "#5a3a24"); rect(x + 4, y + 13, 9, 2, "#3a2618");
    const f = Math.floor(t * 7) % 3;
    disc(x + 8, y + 8, 4, 4, "#e2552a"); disc(x + 8 + (f - 1), y + 6 - f % 2, 3, 4, "#ffb13d"); disc(x + 8, y + 9, 2, 2, "#fff0a8"); rect(x + 5 + f * 3, y - 1 - f, 1, 1, "#ffb13d");
  },
  A(x, y) { rect(x + 2, y + 5, 12, 4, "#39415f"); rect(x + 2, y + 5, 12, 1, "#97a2c2"); rect(x + 6, y + 9, 4, 3, "#39415f"); rect(x + 4, y + 12, 8, 3, "#20263f"); },
};
/** A deck of boards over the water. */
const planks = (x, y) => { for (let i = 0; i < 4; i++) { rect(x, y + i * 4, 16, 3, i % 2 ? "#a87a4c" : "#9a6d42"); rect(x + (i * 7 + 3) % 14, y + i * 4 + 1, 1, 1, "#5a3a24"); } };
function longship(x, y, t) {
  const bob = Math.round(Math.sin(t * 1.5) * 1.5), w = "#7a4e2e", d = "#4a2e1a";
  y += bob;
  rect(x + 33, y - 34, 3, 42, d);
  for (let i = 0; i < 24; i++) rect(x + 16 - Math.sin(i / 8) * 3, y - 32 + i, 38 + Math.sin(i / 8) * 6, 1, i % 8 < 4 ? "#f4f1e4" : "#c23a3a");
  for (let i = 0; i < 12; i++) { const inset = i * 1.3; rect(x + 2 + inset, y + 4 + i, 66 - inset * 2, 1, i % 3 === 2 ? d : w); }
  for (const s of [0, 1]) { const ex = s ? x + 66 : x + 1; rect(ex, y - 9, 3, 15, w); rect(s ? ex : ex - 2, y - 12, 5, 4, w); }
  for (let i = 0; i < 6; i++) disc(x + 14 + i * 8, y + 6, 3, 3, i % 2 ? GOLD : "#3f6fb5");
}

chart("midgard", MIDGARD, {
  under: { a: "s", 1: ":", 2: ":", q: ":", h: ":" }, song: () => reached("spring") ? "thaw" : "road",
  gate: { x: 44, y: 7 }, heart: [45, 7], season: () => reached("spring") ? "spring" : "winter", next: "spring", bridge: () => reached("grove"),
  foes: { 1: { kind: "static", awake: () => reached("bridge") }, 2: { kind: "lid", awake: () => reached("bridge") } },
  folk() {
    const list = [
      { name: "ELMER", ...(reached("mend") ? { x: 43, y: 9 } : spot("e")) },
      { name: "BROKK", ...spot("b") }, { name: "SVEN", ...spot("v") }, { name: "OLGA", ...spot("o") },
      { name: "GUNNAR", ...spot("g") }, { name: "LEIF", ...spot("i") },
      { name: "HEIMDALL", ...(reached("grove") ? spot("h", 0, -1) : spot("h")) },
      { name: "RATATOSKR", ...(reached("shore") ? spot("q", -2, -2) : spot("q")) },
      { name: "HILDA", ...spot("a") },
      { name: "SIGN", ...spot("n") },
    ];
    if (reached("mend")) list.push({ name: "ARNE", ...spot("a", 1) });
    return list;
  },
  props: {
    ...PROPS,
    n(x, y) { rect(x + 7, y + 8, 2, 8, "#5a3a24"); rect(x + 1, y + 1, 14, 8, "#3a2618"); rect(x + 2, y + 2, 12, 6, "#a8764a"); rect(x + 4, y + 4, 8, 1, "#3a2618"); rect(x + 4, y + 6, 5, 1, "#3a2618"); },          // the village sign
  },
  /** Big things that aren't on the map's squares. */
  extras(add, cx, cy, t, season, glow) {
    add(7, () => yagidrasil(45 * TILE - cx, 8 * TILE - cy, 122, season, glow ?? (reached("spring") ? 8 : 0)));
    if (reached("mend")) add(32, () => longship(47 * TILE - cx, 34 * TILE - cy, t));
  },
  weather(t, cx, cy, season) { if (season === "winter") for (const f of flakes) rect((f.x + Math.sin(t + f.v) * 9 - cx * 0.4 % W + W * 4) % W, (f.y + t * f.v - cy * 0.4 + H * 40) % H, 1 + f.v % 2, 1 + f.v % 2, "#ffffff"); },
});
visit("midgard");

// ---- The world scene
const hero = { x: 0, y: 0, dir: "down", to: null, move: 0, path: [], stride: 0 };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const flakes = Array.from({ length: 46 }, (_, i) => ({ x: i * 53 % W, y: i * 97 % H, v: 14 + i % 5 * 5 }));
const world = {
  thaw: 0,                              // how far spring has spread from the tree, in pixels
  camera() {
    const fx = hero.x + (hero.to ? (hero.to.x - hero.x) * hero.move : 0), fy = hero.y + (hero.to ? (hero.to.y - hero.y) * hero.move : 0);
    const clamp = (n, most) => Math.round(Math.max(0, Math.min(most, n)));
    return { fx, fy, cx: clamp(fx * TILE + 8 - W / 2, COLS * TILE - W), cy: clamp(fy * TILE + 8 - H / 2 - 4, ROWS * TILE - H) };
  },
  draw(t) {
    this.scenery(realm.season(), t);
    if (this.thaw) {
      const { cx, cy } = this.camera();
      pen.save();
      pen.beginPath();
      pen.arc(realm.heart[0] * TILE - cx, realm.heart[1] * TILE - cy, this.thaw, 0, 7);
      pen.clip();
      this.scenery(realm.next, t);
      pen.restore();
    }
    if (!busy) this.guide(t);
  },
  scenery(season, t) {
    const { fx, fy, cx, cy } = this.camera(), c = COLORS[season], standing = [];
    for (let y = Math.floor(cy / TILE); y <= Math.ceil((cy + H) / TILE) && y < ROWS; y++) for (let x = Math.floor(cx / TILE); x <= (cx + W) / TILE && x < COLS; x++) {
      const on = ground(x, y), char = realm.floor?.[on] ?? on, sx = x * TILE - cx, sy = y * TILE - cy;          // floor is what a stall or a barrel stands on
      if (char === "P") { water(sx, sy, t, x % 4); planks(sx, sy); }
      else if (char === "~") water(sx, sy, t, (x * 3 + y * 5) % 4);
      else if (char === "=") { water(sx, sy, t, x % 4); (realm.span ?? bifrost)(sx, sy, t, realm.bridge()); }
      else pen.drawImage(tile("^T,:s".includes(char) ? char : ".", season, (x * 7 + y * 13) % 4), sx, sy);
    }
    for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
      const char = MAP[y][x], sx = x * TILE - cx, sy = y * TILE - cy;
      if (sx < -64 || sx > W + 16 || sy < -64 || sy > H + 64 || !realm.props[char]) continue;
      const big = "RO".includes(char);                                       // 3 x 3 squares, drawn once
      if (big && (MAP[y - 1][x] === char || MAP[y][x - 1] === char)) continue;
      standing.push({ base: y + (big ? 2 : 0), draw: () => realm.props[char](sx, sy, c, t) });
    }
    realm.extras((base, draw) => standing.push({ base, draw }), cx, cy, t, season, this.glow);
    for (const p of folk()) if (p.name !== "SIGN") standing.push({ base: p.y, draw: () => {
      const x = p.x * TILE - cx, y = p.y * TILE - cy - 2, near = Math.abs(p.x - fx) + Math.abs(p.y - fy) < 1.6;
      if (p.name === "RATATOSKR") return squirrel(x, y, Math.floor(t * 6) % 2);
      const { beast, speaks } = FOLK[p.name];
      if (beast) beast(x, y, t + p.x); else person(x, y, FOLK[p.name]);
      if (beast && !speaks) return;
      if (p.name === "ELMER") { raven("dah", x - 13, y + 4 + (Math.sin(t) > 0.96 ? -1 : 0), false); raven("dit", x + 17, y + 9, false, true); }
      if (near && !busy) { rect(x + 1, y - 13, 14, 9, PAPER); rect(x + 6, y - 4, 3, 2, PAPER); for (const i of [0, 1, 2]) rect(x + 4 + i * 3, y - 9, 2, 2, INK); }
    } });
    for (const foe of foesLeft()) standing.push({ base: foe.y, draw: () => {
      const x = foe.x * TILE - cx + 8, y = foe.y * TILE - cy + 7 + Math.round(Math.sin(t * 3 + foe.x) * 2), r = dice(Math.floor(t * 8) + foe.x);
      if (FOES[foe.kind].small) FOES[foe.kind].small(x, y, t);
      else if (foe.kind === "static") { for (let i = 0; i < 6; i++) line(x, y, x + r() * 20 - 10, y + r() * 20 - 10, "#b79cff"); disc(x, y, 5, 5, "#5a42a8"); rect(x - 3, y - 2, 2, 3, "#fff"); rect(x + 2, y - 2, 2, 3, "#fff"); }
      else { disc(x, y + 3, 7, 5, "#39415f"); rect(x - 8, y - 2, 17, 2, "#a5b0d8"); disc(x, y - 4, 6, 2, "#7f8ab5"); rect(x - 4, y, 2, 2, GOLD); rect(x + 3, y, 2, 2, GOLD); rect(x - 1, y - 7, 3, 2, "#d9a441"); }
    } });
    standing.push({ base: fy + 0.01, draw: () => person(fx * TILE - cx, fy * TILE - cy - 2, HEROES[save.hero], hero.dir, hero.to ? Math.floor(hero.stride * 2) % 4 : 0) });
    standing.sort((a, b) => a.base - b.base).forEach(item => item.draw());
    if (!calm.matches) realm.weather(t, cx, cy, season);
    realm.shade?.(cx, cy, t, season);
  },
  /** The goal, and an arrow to it, so nobody has to remember where they were. */
  guide(t) {
    const { goal, target } = quest(), { cx, cy } = this.camera();
    rect(0, 0, W, 13, INK);
    text(goal, 4, 3, PAPER);
    text("MENU", W - 36, 3, GOLD);
    if (!target) return;
    const to = target(), x = to.x * TILE - cx + 8, y = to.y * TILE - cy - 12 + Math.sin(t * 5) * 2;
    if (x > 4 && x < W - 4 && y > 14 && y < H - 6) { text("▼", x - 3, y - 5, INK); text("▼", x - 4, y - 6, GOLD); return; }
    const a = Math.atan2(y - H / 2, x - W / 2), k = Math.min((W / 2 - 14) / Math.abs(Math.cos(a) || 1e-6), (H / 2 - 22) / Math.abs(Math.sin(a) || 1e-6)) + Math.sin(t * 5) * 2;
    const ex = W / 2 + Math.cos(a) * k, ey = H / 2 + 4 + Math.sin(a) * k;
    for (let i = 8; i >= 0; i--) { const half = i * 0.7; for (let j = -half; j <= half; j += 0.7) rect(ex - Math.cos(a) * i - Math.sin(a) * j, ey - Math.sin(a) * i + Math.cos(a) * j, 2, 2, i === 8 || Math.abs(j) > half - 1 ? INK : GOLD); }
  },
  tick(dt) {
    if (busy || front() !== this) { if (!hero.to) return; }
    if (hero.to) {
      hero.move += dt * 5.6;
      hero.stride += dt * 5.6;
      if (hero.move < 1) return;
      Object.assign(hero, { x: hero.to.x, y: hero.to.y, to: null, move: 0 });
      Object.assign(save, { x: hero.x, y: hero.y });
      store();
      const foe = foesLeft().find(foe => foe.x === hero.x && foe.y === hero.y);
      if (foe) { hero.path = []; return void script(async () => { if (await battle(foe.kind)) save.beaten.push(foe.id); }); }
    }
    if (busy || front() !== this) return;
    const dir = ["up", "down", "left", "right"].find(dir => held.has(dir));
    if (dir) { hero.path = []; this.step(dir); }
    else if (hero.path.length) {
      const next = hero.path.shift();
      this.step(Object.keys(DIRS).find(d => hero.x + DIRS[d][0] === next.x && hero.y + DIRS[d][1] === next.y));
      if (!hero.path.length && !hero.to) this.press("ok");
    }
  },
  step(dir) {
    hero.dir = dir;
    const x = hero.x + DIRS[dir][0], y = hero.y + DIRS[dir][1];
    if (!solid(x, y)) hero.to = { x, y };
  },
  press(action) {
    if (action === "ok") {
      const [dx, dy] = DIRS[hero.dir], near = [[dx, dy], [0, -1], [0, 1], [-1, 0], [1, 0]].map(([x, y]) => ({ x: hero.x + x, y: hero.y + y }));
      for (const at of near) {
        const who = folk().find(p => p.x === at.x && p.y === at.y)?.name ?? { M: "MAST", F: "FIRE", A: "ANVIL", Y: "TREE", D: "DOOR", L: "LAMP", O: "RING", S: "STALL", C: "COUNTER", B: "BARREL" }[ground(at.x, at.y)];
        if (who && realm.talk[who]) { hero.dir = Object.keys(DIRS).find(d => hero.x + DIRS[d][0] === at.x && hero.y + DIRS[d][1] === at.y); hero.path = []; return void script(realm.talk[who]); }
      }
    }
    if (action === "back") script(openMenu);
  },
  /** Tap or click: walk there. Tap a person, and you walk up and talk to them. */
  tap(px, py) {
    if (py < 16 && px > W - 56) return this.press("back");
    const { cx, cy } = this.camera(), goal = { x: Math.floor((px + cx) / TILE), y: Math.floor((py + cy) / TILE) };
    if (Math.abs(goal.x - hero.x) + Math.abs(goal.y - hero.y) <= 1 && solid(goal.x, goal.y)) { hero.dir = Object.keys(DIRS).find(d => hero.x + DIRS[d][0] === goal.x && hero.y + DIRS[d][1] === goal.y) ?? hero.dir; return this.press("ok"); }
    hero.path = route(hero.to ?? hero, goal);
  },
};
/** Shortest way there. The last square may be solid: that's how you walk up to someone. */
function route(from, goal) {
  const key = p => p.y * COLS + p.x, came = new Map([[key(from), null]]), queue = [from];
  for (const at of queue) {
    if (at.x === goal.x && at.y === goal.y) { const path = []; for (let p = at; came.get(key(p)); p = came.get(key(p))) path.unshift(p); return path; }
    if (at !== from && solid(at.x, at.y)) continue;
    for (const [dx, dy] of Object.values(DIRS)) {
      const next = { x: at.x + dx, y: at.y + dy }, end = next.x === goal.x && next.y === goal.y;
      if (next.x < 0 || next.y < 0 || next.x >= COLS || next.y >= ROWS || came.has(key(next)) || solid(next.x, next.y) && !end) continue;
      came.set(key(next), at);
      queue.push(next);
    }
  }
  return [];
}
