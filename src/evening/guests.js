// Nobles who sleep in the palace on the night before their case is judged. They can be watched, searched and seized. If the
// pharaoh is known for asking people to stay, they may have come for something else.
import { doDeed } from "../rules/feelings.js";
import { catchIllness } from "../rules/doctor.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { FACTIONS } from "../rules/factions.js";
import { medjayAtTheDoor } from "../rules/plotters.js";
import { reignEnds } from "../rules/reign.js";
import { doorkeeperIs, servantName } from "../rules/staff.js";
import { state } from "../rules/state.js";
import { fill } from "../matters/tools.js";
import { settleNow } from "../matters/matters.js";
import { ABOUT_GUESTS, ATTACK, DOOR, FLED, SEIZE } from "../text/night.js";
import { evenings, guestsWereSeized } from "./hosting.js";

const LOYAL_ARMY = 58;
const COLD_ARMY = 38;

export const plotting = (matter) => matter.truth === "plot";
export const signOf = (matter) => (plotting(matter) ? "plot" : "quarrel");

export function guestsArrive() {
  evenings().hosted++;
  // It's a friendly thing to do, and it's talked about in the great houses.
  doDeed("You gave two great houses a bed under your own roof", {}, { to: { gov: 3 } });
}

const guardIsBought = () => FACTIONS.some((faction) => state.fac[faction].door);

// How well the house is guarded: above 0 nobody gets through, below 0 they do, and at 0 they get as far as the bed.
export function guardTonight(night) {
  const { L } = state.fac.army;
  const keeper = doorkeeperIs();
  return (
    (keeper === "warm" ? 2 : keeper === "cold" ? -2 : 0) +
    (L >= LOYAL_ARMY ? 1 : L < COLD_ARMY ? -1 : 0) +
    (medjayAtTheDoor() ? 4 : 0) +
    (guardIsBought() ? -3 : 0) +
    (night.posted ? (keeper === "cold" ? 2 : 3) : 0)
  );
}

// ---- What the doorkeeper says and does

export const askTheDoor = () => DOOR.ask.replace("{name}", servantName("door"));

export function doorScene(matter, night, goBack) {
  const how = doorkeeperIs();
  const door = (text, mood = "calm") => ({ who: "staffdoor", room: "yours", mood, text, opts: left() });
  const annoyed = (size) => {
    if (!plotting(matter)) {
      doDeed("You treated guests in your own house like thieves", {}, { to: { gov: -size } });
    }
  };
  const left = () => [
    ...(night.askedDoor
      ? []
      : [
          {
            t: DOOR.sign.plot,
            f: () => {
              night.askedDoor = 1;
              return door(how === "cold" ? DOOR.sign.cold : DOOR.sign[signOf(matter) + "Said"]);
            },
          },
        ]),
    ...(night.posted
      ? []
      : [
          {
            t: DOOR.post.t,
            sub: DOOR.post.sub,
            f: () => {
              night.posted = 1;
              annoyed(2);
              return door(DOOR.post[how === "cold" ? "cold" : "warm"]);
            },
          },
        ]),
    ...(night.searched
      ? []
      : [
          {
            t: DOOR.search.t,
            sub: DOOR.search.sub,
            f: () => {
              night.searched = 1;
              annoyed(6);
              return door(fill(matter, DOOR.search[signOf(matter)]), plotting(matter) ? "afraid" : "calm");
            },
          },
        ]),
    { t: DOOR.thanks, f: goBack },
  ];
  return door(
    DOOR.opens[how] + (guardIsBought() && how !== "cold" ? DOOR.bought : ""),
    how === "cold" ? "hurt" : "calm",
  );
}

// ---- Seizing one of them before morning

const LIED = { caller: ["other"], other: ["caller"], both: ["caller", "other"], plot: ["caller", "other"] };

export function seizeScene(matter, night, goBack, over) {
  const rightly = (role) => LIED[matter.truth].includes(role);
  const says = (text, mood = "calm") => ({ who: "staffdoor", room: "yours", mood, text });
  const take = (role) => {
    const right = rightly(role);
    over();
    if (plotting(matter)) {
      caughtInTime();
    } else {
      guestsWereSeized(right);
      shiftLoyalty("gov", right ? -3 : -11);
    }
    const scene = settleNow(matter, role === "caller" ? "seizeCaller" : "seizeOther");
    return {
      ...scene,
      room: "yours",
      ...(plotting(matter)
        ? {
            opts: [
              {
                t: "What does that mean?",
                f: () => ({
                  ...says(fill(matter, FLED.text), "afraid"),
                  opts: [{ t: FLED.ok, f: () => null }],
                }),
              },
            ],
          }
        : {}),
    };
  };
  const takeBoth = () => {
    over();
    if (plotting(matter)) {
      caughtInTime();
      matter.settled = 1;
      return { ...says(SEIZE.bothPlot, "afraid"), opts: [{ t: ATTACK.stopped.how, f: howLong }] };
    }
    guestsWereSeized(matter.truth === "both");
    shiftLoyalty("gov", matter.truth === "both" ? -5 : -14);
    return {
      ...says(SEIZE.bothWrong, "hurt"),
      opts: [{ t: fill(matter, SEIZE.release), f: () => settleNow(matter, "split") }],
    };
  };
  return {
    ...says(SEIZE.text),
    opts: [
      ...["caller", "other"].map((role) => ({
        t: SEIZE.one.replace("{name}", matter.people[role].n),
        f: () => take(role),
      })),
      { t: SEIZE.both, f: takeBoth },
      { t: SEIZE.no, f: goBack },
    ],
  };
}

function caughtInTime() {
  evenings().attacked = 1;
  recordDeed("coup", 1);
  FACTIONS.forEach((faction) => shiftLoyalty(faction, 3));
}

const howLong = () => ({
  who: "staffdoor",
  room: "yours",
  mood: "calm",
  text: ATTACK.stopped.howSaid,
  opts: whatBecomesOfThem(),
});

const whatBecomesOfThem = () => [
  {
    t: ATTACK.stopped.kill,
    unlike: "gentle",
    f: () => {
      recordDeed("kill");
      return { who: "staffdoor", room: "yours", mood: "calm", text: ATTACK.stopped.killSaid };
    },
  },
  {
    t: ATTACK.stopped.exile,
    unlike: "very harsh",
    f: () => {
      recordDeed("mercy", 1);
      return { who: "staffdoor", room: "yours", mood: "calm", text: ATTACK.stopped.exileSaid };
    },
  },
];

// ---- When nobody has stopped them

export function theyComeAtNight(matter, night) {
  evenings().attacked = 1;
  const guard = guardTonight(night);
  if (guard < 0) {
    reignEnds("guests");
    return null;
  }
  // The case is closed, one way or another, and nothing more comes of it.
  matter.settled = 1;
  recordDeed("coup", 1);
  if (guard > 0) {
    FACTIONS.forEach((faction) => shiftLoyalty(faction, 3));
    note(ATTACK.note.stopped, "odd");
    return {
      who: "staffdoor",
      room: "yours",
      mood: "afraid",
      text: ATTACK.stopped.text,
      opts: [{ t: ATTACK.stopped.how, f: howLong }, ...whatBecomesOfThem()],
    };
  }
  if (!catchIllness("wound")) {
    state.king.left -= 2;
  }
  state.king.left--;
  state.king.hurt = 1;
  note(ATTACK.note.hurt, "bad");
  return {
    who: "staffdoor",
    room: "yours",
    mood: "hurt",
    text: ATTACK.hurt.text,
    opts: [{ t: ATTACK.hurt.ok, f: () => null }],
  };
}

export const partnerOnGuests = (matter, hides) => ABOUT_GUESTS.partner[hides ? "quarrel" : signOf(matter)];
export const childOnGuests = (matter) => ABOUT_GUESTS.child[signOf(matter)];
