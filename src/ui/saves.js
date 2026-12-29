// Saving to and loading from the browser. Never change the save name, or saved games are lost.
import { buildersAreSentToTheirWork } from "../guilds/guild-tasks.js";
import { canalMenAreBuilders } from "../guilds/guilds.js";
import { savedGame } from "../rules/saving.js";
import { state } from "../rules/state.js";

const SAVE_KEY = "maat-kings-1";
// A game that began from a random reign is kept beside the player's own, and never in its place.
const RANDOM_SAVE_KEY = "maat-random-1";

const keyNow = () => (state.sampled ? RANDOM_SAVE_KEY : SAVE_KEY);

export function saveGame() {
  try {
    const saved = savedGame();
    if (saved) {
      localStorage.setItem(keyNow(), saved);
    }
  } catch {}
}

// Shedet used to be called Crocodilopolis, and older games have that in their letters and news. Its key hasn't changed.
export const withNewNames = (saved) => saved.replaceAll("Crocodilopolis", "Shedet");

function load(key) {
  try {
    const saved = localStorage.getItem(key);
    const game = saved && JSON.parse(withNewNames(saved));
    if (game) {
      canalMenAreBuilders(game);
      buildersAreSentToTheirWork(game);
    }
    return game;
  } catch {
    return null;
  }
}

export const loadGame = () => load(SAVE_KEY);
export const loadRandomGame = () => load(RANDOM_SAVE_KEY);

// Once the last reign is over.
export function forgetGame() {
  try {
    localStorage.removeItem(keyNow());
  } catch {}
}
