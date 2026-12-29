// What people say about the builders' work on cities: the stamp for the bricks, the finished wall, a city put up again, and
// the days when an enemy sits outside a high wall and can't get in.
import {
  breakHighWall,
  buildersGuild,
  canPay,
  cityWork,
  cityWorkPassesSeason,
  highWall,
  isWalled,
  startCityWork,
  wallIsFailing,
  workCosts,
  workNeeded,
} from "./city-walls.js";
import {
  CITY_WORK_NOTES,
  GAVE_UP,
  OFFER,
  REBUILT,
  STAMP,
  STILL_OUTSIDE,
  WALL_HOLDS,
  WALL_STANDS,
} from "./city-walls-text.js";
import { calmAsks, fill, masterOf, says } from "./scenes.js";
import { deathsText, fill as fillMarch, march } from "../invasion/enemies.js";
import { asked, order, queueMarch, speak } from "../invasion/scene.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { addBond, addFolk, addTrust } from "../rules/cities.js";
import { crewsFeel } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { newGuest } from "../rules/later.js";
import { cheerEveryone } from "../rules/moods.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { CITIES } from "../text/cities.js";
import { crewOfGuild } from "./guilds.js";

const atHome = () => !(state.away && state.away.king);
const factsAbout = (city) => ({ city: CITIES[city].n, god: godOf(city).g });
export const costInWords = (costs) =>
  costs.map(([thing, amount]) => `${amountOf(thing, amount)} ${unitOf(thing)} of ${thing}`).join(" and ");

// The pharaoh has given the order. The first time that a wall is begun, somebody has to choose the name for its bricks.
export function orderCityWork(what, city) {
  const isNew = what === "wall" && !highWall(city);
  if (!startCityWork(what, city)) {
    return false;
  }
  if (isNew) {
    queueScene(chooseTheStamp(city));
  }
  return true;
}

function chooseTheStamp(city) {
  const guild = buildersGuild();
  const who = masterOf(guild);
  const facts = factsAbout(city);
  const choice = (name, does) => ({
    t: fill(STAMP[name].t, facts),
    f: () => {
      highWall(city).name = name;
      does();
      return says(who, "pleased", STAMP[name].text);
    },
  });
  return says(
    who,
    "calm",
    fill(STAMP.text, facts),
    [
      choice("pharaoh", () =>
        doDeed("You had your name pressed into every brick of a city’s wall", { old: 1 }),
      ),
      choice("god", () => {
        shiftLoyalty("priests", 3);
        addTrust(state.cities[city], 2);
      }),
      choice("builders", () => {
        const crew = crewOfGuild(guild);
        if (crew) {
          crewsFeel(crew, 10);
        }
        doDeed("You let the people who built a wall put their own names on it", { justice: 1, mercy: 1 });
      }),
    ],
    calmAsks(STAMP.asks),
  );
}

export function cityWorkEnds() {
  const done = cityWorkPassesSeason();
  if (!done) {
    return;
  }
  const { what, city } = done;
  const home = state.cities[city];
  note(fill(CITY_WORK_NOTES[what === "wall" ? "wall" : "rebuilt"], factsAbout(city)), "good");
  addTrust(home, what === "wall" ? 6 : 10);
  addBond(home, 4);
  addFolk(home, what === "wall" ? 4 : 12);
  if (atHome()) {
    queueScene(what === "wall" ? theWallStands(city) : theCityStands(city));
  }
}

function theWallStands(city) {
  const who = masterOf(buildersGuild());
  return says(
    who,
    "pleased",
    fill(WALL_STANDS.text, factsAbout(city)),
    [
      {
        t: WALL_STANDS.beer.t,
        sub: "Costs 1 grain",
        ok: () => state.grain >= 1,
        f: () => {
          state.grain -= 1;
          const crew = crewOfGuild(buildersGuild());
          if (crew) {
            crewsFeel(crew, 8);
          }
          return says(who, "pleased", WALL_STANDS.beer.text);
        },
      },
      { t: WALL_STANDS.well.t, f: () => says(who, "pleased", WALL_STANDS.well.text) },
    ],
    calmAsks([WALL_STANDS.ask]),
  );
}

function theCityStands(city) {
  const facts = factsAbout(city);
  const who = newGuest(`Lives beside the gate at ${facts.city}`, { f: 1 });
  return says(
    who,
    "pleased",
    fill(REBUILT.text, facts),
    [
      {
        t: REBUILT.bread.t,
        sub: REBUILT.bread.sub,
        ok: () => state.grain >= 2,
        f: () => {
          state.grain -= 2;
          addFolk(state.cities[city], 6);
          doDeed("You sent grain to people who had come back to their houses", { bread: 1, mercy: 1 });
          return says(who, "pleased", REBUILT.bread.text);
        },
      },
      { t: REBUILT.go.t, f: () => says(who, "pleased", REBUILT.go.text) },
    ],
    [{ mood: "hurt", ...REBUILT.ask }],
  );
}

// A city is free again, and lies in ruins. The master asks to be sent there.
export function buildersOffer(city) {
  const guild = buildersGuild();
  if (!guild || cityWork() || workNeeded(city) !== "rebuild" || !atHome()) {
    return;
  }
  const who = masterOf(guild);
  const costs = workCosts("rebuild", city);
  queueScene(
    says(
      who,
      "hurt",
      fill(OFFER.text, factsAbout(city)),
      [
        {
          t: OFFER.yes.t,
          sub: "Costs " + costInWords(costs),
          ok: () => canPay(costs) && !cityWork(),
          f: () => {
            orderCityWork("rebuild", city);
            return says(who, "pleased", OFFER.yes.text);
          },
        },
        { t: OFFER.no.t, f: () => says(who, "calm", OFFER.no.text) },
      ],
      calmAsks(OFFER.asks),
    ),
  );
}

// ---- An enemy outside a high wall ----

// The battle was lost, and the city wasn't.
export function theWallHeld(self, dead) {
  const { city } = march();
  Object.assign(march(), {
    siege: (march().siege || 0) + 1,
    at: state.turn + 1,
    plan: "walls",
    asksPrice: 0,
  });
  addTrust(state.cities[city], 4);
  note(fillMarch(CITY_WORK_NOTES.held, { dead: dead || "None" }), "bad");
  queueMarch(
    speak("general", "hurt", self ? WALL_HOLDS.self : WALL_HOLDS.sent, {
      more: { dead: deathsText(dead) },
      asks: WALL_HOLDS.asks.map((ask) => asked(ask, ask.text)),
      opts: [order(WALL_HOLDS.go, () => void addTrust(state.cities[city], 2))],
    }),
  );
}

export const askAboutWall = () => {
  const { city, siege } = march();
  const { t, whole, first, last } = STILL_OUTSIDE.asks;
  return isWalled(city)
    ? [asked({ t: siege ? t : "Will the wall hold?" }, !siege ? whole : wallIsFailing(siege) ? last : first)]
    : [];
};

export function theyGaveUp() {
  const { city } = march();
  note(fillMarch(CITY_WORK_NOTES.gaveUp), "good");
  addTrust(state.cities[city], 10);
  cheerEveryone(3);
  shiftLoyalty("army", 3);
  queueMarch(
    speak("general", "pleased", GAVE_UP.text, {
      asks: [asked(GAVE_UP.ask, GAVE_UP.ask.text)],
      opts: [order(GAVE_UP.go, null, { mood: "pleased" })],
    }),
  );
}

export function theWallIsBroken(city) {
  if (isWalled(city)) {
    note(fillMarch(CITY_WORK_NOTES.broken), "bad");
  }
  breakHighWall(city);
}
