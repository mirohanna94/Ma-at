// Stone carving. A crew works on one stone at a time, in its own city, until it's finished: a statue of the pharaoh, a giant one,
// a sphinx for a temple, or a stone with the names of the dead. It uses stone from the royal store. When it's done the pharaoh
// chooses the city and the exact place, and from then on it stands there on the map (placed-statues.js). Only a whole guild of
// artisans can carve a giant, and if the guild is gone before it's done, it stays where it lies. What happens as a season ends
// is in statues-season.js.
import { toolsHelp } from "./copper-goods.js";
import { crewById, FULL_CREW } from "./city-crews.js";
import { crewOfGuild, guildOf, guildsOf, isWholeGuild } from "../guilds/guilds.js";
import { clamp } from "../lib/maths.js";
import { state } from "./state.js";
import { shopShare } from "./workshops.js";

export const WHAT_TO_CARVE = ["pharaoh", "giant", "god", "names"];
const WORK = { pharaoh: 2.4, giant: 15, god: 5, names: 4 }; // what each takes
export const STONE = { pharaoh: 0.8, giant: 6, god: 2, names: 1 };
const CARVED = 2.5; // by a full crew of a guild in a season
export const isOfYou = (what) => what === "pharaoh" || what === "giant";

const round = (number) => Math.round(number * 100) / 100;

// Missing in games saved before anybody carved for the palace.
export function carving() {
  return (state.carving ??= { next: "pharaoh", id: 0, blocks: {}, made: [] });
}
// Whether these people can carve a giant, and whether anybody in Egypt can.
const isArtisans = (guild) => guild?.trade === "artists" && isWholeGuild(guild);
export const canCarveGiants = (crew) => isArtisans(guildOf(crew));
export const giantsCanBeCarved = () =>
  guildsOf("artists").some((guild) => isArtisans(guild) && crewOfGuild(guild));
export const carvedNext = (crew) => {
  const next = state.carving?.next || "pharaoh";
  return next === "giant" && !(crew ? canCarveGiants(crew) : giantsCanBeCarved()) ? "pharaoh" : next;
};
export function carveNext(what) {
  carving().next = what;
}

// The stone that a crew is working on, by the crew's number.
export const blockOf = (crew) => state.carving?.blocks[crew.id];
export const shareInASeason = (crew, block) => carvesInASeason(crew) / WORK[block.what];
export const shareDone = (block) => Math.min(1, block.done / WORK[block.what]);
export const carvesInASeason = (crew) =>
  (CARVED * shopShare(crew, "statues") * toolsHelp("statues") * crew.men) / FULL_CREW;
export const seasonsLeft = (crew, block) =>
  Math.max(1, Math.ceil((WORK[block.what] - block.done) / carvesInASeason(crew) - 0.01));

export function beginBlock(crew) {
  const store = carving();
  const what = carvedNext(crew);
  // A giant that others have left lying in this city is gone on with. It's the pharaoh's now, whoever it was begun for.
  const lies = what === "giant" && giantsLeft().find((block) => block.city === crew.city);
  if (lies) {
    store.left = store.left.filter((block) => block !== lies);
    return (store.blocks[crew.id] = Object.assign(lies, { by: state.king.n, reign: state.reign }));
  }
  return (store.blocks[crew.id] = {
    id: ++store.id,
    what,
    city: crew.city,
    done: 0,
    year: state.year,
    by: state.king.n,
    reign: state.reign,
  });
}

// The stone is paid for as it's worked. Returns false if there wasn't any.
export function carveBlock(crew, block) {
  const step = clamp(WORK[block.what] - block.done, 0, carvesInASeason(crew));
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

// ---- A giant that nobody can finish ----

export const giantsLeft = () => state.carving?.left || [];
/** Giants whose guild is gone stay where they lie. Returns those that were left just now. */
export function leaveGiants() {
  const store = carving();
  const given = Object.entries(store.blocks).filter(([id, block]) => {
    const crew = crewById(+id);
    return block.what === "giant" && !(crew && canCarveGiants(crew));
  });
  for (const [id, block] of given) {
    delete store.blocks[id];
    (store.left ??= []).push(block);
  }
  return given.map(([, block]) => block);
}
/** The stone comes back, but not all of it. */
export const stoneInGiant = (block) => Math.round(shareDone(block) * STONE.giant * 6) / 10;
export function cutUpGiant(block) {
  state.stone = round(state.stone + stoneInGiant(block));
  carving().left = giantsLeft().filter((one) => one !== block);
}
/** All giants that lie in a yard where nobody is at work on them now. */
export const giantsLying = () => [
  ...giantsLeft(),
  ...Object.entries(state.carving?.blocks || {})
    .filter(([id, block]) => block.what === "giant" && crewById(+id)?.place !== "statues")
    .map(([, block]) => block),
];

export const pieceById = (id) =>
  state.carving &&
  [...state.carving.made, ...Object.values(state.carving.blocks), ...giantsLeft()].find(
    (piece) => piece.id === id,
  );

export const standing = (index) => !state.cities[index].dead && !state.cities[index].held;

export const thePiecesIn = (index) => (state.carving?.made || []).filter((piece) => piece.at === index);

export function changeFace(face) {
  carving().face = { is: face, reign: state.reign };
}
export const faceNow = () => (state.carving?.face?.reign === state.reign ? state.carving.face.is : null);
