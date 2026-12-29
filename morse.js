// Morse Magic: plays Morse code in the page, and lights each dit and dah as it sounds.
const MORSE = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  0: "-----", 1: ".----", 2: "..---", 3: "...--", 4: "....-", 5: ".....", 6: "-....", 7: "--...", 8: "---..", 9: "----.",
  "?": "..--..", "=": "-...-", "/": "-..-.", ".": ".-.-.-", ",": "--..--", "@": ".--.-.",
};
const DIT = 0.08;      // seconds: 15 words per minute, the speed of every lesson
const PITCH = 550;

/** When every dit and dah starts and ends, in seconds. gap is the silence between letters, in dits; 3 is normal. */
export function timeline(text, gap) {
  const marks = [];
  let at = 0;
  text.split(" ").forEach((word, w) => {
    if (w) at += gap * 7 / 3;
    [...word].forEach((char, c) => {
      if (c) at += gap;
      [...MORSE[char]].forEach((mark, m) => {
        if (m) at += 1;
        const long = mark === "-" ? 3 : 1;
        marks.push({ start: at * DIT, end: (at + long) * DIT });
        at += long;
      });
    });
  });
  return { marks, length: at * DIT };
}

/** What can be sent in Morse: capitals, single spaces, nothing the table lacks. */
export const sendable = text => [...text.toUpperCase()].filter(c => c === " " || MORSE[c]).join("").replace(/ +/g, " ").trim();

let audio, stopPlaying = () => {};

/** Plays the text. Calls show({ lit, since }) every frame: how many marks have started, and how long the current one has sounded. */
function play(text, gap, show, finished) {
  stopPlaying();
  audio ??= new AudioContext();
  if (navigator.audioSession) navigator.audioSession.type = "playback";      // iPhones: play even when the ring switch is off
  audio.resume();
  const { marks, length } = timeline(text, gap);
  const tone = audio.createOscillator(), key = audio.createGain(), begin = audio.currentTime + 0.15, soft = 0.005;
  tone.frequency.value = PITCH;
  key.gain.value = 0;
  for (const { start, end } of marks) {
    key.gain.setValueAtTime(0, begin + start);
    key.gain.linearRampToValueAtTime(0.35, begin + start + soft);
    key.gain.setValueAtTime(0.35, begin + end - soft);
    key.gain.linearRampToValueAtTime(0, begin + end);
  }
  tone.connect(key).connect(audio.destination);
  tone.start();
  let frame;
  const end = completed => {
    cancelAnimationFrame(frame);
    tone.stop();
    tone.disconnect();
    stopPlaying = () => {};
    show({ lit: completed ? marks.length : 0, since: -1 });
    finished(completed);
  };
  const tick = () => {
    const now = audio.currentTime - begin - (audio.outputLatency || 0);
    if (now >= length) return end(true);
    const lit = marks.filter(m => now >= m.start).length, last = marks[lit - 1];
    show({ lit, since: last && now < last.end ? now - last.start : -1 });
    frame = requestAnimationFrame(tick);
  };
  stopPlaying = () => end(false);
  frame = requestAnimationFrame(tick);
}

/** Draws the text as big letters over their dits and dahs, as large as the box allows. Returns the marks, in order. */
function draw(box, text, gap) {
  const line = document.createElement("div");
  line.className = "line";
  line.style.setProperty("--gap", gap);
  for (const word of text.split(" ")) {
    const group = line.appendChild(document.createElement("div"));
    group.className = "group";
    for (const char of word) {
      const letter = group.appendChild(document.createElement("div"));
      letter.className = "letter";
      letter.appendChild(document.createElement("b")).textContent = char;
      const code = letter.appendChild(document.createElement("div"));
      code.className = "code";
      for (const mark of MORSE[char]) code.appendChild(document.createElement("i")).className = mark === "-" ? "dah" : "dit";
    }
  }
  box.replaceChildren(line);
  const most = parseFloat(getComputedStyle(box).getPropertyValue("--most")), least = 40, room = box.clientWidth;
  line.style.fontSize = `${most}px`;
  let size = Math.min(most, most * room / line.offsetWidth);
  if (size < least) {                                    // too long for one row: break it between words
    line.classList.add("rows");
    const widest = Math.max(...[...line.children].map(g => g.offsetWidth));
    size = Math.min(least, most * room / widest);
  }
  line.style.fontSize = `${Math.floor(size * 10) / 10}px`;
  return [...line.querySelectorAll("i")];
}

/** "Hear it again" on a lesson page, and "Hear any word" where you type your own. */
function player(root) {
  const box = root.querySelector(".word"), go = root.querySelector(".go"), entry = root.querySelector(".entry"), again = root.querySelector(".again");
  const picks = [...root.querySelectorAll(".pick")], note = root.querySelector(".note");
  const gap = () => Number(root.querySelector(".gaps input:checked")?.value ?? 3);
  let text = entry ? sendable(entry.value) : picks[0].dataset.text, marks, waiting;
  const redraw = () => { marks = text ? draw(box, text, gap()) : (box.replaceChildren(), []); };
  const show = ({ lit }) => marks.forEach((m, i) => m.classList.toggle("on", i < lit));
  const halt = () => { clearTimeout(waiting); waiting = 0; stopPlaying(); };
  const start = () => {
    if (!text) return;
    go.textContent = "Stop";
    play(text, gap(), show, completed => {
      if (completed && again.checked) waiting = setTimeout(start, 1200);
      else go.textContent = "Play";
    });
  };
  go.addEventListener("click", () => {
    const busy = go.textContent === "Stop";
    halt();
    go.textContent = "Play";
    if (!busy) start();
  });
  root.addEventListener("change", e => { if (e.target.name === "gap") { halt(); go.textContent = "Play"; redraw(); } });
  for (const pick of picks) pick.addEventListener("click", () => {
    halt();
    picks.forEach(p => p.setAttribute("aria-pressed", p === pick));
    text = pick.dataset.text;
    redraw();
    start();
  });
  entry?.addEventListener("input", () => {
    halt();
    go.textContent = "Play";
    text = sendable(entry.value);
    const typed = entry.value.toUpperCase().replace(/ +/g, " ").trim();
    note.textContent = typed === text ? "" : "You can use letters, numbers and ? = / . , @. Anything else is left out.";
    redraw();
  });
  entry?.addEventListener("keydown", e => { if (e.key === "Enter") { halt(); start(); } });
  let width = 0;
  new ResizeObserver(() => { if (box.clientWidth !== width) { width = box.clientWidth; if (go.textContent === "Play") redraw(); } }).observe(box);
  document.fonts.ready.then(() => { if (go.textContent === "Play") redraw(); });
}

/** The front page: hear a word before you see it, the way every lesson starts. */
function taster(root) {
  const words = JSON.parse(root.dataset.words), box = root.querySelector(".word"), say = root.querySelector(".meaning");
  const go = root.querySelector(".go"), next = root.querySelector(".next"), rings = [...root.querySelectorAll(".ring")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), ask = box.firstElementChild;
  let n = 0;
  const listen = () => {
    const { text, meaning, lesson, href } = words[n], marks = draw(box, text, 3);
    box.classList.add("listening");
    say.textContent = "Listen…";
    go.textContent = "Stop";
    next.hidden = true;
    play(text, 3, ({ lit, since }) => {
      marks.forEach((m, i) => m.classList.toggle("on", i < lit));
      const reach = since < 0 || calm.matches ? 0 : 1 + Math.floor(since / 0.055);      // a dit lights two rings, a dah all four
      rings.forEach((r, i) => r.classList.toggle("on", i < reach));
    }, completed => {
      go.textContent = completed ? "Hear it again" : "Listen";
      next.hidden = !completed;
      box.classList.toggle("listening", !completed);
      if (!completed) { box.replaceChildren(ask); say.textContent = ""; return; }
      const link = document.createElement("a");
      link.href = href;
      link.textContent = `Learn it in ${lesson}`;
      say.replaceChildren(`${text}: ${meaning} `, link);
    });
  };
  go.addEventListener("click", () => go.textContent === "Stop" ? stopPlaying() : listen());
  next.addEventListener("click", () => { n = (n + 1) % words.length; listen(); go.focus(); });
}

/** Swaps a thumbnail for the YouTube player when it is pressed. Nothing loads from YouTube before that. */
function video(link) {
  link.addEventListener("click", e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    stopPlaying();
    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${link.dataset.id}?autoplay=1&rel=0`;
    frame.title = link.dataset.title;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    link.replaceWith(frame);
    frame.focus();
  });
}

document.querySelectorAll(".player").forEach(player);
document.querySelectorAll(".taster").forEach(taster);
document.querySelectorAll(".video a").forEach(video);
