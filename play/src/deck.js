// On a phone: a console around the picture, with controls for whatever you're doing. It's below the picture when the phone is upright, and on both sides when it's turned.
const PAD = ["QWERTYUIOP", "ASDFGHJKL<", "ZXCVBNM_?!"];                       // only for touch. < is delete, _ is a gap, ? plays it again and ! is OK
/** The keyboard right now. Once you've learned the numbers, they get a row of their own. */
const padRows = () => save.runes.NUM ? ["1234567890", ...PAD] : PAD;
const deck = {
  on: () => document.body.classList.contains("phone"),
  mode: "pad", was: "",                                                         // pad walks and picks, key sends, keys copies
  build() {
    const button = (label, act, name = label, kind = "") => `<button type="button" tabindex="-1" class="${kind}" data-act="${act}" aria-label="${name}">${label}</button>`;
    const special = { "<": ["⌫", "Delete", "dim"], "!": ["OK", "OK", "go"], _: ["_", "Gap", "dim"], "?": ["?", "Hear it again", "dim"] };
    const keys = from => ["1234567890", ...PAD].map((row, i) => [...row.slice(from, from + 5)].map(char => { const [label, name, kind = ""] = special[char] ?? [char, char]; return button(label, char, name, i ? kind : `${kind} number`); }).join("")).join("");
    const lever = '<div class="lever"><i></i><span></span></div>';
    document.getElementById("left").innerHTML = `<div class="pad"><div class="cross" data-act="cross"><i>▲</i><i>◀</i><i>▶</i><i>▼</i></div></div><div class="key">${lever}</div><div class="keys">${keys(0)}</div>`;
    document.getElementById("right").innerHTML = `<div class="pad">${button("AGAIN", "again", "Hear it again", "round again")}${button("OK", "ok", "OK", "round go")}${button("MENU", "back", "Menu", "round back")}</div><div class="key">${lever}</div><div class="keys">${keys(5)}</div>`;
  },
  /** Called every frame, but only touches the page when something has changed. */
  draw() {
    if (!this.on()) return;
    const scene = front(), walking = scene === world && !busy, send = sending();
    const picking = walking || scene?.options || scene?.next;
    this.mode = scene?.copying ? "keys" : send ? "key" : picking ? "pad" : this.mode;           // while you're only listening, it stays as it was, but dark
    const names = save.key === "hammer" ? ["key", "key"] : levers(), down = names.map(name => keyer.held.has(name));
    const ok = walking ? "TALK" : scene?.options ? "OK" : "NEXT", back = walking ? "MENU" : scene?.back ? "BACK" : "";
    const state = [this.mode, !!(picking || send || scene?.copying), ok, back, !!scene?.again, names, down, !!save.runes.NUM].join();
    if (state === this.was) return;
    this.was = state;
    const { body } = document, find = act => document.querySelector(`.pad [data-act=${act}]`);
    body.dataset.deck = this.mode;
    body.classList.toggle("dark", !(picking || send || scene?.copying));
    body.classList.toggle("numbers", !!save.runes.NUM);
    body.classList.toggle("hammer", save.key === "hammer");
    find("ok").textContent = ok;
    find("back").textContent = back;
    find("back").hidden = !back;
    find("again").hidden = !scene?.again;
    document.querySelectorAll(".lever").forEach((plate, i) => { plate.className = `lever ${names[i]} ${down[i] ? "down" : ""}`; plate.lastChild.textContent = names[i] === "key" ? "HOLD" : names[i].toUpperCase(); });
  },
  /** Which way the thumb is leaning. It can slide from one arrow to the next without lifting. */
  lean(event) {
    const area = document.querySelector(".cross").getBoundingClientRect(), x = event.clientX - area.left - area.width / 2, y = event.clientY - area.top - area.height / 2;
    return Math.hypot(x, y) < area.width * 0.1 ? null : Math.abs(x) > Math.abs(y) ? x < 0 ? "left" : "right" : y < 0 ? "up" : "down";
  },
  /** A finger came down on the console. Returns what to do when it lifts. */
  press(control, event) {
    const { act } = control.dataset, scene = front();
    control.classList.add("down");
    if (act === "cross") {
      const dir = this.lean(event);
      if (dir) { held.add(dir); scene?.press(dir); }
      this.thumb = event.pointerId;
    } else if (act.length > 1) scene?.press(act);
    else if (act === "!") scene?.press("ok");
    else scene?.type?.(act === "<" ? "Backspace" : act);
    return () => { control.classList.remove("down"); if (act === "cross") { held.clear(); this.thumb = null; } };
  },
  slide(event) {
    if (event.pointerId !== this.thumb) return;
    const dir = this.lean(event);
    if (dir && !held.has(dir)) { held.clear(); held.add(dir); }
  },
};
deck.build();
