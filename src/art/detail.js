// How much detail this computer gets. A phone or a tablet draws the lighter version of whatever is heavy.
export const isRich = !globalThis.matchMedia?.("(pointer: coarse)").matches;
