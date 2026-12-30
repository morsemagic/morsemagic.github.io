// The pen everything is drawn with. It paints into memory, and the browser is handed one finished picture per frame, because some browser extensions
// slow down every canvas call, and thousands of slow calls a frame make the key lag. It works like a canvas's own pen, but only knows what this game uses.
const inks = new Map();
/** "#rgb", "#rrggbb" or "#rrggbbaa" as one number, in the order a canvas keeps its pixels. */
function ink(color) {
  if (!inks.has(color)) {
    const hex = /^#(?:[\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/i.test(color) ? color.length === 4 ? [...color.slice(1)].map(c => c + c).join("") : color.slice(1) : null;
    const [r, g, b, a] = [0, 2, 4, 6].map(i => hex && parseInt(hex.slice(i, i + 2) || "ff", 16));
    inks.set(color, hex && (a << 24 | b << 16 | g << 8 | r) >>> 0);
  }
  return inks.get(color);
}
/** One see-through dot laid over another. strength is 0 to 1. */
function blend(over, under, strength) {
  const a = (over >>> 24) / 255 * strength, below = (under >>> 24) / 255 * (1 - a), all = a + below;
  if (!all) return 0;
  const mix = shift => Math.round(((over >>> shift & 255) * a + (under >>> shift & 255) * below) / all);
  return (Math.round(all * 255) << 24 | mix(16) << 16 | mix(8) << 8 | mix(0)) >>> 0;
}
class Pen {
  constructor(width, height) {
    Object.assign(this, { width, height, dots: new Uint32Array(width * height), color: 0xff000000, alpha: 1, x: 0, y: 0, across: 1, down: 1, edge: null, path: null, saved: [] });
  }
  set fillStyle(color) { this.color = ink(color) ?? this.color; }
  set globalAlpha(alpha) { if (alpha >= 0 && alpha <= 1) this.alpha = alpha; }
  save() { const { color, alpha, x, y, across, down, edge } = this; this.saved.push({ color, alpha, x, y, across, down, edge }); }
  restore() { Object.assign(this, this.saved.pop()); }
  translate(x, y) { this.x += x * this.across; this.y += y * this.down; }
  scale(across, down) { this.across *= across; this.down *= down; }
  /** Where a box lands on the picture: left, top, right, bottom. */
  place(x, y, w, h) {
    const [a, b] = [this.x + x * this.across, this.x + (x + w) * this.across].map(Math.round), [c, d] = [this.y + y * this.down, this.y + (y + h) * this.down].map(Math.round);
    return [Math.min(a, b), Math.min(c, d), Math.max(a, b), Math.max(c, d)];
  }
  beginPath() { this.path = null; }
  rect(x, y, w, h) { const [left, top, right, bottom] = this.place(x, y, w, h); this.path = row => row >= top && row < bottom ? [left, right] : [0, 0]; }
  arc(x, y, radius) { const cx = this.x + x * this.across, cy = this.y + y * this.down; this.path = row => { const half = Math.sqrt(Math.max(0, radius ** 2 - (row + 0.5 - cy) ** 2)); return [Math.round(cx - half), Math.round(cx + half)]; }; }
  /** Nothing outside the last box or circle gets drawn, until restore(). */
  clip() { this.edge = this.path; }
  /** Calls paint(row, from, to) for each row of a box that's really on the picture. */
  rows([left, top, right, bottom], paint) {
    for (let row = Math.max(0, top), last = Math.min(this.height, bottom); row < last; row++) {
      let from = Math.max(0, left), to = Math.min(this.width, right);
      if (this.edge) { const [a, b] = this.edge(row); from = Math.max(from, a); to = Math.min(to, b); }
      if (from < to) paint(row, from, to);
    }
  }
  fillRect(x, y, w, h) {
    const { dots, width, color, alpha } = this, solid = alpha === 1 && color >>> 24 === 255;
    this.rows(this.place(x, y, w, h), (row, from, to) => {
      if (solid) dots.fill(color, row * width + from, row * width + to);
      else for (let i = row * width + from, end = row * width + to; i < end; i++) dots[i] = blend(color, dots[i], alpha);
    });
  }
  /** Stamps another pen's picture, or a piece of it, at any size, but never mirrored: (picture, x, y) or (picture, left, top, wide, tall, x, y, width, height). */
  drawImage(from, ...spot) {
    const [left, top, wide, tall, x, y, w = from.width, h = from.height] = spot.length > 2 ? spot : [0, 0, from.width, from.height, ...spot];
    const box = this.place(x, y, w, h), { dots, width, alpha } = this, across = wide / (box[2] - box[0]), down = tall / (box[3] - box[1]);
    this.rows(box, (row, start, end) => {
      const line = (top + Math.floor((row - box[1] + 0.5) * down)) * from.width + left;
      for (let i = start; i < end; i++) {
        const dot = from.dots[line + Math.floor((i - box[0] + 0.5) * across)], solid = dot >>> 24;
        if (solid === 255 && alpha === 1) dots[row * width + i] = dot; else if (solid) dots[row * width + i] = blend(dot, dots[row * width + i], alpha);
      }
    });
  }
  /** Hands the finished picture to a real canvas. */
  show(glass) {
    this.picture ??= new ImageData(new Uint8ClampedArray(this.dots.buffer), this.width, this.height);
    glass.putImageData(this.picture, 0, 0);
  }
}
