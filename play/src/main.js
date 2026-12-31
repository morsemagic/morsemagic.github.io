// Starting up: the title screen, the menu, the keyboard and the clock.
const calm = matchMedia("(prefers-reduced-motion: reduce)");

let busy = 0, quietUntil = 0, touching = matchMedia("(pointer: coarse)").matches;
const held = new Set();
/** Runs a piece of story. The world waits until it's over. inside means another piece is already running. */
async function script(story, inside = false) {
  if (busy && !inside) return;
  busy++;
  try { await story(); } finally { busy--; store(); }
}
const levers = () => save.hand === "right" ? ["dit", "dah"] : ["dah", "dit"];         // right hand: the thumb is on the left, and sends dits

const SETTINGS = [
  { label: () => `KEY: ${save.key === "hammer" ? "HAMMER (STRAIGHT)" : "BLADES (PADDLES)"}`, turn: () => save.key = save.key === "hammer" ? "blades" : "hammer" },
  { label: () => `HAND: ${save.hand.toUpperCase()}`, turn: () => save.hand = save.hand === "right" ? "left" : "right" },
  { label: () => `TONE: ${save.pitch} HZ`, turn: () => { save.pitch = { 450: 500, 500: 550, 550: 600, 600: 700, 700: 450 }[save.pitch]; hear("E"); } },
  { label: () => `MUSIC: ${["OFF", "SOFT", "ON"][save.music]}`, turn: () => save.music = (save.music + 2) % 3 },
  { label: () => `OLD TV LINES: ${save.lines ? "ON" : "OFF"}`, turn: () => { save.lines = !save.lines; tv(); } },
];
/** Only once you have one. People get new call signs, and people mistype them. */
const renaming = { label: () => `CALL SIGN: ${save.call}`, turn: async () => { save.call = await enterCall(save.call) || save.call; } };
const tv = () => document.body.classList.toggle("lines", save.lines);
const page = title => () => { rect(0, 0, W, H, INK); box(6, 6, W - 12, H - 12); centered(title, 20, GOLD); };
async function openMenu() {
  const walking = front() === world && save.runes.QTH;                           // not in the middle of a lesson or a fight
  for (let at = 0; ;) {
    const items = [
      { label: "KEEP PLAYING" }, ...(walking ? [{ label: "QTH: BACK TO THE TREE", home: true }] : []), { label: "MY RUNES", go: openRunes }, { label: "SAVE CODE", go: () => showCode() },
      ...(save.log.length ? [{ label: "MY LOG", go: openLog }] : []),
      ...[...SETTINGS, ...(save.call ? [renaming] : [])].map(setting => ({ label: setting.label(), go: async () => { await setting.turn(); store(); } })),
      { label: "SAVE AND QUIT", quit: true },
    ];
    at = await choose(items, { x: 34, y: 42, tall: Math.min(19, Math.floor(174 / items.length)), wide: 210, back: true, start: at, frame: () => { page("MENU")(); centered(canSave ? "SAVED IN THIS BROWSER" : "CAN'T SAVE HERE, SORRY", 219, DIM); } });
    if (at <= 0) return;
    if (items[at].home) { await call("QTH", "Take me home: QTH"); return travel(realm.name); }
    if (!items[at].quit) await items[at].go();
    else if (!save.stage || await showCode("QUIT")) { store(); quit(); return new Promise(() => {}); }
  }
}
async function openLog() {
  const pages = Math.ceil(save.log.length / 9);
  for (let at = 0, n = pages - 1; ;) {
    const frame = () => {
      page("MY LOG")();
      save.log.slice(n * 9, n * 9 + 9).forEach(({ call, rst, who, band }, i) => { const y = 42 + i * 17; text(band, 20, y, DIM); text(call, 56, y, PAPER); text(rst, 126, y, GOLD); text(who, 160, y, DIM); });
      centered(`${save.log.length} CONTACT${save.log.length > 1 ? "S" : ""}. PAGE ${n + 1} OF ${pages}`, 198, DIM);
    };
    at = await choose([{ label: "EARLIER" }, { label: "BACK" }], { cols: 2, x: 60, y: 214, wide: 96, back: true, start: 1, frame });
    if (at) return;
    n = (n + pages - 1) % pages;
  }
}
async function openRunes() {
  for (let at = 0; ;) {
    const keys = Object.keys(save.runes).sort((a, b) => Object.keys(RUNES).indexOf(a) - Object.keys(RUNES).indexOf(b)), cols = keys.length > 9 ? 2 : 1;
    const frame = () => {
      page("MY RUNES")();
      keys.forEach((key, i) => { const { step } = save.runes[key]; for (let n = 0; n < 4; n++) rect(cols > 1 ? 88 + i % 2 * 114 + n * 10 : 118 + n * 14, 39 + Math.floor(i / cols) * 16, cols > 1 ? 7 : 10, 6, n <= step ? step === 3 ? GOLD : "#3ce0a0" : "#39415f"); });
      if (!keys.length) return centered("None yet. See the old man.", 90, DIM);
      const key = keys[front().at], lines = key ? wrap(RUNES[key].reveal[0].slice(key === "CALL" ? 3 : wordOf(key).length + 2)) : ["Pick one to hear it. When all", "four bars are gold, you know", "it as one sound."];
      lines.forEach((line, i) => centered(line, 200 + i * 11, DIM));
    };
    at = await choose([...keys.map(key => ({ label: wordOf(key) })), { label: "BACK" }], { cols, x: cols > 1 ? 26 : 34, y: 38, wide: cols > 1 ? 114 : 210, back: true, start: at, frame });
    if (at < 0 || at === keys.length) return;
    hear(wordOf(keys[at]), GAPS[save.runes[keys[at]].step]);
  }
}
const dashed = code => `${code.slice(0, 3)}-${code.slice(3)}`;
/** Browsers only allow the clipboard while a key or mouse button is going down, or a finger is coming up. */
const whenAllowed = act => touching ? addEventListener("pointerup", act, { once: true }) : act();
async function copy(words) {
  try { await navigator.clipboard.writeText(words); return true; } catch { /* not allowed here, so try the old way */ }
  const field = Object.assign(document.createElement("textarea"), { value: words, readOnly: true });
  field.style.cssText = "position:fixed;top:0;opacity:0";
  document.body.append(field);
  field.select();
  try { return document.execCommand("copy"); } finally { field.remove(); }
}
/** The code to keep. Resolves with true when they're done, or false for back. */
async function showCode(done = "BACK") {
  const code = dashed(saveCode(save)), words = ["Keep it somewhere safe. On", "any phone or computer, pick", "ENTER CODE, then type it or", "paste it, to carry on from", "this part of the story.", "You get a new one as you go."];
  let status = "";
  const frame = () => {
    page("SAVE CODE")();
    centered(code, 44, "#ffffff", 3);
    centered(status || `${touching ? "Tap" : "Click"} the code to copy it.`, 78, GOLD);
    words.forEach((line, i) => centered(line, 102 + i * 14 + (i > 4 ? 6 : 0), PAPER));
  };
  for (let at = 0; ;) {
    const answer = choose([{ label: "COPY" }, { label: done }], { cols: 2, x: 74, y: 208, wide: 80, back: true, start: at, frame, tapped: (x, y) => y > 36 && y < 92 ? 0 : -1 });
    if (!at) aloud(`Your save code is ${[...code.replace("-", "")].join(" ")}. ${words.join(" ")}`);
    at = await answer;
    if (at) return at === 1;
    whenAllowed(async () => { status = await copy(code) ? "COPIED!" : "Please write it down."; aloud(status); });
    at = 1;
  }
}
/** The player types, pastes or picks a code. ready is the one this browser already has, filled in for them. Resolves with a code that works, or null for back. */
async function enterCode(ready = "") {
  const DEL = SIGNS.length, BACK = DEL + 1, PLAY = DEL + 2, PASTE = DEL + 3, keys = [...SIGNS, "DEL", "BACK", "PLAY", "PASTE"], x = 32, y = 98, wide = 44, tall = 22, cols = 5;
  let typed = ready, filled = ready !== "", trouble = "";
  const frame = t => {
    page("ENTER YOUR CODE")();
    for (let i = 0; i < 6; i++) { const left = 44 + (i + (i > 2)) * 24; rect(left, 62, 20, 2, i === typed.length && Math.sin(t * 6) > 0 ? GOLD : DIM); if (typed[i]) text(typed[i], left, 36, trouble && typed.length === 6 ? ORANGE : "#ffffff", 3); }
    text("-", 116, 36, DIM, 3);
    centered(trouble || (filled ? "Your last game. Pick PLAY." : touching ? "Tap each one, or PASTE." : "Type it, or pick each one."), 74, trouble || filled ? GOLD : DIM);
    [...SIGNS].forEach((_, i) => rect(x - 14 + i % cols * wide, y - 6 + Math.floor(i / cols) * tall, 36, 19, "#1b2650"));
  };
  const keyed = (key, pasted) => {
    if (!pasted) return key === "Backspace" ? DEL : keys.indexOf(sign(key) || "none");
    typed = [...(key.match(/\b\w{3}-\w{3}\b/)?.[0] ?? key)].map(sign).join("").slice(0, 6);
    filled = false;
    return PLAY;
  };
  for (let at = filled ? PLAY : 0; ;) {
    at = await choose(keys.map(label => ({ label })), { x, y, wide, tall, cols, start: at, back: true, frame, keyed });
    if (at < 0 || at === BACK) return null;
    trouble = "";
    if (at === PASTE) {
      whenAllowed(async () => { try { const found = await navigator.clipboard.readText(); front()?.type?.(found, true); } catch { trouble = "Can't paste here. Type it."; } });
      continue;
    }
    if (at === DEL) typed = typed.slice(0, -1);
    if (at < DEL) typed = filled ? keys[at] : (typed + keys[at]).slice(0, 6);
    filled = false;
    if (typed.length === 6) {
      if (readCode(typed)) { sfx("rune"); return typed; }
      trouble = "Not quite. Check each one.";
      sfx("hurt");
    } else if (at === PLAY) trouble = "It takes all six.";
  }
}
const CALL_SIGN = /^(?=.*\d)(?=.*[A-Z])[A-Z0-9]{3,7}$/;
/** The player types or picks their own call sign. Resolves with it, or null for back. */
async function enterCall(ready = "") {
  const keys = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", "←", "OK"], DEL = 36, OK = 37, x = 26, y = 94, wide = 27, tall = 22, cols = 8;
  let typed = ready, trouble = "", hands = false;
  const frame = t => {
    page("YOUR CALL SIGN")();
    const left = W / 2 - 84;
    for (let i = 0; i < 7; i++) { rect(left + i * 24, 58, 20, 2, i === typed.length && Math.sin(t * 6) > 0 ? GOLD : DIM); if (typed[i]) text(typed[i], left + i * 24, 34, "#ffffff", 2.5); }
    centered(trouble || (touching ? "Tap it, then OK." : "Type it, then press ENTER."), 70, trouble ? GOLD : DIM);
    centered("It stays in this browser.", 212, DIM);
    keys.forEach((key, i) => rect(x - 9 + i % cols * wide, y - 6 + Math.floor(i / cols) * tall, 24, 19, key === "OK" ? "#2c6b57" : key === "←" ? "#39415f" : "#1b2650"));
  };
  const keyed = (key, pasted) => { if (pasted) return -1; const i = key === "Backspace" ? DEL : key.length === 1 ? keys.indexOf(key.toUpperCase()) : -1; hands = i >= 0; return i; };
  for (let at = ready ? OK : 0; ;) {
    at = await choose(keys.map(label => ({ label })), { x, y, wide, tall, cols, start: at, back: true, frame, keyed });
    if (at < 0) return null;
    trouble = "";
    if (at === DEL) typed = typed.slice(0, -1);
    else if (at < DEL) typed = (typed + keys[at]).slice(0, 7);
    else if (CALL_SIGN.test(typed)) return typed;
    else trouble = "Letters and a number, please.";
    if (hands) at = OK;                                                          // after typing, Enter should finish it
    hands = false;
  }
}
/** Your own call sign, or a new one if you haven't got one. */
async function nameYourself() {
  for (;;) {
    if (await choose([{ label: "I HAVE A CALL SIGN" }, { label: "I HAVEN'T GOT ONE YET" }], { head: "Who are you?", wide: 220 })) return "Q2NEW";
    const mine = await enterCall();
    if (mine) return mine;
  }
}
/** Back to the title. A lesson or battle you were in the middle of is dropped, and starts over when you continue. */
function quit() {
  keyer.word = null;
  keyer.held.clear();
  held.clear();
  sidetone(false);
  hush();
  scenes.length = tweens.length = busy = 0;
  Object.assign(hero, { to: null, path: [] });
  title();
}
/** Under the screen: the video lesson that goes with the last word you learned. */
function linkLesson() {
  const word = Object.keys(save.runes).at(-1), rune = RUNES[word], link = document.getElementById("lesson");
  link.href = rune ? `https://morsemagic.github.io/lessons/${rune.page}/` : "https://morsemagic.github.io/";
  link.textContent = !rune ? "Watch the video lessons" : `Watch${rune.lesson ? ` lesson ${rune.lesson}` : ""}: ${rune.title ?? word}`;
}

async function title() {
  const scene = push({
    draw(t) {
      sky(t, 1.2, 200);
      hills(196, "#16204a", 4, 22);
      rect(0, 206, W, 34, "#cfdcf0"); rect(0, 206, W, 1, "#ffffff");
      yagidrasil(W / 2, 214, 168, "winter");
      raven("dah", 62, 190, false, false, 2, true); raven("dit", 176, 198, false, true, 2, true);
      const logo = (words, y, scale) => { for (const [dx, dy, color] of [[2, 2, INK], [-1, 0, INK], [1, 0, INK], [0, -1, INK], [0, 0, null]]) if (color) centered(words, y + dy, color, scale, W / 2 + dx); centered(words, y, scale > 3 ? GOLD : PAPER, scale); };
      logo("MORSE", 26, 5); logo("MYTHOLOGY", 68, 3);
      text("MORSE MAGIC PRESENTS", 48, 10, "#c9d6ff");
    },
    press() {}, tap() {},
  });
  play("road");
  const game = savedGame(), high = game ? 64 : 46, frame = () => box(70, 212 - high, 116, high);
  const options = [...(game ? [{ label: "CONTINUE", note: `${STAGES[game.stage].goal}\n${dashed(saveCode(game))}` }, { label: "NEW GAME" }] : [{ label: "START" }]), { label: "ENTER CODE" }];
  const resume = from => { save = from; tv(); Object.assign(hero, { x: save.x, y: save.y, dir: "down" }); drop(scene); enter(); };
  while (true) {
    const { label } = options[await choose(options, { x: 92, y: 222 - high, tall: 18, wide: 110, frame, noteColor: INK })];
    if (label === "CONTINUE") return resume(game);
    const code = label === "ENTER CODE" ? await enterCode(game ? saveCode(game) : "") : null, coded = code && readCode(code);
    if (label === "ENTER CODE" && !code) continue;
    if (game && code === saveCode(game)) return resume(game);                    // the one already here, so carry on from the very same step
    if (game && await choose([{ label: "KEEP MY GAME" }, { label: coded ? "USE THE CODE" : "START OVER" }], { head: "Erase your saved game?", wide: 200, back: true }) !== 1) continue;
    if (!coded) break;
    const { pitch, music: volume, lines, line } = save;
    resume(Object.assign(fresh(), { pitch, music: volume, lines, line }, coded));
    save.hp = most();
    return store();
  }
  const { key, hand, pitch, music: volume, lines, line } = save;
  save = Object.assign(fresh(), { key, hand, pitch, music: volume, lines, line });
  save.hero = await choose(HEROES.map(h => ({ label: h.name })), { x: 104, y: 74, tall: 44, wide: 130, frame: t => { page("WHO ARE YOU?")(); HEROES.forEach((h, i) => { rect(66, 62 + i * 44, 26, 28, "#b9cae3"); person(71, 67 + i * 44, h, "down", Math.floor(t * 4) % 4); }); } });
  drop(scene);
  const dark = push({ draw(t) { sky(t, 0.15); }, press() {}, tap() {} });
  await say("", "In the old days the nine bands were never quiet. Gods talked to farmers. Farmers talked to ships.");
  await say("", "It all went through YAGIDRASIL, the World Antenna, one word at a time.");
  await say("", "Then the wolf Skoll ate the sunspots, and the bands went cold.");
  await say("", "People still listened. But nobody called, because nobody answered. And nobody answered, because nobody called.");
  await say("", "That was forty winters ago.");
  Object.assign(hero, { x: save.x, y: save.y, dir: "up" });
  drop(dark);
  enter();
}
function enter() {
  visit(save.realm);
  push(world);
  play(realm.song());
  store();
  if (save.runes.CALL && !save.call) script(async () => { await say("", "A code brings back your story, but it can't hold your name."); save.call = await nameYourself(); });
}

// ---- Keys, mouse and touch. While you're sending, everything goes to your key.
const ACTIONS = { ArrowUp: "up", KeyW: "up", ArrowDown: "down", KeyS: "down", ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", Space: "ok", Enter: "ok", NumpadEnter: "ok", Escape: "back", Backspace: "back", KeyM: "back", KeyR: "again" };
// USB key adapters type for you: left and right Ctrl, or [ and ]. A straight key may be wired to either one.
const ADAPTER = ["ControlLeft", "ControlRight", "BracketLeft", "BracketRight"];
const GLASS = 0.45, ARROWS = 0.3;                           // seconds before a paddle you press surely isn't a tap, on a touch screen and on the keyboard
const LEFT = ["ArrowLeft", "BracketLeft", "KeyZ", "ControlLeft"], RIGHT = ["ArrowRight", "BracketRight", "KeyX", "ControlRight"];
const sending = () => keyer.word && front()?.sending;
const leverFor = code => save.key === "hammer" ? ["Space", "Enter", ...ADAPTER].includes(code) ? "key" : null : LEFT.includes(code) ? levers()[0] : RIGHT.includes(code) ? levers()[1] : null;
addEventListener("keydown", event => {
  if (event.metaKey || event.altKey || event.target.closest?.("a")) return;
  wake();
  if (event.code in ACTIONS || LEFT.includes(event.code) || RIGHT.includes(event.code)) event.preventDefault();
  if (event.repeat) return;
  touching = false;
  if (!event.ctrlKey && front()?.type?.(event.key)) return event.preventDefault();
  const action = ACTIONS[event.code];
  if (sending()) {
    const lever = leverFor(event.code);
    if (lever) return keyer.down(lever, ADAPTER.includes(event.code) ? 0 : ARROWS);
    if (action === "again" || action === "back") return front().press(action);
    if (action) front().oops = now() + 1.6;
    return;
  }
  if (["up", "down", "left", "right"].includes(action)) held.add(action);
  if (action && now() > quietUntil) front()?.press(action);
});
addEventListener("keyup", event => {
  held.delete(ACTIONS[event.code]);
  const lever = leverFor(event.code);
  if (lever) keyer.up(lever);
});
addEventListener("paste", event => { if (front()?.type?.(event.clipboardData.getData("text"), true)) event.preventDefault(); });
const fingers = new Map();                                 // what to do when each one lifts
addEventListener("pointerdown", event => {
  if (event.target.closest("a") || event.button) return;
  event.preventDefault();
  window.focus();                                          // inside another page's frame, a click wouldn't bring the keyboard back by itself
  wake();
  touching = event.pointerType !== "mouse";
  const area = canvas.getBoundingClientRect(), x = (event.clientX - area.left) / area.width * W, y = (event.clientY - area.top) / area.height * H;
  if (sending()) {
    if (x > W - 84 && x < W && y > PANEL && y < PANEL + 20) return front().press("again");
    const lever = save.key === "hammer" ? "key" : levers()[event.clientX < document.documentElement.clientWidth / 2 ? 0 : 1];
    fingers.set(event.pointerId, () => keyer.up(lever));
    return keyer.down(lever, GLASS, true);
  }
  if (now() <= quietUntil) return;
  const control = event.target.closest("[data-act]");
  if (control) fingers.set(event.pointerId, deck.press(control, event));
  else if (y <= H && (!deck.on() || x >= 0 && x <= W)) front()?.tap(x, y);
}, { passive: false });
addEventListener("pointermove", event => deck.slide(event));
for (const name of ["pointerup", "pointercancel"]) addEventListener(name, event => { fingers.get(event.pointerId)?.(); fingers.delete(event.pointerId); });
for (const name of ["pointerup", "touchend", "click"]) addEventListener(name, wake);        // phones allow sound when a finger lifts, not when it lands
addEventListener("contextmenu", event => { if (!event.target.closest("a")) event.preventDefault(); });
addEventListener("blur", () => { held.clear(); for (const lever of [...keyer.held]) keyer.up(lever); });

let before = now();
function frame() {
  const t = now(), dt = Math.min(0.1 * RATE, t - before);
  before = t;
  followTone();
  keyer.tick();
  conduct();
  for (const tween of [...tweens]) {
    const k = Math.min(1, (t - tween.from) / tween.seconds);
    tween.step(k);
    if (k === 1) { tweens.splice(tweens.indexOf(tween), 1); tween.done(); }
  }
  for (let left = dt; left > 0; left -= 0.05) world.tick(Math.min(left, 0.05));
  rect(0, 0, W, H, INK);
  for (const scene of [...scenes]) scene.draw(t);
  easel.show(glass);
  deck.draw();
  requestAnimationFrame(frame);
}
tv();
linkLesson();
title();
frame();
