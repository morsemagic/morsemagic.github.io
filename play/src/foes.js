// The four foes of Midgard. Each is drawn fresh every frame, and moves when it makes a sound.
const FOES = {
  static: { name: "STATIC", hp: 7, hits: 1, surprise: 0.35, ends: "fades to a hiss.", intro: "STATIC crackles out of the snow!",
    draw(cx, cy, t, loud) {
      const r = dice(Math.floor(t * 9) + 3);
      for (let i = 0; i < 9; i++) {
        let a = i * 0.7 + r() * 0.5, x = cx, y = cy;
        for (let j = 0; j < 4; j++) { const nx = x + Math.cos(a) * (loud ? 14 : 10), ny = y + Math.sin(a) * (loud ? 14 : 10); line(x, y, nx, ny, j % 2 ? "#b79cff" : "#ffffff"); x = nx; y = ny; a += r() * 2 - 1; }
      }
      disc(cx, cy, 19, 18, "#3b2a78"); disc(cx - 2, cy - 2, 15, 14, "#5a42a8");
      for (let i = 0; i < 40; i++) rect(cx - 15 + r() * 30, cy - 14 + r() * 28, 2, 1, r() < 0.5 ? "#cfc2ff" : "#2a1c5c");
      for (const s of [-1, 1]) { rect(cx + s * 8 - 3, cy - 6, 6, 7, "#ffffff"); rect(cx + s * 8 - 1, cy - 4, 3, 4, INK); }
      rect(cx - 6, cy + 6, 12, loud ? 7 : 2, INK);
    } },
  lid: { name: "LID", hp: 9, hits: 1, surprise: 0.4, ends: "slinks off to listen for once.", intro: "A LID clatters up! All send, no listen.",
    draw(cx, cy, t, loud) {
      const hop = loud ? 0 : Math.abs(Math.sin(t * 3)) * 2 | 0, up = loud ? 12 : 1;
      cy += 8 - hop;
      for (const s of [-1, 1]) { rect(cx + s * 13 - 3, cy + 22, 6, 9 + hop, "#20263f"); rect(cx + s * 13 - 5, cy + 30 + hop, 10, 3, "#20263f"); }
      disc(cx, cy + 5, 31, 21, "#20263f"); disc(cx - 3, cy + 3, 26, 17, "#39415f"); disc(cx - 10, cy - 3, 8, 6, "#566089");
      rect(cx - 30, cy - 13, 61, 6, "#566089"); rect(cx - 30, cy - 13, 61, 2, "#7f8ab5"); rect(cx - 27, cy - 16 - up + 12 * (up > 1), 55, 4, INK);
      if (loud) rect(cx - 26, cy - 19, 53, 8, "#1a0f0a");
      for (const s of [-1, 1]) { disc(cx + s * 11, cy - (loud ? 15 : 2), 5, 4, GOLD); rect(cx + s * 11 - 1, cy - (loud ? 16 : 3), 3, 4, INK); rect(cx + s * 36 - 3, cy - 3, 7, 11, "#566089"); }
      rect(cx - 9, cy + 9, 18, 3, INK); for (let i = -2; i < 3; i++) rect(cx + i * 4 - 1, cy + 9, 2, 2, PAPER);
      const ly = cy - 17 - up;
      disc(cx, ly, 30, 6, "#7f8ab5"); rect(cx - 32, ly + 3, 65, 4, "#a5b0d8"); disc(cx, ly - 7, 5, 3, "#d9a441");
    } },
  ratatoskr: { name: "RATATOSKR", hp: 13, hits: 1, surprise: 0.15, fast: true, intro: "RATATOSKR won't slow down!",
    draw(cx, cy, t, loud) {
      const f = "#c8682c", d = "#8f431a", l = "#e88f4a", jit = loud ? Math.round(Math.sin(t * 60)) * 2 : 0;
      for (let i = 0; i < 11; i++) { const a = i / 10; disc(cx + 28 + Math.sin(a * 4.4 + 0.3) * 12 + Math.sin(t * 5 + a * 3) * 2, cy + 34 - i * 7, 9 + Math.sin(a * 3) * 5, 7, i % 2 ? d : f); }
      cx += jit;
      disc(cx, cy + 20, 18, 20, f); disc(cx - 4, cy + 22, 11, 15, "#f3d9b0"); disc(cx - 10, cy + 40, 10, 4, d); disc(cx + 10, cy + 40, 10, 4, d);
      for (const s of [-1, 1]) { line(cx - 4 + s * 12, cy - 24, cx - 4 + s * 15, cy - 40, d, 4); rect(cx - 4 + s * 15, cy - 43, 3, 5, "#3a1c0c"); }
      disc(cx - 4, cy - 12, 20, 16, f); disc(cx - 8, cy - 17, 11, 6, l); disc(cx - 10, cy - 4, 12, 7, "#f3d9b0");
      for (const s of [-1, 1]) { disc(cx - 7 + s * 9, cy - 15, 5, 5, "#ffffff"); disc(cx - 8 + s * 9, cy - 14, 2, 3, INK); }
      disc(cx - 11, cy - 7, 3, 2, INK);
      rect(cx - 16, cy - 1, 11, loud ? 7 : 2, "#5a1a1a"); rect(cx - 13, cy - 1, 5, 4, "#ffffff");
      disc(cx - 14, cy + 17, 7, 7, "#8a5a2a"); disc(cx - 14, cy + 11, 8, 3, "#5e3c1a"); disc(cx - 6, cy + 16, 4, 3, d);
    } },
  serpent: { name: "JORMUNGANDR", hp: 22, hits: 2, reflects: 3, surprise: 0.3, sea: true, intro: "JORMUNGANDR, the Standing Wave! It sends everything back where it came from.",
    draw(cx, cy, t, loud) {
      const swell = Math.sin(t * 2.4) * (loud ? 30 : 20), g = "#2e8f7a", d = "#1c5c58", l = "#7fe0b8";
      for (let x = -8; x < W + 8; x += 3) {                 // a real standing wave: it swings, but the still points never move
        const y = cy + 24 + Math.sin(x / W * Math.PI * 4) * swell;
        disc(x, y, 6, 9, (x / 3 | 0) % 4 ? g : d); rect(x - 1, y + 4, 3, 5, l);
        if ((x / 3 | 0) % 4 === 0) rect(x, y - 13, 2, 5, l);
      }
      const hx = cx, hy = cy - 28 + Math.sin(t * 1.7) * 3 | 0;
      for (let i = 0; i < 12; i++) disc(hx + Math.sin(i / 3) * 9, hy + 14 + i * 5, 13 - i / 3, 5, i % 3 ? g : d);
      for (const s of [-1, 1]) { line(hx + s * 14, hy - 12, hx + s * 27, hy - 30, "#f3ead0", 4); line(hx + s * 27, hy - 30, hx + s * 23, hy - 37, "#f3ead0", 2); }
      disc(hx, hy, 24, 17, d); disc(hx, hy - 2, 22, 14, g); disc(hx, hy + 9 + (loud ? 6 : 0), 17, 8, d);
      if (loud) { disc(hx, hy + 10, 13, 7, "#5a1026"); for (const s of [-1, 1]) rect(hx + s * 9 - 1, hy + 4, 3, 7, "#ffffff"); }
      else { rect(hx - 14, hy + 9, 28, 2, INK); for (const s of [-1, 1]) rect(hx + s * 9 - 1, hy + 10, 3, 5, "#ffffff"); }
      for (const s of [-1, 1]) { disc(hx + s * 11, hy - 4, 5, 4, GOLD); rect(hx + s * 11, hy - 7, 2, 7, INK); line(hx + s * 5, hy - 8, hx + s * 17, hy - 12, INK, 2); rect(hx + s * 4, hy + 3, 2, 2, INK); }
    } },
};
