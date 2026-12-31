// How much detail this computer gets. A phone or a tablet draws the lighter version of whatever is heavy.
// `spared` is on once even fewer pixels didn't make the game quick enough (steady-speed.js): then the soft shade goes, and half of the crops.
export const spared = { on: false };
export const isRich = !globalThis.matchMedia?.("(pointer: coarse)").matches;
