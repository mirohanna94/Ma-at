// Everybody who waits to see the pharaoh, as { scene, name, turn }. Kept apart from line.js, which knows who people are, so
// that any file can ask for the list.
export const line = [];
export const clearLine = () => (line.length = 0);
