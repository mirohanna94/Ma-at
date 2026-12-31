// A stay in a city. A month is about three weeks there: one place each week, a child along, and sometimes a plot.
import { campInTheCity, canVisitCamp } from "../army/camp.js";
import { CAMP } from "../army/camp-text.js";
import { accuse, clueAt, mattersPassMonth, plotIn, suspects } from "../matters/matters.js";
import { addBond, addTrust, moodLevel } from "../rules/cities.js";
import { writeInBook } from "../rules/family.js";
import { clamp } from "../lib/maths.js";
import { pick } from "../rules/random.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { THEBES } from "../rules/thebes.js";
import { monthsLeft, spendMonth } from "../rules/time.js";
import { CITIES } from "../text/cities.js";
import {
  CHILD_AGAIN,
  CHILD_ANSWERS,
  CHILDREN_SAY,
  PLACE_NAMES,
  QUAY_SAYS,
  SCRIBE_SAYS,
  STREETS_SAY,
} from "../text/city-stays.js";
import { childrenAtHome } from "./events.js";
import { storyInTheCity } from "./from-writings.js";
import { housePlace, visitHouseOfLife } from "./house-of-life.js";
import { visitLessons } from "./lessons.js";
import { playThen } from "./play-then.js";
import { visitThebes } from "./thebes.js";
import { whatTheyRemember } from "./town-memories.js";
import { walkIntoCity } from "./walk-into-city.js";

const WEEKS = 3;
const OLD_ENOUGH = 5;

// The child who came along on the last voyage, if one did and they are still at home.
export function childAboard() {
  return childrenAtHome().find((child) => child.id === state.aboard) || null;
}

// `greeting` is what the leader says at the quay. `scenes` gives what happens at the house, the market and the temple,
// and the trades on offer at the quay.
export function stayInCity(cityIndex, greeting, scenes) {
  const place = CITIES[cityIndex];
  const city = state.cities[cityIndex];
  let been = [];
  let child = null;
  let childSpoke = false;
  let heardSomething = false;
  let started = false;
  let looked = false; // whether one of the stories from ancient writings has had its chance

  const everywhere = {
    ...scenes,
    quay: atTheQuay,
    lessons: () => visitLessons(cityIndex, child),
    streets: inTheStreets,
    life: () => visitHouseOfLife(cityIndex, child),
    camp: () =>
      campInTheCity(cityIndex, {
        weeksLeft: WEEKS - been.length + 1,
        takeAll: () => (been = Object.keys(placeNames())),
      }),
  };
  // In a city that the camera can come down into you choose from the city itself.
  const drawn = cityIndex === THEBES ? visitThebes(everywhere) : walkIntoCity(cityIndex, everywhere);
  const places = drawn ? drawn.places : everywhere;
  const placeNames = () => ({
    ...PLACE_NAMES,
    ...(housePlace(cityIndex) ? { life: housePlace(cityIndex) } : {}),
    ...(canVisitCamp(cityIndex) ? { camp: CAMP.place } : {}),
    ...(drawn ? drawn.names : {}),
  });

  return playThen(whoCame(), () =>
    playThen({ ...greeting, ...(drawn ? { city: drawn.city } : {}), opts: [] }, () => whereNext()),
  );

  function whoCame() {
    const children = childrenAtHome().filter((item) => item.age >= OLD_ENOUGH);
    if (!children.length) {
      return null;
    }
    return {
      who: "scribe",
      mood: "calm",
      text: pick(SCRIBE_SAYS.who),
      opts: [
        ...children.map((item) => ({
          t: item.n + " came with me.",
          sub: (item.f ? "Daughter" : "Son") + ", " + item.age,
          f: () => {
            child = item;
            state.aboard = item.id;
            return null;
          },
        })),
        { t: "The children stayed at home.", f: () => null },
      ],
    };
  }

  // `onlyLooked` is after somewhere that didn't take a week.
  function whereNext(onlyLooked) {
    const plot = plotIn(cityIndex);
    const over = been.length >= WEEKS;
    const text =
      onlyLooked && !over
        ? drawn.stillTime()
        : pick(over ? SCRIBE_SAYS.over : started ? SCRIBE_SAYS.later : SCRIBE_SAYS.first);
    started = true;
    return {
      ...(drawn ? { signs: drawn.signs } : {}),
      who: "scribe",
      mood: "calm",
      text,
      opts: [
        ...(over
          ? []
          : Object.entries(placeNames())
              .filter(([key]) => !been.includes(key))
              .map(([key, [name, about]]) => ({
                ...(drawn ? { at: key, sign: drawn.signFor(key), needs: drawn.needs(key) } : {}),
                t: name.replace("{god}", godOf(cityIndex).g),
                sub: about,
                f: () => goTo(key),
              }))),
        ...(drawn ? drawn.looks(() => whereNext(true)) : []),
        ...(plot && heardSomething
          ? [
              {
                t: "I think I know who’s behind it.",
                f: () => playThen(nameSomebody(plot), () => whereNext()),
              },
            ]
          : []),
        ...(over && monthsLeft()
          ? [{ t: "We’ll stay another month.", sub: "Takes a month", f: stayOn }]
          : []),
        { t: over ? "Home." : "I’ve seen enough. Home.", f: () => null },
      ],
    };
  }

  function goTo(key) {
    been.push(key);
    return playThen(places[key](), () => {
      drawn?.weekPasses();
      const plot = plotIn(cityIndex);
      const clue = plot && clueAt(plot, key);
      heardSomething = heardSomething || !!clue;
      return playThen(clue, () => playThen(childSpeaks(), () => playThen(cityStory(), () => whereNext())));
    });
  }

  function cityStory() {
    const mayCome = !looked;
    looked = true;
    return mayCome ? storyInTheCity(cityIndex) : null;
  }

  function stayOn() {
    spendMonth();
    mattersPassMonth();
    been = [];
    addBond(city, 2);
    return playThen({ who: "scribe", mood: "calm", text: pick(SCRIBE_SAYS.again) }, () => whereNext());
  }

  function nameSomebody(plot) {
    return {
      who: "scribe",
      mood: "calm",
      text: SCRIBE_SAYS.suspects,
      opts: [
        ...suspects(plot)
          .filter((person) => !person.accused)
          .map((person) => ({
            t: person.n + ".",
            sub: person.r + ". " + person.noticed.join(". "),
            f: () => accuse(plot, person.id),
          })),
        { t: "I’m not sure enough.", f: () => null },
      ],
    };
  }

  function atTheQuay() {
    return {
      who: "folk",
      mood: "calm",
      text: QUAY_SAYS[place.id],
      opts: [...scenes.trades(), { t: "Mind your back. I’ll let you work.", f: () => null }],
    };
  }

  function inTheStreets() {
    return {
      who: "folk",
      mood: "calm",
      text: STREETS_SAY.start + " " + pick(STREETS_SAY.leader[moodLevel(city.bond)]),
      opts: [
        {
          t: STREETS_SAY.more,
          f: () =>
            whatTheyRemember(cityIndex) ?? {
              mood: "calm",
              text: STREETS_SAY.people[moodLevel(city.you)],
            },
        },
        {
          t: STREETS_SAY.beer,
          sub: "Costs 1 gold",
          ok: () => state.gold >= 1,
          f: () => {
            state.gold--;
            addTrust(city, 5);
            return { mood: "pleased", text: STREETS_SAY.thanked };
          },
        },
      ],
    };
  }

  // Once a stay, after the first week, whoever came along says what they think of it.
  function childSpeaks() {
    if (!child || childSpoke) {
      return null;
    }
    childSpoke = true;
    const { trait, low, high } = CHILDREN_SAY[place.id];
    const [feeling, words] = child.tr[trait] <= 1 ? low : high;
    child.knows = child.knows || {};
    const text = place.id in child.knows ? CHILD_AGAIN[child.knows[place.id] > 0 ? "love" : "hate"] : words;
    const known = child.knows[place.id];
    child.knows[place.id] = known || (feeling === "love" ? 1 : -1);
    const loves = child.knows[place.id] > 0;
    if (!known) {
      writeInBook(
        child,
        loves
          ? "Went to " + place.n + ", and had to be carried back to the boat."
          : "Went to " + place.n + ", and was first back on the boat.",
      );
    }
    return {
      who: "kid" + state.kids.indexOf(child),
      mood: loves ? "pleased" : "hurt",
      text,
      opts: CHILD_ANSWERS[loves ? "love" : "hate"].map((option) => ({
        t: option.t,
        f: () => {
          child.love = clamp(child.love + option.love, 0, 100);
          return { mood: option.mood, text: option.text };
        },
      })),
    };
  }
}

// A new pharaoh is remembered in the cities they went to as a child.
export function citiesRemember(king) {
  for (const id in king.knows || {}) {
    const city = state.cities[CITIES.findIndex((place) => place.id === id)];
    addBond(city, 10 * king.knows[id]);
    addTrust(city, 8 * king.knows[id]);
  }
}
