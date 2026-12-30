// What a room becomes when nobody sleeps in it. The pharaoh doesn't choose: somebody brings one thing that suits what this
// pharaoh values, and it grows for as long as nobody says no. First it stands in a corner of the pharaoh's own room.
import { ask } from "../events/asking.js";
import { doDeed } from "../rules/feelings.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { pullKing } from "../rules/nature.js";
import { state } from "../rules/state.js";
import * as say from "./text.js";
import { freeRooms, GIFTS, moveIn, palace, roomOf, warmTo } from "./store.js";

const BETWEEN = 2; // seasons before it has grown
const AFTER_NO = 7;
const DEVOUT = 2;
const OPEN = 4;

// How much this pharaoh cares for each of them. Below 1, nobody would think of bringing it.
function caresFor(gift) {
  const { tr } = state.king;
  if (gift === "shrine") {
    return (tr[DEVOUT] === 0 ? 3 : tr[DEVOUT] === 1 ? 1.5 : 0) + state.temple;
  }
  if (gift === "guards") {
    return (tr[0] === 0 ? 2.5 : tr[0] === 1 ? 0.9 : 0) + state.training * 1.5;
  }
  return (tr[OPEN] === 0 ? 2 : tr[OPEN] === 1 ? 1.2 : 0) + Object.keys(state.know).length * 0.15;
}

const giverIsHere = (gift) => !(say.GIFTS[gift].giver === "general" && state.away);
const isThere = (gift) => !!roomOf(gift) || palace().corner?.is === gift;

function carriedOut(gift, change) {
  palace().corner = null;
  palace().noGiftsUntil = state.turn + AFTER_NO;
  warmTo(say.GIFTS[gift].giver, change);
}

function grownTo(stage) {
  palace().corner = { ...palace().corner, stage, since: state.turn };
  palace().changed = state.turn;
}

export function giftIsOffered() {
  const store = palace();
  if (store.corner || state.turn < (store.noGiftsUntil || 0)) {
    return false;
  }
  const gift = GIFTS.filter((one) => !isThere(one) && giverIsHere(one) && caresFor(one) >= 1).sort(
    (one, other) => caresFor(other) - caresFor(one),
  )[0];
  if (!gift || GIFTS.some(roomOf)) {
    return false; // one of them is enough for a house
  }
  const lines = say.GIFTS[gift];
  store.noGiftsUntil = state.turn + 4; // nobody else comes with something in the meantime
  queueScene({
    who: lines.giver,
    mood: "calm",
    text: lines.offer,
    asks: [{ t: lines.ask.t, mood: "calm", text: lines.ask.text }],
    opts: [
      ask(lines.yes, lines.yesText, {
        mood: "pleased",
        does: () => {
          palace().corner = { is: gift };
          grownTo(1);
          warmTo(lines.giver, 5);
        },
      }),
      ask(lines.no, say.GIFT_NO, { does: () => carriedOut(gift, -2) }),
    ],
  });
  return true;
}

export function giftGrows() {
  const { corner } = palace();
  if (!corner || state.turn - corner.since < BETWEEN || !giverIsHere(corner.is)) {
    return false;
  }
  const lines = say.GIFTS[corner.is];
  const away = (t) => ask(t, say.GIFT_AWAY, { mood: "hurt", does: () => carriedOut(corner.is, -5) });
  if (corner.stage === 1) {
    queueScene({
      who: lines.giver,
      mood: "calm",
      text: lines.grows,
      opts: [
        ask(lines.growsYes, lines.growsYesText, {
          mood: "pleased",
          does: () => (grownTo(2), warmTo(lines.giver, 3)),
        }),
        away(lines.growsNo),
      ],
    });
    return true;
  }
  if (!freeRooms().length) {
    return false; // it waits until there's a room
  }
  queueScene({
    who: lines.giver,
    mood: "calm",
    text: lines.room,
    opts: [
      ask(lines.roomYes, lines.roomYesText, {
        mood: "pleased",
        does: () => {
          const free = freeRooms();
          moveIn(corner.is, free.at(-1)); // the wing first, so that the rooms beside yours stay free for people
          palace().corner = null;
          warmTo(lines.giver, 6);
          note(lines.roomNote, "good");
        },
      }),
      ask(say.GIFT_LATER, say.GIFT_LATER_TEXT, { does: () => grownTo(2) }),
      away(lines.growsNo),
    ],
  });
  return true;
}

// What a room full of it does, each season.
export function giftsWork() {
  if (roomOf("shrine")) {
    shiftLoyalty("priests", 0.8);
  }
  if (roomOf("guards")) {
    shiftLoyalty("army", 0.8);
  }
  if (roomOf("scrolls")) {
    shiftLoyalty("gov", 0.5);
  }
}

// Going into it. Once a season there is something to do there.
export function inTheGiftRoom(gift) {
  const lines = say.GIFTS[gift];
  const store = palace();
  const done = store.stayed === state.turn;
  return {
    who: "vizier",
    unseen: true,
    room: gift,
    mood: "calm",
    text: lines.quiet,
    opts: [
      ...(done
        ? []
        : [
            ask(lines.pray, lines.prayText, {
              does: () => {
                palace().stayed = state.turn;
                if (gift === "shrine") {
                  pullKing([0, 0, -0.5]);
                  doDeed("You prayed at home, with the kitchen women", { gods: 1 });
                } else if (gift === "scrolls") {
                  pullKing([0, 0, 0, 0, -0.5]);
                } else {
                  pullKing([-0.5]);
                  warmTo("general", 2);
                }
              },
            }),
          ]),
      { t: "Go back.", f: () => null },
    ],
  };
}

export const inYourCorner = () => {
  const { corner } = palace();
  return corner ? say.IN_YOUR_CORNER[corner.is][corner.stage - 1] : "";
};
