// Your saved game. It lives in the browser you play in, so nobody needs an account.
const SLOT = "morse-mythology";
const fresh = () => ({ stage: 0, realm: "midgard", ...REALMS.midgard.spots["@"][0], hero: 0, hp: 8, runes: {}, beaten: [], call: "", log: [], key: "hammer", hand: "right", pitch: 550, music: 2, lines: false, line: 0.18, holds: false });

/** Your saved game, or null if there isn't one we can use. */
function savedGame() {
  try {
    const game = JSON.parse(localStorage.getItem(SLOT));
    return game?.stage > 0 && STAGES[game.stage] && Object.keys(game.runes ?? {}).every(word => word in RUNES) && (game.realm ?? "midgard") in REALMS ? Object.assign(fresh(), game) : null;
  } catch { return null; }
}
let save = savedGame() ?? fresh(), canSave = true;
function store() {
  try { localStorage.setItem(SLOT, JSON.stringify(save)); canSave = true; } catch { canSave = false; }          // some private windows can't; the game still plays
  linkLesson();
}
