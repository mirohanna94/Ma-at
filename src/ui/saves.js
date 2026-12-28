// Saving to and loading from the browser. Never change the save name, or saved games are lost.
import { savedGame } from "../rules/saving.js";

export const SAVE_KEY = "maat-kings-1";

export function saveGame() {
  try {
    const saved = savedGame();
    if (saved) {
      localStorage.setItem(SAVE_KEY, saved);
    }
  } catch {}
}

// Shedet used to be called Crocodilopolis, and older games have that in their letters and news. Its key hasn't changed.
export const withNewNames = (saved) => saved.replaceAll("Crocodilopolis", "Shedet");

export function loadGame() {
  try {
    const saved = localStorage.getItem(SAVE_KEY);
    return saved && JSON.parse(withNewNames(saved));
  } catch {
    return null;
  }
}
