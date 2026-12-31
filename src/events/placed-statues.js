// People who come because of where a statue stands: a priest whose god can't get past it, somebody who brings it bread, a market
// that makes fun of it. And what the next pharaoh does with it, or with a giant that was never finished.
import { note } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { guildsIn, isWholeGuild } from "../guilds/guilds.js";
import { newGuest, onLater } from "../rules/later.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { meaningHere, statueById, takeOver, turnAway } from "../rules/placed-statues.js";
import { shiftLoyalty } from "../rules/chronicle.js";
import { state } from "../rules/state.js";
import { carveNext, cutUpGiant, pieceById, shareDone, standing, stoneInGiant } from "../rules/statues.js";
import { godOf } from "../rules/temples.js";
import { CITIES } from "../text/cities.js";
import { BREAD, HEIR, IN_THE_WAY, MUD, UNFINISHED } from "../text/placed-statues.js";
import { askWhereInstead } from "./statues.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);
const nameOf = (city) => CITIES[city].n;

// Puts a scene together from its words. `answers` are [key, mood, act, more].
function scene(words, facts, person, mood, answers, look) {
  const guest = newGuest(fill(words.role, facts), person);
  return {
    who: guest,
    mood,
    text: fill(words.open, facts),
    look,
    asks: (words.asks ?? []).map(({ t, text }) => ({ t, mood: "calm", text: fill(text, facts) })),
    opts: answers.map(([key, how, act, more]) => ({
      t: fill(words[key], facts),
      ...more,
      f() {
        act?.();
        return { who: guest, mood: how, text: fill(words[key + "Answer"], facts) };
      },
    })),
  };
}

const lookAt = ({ spot: [x, z], much }) => ({ x, z, d: 7 + much * 5 });
// It may have been pulled down or moved in the meantime.
const stillThere = (city, id) => {
  const work = standing(city) && statueById(city, id);
  return work && !work.fallen ? work : null;
};

export function godCantPass({ city, id }) {
  const work = stillThere(city, id);
  if (!work || meaningHere(city, work) !== "gate") {
    return null;
  }
  const home = state.cities[city];
  return scene(
    IN_THE_WAY,
    { city: nameOf(city), god: godOf(city).g },
    { f: 0 },
    "hurt",
    [
      [
        "move",
        "pleased",
        () => {
          askWhereInstead(work, city);
          home.god = Math.min(100, home.god + 8);
          shiftLoyalty("priests", 3);
          doDeed("You moved your own statue out of a god’s way", { gods: 1 });
        },
      ],
      [
        "greet",
        "calm",
        () => {
          home.god = Math.min(100, home.god + 2);
          doDeed("You had a god stop every year to greet your statue", { gods: -1, old: -1 });
        },
      ],
      [
        "leave",
        "hurt",
        () => {
          home.god = Math.max(0, home.god - 6);
          shiftLoyalty("priests", -3);
          doDeed("You made a god go round your statue", { gods: -2 });
        },
      ],
    ],
    lookAt(work),
  );
}

export function breadForAStatue({ city, id }) {
  const work = stillThere(city, id);
  if (!work?.name) {
    return null;
  }
  return scene(
    BREAD,
    { city: nameOf(city), name: work.name },
    { f: 1 },
    "calm",
    [
      ["let", "pleased", () => (pleaseCity(city, 5), cheerEveryone(0.5))],
      [
        "table",
        "pleased",
        () => {
          pleaseCity(city, 4);
          doDeed("You gave the bread that people bring to your statue to the hungry", { bread: 1, mercy: 1 });
        },
      ],
      [
        "gods",
        "hurt",
        () => {
          pleaseCity(city, -4);
          shiftLoyalty("priests", 3);
          doDeed("You sent the people who prayed to your statue back to the god", { gods: 1 });
        },
      ],
    ],
    lookAt(work),
  );
}

const TWENTY_SACKS = 0.2;
export function marketLaughs({ city, id }) {
  const work = stillThere(city, id);
  if (!work) {
    return null;
  }
  return scene(
    MUD,
    { city: nameOf(city) },
    { f: 0 },
    "calm",
    [
      [
        "bread",
        "pleased",
        () => {
          state.grain = Math.round((state.grain - TWENTY_SACKS) * 100) / 100;
          pleaseCity(city, 9);
          doDeed("You had bread shared out at the feet of your own statue", { bread: 1, mercy: 1 });
        },
        { ok: () => state.grain >= TWENTY_SACKS },
      ],
      [
        "laugh",
        "pleased",
        () => {
          pleaseCity(city, 5);
          doDeed("You let a market laugh at your statue", { mercy: 1, truth: 1 });
        },
      ],
      [
        "guards",
        "afraid",
        () => {
          pleaseCity(city, -7);
          doDeed("You set guards on people who laughed at your statue", { mercy: -2 });
        },
      ],
    ],
    lookAt(work),
  );
}

onLater({
  "statue-in-the-way": godCantPass,
  "statue-bread": breadForAStatue,
  "statue-mud": marketLaughs,
});

// ---- The next pharaoh ----

export function statueOfTheOneBefore(city, id) {
  const work = statueById(city, id);
  const facts = { city: nameOf(city), name: work.name, before: work.king };
  return scene(
    HEIR,
    facts,
    { f: 0, old: 1 },
    "calm",
    [
      ["leave", "pleased", () => doDeed(`You left the statue of ${work.king} as it was`, { old: 1, kin: 1 })],
      ["move", "calm", () => askWhereInstead(work, city)],
      [
        "turn",
        "calm",
        () => {
          turnAway(work);
          shiftLoyalty("family", -3);
          doDeed(`You turned the statue of ${work.king} away from the people`, { kin: -2, old: -1 });
        },
      ],
      [
        "own",
        "calm",
        () => {
          const { king } = work;
          takeOver(work, city);
          doDeed(`You put your own name on the statue of ${king}`, { truth: -1, old: -1, kin: -1 });
        },
      ],
    ],
    lookAt(work),
  );
}

export function unfinishedGiant(id) {
  const block = pieceById(id);
  const { city } = block;
  const part = UNFINISHED.parts[Math.min(2, Math.floor(shareDone(block) * 3))];
  const stone = stoneInGiant(block);
  const back = guildsIn(city).some((guild) => guild.trade === "artists" && isWholeGuild(guild));
  return scene(
    UNFINISHED,
    { city: nameOf(city), before: block.by, part },
    { f: 0, old: 1 },
    "calm",
    [
      ["leave", "pleased", () => doDeed(`You let the unfinished giant of ${block.by} lie`, { old: 1 })],
      ...(back ? [["finish", "pleased", () => carveNext("giant"), { sub: UNFINISHED.finishSub }]] : []),
      [
        "cut",
        "hurt",
        () => {
          cutUpGiant(block);
          note(`The unfinished giant at ${nameOf(city)} was cut into blocks.`);
          doDeed(`You had the unfinished giant of ${block.by} cut up for its stone`, { old: -2, kin: -1 });
        },
        { sub: UNFINISHED.cutSub.replace("{stone}", stone * 100) },
      ],
    ],
    { carvers: city },
  );
}
