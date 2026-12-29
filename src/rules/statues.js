// Stone carving. A crew works on one big stone at a time, in its own city, until it's finished: a statue of the pharaoh, a
// sphinx for a temple, or a stone with the names of the dead. It uses stone from the royal store. When it's done the pharaoh
// says which city it's for, and from then on it stands there on the map (city-growth.js). What happens as a season ends is in
// statues-season.js.
import { putUpStatue } from "./city-growth.js";
import { toolsHelp } from "./copper-goods.js";
import { FULL_CREW } from "./city-crews.js";
import { landMemory } from "./land.js";
import { state } from "./state.js";
import { shopSkill } from "./workshops.js";

export const WHAT_TO_CARVE = ["pharaoh", "god", "names"];
const WORK = { pharaoh: 6, god: 5, names: 4 }; // what each takes
export const STONE = { pharaoh: 2, god: 2, names: 1 };
const CARVED = { other: 1, good: 1.7, best: 2.5 }; // by a full crew in a season
const ON_THE_MAP = { pharaoh: "pharaoh", god: "sphinx", names: "namingStone" };

const round = (number) => Math.round(number * 100) / 100;

// Missing in games saved before anybody carved for the palace.
export function carving() {
  return (state.carving ??= { next: "pharaoh", id: 0, blocks: {}, made: [] });
}
export const carvedNext = () => state.carving?.next || "pharaoh";
export function carveNext(what) {
  carving().next = what;
}

// The stone that a crew is working on, by the crew's number.
export const blockOf = (crew) => state.carving?.blocks[crew.id];
export const shareInASeason = (crew, block) => carvesInASeason(crew) / WORK[block.what];
export const shareDone = (block) => Math.min(1, block.done / WORK[block.what]);
export const carvesInASeason = (crew) =>
  (CARVED[shopSkill(crew, "statues")] * toolsHelp("statues") * crew.men) / FULL_CREW;
export const seasonsLeft = (crew, block) =>
  Math.max(1, Math.ceil((WORK[block.what] - block.done) / carvesInASeason(crew) - 0.01));

export function beginBlock(crew) {
  const store = carving();
  return (store.blocks[crew.id] = {
    id: ++store.id,
    what: store.next,
    city: crew.city,
    done: 0,
    year: state.year,
    by: state.king.n,
    reign: state.reign,
  });
}

// The stone is paid for as it's worked. Returns false if there wasn't any.
export function carveBlock(crew, block) {
  const step = Math.min(carvesInASeason(crew), WORK[block.what] - block.done);
  const paidAt = (done) => Math.round((done / WORK[block.what]) * STONE[block.what] * 10) / 10;
  const stone = paidAt(block.done + step) - paidAt(block.done);
  if (state.stone < stone) {
    return false;
  }
  state.stone = Math.round((state.stone - stone) * 100) / 100;
  block.done = round(block.done + step);
  return true;
}

// Work that has to be done again.
export function loseWork(block, share) {
  block.done = round(Math.max(0, block.done - WORK[block.what] * share));
}

export function finishBlock(crew, block) {
  const store = carving();
  delete store.blocks[crew.id];
  store.made.push(block);
  return block;
}

export const pieceById = (id) =>
  state.carving &&
  [...state.carving.made, ...Object.values(state.carving.blocks)].find((piece) => piece.id === id);

export const standing = (index) => !state.cities[index].dead && !state.cities[index].held;

// It goes up in a city, and stays on the map there.
export function standIn(piece, index) {
  piece.at = index;
  landMemory();
  putUpStatue(index, ON_THE_MAP[piece.what], { given: 1, reign: piece.reign, king: piece.by });
}

export const thePiecesIn = (index) => (state.carving?.made || []).filter((piece) => piece.at === index);

export function changeFace(face) {
  carving().face = { is: face, reign: state.reign };
}
export const faceNow = () => (state.carving?.face?.reign === state.reign ? state.carving.face.is : null);
