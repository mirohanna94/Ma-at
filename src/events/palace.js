// Walking through the palace. Each place is a painted wall, and whoever is there to talk to. The picture that you walk in, and
// what `go` leads to, are in src/ui/palace.js.
import { inTheGiftRoom, inYourCorner } from "../palace/gifts.js";
import { inTheirRoom, inviteOption, withNames } from "../palace/lodgers.js";
import { GIFTS, inRoom, lastHere, LODGERS, roomOf } from "../palace/store.js";
import { EMPTY, PEOPLE, PLACES } from "../palace/text.js";
import { crowns } from "../regalia/store.js";
import { ROOM } from "../regalia/text.js";
import { ordersGiven } from "../rules/changed-orders.js";
import { canTalkTo, servantName, talkToServant } from "../rules/staff.js";
import { SECOND_WIFE } from "../marriage/second-wife.js";
import { secondIsHere, words } from "../marriage/store.js";
import { state } from "../rules/state.js";
import { SECOND } from "../text/marriage.js";
import { PALACE } from "../text/palace.js";
import { ROOM_WALLS } from "../text/rooms.js";
import { isUp, sitWith, spymasterName } from "../evening/visits.js";

export const canWalkThePalace = () => !state.childhood && !(state.away && state.away.king);

// What is in each room of the 3D palace just now, and which of its walls hangs there. An empty room keeps the painting of
// whoever had it last.
export const whatIsIn = (room) => (["kitchen", "garden"].includes(room) ? room : inRoom(room));
export function paintedIn(room) {
  const what = whatIsIn(room);
  return what === "empty" ? (lastHere(room)?.is ?? "empty") : what;
}

const secondNeedsDoor = () => secondIsHere() && !roomOf("second");

export function placeName(place) {
  if (place === "second") {
    return words().second + "’s rooms";
  }
  if (PEOPLE[place] || PLACES[place]) {
    return (PEOPLE[place] || PLACES[place]).title;
  }
  return place === "hers" && secondNeedsDoor()
    ? "The women’s rooms"
    : place === "hers" && state.king.f
      ? "His rooms"
      : PALACE[place].name;
}

export const placeSign = (place) =>
  place === "hers" && state.king.f
    ? PALACE.hers.hisSign
    : (PALACE[place] || PEOPLE[place] || PLACES[place]).sign;

const goBack = (t = "Go back.") => ({ t, f: () => null });

// The room by itself, with nobody speaking yet.
const quietly = (room, text, opts = []) => ({
  who: "vizier",
  room,
  unseen: true,
  mood: "calm",
  text,
  opts: [...opts, goBack()],
});

const talkTo = (job, t) =>
  canTalkTo(job) ? [{ t: t.replace("{name}", servantName(job)), f: () => talkToServant(job) }] : [];

const herEvening = () =>
  isUp("queen")
    ? { room: "room", unseen: false, ...sitWith("queen") }
    : quietly("dark", PALACE.hers[state.king.f ? "hisAgain" : "again"]);

const ENTER = {
  throne: () =>
    quietly("throne", PALACE.throne.text, [
      {
        t: ordersGiven() ? "Look at the season’s orders." : "Give out the season’s work.",
        go: "work",
        f: () => null,
      },
      { t: "See who has come to court.", go: "court", f: () => null },
    ]),

  yours: () =>
    quietly("yours", PALACE.yours.text + inYourCorner(), [
      ...talkTo("barber", "Send for {name}, and be shaved."),
      ...(isUp("eyes") && !roomOf("eyes")
        ? [{ t: `Send for ${spymasterName()}, your spymaster.`, f: () => sitWith("eyes") }]
        : []),
      ...inviteOption(),
      ...(crowns().length ? [{ t: ROOM.look, go: "crowns", f: () => null }] : []),
      ...(state.out ? [] : [{ t: "Slip out of the palace tonight.", go: "night", f: () => null }]),
    ]),

  hers: () => {
    if (secondNeedsDoor()) {
      return quietly("dark", SECOND.door(words()), [
        { t: SECOND.toWife(words()), f: () => herEvening() },
        {
          t: SECOND.toSecond(words()),
          f: () =>
            isUp(SECOND_WIFE)
              ? { unseen: false, ...sitWith(SECOND_WIFE) }
              : quietly("dark", SECOND.asleep(words())),
        },
      ]);
    }
    return herEvening();
  },

  second: () =>
    isUp(SECOND_WIFE)
      ? { unseen: false, ...sitWith(SECOND_WIFE), room: "second" }
      : quietly("second", SECOND.asleep(words())),

  children: () => {
    const home = state.kids
      .map((child, index) => ({ child, index }))
      .filter(({ child }) => child.at === "home");
    if (!home.length) {
      return quietly("children", PALACE.children.empty);
    }
    const awake = home.filter(({ index }) => isUp("kid" + index));
    if (!awake.length) {
      return quietly("children", PALACE.children.late);
    }
    return quietly(
      "children",
      PALACE.children[home.length > 1 ? "text" : "one"],
      awake.map(({ child, index }) => ({
        t: "Sit with " + child.n + ".",
        sub: (child.f ? "Your daughter" : "Your son") + ", " + (child.age || "still a baby"),
        f: () => ({ ...sitWith("kid" + index), unseen: false }),
      })),
    );
  },

  kitchen: () => quietly("kitchen", PALACE.kitchen.text, talkTo("cook", "Talk to {name}, your cook.")),

  garden: () => quietly("garden", PALACE.garden.text),
};

// `room` is where it is in the 3D palace. Only an empty room needs to know.
function emptyRoom(room) {
  const last = room && lastHere(room);
  const text = EMPTY[last?.is] ?? EMPTY.never;
  return quietly(ROOM_WALLS[last?.is] ? last.is : "empty", withNames(text, { n: last?.n }), inviteOption());
}

export function goInto(place, room) {
  if (place === "empty") {
    return emptyRoom(room);
  }
  if (LODGERS.includes(place)) {
    return inTheirRoom(place);
  }
  return GIFTS.includes(place) ? inTheGiftRoom(place) : ENTER[place]();
}
