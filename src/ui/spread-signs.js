// Moves the signs of a city apart when they are on top of each other. A sign goes higher if there is room, and lower if it would
// end up behind what is written at the top of the screen.
const APART = 27;

// Each sign has x, y (its foot), half (half its width), and `off` if its place is out of sight, so that it can hang anywhere. Signs
// that point at their place choose first. `least` is the highest that a foot can be. Gives back how far up each
// sign goes, in the same order, and less than 0 for one that goes down.
export function spreadSigns(signs, least) {
  const taken = [];
  const ups = new Map();
  for (const sign of [...signs].sort((first, second) => !!first.off - !!second.off || second.y - first.y)) {
    const hitAt = (y) =>
      taken.find(
        (other) => Math.abs(other.x - sign.x) < other.half + sign.half && Math.abs(other.y - y) < APART,
      );
    const free = (step) => {
      let y = sign.y;
      for (let hit = hitAt(y); hit; hit = hitAt(y)) {
        y = hit.y + step;
      }
      return y;
    };
    const above = free(-APART - 1);
    const y = above >= least ? above : free(APART + 1);
    taken.push({ x: sign.x, y, half: sign.half });
    ups.set(sign, sign.y - y);
  }
  return signs.map((sign) => ups.get(sign));
}
