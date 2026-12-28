// Saving to and loading from the browser. Never change the save name, or saved games are lost.
import { savedGame } from "../rules/saving.js";
import { withEgyptianNames } from "../text/place-names.js";

export const SAVE_KEY = "maat-kings-1";

export function saveGame() {
  try {
    const saved = savedGame();
    if (saved) {
      localStorage.setItem(SAVE_KEY, saved);
    }
  } catch {}
}

export function loadGame() {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    return saved && JSON.parse(withEgyptianNames(saved));
  } catch {
    return null;
  }
}
