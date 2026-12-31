// Everything you hear: the Morse tone, your own key, Jet's voice, sound effects and the music.
const RATE = Number(new URLSearchParams(location.search).get("rate")) || 1;      // tests run the clock faster
const now = () => performance.now() / 1000 * RATE;
const wait = seconds => new Promise(done => setTimeout(done, seconds * 1000 / RATE));

const sound = { ctx: null, main: null, side: null, bus: null };

/** Browsers only allow sound after a tap or a key press, so every press calls this. With a finger, it's lifting it that counts, not putting it down. */
function wake() {
  if (!sound.ctx) {
    if (navigator.audioSession) navigator.audioSession.type = "playback";          // iPhones: play even when the ring switch is off
    const ctx = sound.ctx = new AudioContext({ latencyHint: "interactive" });
    sound.main = ctx.createGain();
    sound.main.connect(ctx.destination);
    const osc = ctx.createOscillator();                     // the sidetone runs all the time; the key opens and closes it
    sound.side = ctx.createGain();
    sound.side.gain.value = 0;
    osc.connect(sound.side).connect(sound.main);
    osc.start();
    sound.sideOsc = osc;
    sound.music = ctx.createGain();
    sound.music.gain.value = 0;
    sound.music.connect(sound.main);
    const hiss = sound.hiss = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate), data = hiss.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    const square = duty => {                                // the NES pulse wave
      const n = 24, real = new Float32Array(n), imag = new Float32Array(n);
      for (let k = 1; k < n; k++) { real[k] = Math.sin(2 * Math.PI * k * duty) / (k * Math.PI); imag[k] = (1 - Math.cos(2 * Math.PI * k * duty)) / (k * Math.PI); }
      return ctx.createPeriodicWave(real, imag);
    };
    sound.thin = square(0.25);
    sound.full = square(0.5);
  }
  if (sound.ctx.state !== "running") sound.ctx.resume();
}

// ---- The Morse tone. The pictures follow `tone`, so light and sound always agree.
const tone = { on: false, word: "", gap: 3, marks: [], lit: 0, since: -1, stop: null };

/** How strong a fading signal is at a moment, 0.4 to 1. Hams call it QSB. It never fades so far that you can't hear it. */
const strength = seconds => 0.4 + 0.6 * Math.cos(seconds * 1.9) ** 2;
/** Schedules a word on any audio clock. Also used by the test that measures real samples. */
function schedule(ctx, target, marks, begin, pitch, volume = 0.4, fade = false) {
  const osc = ctx.createOscillator(), key = ctx.createGain(), soft = 0.005;
  osc.frequency.value = pitch;
  key.gain.value = 0;
  for (const { start, end } of marks) {
    const level = volume * (fade ? strength(start) : 1);
    key.gain.setValueAtTime(0, begin + start);
    key.gain.linearRampToValueAtTime(level, begin + start + soft);
    key.gain.setValueAtTime(level, begin + end - soft);
    key.gain.linearRampToValueAtTime(0, begin + end);
  }
  osc.connect(key).connect(target);
  osc.start();
  return osc;
}

/** Sends a word to the player. Resolves true at the end, false if something cut it short.
    over is somebody else sending at the same time, fainter, and higher unless pitch says otherwise: { words, volume, pitch }. Hams call that QRM. */
function hear(word, gap = 3, { wpm = 15, volume = 0.4, fade = false, over = null } = {}) {
  hush();
  wake();
  const { marks, length } = timeline(word, gap, 1.2 / wpm), lead = 0.12;
  const at = sound.ctx.currentTime + lead, tones = RATE === 1 ? [schedule(sound.ctx, sound.main, marks, at, save.pitch, volume, fade)] : [];
  if (over && RATE === 1) tones.push(schedule(sound.ctx, sound.main, timeline(over.words, 3, 1.2 / 18).marks.filter(mark => mark.end < length), at, save.pitch * (over.pitch ?? 1.6), over.volume));
  return new Promise(done => {
    Object.assign(tone, { on: true, word, gap, marks, lit: 0, since: -1, begin: now() + lead + (sound.ctx.outputLatency || 0), length });
    tone.stop = finished => {
      for (const osc of tones) { osc.stop(); osc.disconnect(); }
      Object.assign(tone, { on: false, stop: null, since: -1, lit: finished ? marks.length : 0 });
      done(finished);
    };
  });
}
const hush = () => tone.stop?.(false);

/** Called every frame. */
function followTone() {
  if (!tone.on) return;
  const at = now() - tone.begin;
  if (at >= tone.length + 0.05) return tone.stop(true);
  tone.lit = tone.marks.filter(mark => at >= mark.start).length;
  const last = tone.marks[tone.lit - 1];
  tone.since = last && at < last.end ? at - last.start : -1;
}

/** Your key's own tone, on while you hold it. */
function sidetone(on) {
  if (!sound.ctx || RATE !== 1) return;
  const t = sound.ctx.currentTime;
  sound.sideOsc.frequency.setValueAtTime(save.pitch, t);
  sound.side.gain.cancelScheduledValues(t);
  sound.side.gain.setTargetAtTime(on ? 0.4 : 0, t, 0.003);
}

/** One even dit or dah from the paddles, from one moment to another. It's written onto the sound clock whole and ahead of time, so a busy page can't bend it.
    fresh starts a new rhythm; otherwise it follows on from the last one. */
function blip(from, to, fresh) {
  if (!sound.ctx || RATE !== 1) return;
  const t = sound.ctx.currentTime, level = sound.side.gain;
  if (fresh) sound.skew = t - now();
  const on = Math.max(t, from + sound.skew);
  sound.sideOsc.frequency.setValueAtTime(save.pitch, on);
  level.setTargetAtTime(0.4, on, 0.003);
  level.setTargetAtTime(0, to + sound.skew, 0.003);
}

/** One of Jet's recordings from src/voice.js. */
async function voice(name) {
  if (RATE !== 1 || !VOICE[name]) return;
  wake();
  const bytes = Uint8Array.from(atob(VOICE[name]), c => c.charCodeAt(0));
  const source = sound.ctx.createBufferSource();
  source.buffer = await sound.ctx.decodeAudioData(bytes.buffer);
  source.connect(sound.main);
  source.start();
  await new Promise(done => source.onended = done);
}

// ---- Sound effects: short runs of notes, [midi note, start, length].
const hertz = midi => 440 * 2 ** ((midi - 69) / 12);
function pluck(target, wave, midi, at, length, volume, slide) {
  const osc = sound.ctx.createOscillator(), gain = sound.ctx.createGain();
  if (typeof wave === "string") osc.type = wave; else osc.setPeriodicWave(wave);
  osc.frequency.setValueAtTime(hertz(midi), at);
  if (slide) osc.frequency.exponentialRampToValueAtTime(hertz(slide), at + length);
  gain.gain.setValueAtTime(volume, at);
  gain.gain.setValueAtTime(volume, at + length * 0.6);
  gain.gain.linearRampToValueAtTime(0, at + length);
  osc.connect(gain).connect(target);
  osc.start(at);
  osc.stop(at + length + 0.02);
}
function crash(target, at, length, volume, pitch) {
  const source = sound.ctx.createBufferSource(), gain = sound.ctx.createGain(), filter = sound.ctx.createBiquadFilter();
  source.buffer = sound.hiss;
  filter.type = "bandpass";
  filter.frequency.value = pitch;
  gain.gain.setValueAtTime(volume, at);
  gain.gain.exponentialRampToValueAtTime(0.001, at + length);
  source.connect(filter).connect(gain).connect(target);
  source.start(at);
  source.stop(at + length);
}
const EFFECTS = {
  chalk: t => crash(sound.main, t, 0.03, 0.12, 5200),
  talk: t => pluck(sound.main, sound.full, 57, t, 0.025, 0.025),
  move: t => pluck(sound.main, sound.full, 72, t, 0.04, 0.05),
  ok: t => { pluck(sound.main, sound.full, 72, t, 0.05, 0.06); pluck(sound.main, sound.full, 79, t + 0.05, 0.07, 0.06); },
  hit: t => { crash(sound.main, t, 0.18, 0.6, 1400); pluck(sound.main, sound.full, 52, t, 0.15, 0.12, 40); },
  fist: t => { crash(sound.main, t, 0.35, 0.8, 900); pluck(sound.main, sound.full, 64, t, 0.3, 0.14, 36); },
  hurt: t => { crash(sound.main, t, 0.25, 0.6, 500); pluck(sound.main, "sawtooth", 45, t, 0.25, 0.12, 33); },
  fizzle: t => pluck(sound.main, "triangle", 55, t, 0.25, 0.2, 43),
  anvil: t => { crash(sound.main, t, 0.12, 0.5, 3200); for (const n of [88, 95, 100]) pluck(sound.main, "triangle", n, t, 0.5, 0.09); },
  ward: t => [60, 67, 72, 79].forEach((n, i) => pluck(sound.main, "triangle", n, t + i * 0.05, 0.3, 0.14)),
  slow: t => pluck(sound.main, sound.full, 76, t, 0.6, 0.08, 52),
  thunder: t => { for (let i = 0; i < 4; i++) crash(sound.main, t + i * 0.13, 0.6, 0.9 - i * 0.15, 220 + i * 60); },
  rune: t => [[67, 0, .12], [67, .13, .12], [67, .26, .12], [71, .39, .3], [74, .7, .12], [79, .83, .8]].forEach(([n, s, l]) => {
    pluck(sound.main, sound.thin, n, t + s, l, 0.09); pluck(sound.main, sound.full, n - 5, t + s, l, 0.05); }),
  win: t => [[72, 0, .1], [72, .11, .1], [72, .22, .1], [76, .33, .25], [74, .6, .12], [76, .73, .5]].forEach(([n, s, l]) => {
    pluck(sound.main, sound.thin, n, t + s, l, 0.08); pluck(sound.main, "triangle", n - 12, t + s, l, 0.16); }),
  fade: t => [64, 60, 57, 52].forEach((n, i) => pluck(sound.main, "triangle", n, t + i * 0.22, 0.4, 0.18)),
};
function sfx(name) {
  if (!sound.ctx || RATE !== 1) return;
  EFFECTS[name](sound.ctx.currentTime + 0.01);
}

// ---- Music. Every tune's rhythm is a word in Morse. CQ and SOS are each 27 dits long, so with a rest they fill two bars of sixteenths.
const riff = (word, notes) => timeline(word, 3, 1).marks.map(({ start, end }, i) => ({ at: start, len: end - start, midi: notes[i] }));
const pulse = (roots, pattern = [0, 0, 7, 0, 0, 7, 12, 7]) =>
  roots.flatMap((root, bar) => pattern.map((up, i) => ({ at: bar * 16 + i * 2, len: 1.7, midi: root + up })));
const chords = list => list.flatMap((chord, bar) => Array.from({ length: 16 }, (_, i) => ({ at: bar * 16 + i, len: 0.8, midi: chord[i % chord.length] })));
const beat = "k.h.s.h.k.k.s.h.", march = "k...k...k.k.k...", light = "k...h...k.h.h...";
const Dm = [62, 65, 69], F = [60, 65, 69], C = [60, 64, 67], Bb = [58, 62, 65], Am = [57, 60, 64], Gm = [58, 62, 67], A = [57, 61, 64], G = [59, 62, 67], D = [62, 66, 69];
const SONGS = {
  road: { step: 0.105, drums: light, phrases: [      // a skald's walking song: CQ, CQ, CQ, CQ
    { word: "CQ", lead: [69, 72, 74, 72, 77, 76, 72, 74], bass: [38, 41], chord: [Dm, F] },
    { word: "CQ", lead: [69, 72, 74, 76, 77, 79, 77, 76], bass: [38, 36], chord: [Dm, C] },
    { word: "CQ", lead: [74, 77, 76, 74, 74, 72, 70, 69], bass: [34, 41], chord: [Bb, F] },
    { word: "CQ", lead: [67, 70, 69, 67, 69, 64, 65, 62], bass: [43, 38], chord: [Gm, Dm] }] },
  battle: { step: 0.082, drums: beat, phrases: [
    { word: "CQ", lead: [74, 74, 77, 76, 74, 72, 69, 72], bass: [38, 38], chord: [Dm, Dm] },
    { word: "CQ", lead: [74, 74, 77, 79, 81, 79, 77, 76], bass: [34, 36], chord: [Bb, C] },
    { word: "CQ", lead: [81, 77, 79, 77, 76, 74, 72, 74], bass: [41, 36], chord: [F, C] },
    { word: "CQ", lead: [74, 70, 72, 70, 69, 73, 76, 81], bass: [43, 33], chord: [Gm, A] }] },
  serpent: { step: 0.088, drums: march, phrases: [    // the boss tune is SOS
    { word: "SOS", lead: [74, 74, 74, 77, 76, 73, 74, 74, 74], bass: [38, 38], chord: [Dm, Dm] },
    { word: "SOS", lead: [74, 74, 74, 82, 81, 77, 76, 76, 76], bass: [34, 33], chord: [Bb, A] },
    { word: "SOS", lead: [77, 77, 77, 81, 79, 76, 77, 77, 77], bass: [41, 36], chord: [F, C] },
    { word: "SOS", lead: [79, 79, 79, 77, 76, 74, 73, 73, 73], bass: [43, 33], chord: [Gm, A] }] },
  alfheim: { step: 0.115, drums: "k.......h.......", phrases: [      // the quiet band: DE DE, from, from
    { word: "DE DE", lead: [76, 74, 72, 69, 76, 79, 77, 76], bass: [33, 41], chord: [Am, F] },
    { word: "DE DE", lead: [74, 72, 71, 67, 74, 77, 76, 74], bass: [43, 36], chord: [G, C] },
    { word: "DE DE", lead: [72, 74, 76, 72, 81, 79, 77, 76], bass: [41, 36], chord: [F, C] },
    { word: "DE DE", lead: [74, 72, 71, 74, 72, 71, 69, 69], bass: [43, 33], chord: [G, Am] }] },
  slim: { step: 0.086, drums: beat, phrases: [         // the pirate gives everybody a 5NN
    { word: "5NN", lead: [74, 75, 74, 73, 74, 77, 74, 69, 70], bass: [38, 38], chord: [Dm, Dm] },
    { word: "5NN", lead: [74, 75, 74, 73, 74, 79, 77, 76, 73], bass: [34, 33], chord: [Bb, A] },
    { word: "5NN", lead: [77, 78, 77, 76, 77, 81, 77, 72, 74], bass: [41, 36], chord: [F, C] },
    { word: "5NN", lead: [79, 77, 76, 74, 73, 74, 76, 73, 69], bass: [43, 33], chord: [Gm, A] }] },
  vanaheim: { step: 0.098, drums: "k.h.k.h.s.h.k.h.", phrases: [     // market day: TNX FER, TNX FER
    { word: "TNX", lead: [74, 78, 76, 74, 76, 78, 81], bass: [38, 43], chord: [D, G] },
    { word: "FER", lead: [79, 78, 76, 79, 78, 76, 74, 73], bass: [43, 33], chord: [G, A] },
    { word: "TNX", lead: [81, 79, 78, 76, 78, 79, 78], bass: [38, 38], chord: [D, D] },
    { word: "FER", lead: [76, 78, 79, 76, 73, 74, 76, 74], bass: [33, 38], chord: [A, D] }] },
  gullveig: { step: 0.084, drums: march, phrases: [    // the same tune, and it's gone sour
    { word: "TNX", lead: [74, 77, 76, 74, 73, 74, 81], bass: [38, 33], chord: [Dm, A] },
    { word: "FER", lead: [79, 77, 76, 79, 77, 76, 74, 73], bass: [43, 33], chord: [Gm, A] },
    { word: "TNX", lead: [81, 82, 81, 77, 76, 74, 77], bass: [34, 41], chord: [Bb, F] },
    { word: "FER", lead: [76, 77, 79, 76, 73, 74, 76, 74], bass: [33, 38], chord: [A, Dm] }] },
  svartalfheim: { step: 0.112, drums: "k..hs..hk.khs..h", phrases: [ // hammers, a long way down: QTH, RIG, QTH, ANT
    { word: "QTH", lead: [57, 60, 62, 64, 69, 67, 65, 64, 62], bass: [33, 38], chord: [Am, Dm] },
    { word: "RIG", lead: [62, 65, 64, 62, 60, 64, 62, 57], bass: [38, 33], chord: [Dm, Am] },
    { word: "QTH", lead: [57, 60, 62, 64, 72, 71, 69, 67, 69], bass: [33, 41], chord: [Am, F] },
    { word: "ANT", lead: [67, 65, 62, 59, 57], bass: [43, 33], chord: [G, Am] }] },
  fafnir: { step: 0.092, drums: march, phrases: [      // something big, turning over in its sleep
    { word: "RIG", lead: [57, 58, 57, 53, 57, 62, 61, 57], bass: [38, 34], chord: [Dm, Bb] },
    { word: "RIG", lead: [58, 62, 61, 58, 57, 64, 61, 57], bass: [43, 33], chord: [Gm, A] },
    { word: "QTH", lead: [65, 64, 62, 61, 69, 65, 64, 62, 61], bass: [38, 33], chord: [Dm, A] },
    { word: "ANT", lead: [70, 69, 65, 61, 62], bass: [34, 38], chord: [Bb, Dm] }] },
  thaw: { step: 0.105, drums: light, phrases: [       // the road song again, in a major key
    { word: "CQ", lead: [69, 74, 76, 74, 78, 76, 74, 76], bass: [38, 43], chord: [D, G] },
    { word: "CQ", lead: [69, 74, 76, 78, 79, 81, 78, 76], bass: [38, 33], chord: [D, A] },
    { word: "CQ", lead: [79, 83, 81, 79, 78, 76, 74, 76], bass: [43, 38], chord: [G, D] },
    { word: "CQ", lead: [76, 78, 79, 76, 74, 73, 71, 74], bass: [33, 38], chord: [A, D] }] },
};
const music = { name: null, bus: null, phrase: 0, next: 0 };
function play(name) {
  if (music.name === name) return;
  if (music.bus) { const old = music.bus; old.gain.linearRampToValueAtTime(0, sound.ctx.currentTime + 0.3); setTimeout(() => old.disconnect(), 400); }
  Object.assign(music, { name, bus: null, phrase: 0, next: 0 });
}
/** Called every frame: writes the next two bars when they're nearly due, and keeps quiet while anyone is sending. */
function conduct() {
  const { ctx } = sound;
  if (!ctx || RATE !== 1) return;
  const level = tone.on || keyer.word ? 0 : [0, 0.35, 0.8][save.music];
  sound.music.gain.setTargetAtTime(level, ctx.currentTime, level ? 0.4 : 0.05);
  if (!music.name) return;
  if (!music.bus) { music.bus = ctx.createGain(); music.bus.connect(sound.music); music.next = ctx.currentTime + 0.1; }
  if (music.next < ctx.currentTime - 1) music.next = ctx.currentTime + 0.1;          // the tab was asleep
  if (music.next > ctx.currentTime + 0.4) return;
  const { step, drums, phrases } = SONGS[music.name], { word, lead, bass, chord } = phrases[music.phrase++ % phrases.length];
  const play = (wave, volume, notes) => notes.forEach(({ at, len, midi }) => pluck(music.bus, wave, midi, music.next + at * step, len * step, volume));
  play(sound.thin, 0.075, riff(word, lead));
  play("triangle", 0.17, pulse(bass));
  play(sound.full, 0.016, chords(chord));
  for (let i = 0; i < 32; i++) {
    const at = music.next + i * step, hit = drums[i % 16];
    if (hit === "k") pluck(music.bus, "triangle", 45, at, 0.09, 0.3, 24);
    if (hit === "s") crash(music.bus, at, 0.09, 0.16, 1800);
    if (hit === "h") crash(music.bus, at, 0.03, 0.09, 6000);
  }
  music.next += 32 * step;
}
