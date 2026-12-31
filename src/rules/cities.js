// The cities: their folk, their bond with the king, giving, revolts and spies.
import { crowdBurns } from "./city-harm.js";
import { clamp } from "../lib/maths.js";
import { rollNature } from "./sliders.js";
import { memoriesPull, remembers } from "./city-moods.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { peopleDie, someDead } from "./deaths.js";
import { FACTIONS } from "./factions.js";
import { pick, random } from "./random.js";
import { state } from "./state.js";
import { askAboutStatue, crowdBreaksStatue } from "./statue-damage.js";
import { fitWorkers } from "./work.js";
import { CITIES, CITY_LINES } from "../text/cities.js";

export function moodLevel(score) {
  return score > 58 ? 0 : score > 34 ? 1 : 2;
}

export function addBond(city, change) {
  city.bond = clamp(city.bond + change, 0, 100);
}

export function addFolk(city, change) {
  city.folk = clamp(city.folk + change, 0, 100);
}

export function addTrust(city, change) {
  city.you = clamp(city.you + change, 0, 100);
}

export function hatesKing(city) {
  return city.bond < 22 || city.you < 22;
}

// These sit down in front of their gate: src/movement/angry-city.js. A city in open revolt has another crowd.
export function refusesToWork(city) {
  return !city.dead && !city.held && city.stage !== 2 && hatesKing(city);
}

export function costText(cost) {
  return (
    "Costs " +
    Object.entries(cost)
      .map(([goods, amount]) => amount + " " + goods)
      .join(" and ")
  );
}

export function gainText(gain) {
  return (
    "Brings " +
    Object.entries(gain)
      .map(([goods, amount]) => amount + " " + goods)
      .join(" and ")
  );
}

export function canPay(cost) {
  return Object.entries(cost).every(([goods, amount]) => state[goods] >= amount);
}

export function payOrGain(goods, sign) {
  for (const goods2 in goods) {
    state[goods2] += goods[goods2] * sign;
  }
}

export function citiesPassSeason(hungry) {
  let totalGiven = 0;
  state.cities.forEach((city, index) => {
    if (city.dead) {
      Object.assign(city, {
        folk: 52,
        you: 50,
        bond: 50,
        god: 45,
        stage: 0,
        hot: 0,
        hold: 0,
      });
      return;
    }
    if (city.held) {
      return; // the enemy has it: src/invasion/lost-city.js
    }
    const place = CITIES[index];
    const noble = city.noble;
    addBond(city, city.bond > 32 ? -1.1 : city.rebel ? 0.5 : -0.25);
    addFolk(
      city,
      -(noble.greed * 1.5) -
        city.spoil * (1.1 + noble.greed) +
        (55 - city.folk) * 0.05 +
        (noble.honest > 0.7 ? 0.7 : 0) -
        (hungry ? 6 : 0) +
        (state.season === 2 ? (state.lastYield >= 50 ? 3 : state.lastYield < 34 ? -5 : 0) : 0),
    );
    addTrust(
      city,
      (50 + memoriesPull(city) - city.you) * 0.03 - (hungry ? 5 : 0) - (city.folk < 36 ? 1 + city.spoil : 0),
    );
    city.spoil = Math.max(0, city.spoil - 0.22);
    if (city.calm) {
      city.calm--;
    }
    if (state.season === 2 && !hatesKing(city)) {
      const sent = Math.round(place.amt * (city.free ? 0 : city.bond > 58 ? 1 : city.bond > 34 ? 0.6 : 0.2));
      state[place.gives] += city.hold ? 0 : sent;
      if (city.hold) {
        city.hold--;
        if (random() < 0.4 + state.pers.vizier.honest * 0.5) {
          note("The tax boat from " + place.n + " came in light. The leader there blames mice.", "odd");
        }
      }
    }
    if (state.season === 2) {
      city.free = 0;
    }
    if (city.kin) {
      addBond(city, 0.45);
    }
    if (hatesKing(city)) {
      totalGiven++;
      shiftLoyalty("gov", -1);
    }
    const unrest = city.stage;
    city.stage = city.calm ? 0 : city.folk < 27 ? 2 : city.folk < 38 ? 1 : 0;
    if (city.stage === 2) {
      city.hot++;
      if (unrest < 2) {
        note(CITY_LINES.smoke + place.n + ".", "bad");
      } else if (city.hot === 2) {
        note(CITY_LINES.crowd + place.n + " all season.", "bad");
      }
      if (city.hot > 3 && !state.q.some((scene) => scene.kind === "revolt")) {
        cityRevolts(index);
      }
    } else {
      city.hot = 0;
    }
  });
  if (totalGiven > 1) {
    FACTIONS.forEach((faction) => {
      if (state.fac[faction].L < 50) {
        state.fac[faction].plot += 3;
      }
    });
  }
}

export function replaceNoble(cityIndex, byKing) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const noble = city.noble;
  city.rebel++;
  city.noble = {
    n: city.rebel > 1 ? place.noble.heir : place.noble.rebel,
    r: byKing ? "Leader of " + place.n + ", by your word" : "Leader of " + place.n + ", by the crowd’s word",
    ...rollNature("fair"),
    greed: 0.15,
    honest: 0.9,
    look: {
      hat: "short",
      skin: "#8f5630",
      dark: "#754424",
      robe: "#c98f55",
    },
    plain: 1,
  };
  city.folk = 82;
  city.stage = 0;
  city.hot = 0;
  city.calm = 4;
  return noble;
}

export function cityRevolts(cityIndex) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const spoil = city.spoil;
  const oldNoble = replaceNoble(cityIndex);
  crowdBurns(cityIndex, 0.4);
  const worse = spoil > 1 || city.you < 34;
  city.bond = worse ? 8 : 52;
  city.you = worse ? 12 : 58;
  city.spoil = 0;
  const dead = peopleDie(someDead(60, 140));
  state.grain = Math.max(0, state.grain - 5);
  fitWorkers();
  shiftLoyalty("gov", -5);
  note(
    place.n +
      " threw " +
      oldNoble.n +
      " out. " +
      dead +
      " people died." +
      (worse ? " They hate you too." : ""),
    "bad",
  );
  const statueBroken = worse && crowdBreaksStatue(cityIndex);
  queueScene({
    kind: "revolt",
    asks: statueBroken ? [askAboutStatue(cityIndex)] : [],
    who: "noble" + cityIndex,
    mood: worse ? "angry" : "calm",
    text: worse
      ? pick(CITY_LINES.rebelHate)
          .replaceAll("him", oldNoble.f ? "her" : "him")
          .replace("what he was", oldNoble.f ? "what she was" : "what he was")
          .replace("he’s gone", oldNoble.f ? "she’s gone" : "he’s gone")
      : pick(CITY_LINES.rebelOk).replaceAll("him", oldNoble.f ? "her" : "him"),
    opts: [
      {
        t: "I hear you.",
        f: () => {
          addTrust(city, 4);
          return null;
        },
      },
      {
        t: "You will pay for that wall.",
        sub: "Brings 4 grain",
        f: () => {
          state.grain += 4;
          addBond(city, -10);
          addTrust(city, -12);
          return {
            mood: "angry",
            text: "We’ll pay for it, Pharaoh, because you have more spears than we do. I’d bring more boats with you the next time that you come.",
          };
        },
      },
    ],
  });
}

export function spyReport(cityIndex) {
  const city = state.cities[cityIndex];
  const place = CITIES[cityIndex];
  const level = city.folk < 30 ? 2 : moodLevel(city.folk);
  const report = CITY_LINES.spy[level];
  const subject = level === 2 ? place.n : city.noble.n;
  return {
    mood: level === 2 ? "afraid" : "calm",
    text: report[0] + subject + report[1] + " " + CITY_LINES.spy2[moodLevel(city.bond)],
  };
}

export function feedCity(city, grain) {
  remembers(state.cities.indexOf(city), "storesOpened", 1);
  state.grain -= grain;
  addFolk(city, 20);
  addTrust(city, 16);
  if (city.noble.greed > 0.5) {
    addBond(city, -5);
  }
  recordDeed("fed", 1);
}
