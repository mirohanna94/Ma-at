// Medjay who guard people out in the desert, and what they eat. This file imports as little as it can, because the crews, the
// harvest and the drawing all ask it. What happens when somebody comes to rob a place is in desert-raids.js.
import { guildPower } from "../guilds/guilds.js";
import { state } from "../rules/state.js";

export const GUARDED_PLACES = ["works", "mine", "copper"]; // whoever builds roads and canals, and the mines
const FED = 1; // grain a season for all of them, and as much again for each place out in the desert
const SPEARS_LAST = 4; // fights

const chief = () => state?.medjay;
export const guardsAt = (place) => !!chief()?.guards?.[place];
export const placesGuarded = () => GUARDED_PLACES.filter(guardsAt);
export const medjayEat = () => (chief() && !state.childhood ? FED * (1 + placesGuarded().length) : 0);

export const sendGuards = (place) => ((chief().guards ??= {})[place] = 1);
export const guardsGoHome = (place) => delete chief().guards?.[place];

// Bronze spears from a smiths' guild. They break in the end.
export const haveSpears = () => (chief()?.spears ?? 0) > 0;
export const smithsCanArm = () => guildPower("smiths") > 0;
export const wantsSpears = () => smithsCanArm() && (chief().spears ?? 0) < SPEARS_LAST / 2;
export const giveSpears = () => (chief().spears = SPEARS_LAST);
