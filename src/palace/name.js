// What the pharaoh's home is called. It is Per-aa, “great house”, until the player calls it something else. People say the name
// wherever the script has “the palace”, so the script itself never changes.
import { state } from "../rules/state.js";

export const FIRST_NAME = "Per-aa";
export const LONGEST_NAME = 24;

export const homeName = () => state?.homeName || FIRST_NAME;

// Keeps whatever the player typed, apart from what could break the page. Nothing at all brings the first name back.
export function renameHome(typed) {
  const name = typed
    .replace(/[<>&\p{Cc}]/gu, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, LONGEST_NAME)
    .trim();
  state.homeName = name === FIRST_NAME ? "" : name;
  return homeName();
}

// “The palace doctor” and “the palace gate” stay as they are, and so do other people's palaces.
const PARTS =
  "archers|bread|cat|cellar|children|court|doctor|floor|garden|gate|guards?|kitchens?|landing|list|of|roof|scribes|seal|staff|steps|stores?|wine";
const HOME = new RegExp(`\\b(?:the|this|my|your(?: own)?) palace\\b(?! (?:${PARTS})\\b)`, "gi");

export const nameTheHome = (text) => (typeof text === "string" ? text.replace(HOME, () => homeName()) : text);
