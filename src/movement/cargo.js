// What each kind of goods looks like once it's packed, and how much room a boat has for it on her deck.
import { CARGO_DECK } from "../art/sailing-boats.js";
import { isWorn } from "../rules/boats.js";

export const CEDAR_SIZE = 0.38;
// Packed as the people who made them pack them. What floats off when a boat sinks is the same (boat-sinks.js).
export const CARGO = {
  stone: "smallBlock",
  gold: "goldBar",
  copper: "copperBar",
  papyrus: "papyrusRolls",
  linen: "linenBale",
  acacia: "acaciaLogs",
};

export const CEDAR = { size: CEDAR_SIZE, deck: CARGO_DECK * CEDAR_SIZE, hold: [-0.35, 0.05, 1.75] };

const SIZES = { gold: 1.6, copper: 1.6, stone: 0.8 };
export const sizeAboard = (thing) => SIZES[thing] ?? 1;

const PIECES = 3; // for each one of it, so that a full boat is full to look at
const MOST = 10;
// One name for each thing to be carried: ["gold", "gold", "linen"]. Feluccas share it out among them.
export function piecesOf(loads, among = 1) {
  return loads
    .flatMap(({ metal, n }) => Array(Math.max(1, Math.round((n * PIECES) / among))).fill(metal))
    .slice(0, MOST);
}

// Where the thing with this number lies on a cedar boat: how far to the side, how far forward, and how high.
export function placeInHold(index) {
  return [((index % 2) - 0.5) * 0.5, CEDAR.hold[Math.floor(index / 2) % 3], Math.floor(index / 6) * 0.08];
}

// Water gets in between the planks of a worn boat, for anybody who looks.
const LOW = 0.05;
export const lowWhenWorn = (boat) => (boat && isWorn(boat) ? LOW : 0);
