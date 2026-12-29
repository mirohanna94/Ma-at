// The stones that enemies have put up after beating Egypt. state.enemyStones keeps them, explained in docs/STATE.md. They
// outlast a reign: the pharaoh who finds one may be the child or grandchild of the one who is on the ground in it.
import { putUpStatue } from "./city-growth.js";
import { landMemory } from "./land.js";
import { state } from "./state.js";

// Saves made before there were any have none.
const allStones = () => (state.enemyStones ??= []);
export const findStone = (id) => allStones().find((stone) => stone.id === id);

// The one that stands in an enemy's own country.
export const stoneAbroad = (foe) =>
  allStones().find((stone) => stone.foe === foe && stone.city === undefined && !stone.end);
export const stonesOnTheMap = () =>
  allStones().filter((stone) => stone.city === undefined && !stone.end && stone.known);

export function enemyPutsUpStone(facts) {
  const stones = allStones();
  const stone = {
    id: 1 + Math.max(0, ...stones.map(({ id }) => id)),
    turn: state.turn,
    reign: state.reign,
    king: state.king.n,
    ...(state.king.f ? { f: 1 } : {}),
    ...facts,
  };
  stones.push(stone);
  return stone;
}

const worksOf = (city) => landMemory().cities[city];
const isEnemyStone = (id) => (work) => work.kind === "enemyStone" && work.stone === id;

export const stoneStandsIn = (city, stone) => !!worksOf(city)?.works?.some(isEnemyStone(stone.id));

export function standStoneIn(city, stone) {
  landMemory();
  putUpStatue(city, "enemyStone", { given: 1, stone: stone.id });
}

export function takeStoneFrom(city, stone) {
  const home = worksOf(city);
  home.works = (home.works ?? []).filter((work) => !isEnemyStone(stone.id)(work));
}

// Carved again, with the pharaoh standing. It keeps its place.
export function turnStoneIn(city, stone) {
  const work = worksOf(city)?.works?.find(isEnemyStone(stone.id));
  if (work) {
    delete work.stone;
    Object.assign(work, { kind: "victoryStela", reign: state.reign, king: state.king.n });
  }
}
