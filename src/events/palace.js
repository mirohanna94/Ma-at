// Walking through the palace. Each place is a painted wall, and whoever is there to talk to. The picture that you walk in, and
// what `go` leads to, are in src/ui/palace.js.
import { ordersGiven } from "../rules/changed-orders.js";
import { canTalkTo, servantName, talkToServant } from "../rules/staff.js";
import { SECOND_WIFE } from "../marriage/second-wife.js";
import { secondIsHere, words } from "../marriage/store.js";
import { state } from "../rules/state.js";
import { SECOND } from "../text/marriage.js";
import { PALACE } from "../text/palace.js";
import { isUp, sitWith, spymasterName } from "../evening/visits.js";

export const canWalkThePalace = () => !state.childhood && !(state.away && state.away.king);

export function placeName(place) {
  return place === "hers" && secondIsHere()
    ? "The women’s rooms"
    : place === "hers" && state.king.f
      ? "His rooms"
      : PALACE[place].name;
}

export const placeSign = (place) =>
  place === "hers" && state.king.f ? PALACE.hers.hisSign : PALACE[place].sign;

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
    quietly("yours", PALACE.yours.text, [
      ...talkTo("barber", "Send for {name}, and be shaved."),
      ...(isUp("eyes")
        ? [{ t: `Send for ${spymasterName()}, your spymaster.`, f: () => sitWith("eyes") }]
        : []),
      ...(state.out ? [] : [{ t: "Slip out of the palace tonight.", go: "night", f: () => null }]),
    ]),

  hers: () => {
    if (secondIsHere()) {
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

export const goInto = (place) => ENTER[place]();
