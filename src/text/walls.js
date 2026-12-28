// Which carved wall goes with which place or moment. The pictures are in public/walls/.
// Walls made in the player's own time are bright. Walls that were there before are worn.

// Seen when the king visits a city's temple. The older the real wall already was in 1070 BC, the more worn.
const TEMPLE_WALLS = {
  bub: "cat-worn2",
  mem: "carpenters-old",
  her: "rope-old",
  hrm: "scribes-old",
  wst: "thutmose-old",
  sai: "weavers-old",
  abd: "abydos-worn2",
  edf: "horus-worn2",
  ele: "ships-worn2",
};

const BUILDING_WALLS = {
  pyramid: "hathor",
  temple: "amun-boat",
  obelisks: "horus",
  fort: "smiths",
  quay: "fishermen",
};

// How a wall looks after 0, 1, 2 and 3 or more reigns.
const AGES = ["fresh", "worn1", "worn2", "old"];

export function templeWall(cityId) {
  return TEMPLE_WALLS[cityId];
}

// How far a building's paintings have faded: 0 is bright, 3 is nearly gone. Restoring them starts the count again.
export function wallFading(building, reign) {
  const painted = building.restored ? building.restored.r : building.r;
  return Math.max(0, Math.min(AGES.length - 1, reign - painted));
}

export function buildingWall(building, reign) {
  const look = building.hacked ? "hacked" : AGES[wallFading(building, reign)];
  return BUILDING_WALLS[building.type] + "-" + look;
}
