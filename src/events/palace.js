// Walking through the palace. Each place is a painted wall, and whoever is there to talk to. The picture that you walk in, and
// what `go` leads to, are in src/ui/palace.js.
import { ordersGiven } from "../rules/changed-orders.js";
import { monthsLeft } from "../rules/time.js";
import { canTalkTo, servantName, talkToServant } from "../rules/staff.js";
import { state } from "../rules/state.js";
import { PALACE } from "../text/palace.js";
import { visit } from "./audiences.js";

export const canWalkThePalace = () => !state.childhood && !(state.away && state.away.king);

export function placeName(place) {
  return place === "hers" && state.king.f ? "His rooms" : PALACE[place].name;
}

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
      ...(state.out ? [] : [{ t: "Slip out of the palace tonight.", go: "night", f: () => null }]),
    ]),

  hers: () => {
    if (state.seen.queen) {
      return quietly("dark", PALACE.hers[state.king.f ? "hisAgain" : "again"]);
    }
    return monthsLeft()
      ? { room: "room", ...visit("queen") }
      : quietly("dark", PALACE.hers[state.king.f ? "hisLate" : "late"]);
  },

  children: () => {
    const home = state.kids
      .map((child, index) => ({ child, index }))
      .filter(({ child }) => child.at === "home");
    if (!home.length) {
      return quietly("children", PALACE.children.empty);
    }
    const awake = home.filter(({ index }) => !state.seen["kid" + index]);
    if (!monthsLeft() || !awake.length) {
      return quietly("children", PALACE.children.late);
    }
    return quietly(
      "children",
      PALACE.children[home.length > 1 ? "text" : "one"],
      awake.map(({ child, index }) => ({
        t: "Sit with " + child.n + ".",
        sub:
          (child.f ? "Your daughter" : "Your son") + ", " + (child.age || "still a baby") + ". Takes a month",
        f: () => ({ ...visit("kid" + index), unseen: false }),
      })),
    );
  },

  kitchen: () => quietly("kitchen", PALACE.kitchen.text, talkTo("cook", "Talk to {name}, your cook.")),

  garden: () => quietly("garden", PALACE.garden.text),
};

export const goInto = (place) => ENTER[place]();
