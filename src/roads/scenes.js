// What people say about the roads: the master builder who can lay one, the first who walk on it, those who are worse off for it,
// and the heir's choice about one that isn't finished. Runners from the soldiers' road are in enemies-on-the-road.js.
import { crewOfGuild } from "../guilds/guilds.js";
import { inWords } from "../guilds/in-words.js";
import { calmAsks, fill, masterOf, says } from "../guilds/scenes.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { crewsFeel } from "../rules/city-crews.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { bringGold } from "../rules/metals.js";
import { cheerEveryone, pleaseCity } from "../rules/moods.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { CITIES } from "../text/cities.js";
import {
  buildersGuild,
  buildersAreFree,
  canLay,
  eachSeason,
  guildWouldDig,
  isFinished,
  isReady,
  kindOf,
  layRoad,
  ROAD_IDS,
  ROAD_KINDS,
  roadBeingLaid,
  roadOf,
  ROADS,
  seasonsOf,
  seasonsToGo,
  seasonsWith,
  stopLaying,
  takeOldSphinxes,
} from "./roads.js";
import { growingTown, hasWater } from "../growing-towns/store.js";
import { canalCame } from "../growing-towns/water.js";
import { nameOf } from "../growing-towns/text.js";
import { roadsWanted } from "../mines/mine-roads.js";
import { howLongItLasts, minersMayWarn } from "../mines/miners-word.js";
import { CITY_SPOTS } from "../map/geography.js";
import { cityNear } from "../map/wood-spots.js";
import { wildGrown, wildStanding } from "../rules/acacia.js";
import { roadAt } from "../map/road-lines.js";
import { treesInTheWay } from "../canals/woods-in-the-way.js";
import { wateredBy } from "../canals/canals.js";
import { CANAL_NOTES, CANAL_PLANS, CANAL_SCENES } from "../canals/text.js";
import { PLANS, ROAD_NAMES, ROAD_NOTES, SCENES, TALK } from "./text.js";

export const capital = (text) => text[0].toUpperCase() + text.slice(1);
export const roadFacts = (id) => ({
  road: ROAD_NAMES[id],
  Road: capital(ROAD_NAMES[id]),
  ...(ROADS[id].city === undefined ? {} : { city: CITIES[ROADS[id].city].n, God: godOf(ROADS[id].city).g }),
});
const spend = (things) => {
  for (const thing in things) {
    state[thing] = Math.round((state[thing] - things[thing]) * 10) / 10;
  }
};
const has = (things) => () =>
  Object.entries(things).every(([thing, amount]) => (state[thing] || 0) >= amount);
const standing = ({ city }) => city === undefined || (!state.cities[city].dead && !state.cities[city].held);
export const buildersFeel = (change) => {
  const guild = buildersGuild();
  if (guild) {
    crewsFeel(crewOfGuild(guild), change);
  }
};

// ---- Where to? ----

const AT_A_TIME = 3;
const WHICH = { army: "border", desert: "whichMine", wood: "whichWood", sphinx: "sphinx" };
const MEMPHIS = 1; // where people come from who have no guild
// A town in the desert that has water by now doesn't need a canal.
const isWanted = ({ town }) => !town || (growingTown(town)?.size > 0 && !hasWater(town));
// From where the builders live to where a canal begins.
const howFar = (id, guild) => Math.abs(roadAt(id, 0).x - CITY_SPOTS[guild?.city ?? MEMPHIS].x);
const THICK = 5; // trees, before anybody would lay a road to them
const treesGrowAt = ({ wood }) => !wood || (!!state.woods?.valleys[wood] && wildStanding(wood) >= THICK);
const planFor = (id) =>
  ROADS[id].wood
    ? {
        pick: fill(PLANS.wood.pick, {
          town: nameOf(id),
          city: CITIES[cityNear(ROADS[id].wood)].n,
        }),
        text: fill(PLANS.wood.text, { town: nameOf(id), trees: wildGrown(ROADS[id].wood) * 10 }),
      }
    : ROADS[id].kind === "desert"
      ? {
          ...PLANS.mine,
          pick: `To ${ROAD_NAMES[id].replace(/^the road (on )?to /, "")}`,
          text: ROADS[id].on ? PLANS.onward : PLANS.mine.text,
        }
      : ROADS[id].town
        ? {
            pick: fill(CANAL_PLANS.town.pick, { town: nameOf(ROADS[id].town) }),
            text: fill(CANAL_PLANS.town.text, { town: nameOf(ROADS[id].town) }),
          }
        : (CANAL_PLANS[id] ?? PLANS[id]);

/** Without builders, or while they're busy with a wall, it's about canals only, and somebody comes who digs them by hand. */
export function askAboutRoads(first) {
  const guild = buildersAreFree() || roadBeingLaid() ? buildersGuild() : null;
  const who = guild ? masterOf(guild) : newGuest(CANAL_PLANS.byHand.who, { f: 0, old: 1 });
  const leave = { t: TALK.none, f: () => says(who, "calm", TALK.noneAnswer) };
  const other = { t: TALK.other, f: () => (guild ? which() : canalsFrom(0)) };
  const open = (kind) =>
    (kind === "desert" ? roadsWanted() : ROAD_IDS).filter(
      (id) =>
        ROADS[id].kind === kind &&
        !(roadOf(id) && isFinished(roadOf(id))) &&
        standing(ROADS[id]) &&
        isWanted(ROADS[id]) &&
        treesGrowAt(ROADS[id]) &&
        (ROADS[id].kind !== "canal" || isReady(id)),
    );

  const which = () =>
    withQuestions(
      says(
        who,
        "calm",
        TALK.open,
        [
          ...Object.keys(TALK.kinds)
            .filter((kind) => open(kind).length)
            .map((kind) => ({
              t: TALK.kinds[kind],
              f: () =>
                kind === "canal"
                  ? canalsFrom(0)
                  : ["desert", "wood"].includes(kind) && open(kind).length === 1
                    ? planOf(open(kind)[0])
                    : whereTo(kind),
            })),
          leave,
        ],
        calmAsks(TALK.asks),
      ),
    );
  // Three at a time, so that nobody has to choose from a long list.
  const canalsFrom = (start) => {
    const near = open("canal").sort((one, other) => howFar(one, guild) - howFar(other, guild));
    const more = near.length > start + AT_A_TIME;
    const words = start ? CANAL_PLANS.elsewhere : guild ? CANAL_PLANS.where : CANAL_PLANS.byHand;
    return says(who, "calm", words.text, [
      ...near
        .slice(start, start + AT_A_TIME)
        .map((id) => ({ t: planFor(id).pick + ".", f: () => planOf(id) })),
      ...(more ? [{ t: CANAL_PLANS.elsewhere.pick, f: () => canalsFrom(start + AT_A_TIME) }] : []),
      guild ? other : leave,
    ]);
  };
  const nearest = (kind) =>
    kind === "wood"
      ? open(kind)
          .sort((one, other) => howFar(one, guild) - howFar(other, guild))
          .slice(0, AT_A_TIME)
      : open(kind);
  const whereTo = (kind) =>
    says(who, "calm", PLANS[WHICH[kind]].text, [
      ...nearest(kind).map((id) => ({ t: planFor(id).pick + ".", f: () => planOf(id) })),
      other,
    ]);
  const planOf = (id) => {
    const { kind } = ROADS[id];
    const words =
      kind === "canal"
        ? CANAL_PLANS.dig
        : kind === "desert" || kind === "wood"
          ? PLANS[kind === "wood" ? "wood" : "mine"]
          : PLANS[kind === "army" ? "army" : "sphinxes"];
    return withQuestions(
      says(
        who,
        "calm",
        planFor(id).text,
        [
          {
            t: words.begin,
            sub: costOf(id),
            ok: () => canLay(id),
            f: () => {
              const warned = kind === "desert" && !roadOf(id) && minersMayWarn(id, () => begin(id));
              if (warned) {
                return warned;
              }
              begin(id);
              const trees = treesInTheWay(id).length > 0;
              return says(who, "pleased", trees ? words.trees : words.begun);
            },
          },
          ...(kind === "sphinx" && !roadOf(id) ? [{ t: PLANS.taken.t, f: () => oldSphinxes(id) }] : []),
          other,
          leave,
        ],
        calmAsks(kind === "desert" && !roadOf(id) ? [howLongItLasts(id), ...words.asks] : words.asks),
      ),
    );
  };
  const oldSphinxes = (id) =>
    says(who, "calm", PLANS.taken.text, [
      {
        t: PLANS.taken.yes,
        unlike: "very devout, very open",
        ok: buildersAreFree,
        f: () => {
          takeOldSphinxes(id);
          note(fill(ROAD_NOTES.ramsComing, roadFacts(id)), "good");
          recordDeed("name");
          doDeed("You cut your name into sphinxes that Ramses the Great had made", {
            gods: -1,
            truth: -2,
            old: -2,
          });
          return says(who, "calm", PLANS.taken.yesAnswer);
        },
      },
      {
        t: PLANS.taken.no,
        f: () => {
          buildersFeel(3);
          return { ...planOf(id), text: PLANS.taken.noAnswer };
        },
      },
    ]);

  if (!guild) {
    return canalsFrom(0);
  }
  return first
    ? says(who, "pleased", TALK.first, [{ t: TALK.ok, f: which }, leave], calmAsks(TALK.asks))
    : which();
}

const inTime = (seasons) =>
  seasons * 4 >= 24 ? `${Math.round(seasons / 3)} years` : `${seasons * 4} months`;
export function costOf(id) {
  const { kind } = ROADS[id];
  const { first } = ROAD_KINDS[kind];
  const road = roadOf(id) || { id, done: 0 };
  const things = Object.entries(first);
  const byHand = kind === "canal" && !guildWouldDig(road);
  const seasons =
    kind === "canal" ? seasonsWith(road, !byHand) : (seasonsToGo(road) ?? Math.ceil(seasonsOf(road)));
  const cost = fill(TALK.cost, {
    first: things.length && !roadOf(id) ? fill(TALK.firstCost, { things: inWords(things) }) : "",
    each: inWords(Object.entries(eachSeason(road, !byHand))),
    time: inTime(seasons),
  });
  return byHand ? cost + fill(TALK.byHand, { time: inTime(seasonsWith(road, true)) }) : cost;
}

export function begin(id) {
  if (layRoad(id)) {
    note(fill((ROADS[id].kind === "canal" ? CANAL_NOTES : ROAD_NOTES).begun, roadFacts(id)), "good");
  }
}

// ---- While it's being made ----

export const ramsWillBeRead = ({ id }) => comeBackLater("rams-are-read", [1, 4], { road: id });

export function noCarvers(road) {
  const who = masterOf(buildersGuild());
  const words = SCENES.noCarvers;
  return withQuestions(
    says(
      who,
      "calm",
      fill(words.open, roadFacts(road.id)),
      [
        { t: words.teach, f: () => says(who, "pleased", words.teachAnswer) },
        {
          t: words.plain,
          f: () => {
            delete road.waits;
            return says(who, "calm", words.plainAnswer);
          },
        },
      ],
      calmAsks(words.asks),
    ),
  );
}

export function theyCarvedYourFace(road) {
  const who = masterOf(buildersGuild());
  const words = SCENES.face;
  return withQuestions(
    says(
      who,
      "pleased",
      words.open,
      [
        {
          t: words.keep,
          sub: words.keepSub,
          ok: has({ wine: 1 }),
          f: () => {
            spend({ wine: 1 });
            road.face = "two";
            buildersFeel(6);
            return says(who, "pleased", words.kept);
          },
        },
        {
          t: words.all,
          unlike: "devout",
          f: () => {
            road.face = "all";
            doDeed("You had your own face put on every sphinx along the god’s road", { gods: -2, wealth: 1 });
            return says(who, "calm", words.allAnswer);
          },
        },
        {
          t: words.away,
          f: () => {
            doDeed("You gave up your own face on the god’s road", { gods: 1, truth: 1 });
            buildersFeel(-4);
            return says(who, "hurt", words.awayAnswer);
          },
        },
      ],
      calmAsks([words.ask]),
    ),
  );
}

export function theyCarvedDogs(road) {
  const who = masterOf(buildersGuild());
  const words = SCENES.ugly;
  return withQuestions(
    says(
      who,
      "afraid",
      words.open,
      [
        {
          t: words.pay,
          sub: words.paySub,
          ok: has({ grain: 3, wine: 1 }),
          f: () => {
            spend({ grain: 3, wine: 1 });
            buildersFeel(22);
            return says(who, "pleased", words.payAnswer);
          },
        },
        {
          t: words.beat,
          unlike: "very gentle",
          f: () => {
            buildersFeel(-12);
            doDeed("You wanted a carver beaten for making a joke", { mercy: -2, justice: -1 });
            return says(who, "hurt", words.beatAnswer);
          },
        },
        {
          t: words.laugh,
          f: () => {
            road.dogs = 1;
            buildersFeel(12);
            return says(who, "pleased", words.laughAnswer);
          },
        },
      ],
      calmAsks([words.ask]),
    ),
  );
}

// ---- When it's finished ----

const DONE = {
  desert: () => {
    doDeed("You laid a road with wells to the gold mine", { mercy: 2, wealth: 1 });
    shiftLoyalty("gov", 5);
  },
  wood: () => {
    doDeed("You laid a road to trees that stood far out in the desert", { wealth: 1, mercy: 1 });
    shiftLoyalty("gov", 3);
  },
  army: () => {
    doDeed("You laid a road for the soldiers, with forts on it", { soldiers: 2 });
    shiftLoyalty("army", 9);
  },
  canal: (road) => {
    doDeed("You dug a canal, and dry land turned green", { bread: 2, wealth: 1 });
    wateredBy(road.id).forEach((index) => pleaseCity(index, 6));
    cheerEveryone(2);
  },
  sphinx: (road) => {
    doDeed("You gave the god a road with sphinxes along it", { gods: 2 });
    shiftLoyalty("priests", 10);
    pleaseCity(ROADS[road.id].city, 12);
    cheerEveryone(2);
  },
};
// What an answer does, by the word beside it in text.js.
const FEELS = {
  harder: () =>
    doDeed("You told the miners to dig faster, now that they weren’t dying", { wealth: 1, mercy: -2 }),
  toll: () => {
    bringGold(2);
    shiftLoyalty("army", -3);
  },
  field: () => doDeed("You gave a field to a herder who had lost his grazing", { justice: 1, bread: 1 }),
  stubble: () => doDeed("You let the herds into the fields after the harvest", { mercy: 1 }),
  away: () => doDeed("You sent the herders away from the green land", { mercy: -1, justice: -1 }),
  thanks: () => buildersFeel(6),
  bees: () => doDeed("You kept some trees for the bees", { mercy: 1, justice: 1 }),
  timber: () => doDeed("You told a beekeeper that wood matters more than honey", { wealth: 1, mercy: -1 }),
  replant: () => doDeed("You had two trees planted for each one that was cut", { kin: 1, mercy: 1 }),
  tax: () => {
    bringGold(1);
    doDeed("You taxed the new fields in their first year", { wealth: 1, mercy: -1 });
  },
  walk: () => {
    buildersFeel(8);
    doDeed("You let builders walk behind the god", { justice: 1 });
  },
  lead: () => shiftLoyalty("priests", -2),
  keeper: () => doDeed("You gave work to a man whom your road had ruined", { mercy: 1, justice: 1 }),
  scold: () => doDeed("You laughed at a man whom your road had ruined", { mercy: -1 }),
  pay: () => {
    spend({ gold: Math.min(1, state.gold) });
    doDeed("You paid a village for what your soldiers took", { justice: 2 });
  },
  beat: () => {
    shiftLoyalty("army", -5);
    doDeed("You had soldiers beaten for stealing from a village", { justice: 1, soldiers: -1 });
  },
  nothing: () =>
    doDeed("You let your soldiers steal from the people beside their road", { justice: -2, soldiers: 1 }),
  feast: () => {
    spend({ grain: Math.min(2, state.grain) });
    shiftLoyalty("army", 7);
  },
  gods: () => shiftLoyalty("army", -6),
};
const PRICE = { pay: "Costs 1 gold", feast: "Costs 2 grain" };

function reaction({ who: role, open, ask, options }, mood, then) {
  const who = role === "general" || role === "priest" ? role : newGuest(role, { f: 0, old: 1 });
  return withQuestions(
    says(
      who,
      mood,
      open,
      options.map(([t, answer, effect]) => ({
        t,
        ...(PRICE[effect]
          ? { sub: PRICE[effect], ok: has(effect === "pay" ? { gold: 1 } : { grain: 2 }) }
          : {}),
        f: () => {
          FEELS[effect]?.();
          then?.(effect);
          return says(who, mood === "pleased" ? "pleased" : "calm", answer);
        },
      })),
      calmAsks([ask]),
    ),
  );
}

export function roadIsFinished(road) {
  const kind = kindOf(road);
  DONE[kind](road);
  comeBackLater("road-has-a-price", [3, 6], { road: road.id });
  const { town } = ROADS[road.id];
  const guest = town && canalCame(town);
  if (guest) {
    return guest;
  }
  return reaction(
    kind === "canal" ? CANAL_SCENES.finished : SCENES.finished[kind === "desert" ? "mine" : kind],
    "pleased",
  );
}

// ---- Somebody new finds it half done ----

export function heirFindsRoad(road) {
  const who = masterOf(buildersGuild());
  const words = SCENES.heir;
  const facts = {
    ...roadFacts(road.id),
    name: road.king,
    share: road.done < 0.35 ? "a quarter" : road.done < 0.65 ? "half" : "three quarters",
  };
  const say = (text) => fill(text, facts);
  return withQuestions(
    says(
      who,
      "calm",
      say(words.open),
      [
        {
          t: words.finish,
          f: () => {
            doDeed("You finished a road and left another pharaoh’s name on it", { old: 2, truth: 1 });
            buildersFeel(6);
            return says(who, "pleased", say(words.finishAnswer));
          },
        },
        {
          t: words.mine,
          f: () => {
            road.also = state.king.n;
            return says(who, "calm", words.mineAnswer);
          },
        },
        {
          t: words.stop,
          f: () => {
            stopLaying();
            doDeed("You left a road unfinished that another pharaoh had begun", { old: -1 });
            return says(who, "hurt", words.stopAnswer);
          },
        },
      ],
      calmAsks([{ t: words.ask.t, text: say(words.ask.text) }]),
    ),
  );
}

// ---- Months later ----

const AFTER = {
  keeper: ["grain", 1],
  scold: ["linen", 1],
  nothing: ["grain", 2],
  feast: null,
};

onLater({
  "road-has-a-price": ({ road: id }) => {
    const road = roadOf(id);
    if (!road || !standing(ROADS[id])) {
      return null;
    }
    const kind = kindOf(road);
    const words = kind === "canal" ? CANAL_SCENES.against : SCENES.against[kind === "desert" ? "mine" : kind];
    return reaction(words, "hurt", (effect) => {
      if (effect in AFTER) {
        comeBackLater("road-again", [4, 9], { effect });
      }
    });
  },
  "road-again": ({ effect }) => {
    const { who: role, open, reply, sub, answer } = SCENES.after[effect];
    const who = role === "general" ? role : newGuest(role, { f: effect === "nothing" ? 1 : 0 });
    const cost = AFTER[effect] && { [AFTER[effect][0]]: AFTER[effect][1] };
    return says(who, effect === "keeper" || effect === "feast" ? "pleased" : "hurt", open, [
      {
        t: reply,
        ...(cost ? { sub, ok: has(cost) } : {}),
        f: () => {
          if (cost) {
            spend(cost);
            doDeed("You remembered people who had been hurt or helped by your road", { mercy: 1 });
          }
          return says(who, "calm", answer);
        },
      },
      ...(cost ? [{ t: SCENES.nothingNow, f: () => null }] : []),
    ]);
  },
  "rams-are-read": () => {
    const { who, open, ask, truth, truthAnswer, lie, lieAnswer } = SCENES.after.taken;
    return withQuestions(
      says(
        who,
        "calm",
        open,
        [
          {
            t: truth,
            f: () => {
              doDeed("You had people told that your sphinxes were made by Ramses", { truth: 2, old: 2 });
              return says(who, "pleased", truthAnswer);
            },
          },
          {
            t: lie,
            unlike: "very open",
            f: () => {
              doDeed("You had people told that you made the sphinxes of Ramses", { truth: -2, old: -1 });
              return says(who, "hurt", lieAnswer);
            },
          },
        ],
        calmAsks([ask]),
      ),
    );
  },
});
