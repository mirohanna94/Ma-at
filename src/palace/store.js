// Who lives in the palace and what its rooms are for. Kept in state.palace, and different in every reign. The pharaoh always
// sleeps in the middle room, and the other four are laid out here (`ROOMS` in src/map/palace-spot.js says where they are).
// What is in a room is one word: "hers", "children", "second", a post at court, a kind of gift, or "empty".
import { clamp } from "../lib/maths.js";
import { secondIsHere } from "../marriage/store.js";
import { shiftLoyalty } from "../rules/chronicle.js";
import { FACTION_OF } from "../rules/factions.js";
import { nameOfPost } from "../rules/people-names.js";
import { is } from "../rules/sliders.js";
import { state } from "../rules/state.js";

export const LODGERS = ["vizier", "general", "priest", "eyes"];
export const GIFTS = ["shrine", "scrolls", "guards"];
export const NEXT_TO_YOU = ["left", "right"];
export const SLOTS = ["left", "right", "wingBack", "wingFront"];

export const FRIEND = 58; // loyal enough to be trusted with a room
export const ENEMY = 42;

const empty = () => ({ is: "empty" });

// Which rooms the family has, for each new pharaoh: hers first, then the children's.
const LAYOUTS = [
  ["left", "right"],
  ["right", "left"],
  ["wingBack", "right"],
  ["left", "wingBack"],
  ["right", "wingBack"],
  ["wingBack", "left"],
];

// The same pharaoh always gets the same palace, and nobody else's dice are touched.
function layoutFor(name, reign) {
  let sum = reign * 7;
  for (const letter of name) {
    sum = (sum * 31 + letter.codePointAt(0)) % 9973;
  }
  return LAYOUTS[sum % LAYOUTS.length];
}

function arrange(before) {
  const [hers, children] = layoutFor(state.king.n, state.reign);
  const rooms = Object.fromEntries(SLOTS.map((slot) => [slot, empty()]));
  rooms[hers] = { is: "hers" };
  if (state.kids.some(needsRoom)) {
    rooms[children] = { is: "children" };
  }
  // What the last pharaoh was given is still here. The people went home when he was buried.
  const kept = Object.values(before?.rooms ?? {}).filter((room) => GIFTS.includes(room.is));
  for (const { is: gift } of kept.slice(0, 1)) {
    rooms[SLOTS.toReversed().find((slot) => rooms[slot].is === "empty")] = {
      is: gift,
      since: state.turn,
      old: 1,
    };
  }
  return { reign: state.reign, rooms, asked: {}, changed: state.turn };
}

// In games saved before this existed, everybody stays where they were.
const asItWas = () => ({
  reign: state.reign,
  rooms: { left: { is: "hers" }, right: { is: "children" }, wingBack: empty(), wingFront: empty() },
  asked: {},
  changed: state.turn,
});

export function palace() {
  if (!state.palace) {
    state.palace = asItWas();
  } else if (state.palace.reign !== state.reign) {
    state.palace = arrange(state.palace);
  }
  return state.palace;
}

// For a new game, so that the first palace is laid out as well.
export const layOutPalace = () => (state.palace = arrange());

export const needsRoom = ({ at }) => at === "home" || at === "journey" || at === "fields";

// Somebody who has lost their place at court doesn't live here any more, whatever happened to them. Nor does a second
// wife who has died or gone home.
const hasLeft = (room) =>
  (LODGERS.includes(room.is) && nameOfPost(room.is) !== room.n) || (room.is === "second" && !secondIsHere());
export const inRoom = (slot) =>
  slot === "middle" ? "yours" : hasLeft(palace().rooms[slot]) ? "empty" : palace().rooms[slot].is;
export const roomOf = (what) => (what === "yours" ? "middle" : SLOTS.find((slot) => inRoom(slot) === what));
export const livesHere = (post) => !!roomOf(post);
export const lodgers = () => LODGERS.filter(livesHere);
export const freeRooms = () => SLOTS.filter((slot) => inRoom(slot) === "empty");
export const isNextToYou = (what) => NEXT_TO_YOU.includes(roomOf(what));
export const seasonsHere = (what) => state.turn - (palace().rooms[roomOf(what)]?.since ?? state.turn);

// Who was here last, for what they left behind and for the painting that still hangs there.
export const lastHere = (slot) => {
  const room = palace().rooms[slot];
  return hasLeft(room) ? { is: room.is, n: room.n } : room.was;
};

// ---- What they think of you. Nobody is told, and the vizier and the spymaster have no loyalty of their own anywhere else.

export function warmth(post) {
  const faction = FACTION_OF[post];
  if (faction) {
    return state.fac[faction].L;
  }
  const { honest, greed } = state.pers[post];
  const { warm = {} } = palace();
  const own = warm[post]?.n === nameOfPost(post) ? warm[post].by : 0;
  return clamp(52 + (honest - 0.5) * 34 - (greed - 0.5) * 14 + own, 0, 100);
}

export function warmTo(post, change) {
  const faction = FACTION_OF[post];
  if (faction) {
    shiftLoyalty(faction, change);
    return;
  }
  const warm = (palace().warm ||= {});
  const n = nameOfPost(post);
  warm[post] = { n, by: clamp((warm[post]?.n === n ? warm[post].by : 0) + change, -50, 40) };
}

export const isFriend = (post) => warmth(post) >= FRIEND;
export const isEnemy = (post) => warmth(post) < ENEMY;
// Somebody who hides what they think, and so can say yes for the wrong reason.
export const hidesIt = (post) => state.pers[post].honest < 0.55 || is(state.pers[post], "guarded");

// ---- Changing it

export function moveIn(what, slot) {
  const was = lastHere(slot);
  palace().rooms[slot] = {
    is: what,
    since: state.turn,
    ...(LODGERS.includes(what) && { n: nameOfPost(what) }),
    ...(was && { was }),
  };
  palace().changed = state.turn;
}

export function moveOut(slot) {
  const { is: what, n } = palace().rooms[slot];
  palace().rooms[slot] = { is: "empty", since: state.turn, was: { is: what, ...(n && { n }) } };
  palace().changed = state.turn;
}

// Children who are born need somewhere to sleep, and a second wife has rooms of her own if there are any. Gives back who had
// to make way for a child.
export function settleRooms() {
  const { rooms } = palace();
  for (const slot of SLOTS) {
    if (hasLeft(rooms[slot])) {
      moveOut(slot);
    }
  }
  const nursery = roomOf("children");
  const wanted = state.kids.some(needsRoom);
  let madeWay = null;
  if (nursery && !wanted) {
    moveOut(nursery);
  } else if (!nursery && wanted) {
    const slot =
      freeRooms()[0] ??
      roomOf(lodgers().sort((one, other) => warmth(one) - warmth(other))[0]) ??
      roomOf("second") ??
      SLOTS.find((one) => GIFTS.includes(inRoom(one)));
    madeWay = inRoom(slot) === "empty" ? null : { ...rooms[slot] };
    moveIn("children", slot);
  }
  const second = roomOf("second");
  if (second && !secondIsHere()) {
    moveOut(second);
  } else if (!second && secondIsHere() && freeRooms().length) {
    moveIn("second", freeRooms()[0]);
  }
  return madeWay;
}

// ---- What it's worth on a bad night

// A brave friend in the next room hears somebody at your door.
export const whoHears = () =>
  lodgers().find((post) => isNextToYou(post) && isFriend(post) && !is(state.pers[post], "timid"));

// Added to the guard when they come for you at night (src/rules/war.js).
export const palaceGuard = (faction) =>
  (inHouse("guards") ? 6 : 0) +
  (whoHears() ? 7 : 0) -
  (lodgers().some((post) => FACTION_OF[post] === faction) ? 8 : 0);

const inHouse = (what) => !!roomOf(what);
