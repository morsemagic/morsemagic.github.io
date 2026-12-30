// Drawing. Everything is whole pixels on a 256 x 240 screen, the size a Nintendo had.
const W = 256, H = 240;
const canvas = document.getElementById("screen");
const glass = canvas.getContext("2d"), easel = new Pen(W, H);
let pen = easel;
const INK = "#0b1026", PAPER = "#f4f1e4", ORANGE = "#ff9900", DIM = "#7c86a8", GOLD = "#ffd75e";       // orange only ever means "this is sounding"

const rect = (x, y, w, h, color) => { pen.fillStyle = color; pen.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
function disc(cx, cy, rx, ry, color) {
  for (let y = -ry; y <= ry; y++) {
    const half = Math.floor(rx * Math.sqrt(1 - (y / (ry + 0.5)) ** 2));
    rect(cx - half, cy + y, half * 2 + 1, 1, color);
  }
}
function line(x0, y0, x1, y1, color, thick = 1) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) rect(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, thick, thick, color);
}
/** Draws a small picture once, so it can be stamped quickly later. */
function paint(w, h, draw) {
  const page = new Pen(w, h), was = pen;
  pen = page;
  draw();
  pen = was;
  return page;
}
/** The same random numbers every time, so snow lands in the same place. */
const dice = seed => () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647;

// ---- Letters: the public domain 8x8 font (IBM PC style). Each row is a byte, leftmost pixel first.
const GLYPHS = {
  "!": "183C3C1818001800", '"': "3636000000000000", "#": "36367F367F363600", "%": "006333180C666300", "&": "1C361C6E3B336E00", "'": "0606030000000000",
  "(": "180C0606060C1800", ")": "060C1818180C0600", "*": "00663CFF3C660000", "+": "000C0C3F0C0C0000", ",": "00000000000C0C06", "-": "0000003F00000000",
  ".": "00000000000C0C00", "/": "6030180C06030100", 0: "3E63737B6F673E00", 1: "0C0E0C0C0C0C3F00", 2: "1E33301C06333F00", 3: "1E33301C30331E00",
  4: "383C36337F307800", 5: "3F031F3030331E00", 6: "1C06031F33331E00", 7: "3F3330180C0C0C00", 8: "1E33331E33331E00", 9: "1E33333E30180E00",
  ":": "000C0C00000C0C00", ";": "000C0C00000C0C06", "=": "00003F00003F0000", "?": "1E3330180C000C00", "@": "3E637B7B7B031E00",
  A: "0C1E33333F333300", B: "3F66663E66663F00", C: "3C66030303663C00", D: "1F36666666361F00", E: "7F46161E16467F00", F: "7F46161E16060F00",
  G: "3C66030373667C00", H: "3333333F33333300", I: "1E0C0C0C0C0C1E00", J: "7830303033331E00", K: "6766361E36666700", L: "0F06060646667F00",
  M: "63777F7F6B636300", N: "63676F7B73636300", O: "1C36636363361C00", P: "3F66663E06060F00", Q: "1E3333333B1E3800", R: "3F66663E36666700",
  S: "1E33070E38331E00", T: "3F2D0C0C0C0C1E00", U: "3333333333333F00", V: "33333333331E0C00", W: "6363636B7F776300", X: "6363361C1C366300",
  Y: "3333331E0C0C1E00", Z: "7F6331184C667F00", _: "000000000000FF00",
  a: "00001E303E336E00", b: "0706063E66663B00", c: "00001E3303331E00", d: "3830303E33336E00", e: "00001E333F031E00", f: "1C36060F06060F00",
  g: "00006E33333E301F", h: "0706366E66666700", i: "0C000E0C0C0C1E00", j: "300030303033331E", k: "070666361E366700", l: "0E0C0C0C0C0C1E00",
  m: "0000337F7F6B6300", n: "00001F3333333300", o: "00001E3333331E00", p: "00003B66663E060F", q: "00006E33333E3078", r: "00003B6E66060F00",
  s: "00003E031E301F00", t: "080C3E0C0C2C1800", u: "0000333333336E00", v: "00003333331E0C00", w: "0000636B7F7F3600", x: "000063361C366300",
  y: "00003333333E301F", z: "00003F190C263F00",
  "←": "080CFEFFFE0C0800", "→": "10307FFF7F301000", "▶": "060E1E3E1E0E0600", "▼": "00007F3E1C080000",
};
const sheets = new Map();
function letterSheet(color) {
  if (!sheets.has(color)) sheets.set(color, paint(8 * Object.keys(GLYPHS).length, 8, () => Object.values(GLYPHS).forEach((hex, n) => {
    for (let y = 0; y < 8; y++) { const row = parseInt(hex.substr(y * 2, 2), 16); for (let x = 0; x < 8; x++) if (row >> x & 1) rect(n * 8 + x, y, 1, 1, color); }
  })));
  return sheets.get(color);
}
const place = Object.fromEntries(Object.keys(GLYPHS).map((char, n) => [char, n]));
function text(words, x, y, color = PAPER, scale = 1) {
  const sheet = letterSheet(color);
  [...String(words)].forEach((char, i) => {
    if (char in place) pen.drawImage(sheet, place[char] * 8, 0, 8, 8, Math.round(x + i * 8 * scale), Math.round(y), 8 * scale, 8 * scale);
  });
}
const centered = (words, y, color, scale = 1, cx = W / 2) => text(words, cx - [...words].length * 4 * scale, y, color, scale);
function box(x, y, w, h) {
  rect(x + 1, y, w - 2, h, INK); rect(x, y + 1, w, h - 2, INK);
  rect(x + 3, y + 2, w - 6, h - 4, PAPER); rect(x + 2, y + 3, w - 4, h - 6, PAPER);
  rect(x + 4, y + 3, w - 8, h - 6, INK); rect(x + 3, y + 4, w - 6, h - 8, INK);
}

// ---- People. Half of each is written out, and the other half is its mirror image.
const PEOPLE = {
  body: ["", "", "", "", "....kkkk", "...kssss", "...ksses", "...kssss", "...kssss", "..kckkkk", ".kcccccc", "kccdcccc", "ksckcccc", ".kkkyyyy", "...kcccc", "...kkkkk"],
  back: ["", "", "", "", "....kkkk", "...khhhh", "...khhhh", "...khhhh", "....khhh", "..kddkkk", ".kdddddd", "kddddddd", "kddddddd", ".kdddddd", "..kddddd", "...kkkkk"],
  beard: ["", "", "", "", "", "", "", "....bbss", "....bbbb", "...kbbbb", "....kbbb", ".....kbb"],
  braids: ["", "", "", "", "", "...hh...", "...h....", "..hh....", "..hh....", "..kh....", "..kh....", "...y...."],
  horns: [".w......", "kw...kkk", "kww.kmmm", ".kwwmmMM", "..kkmmmm", "...kyyyy"],
  wings: ["w......w".slice(0, 7) + ".", "ww...kkk", "www.kyyy", ".wwkyyyy", "..wkyyyy", "...kykky"],
  hat: ["......kk", ".....khh", "....khhh", "....khhh", "..kkyyyy", "kkhhhhhh", ".kkkkkkk", "...ksses"],
  hood: ["", "", ".....kkk", "...kkccc", "..kccccc", "..kccsss", "..kcsses", "..kcssss", "..kccsss", "..kccccc"],
  hair: ["", "", "", ".....kkk", "....khhh", "...khhhh", "...khses", "...hssss"],
  bald: ["", "", "", "", "....kkkk", "...kssss", "...khses"],
  ears: ["", "", "", "", "..k.....", ".ksk....", ".kssk...", "..kss..."],
};
const SIDE = [
  "................", ".....w..kkk.....", ".....wwkmmmk....", "......wwmmMmk...", ".....kmwmmmmk...", ".....kyyyyyyk...", ".....khhssesk...", ".....khhsssssk..",
  ".....kcbbbbbk...", "....kccbbbbbk...", "....kcccbbbk....", "....kccsccck....", "....kccscck.....", "....kyyyyyk.....", "....kcccccck....", "....kkkkkkk....."];
const INKS = { k: INK, s: "#f2b98c", e: "#1a1f3a", w: "#f3ead0", m: "#9aa6c0", M: "#e2e9f5", y: "#d9a441", b: "#c9ced8", h: "#c9ced8", c: "#3f6fb5", d: "#2c4f86" };
function stencil(rows, colors, mirror) {
  rows.forEach((row, y) => [...row].forEach((char, x) => {
    if (char === ".") return;
    rect(x, y, 1, 1, colors[char]);
    if (mirror) rect(15 - x, y, 1, 1, colors[char]);
  }));
}
const figures = new Map();
/** look: { layers: ["beard", "horns"], ...colors }. dir: down, up, left or right. */
function person(x, y, look, dir = "down", stride = 0) {
  const id = JSON.stringify([look, dir]);
  if (!figures.has(id)) figures.set(id, paint(16, 16, () => {
    const colors = { ...INKS, ...look }, layers = look.layers ?? [];
    if (dir === "left") { pen.translate(16, 0); pen.scale(-1, 1); }
    if (dir === "left" || dir === "right") stencil(SIDE.map(row => layers.includes("beard") ? row : row.replaceAll("b", "s")), colors, false);
    else {
      stencil(PEOPLE[dir === "up" ? "back" : "body"], colors, true);
      for (const layer of layers) if (dir === "down" || !["beard", "bald", "ears"].includes(layer)) stencil(PEOPLE[layer].slice(0, dir === "up" ? 6 : 16), colors, true);
      if (look.patch) { rect(8, 6, 3, 2, INK); rect(5, 5, 6, 1, INK); }
    }
  }));
  const lift = stride === 1 || stride === 3 ? 1 : 0;
  if (stride !== 1) rect(x + 4, y + 15 - lift, 3, 2, INK);
  if (stride !== 3) rect(x + 9, y + 15 - lift, 3, 2, INK);
  pen.drawImage(figures.get(id), Math.round(x), Math.round(y - lift));
}
const HEROES = [
  { name: "GRAYBEARD", layers: ["beard", "horns"] },
  { name: "REDBEARD", layers: ["beard", "horns"], b: "#d2622a", h: "#d2622a", c: "#4d8a4a", d: "#35633a" },
  { name: "BRAIDS", layers: ["braids", "horns"], h: "#f0c95a", c: "#a8405c", d: "#7a2c46" },
];
const FOLK = {
  ELMER: { layers: ["beard", "hat"], h: "#4a5a86", c: "#4a5a86", d: "#36436a", b: "#eef1f6", patch: true },
  BROKK: { layers: ["beard", "bald"], h: "#b5502a", b: "#b5502a", c: "#8a5a34", d: "#5e3c22" },
  HEIMDALL: { layers: ["beard", "wings"], b: "#f0c95a", c: "#eef1f6", d: "#b9c4dc" },
  HILDA: { layers: ["hood"], c: "#3d7a78", d: "#2a5756" },
  ARNE: { layers: ["beard", "horns"], b: "#8a6a4a", h: "#8a6a4a", c: "#b5502a", d: "#80361c" },
  SVEN: { layers: ["beard", "hair"], b: "#dfe3ea", h: "#dfe3ea", c: "#a8405c", d: "#7a2c46" },
  OLGA: { layers: ["hair", "braids"], h: "#dfe3ea", c: "#6a4a9a", d: "#4a3270" },
  GUNNAR: { layers: ["beard", "bald"], b: "#c9ced8", h: "#c9ced8", c: "#4d8a4a", d: "#35633a" },
  LEIF: { layers: ["hair"], h: "#e0a040", c: "#d9a441", d: "#a87a2a" },
};

// ---- The ravens. Little DIT and big DAH open their beaks for their own sound.
const RAVENS = {
  dah: ["....kkkk....", "...kkkkkk...", "...kkwkkkyy.", "...kkkkkkyyy", "..kkkkkkk...", ".kkkkkkkkk..", "kkkbbkkkkk..", "kkbbbbkkkk..", "kkkbbkkkk...", "kk.kkkkk....", "k...y.y.....", "...yy.yy...."],
  dit: ["...kkk...", "..kkkkk..", "..kwkkyy.", "..kkkkk..", ".kkkkkk..", "kkbbkkk..", "kkkkkk...", "k.y.y...."],
};
function raven(which, x, y, open, flip = false, scale = 1, moonlit = false) {
  const rows = RAVENS[which], wide = rows[0].length;
  if (moonlit) rows.forEach((row, j) => [...row].forEach((char, i) => { if (char !== ".") rect(x + (flip ? wide - 1 - i : i) * scale - 1, y + j * scale - 1, scale + 2, scale + 2, "#b9c8f4"); }));
  const colors = { k: "#1a2040", w: "#ffffff", y: open ? ORANGE : "#d9a441", b: "#3a4678" };
  rows.forEach((row, j) => [...row].forEach((char, i) => {
    if (char === ".") return;
    const up = open && char === "y" && j < 4 && j === rows.findIndex(r => r.slice(0, -1).includes("y")) ? -1 : 0;
    rect(x + (flip ? wide - 1 - i : i) * scale, y + (j + up) * scale, scale, scale, colors[char]);
  }));
}
function squirrel(x, y, frame) {
  const f = "#c8682c", d = "#8f431a";
  disc(x + 3, y + 7 - frame, 3, 5, d); disc(x + 3, y + 6 - frame, 2, 3, f); disc(x + 9, y + 11, 3, 4, f); disc(x + 11, y + 6, 3, 3, f);
  rect(x + 9, y + 1, 2, 3, d); rect(x + 13, y + 1, 1, 3, d); rect(x + 12, y + 5, 1, 2, INK); rect(x + 14, y + 7, 1, 1, INK); rect(x + 9, y + 10, 3, 4, "#f0d2a8"); rect(x + 7, y + 15, 6, 1, d);
}

// ---- YAGIDRASIL, the World Antenna: a Yagi pointed at the sky, which is also the shape of a spruce.
function yagidrasil(cx, base, tall, season, glow = 0) {
  const spring = season === "spring", bark = "#5b3d28", dark = "#3d2819", lit = "#7d583c";
  for (let y = 0; y < tall; y++) {
    const up = y / tall, half = Math.max(1, Math.round(tall * (0.055 * (1 - up) + 0.09 * Math.max(0, 0.12 - up) * 8)));
    rect(cx - half, base - y, half * 2, 1, bark); rect(cx - half, base - y, Math.ceil(half * 0.5), 1, lit); rect(cx + half - Math.ceil(half * 0.5), base - y, Math.ceil(half * 0.5), 1, dark);
    if (half > 4 && (y * 7) % 11 < 3) rect(cx - half + (y * 5) % (half * 2 - 2), base - y, 2, 1, dark);
  }
  const random = dice(77);
  for (let n = 0; n < 8; n++) {
    const y = Math.round(base - tall * (0.27 + n * 0.097)), half = Math.round(tall * (0.42 - n * 0.047));
    const hot = glow > n;
    rect(cx - half, y, half * 2, 2, hot ? ORANGE : "#8e98b4"); rect(cx - half, y, half * 2, 1, hot ? GOLD : "#d3dbea");
    rect(cx - 3, y - 1, 6, 4, dark);
    for (let x = -half; x < half; x += 3) {
      if (Math.abs(x) < 4) continue;
      const drop = 2 + Math.floor(random() * tall * 0.045);
      if (spring) { disc(cx + x, y + 2, 2, 1 + drop / 2 | 0, random() < 0.5 ? "#3fa34d" : "#2b7a3a"); if (random() < 0.12) rect(cx + x, y + 2, 2, 2, "#ffd0e0"); }
      else { rect(cx + x, y - 1, 3, 1, "#ffffff"); if (random() < 0.6) rect(cx + x, y + 2, 1, drop, "#a9c4e6"); }
    }
  }
}

/** Radio waves, the way the lessons draw them: a dit lights two, a dah lights all four. */
function waves(cx, cy, since, first = 9, step = 7) {
  if (since < 0) return;
  const reach = Math.min(4, 1 + Math.floor(since / 0.055));
  for (let n = 0; n < reach; n++) for (const side of [-1, 1]) for (let a = -0.85; a <= 0.85; a += 0.4 / (first + n * step))
    rect(cx + side * Math.cos(a) * (first + n * step), cy + Math.sin(a) * (first + n * step), 2, 2, ORANGE);
}

/** Rune stones: a word's letters carved with their dits and dahs. The gap between stones is the silence between letters. */
const codeWidth = (char, dah = 9, dit = 3, rest = 2) => [...MORSE[char]].reduce((sum, mark) => sum + (mark === "-" ? dah : dit) + rest, -rest);
function stones(word, y, { gap = 3, letters = true, marks = true, states = [], gold = false, cx = W / 2 } = {}) {
  const long = [...word].reduce((sum, char) => sum + Math.max(22, codeWidth(char) + 10), 0) > 200, size = long ? [6, 2, 1] : [9, 3, 2];         // a call sign needs smaller marks to fit
  const wide = [...word].map(char => Math.max(22, codeWidth(char, ...size) + (long ? 6 : 10))), spare = word.length > 1 ? Math.min(58, (236 - wide.reduce((a, b) => a + b)) / (word.length - 1)) : 0;
  const space = gap <= 3 ? (gap - 3) / 2 : (gap - 3) / 12 * spare;
  let x = Math.round(cx - (wide.reduce((a, b) => a + b) + space * (word.length - 1)) / 2), n = 0;
  [...word].forEach((char, i) => {
    const w = wide[i], face = gold ? "#e8b83a" : "#66708f", light = gold ? "#fff0a8" : "#97a2c2", dark = gold ? "#a87516" : "#434b69";
    rect(x + 1, y, w - 2, 40, dark); rect(x, y + 1, w, 38, dark); rect(x + 1, y + 1, w - 3, 36, light); rect(x + 2, y + 2, w - 4, 35, face);
    if (letters) { text(char, x + w / 2 - 7, y + 7, gold ? "#7a4e08" : INK, 2); text(char, x + w / 2 - 8, y + 6, PAPER, 2); }
    let mx = x + Math.round((w - codeWidth(char, ...size)) / 2);
    for (const mark of MORSE[char]) {
      const across = mark === "-" ? size[0] : size[1], state = states[n++];
      if (marks || state) rect(mx, y + 29, across, 3, state === "on" ? ORANGE : state === "off" ? "#1a1f3a" : gold ? "#a87516" : "#434b69");
      if (state === "off") { rect(mx + across / 2 - 2, y + 27, 1, 7, PAPER); }
      mx += across + size[2];
    }
    x += w + space;
  });
}

// ---- Skies
const stars = Array.from({ length: 60 }, (_, i) => { const r = dice(i * 97 + 5); r(); return { x: r() * W, y: r() * 130, s: r() }; });
function sky(t, aurora = 1, low = H) {
  const bands = ["#070b1f", "#0a1029", "#0e1635", "#131e44", "#1a2954", "#22356a"];
  bands.forEach((color, i) => rect(0, i * low / 6, W, low / 6 + 1, color));
  for (const s of stars) if (s.y < low - 20) rect(s.x, s.y, 1, 1, s.s > 0.8 && Math.sin(t * 2 + s.x) > 0 ? "#ffffff" : "#8c9ac8");
  if (!aurora) return;
  for (let x = 0; x < W; x += 2) {
    const wave = Math.sin(x / 31 + t * 0.35) * 12 + Math.sin(x / 13 - t * 0.22) * 5, tall = 20 + Math.sin(x / 19 + t * 0.6) * 11;
    pen.globalAlpha = 0.28 * aurora; rect(x, 40 + wave, 2, tall, "#3ce0a0");
    pen.globalAlpha = 0.16 * aurora; rect(x, 28 + wave, 2, 14, "#8a6cf0"); rect(x, 40 + wave + tall, 2, 9, "#3ce0a0");
  }
  pen.globalAlpha = 1;
}
function hills(y, color, seed, rough = 14) {
  for (let x = 0; x < W; x += 2) rect(x, y - Math.abs(Math.sin(x / 37 + seed) * rough) - Math.abs(Math.sin(x / 11 + seed * 2) * rough * 0.4), 2, H - y + rough * 2, color);
}
