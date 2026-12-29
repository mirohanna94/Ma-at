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

// The pharaoh holding an enemy by the hair, for a victory stela. Kush, Libya and Canaan each have their own.
const SMITING_WALLS = {
  kush: "smiting-kush-fresh",
  libya: "smiting-libya-fresh",
  coast: "smiting-coast-fresh",
};
export const smitingWall = (foe) => SMITING_WALLS[foe];

// The other way round: the pharaoh on the ground in front of an enemy, for a stone that the enemy put up.
const ENEMY_STONE_WALLS = {
  kush: "beaten-by-kush-fresh",
  libya: "beaten-by-libya-fresh",
  coast: "beaten-by-coast-fresh",
};
export const enemyStoneWall = (foe) => ENEMY_STONE_WALLS[foe];

// Walls that belong to one scene each.
const SCENE_WALLS = ["masons-fresh", "heart-old", "vineyard-fresh", "senet-fresh", "abydos-fresh"];

// How a wall looks after 0, 1, 2 and 3 or more reigns.
const AGES = ["fresh", "worn1", "worn2", "old"];

export function templeWall(cityId) {
  return TEMPLE_WALLS[cityId];
}

// What a later king has carved over the first scene: himself, with a god who likes him.
const CARVED_OVER = { pyramid: "horus" };
const carvedOver = (type) => CARVED_OVER[type] || "hathor";

// How far a building's paintings have faded: 0 is bright, 3 is nearly gone. Restoring them starts the count again.
export function wallFading(building, reign) {
  const { restored, over, r } = building;
  const painted = Math.max(r, restored ? restored.r : 0, over ? over.r : 0);
  return Math.max(0, Math.min(AGES.length - 1, reign - painted));
}

export function buildingWall(building, reign) {
  const first = BUILDING_WALLS[building.type];
  const fading = wallFading(building, reign);
  if (building.hacked) {
    return (building.over ? carvedOver(building.type) : first) + "-hacked";
  }
  if (building.over) {
    return first + "-over-" + (fading ? "worn2" : "fresh");
  }
  return first + "-" + AGES[fading];
}

// Every picture in public/walls/, in the order the player is likely to need them.
export function everyWall() {
  const firsts = Object.values(BUILDING_WALLS);
  return [
    ...new Set([
      ...Object.values(TEMPLE_WALLS),
      ...SCENE_WALLS,
      ...Object.values(SMITING_WALLS),
      ...Object.values(ENEMY_STONE_WALLS),
      ...[...AGES, "hacked", "over-fresh", "over-worn2"].flatMap((look) =>
        firsts.map((first) => first + "-" + look),
      ),
    ]),
  ];
}
