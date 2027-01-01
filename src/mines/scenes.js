// What people say about the mines: the foreman when the seam gets thin or runs out, those who went looking, and everybody who
// has an opinion about a road that an enemy has walked on. Words: text.js.
import { march, marching } from "../invasion/enemies.js";
import { buildersGuild } from "../roads/roads.js";
import { MINE_ROAD_LINES } from "../map/mine-road-ids.js";
import { SEAMS } from "../map/mine-spots.js";
import { note, shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, guestPerson, newGuest, onLater } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { fill, masterOf, says } from "../guilds/scenes.js";
import { begin, roadFacts } from "../roads/scenes.js";
import { canLay, roadOf } from "../roads/roads.js";
import { goesOnFrom, roadFor, startsAt, stoneBack, tearUp } from "./mine-roads.js";
import { guildById } from "../guilds/guilds.js";
import { WAS_RIGHT } from "./miners-text.js";
import { minersMayWarn } from "./miners-word.js";
import { aboutProps, propIt, propsAreAskedFor } from "./props-scenes.js";
import { guessOf, isDry, minesNow, moveMine, openPlaces, sendLookers } from "./mines.js";
import {
  AFTER_ENEMY,
  DRY,
  FOREMAN,
  FOUND,
  GUESS,
  IDLE,
  LOOK,
  LOOKER,
  NOTES,
  NOTHING,
  TEAR,
  THIN,
  TO_NOWHERE,
  WELLS_GONE,
  WHERE,
} from "./text.js";

const factsOf = (metal, id = minesNow().at[metal]) => ({
  metal,
  Metal: metal[0].toUpperCase() + metal.slice(1),
  where: WHERE[id],
});
const calm = (asks) => asks.filter(Boolean).map((ask) => ({ mood: "calm", ...ask }));

// The same foreman each time, for as long as people dig for that metal.
function foreman(metal) {
  const who = newGuest(fill(FOREMAN, { metal }), { f: 0, old: 1 });
  const people = (state.mines.people ??= {});
  if (people[metal]) {
    Object.assign(guestPerson(who), people[metal]);
  } else {
    people[metal] = { ...guestPerson(who) };
  }
  return who;
}

export const goldForeman = () => foreman("gold");

const paid = (grain, act) => ({
  ok: () => state.grain >= grain,
  f: () => {
    state.grain -= grain;
    return act();
  },
});
export function goLooking(metal, where) {
  sendLookers(metal, where);
  note(fill(NOTES.gone, factsOf(metal)));
}
const lookFor = (who, metal) => [
  {
    t: LOOK.near,
    sub: LOOK.nearSub,
    ...paid(2, () => {
      goLooking(metal, "near");
      return says(who, "pleased", LOOK.nearAnswer);
    }),
  },
  {
    t: LOOK.far,
    sub: LOOK.farSub,
    ...paid(4, () => {
      goLooking(metal, "far");
      return says(who, "calm", LOOK.farAnswer);
    }),
  },
];

export function goTo(metal, id) {
  moveMine(metal, id);
  note(fill(NOTES.moved, factsOf(metal)), "good");
}
const knownPlaces = (who, metal) =>
  openPlaces(metal)
    .slice(0, 1)
    .map((id) => ({
      t: fill(DRY.known, factsOf(metal, id)),
      f: () => {
        goTo(metal, id);
        return says(who, "pleased", DRY.knownAnswer);
      },
    }));

// Asked for by the pharaoh, from the map.
export const askForProps = (metal) => propsAreAskedFor(foreman(metal), metal);
export function whereToLook(metal) {
  const who = foreman(metal);
  return withQuestions(
    says(
      who,
      "calm",
      fill(LOOK.open, { metal }),
      [...lookFor(who, metal), { t: LOOK.no, f: () => says(who, "calm", LOOK.noAnswer) }],
      calm([{ t: THIN.long, text: isDry(metal) ? DRY.why.text : GUESS[guessOf(minesNow().at[metal])] }]),
    ),
  );
}

export function seamIsThin(metal) {
  const who = foreman(metal);
  return withQuestions(
    says(
      who,
      "afraid",
      fill(THIN.open, { metal }),
      [
        ...(minesNow().looking || openPlaces(metal).length ? [] : lookFor(who, metal)),
        ...propIt(who, metal),
        { t: THIN.on, f: () => says(who, "calm", THIN.onAnswer) },
      ],
      calm([{ t: THIN.long, text: GUESS[guessOf(minesNow().at[metal])] }, THIN.any, ...aboutProps(metal)]),
    ),
  );
}

// The master of the miners comes himself, if he had said that it would end.
export function mineIsDry(metal) {
  const { said, props } = minesNow().seams[minesNow().at[metal]];
  const wasRight = said && !said.lie && guildById(said.guild);
  const who = wasRight ? masterOf(wasRight) : foreman(metal);
  const known = knownPlaces(who, metal);
  return withQuestions(
    says(
      who,
      "hurt",
      wasRight
        ? WAS_RIGHT[props ? "props" : roadFor(metal).there ? "road" : "noRoad"]
        : fill(DRY.open, { metal }),
      [
        ...known,
        ...(known.length || minesNow().looking ? [] : lookFor(who, metal)),
        { t: DRY.leave, f: () => says(who, "calm", DRY.leaveAnswer) },
      ],
      calm([wasRight ? WAS_RIGHT.why : DRY.why, roadFor(metal).there && DRY.road]),
    ),
  );
}

export const nobodyDigs = (metal) =>
  says("vizier", "calm", fill(IDLE.open, { metal }), [
    ...lookFor("vizier", metal).map((option, i) => ({
      ...option,
      f: () => {
        option.f();
        return says("vizier", "calm", i ? LOOK.farAnswer : LOOK.nearAnswer);
      },
    })),
    { t: IDLE.no, f: () => says("vizier", "calm", IDLE.noAnswer) },
  ]);

// Where the view goes: to the place itself before they talk about it, and to all of a new road, from high enough to see it behind the hills, once it has been ordered.
const aboveTheWords = ({ x, z }) => ({ x, z: z + 4 });
function wholeWay(road) {
  const line = MINE_ROAD_LINES[road];
  const [[fromX, fromZ], [toX, toZ]] = [line[0], line.at(-1)];
  return {
    x: (fromX + toX) / 2,
    z: (fromZ + toZ) / 2,
    d: 13 + Math.hypot(toX - fromX, toZ - fromZ),
    el: 1.15,
    onPhone: 2,
  };
}

export function theyFoundSome(metal, id, where) {
  const who = newGuest(LOOKER, { f: 0 });
  const facts = factsOf(metal, id);
  const dry = isDry(metal);
  const on = goesOnFrom(metal, id);
  const seam = minesNow().seams[id];
  const look = { ...aboveTheWords(SEAMS[id]), d: 20 };
  const scene = withQuestions(
    says(
      who,
      "pleased",
      fill(seam.deeper ? FOUND.deeper : FOUND.open[where], facts),
      [
        {
          t: FOUND.move,
          ...(dry ? {} : { sub: FOUND.moveSub }),
          f: () => {
            goTo(metal, id);
            look.next = { ...SEAMS[id], d: 20 };
            return says(who, "pleased", FOUND.moveAnswer);
          },
        },
        ...(on && canLay(on)
          ? [
              {
                t: FOUND.moveRoad,
                ...(dry ? {} : { sub: FOUND.moveSub }),
                f: () => {
                  goTo(metal, id);
                  look.next = { ...SEAMS[id], d: 20 };
                  const lay = () => {
                    begin(on);
                    look.next = wholeWay(on);
                  };
                  const warned = minersMayWarn(on, lay);
                  if (warned) {
                    return warned;
                  }
                  lay();
                  return says(who, "pleased", FOUND.moveRoadAnswer);
                },
              },
            ]
          : []),
        { t: FOUND.wait, f: () => says(who, "calm", FOUND.waitAnswer) },
      ],
      calm([
        { t: FOUND.much, text: GUESS[guessOf(id)] },
        { t: FOUND.road, text: on ? FOUND.roadOn : FOUND.roadNew },
      ]),
    ),
  );
  return { ...scene, look };
}

export function theyFoundNothing(metal) {
  const who = newGuest(LOOKER, { f: 0 });
  return says(who, "calm", NOTHING.open, [
    {
      t: NOTHING.again,
      sub: NOTHING.againSub,
      ...paid(3, () => {
        goLooking(metal, "far");
        return says(who, "calm", NOTHING.againAnswer);
      }),
    },
    { t: NOTHING.no, f: () => says(who, "calm", NOTHING.noAnswer) },
  ]);
}

// ---- Tearing up a road ----

// Who would miss it: those who dig for this metal.
const usedBy = (id) =>
  Object.keys(minesNow().at).find((metal) => !isDry(metal) && roadFor(metal).used.includes(id));

export function startTearing(id) {
  const metal = usedBy(id); // before it's gone
  tearUp(id);
  note(fill(NOTES.tornBegun, roadFacts(id)));
  if (metal) {
    doDeed("You tore up the road to a mine where people were still digging", { mercy: -2, soldiers: 1 });
    comeBackLater("wells-are-gone", [4, 7], { metal });
  }
}

export function askToTearUp(id) {
  const who = buildersGuild() ? masterOf(buildersGuild()) : "vizier";
  const goesOn = (state.roads?.list ?? []).some((road) => road.id !== id && startsAt(road.id, id));
  return withQuestions(
    says(
      who,
      "calm",
      fill(TEAR.open, roadFacts(id)),
      [
        {
          t: TEAR.yes,
          sub: fill(AFTER_ENEMY.tearSub, { stone: stoneBack(id) }),
          f: () => {
            startTearing(id);
            return says(who, "calm", TEAR.yesAnswer);
          },
        },
        { t: TEAR.no, f: () => says(who, "pleased", TEAR.noAnswer) },
      ],
      calm([goesOn && TEAR.branch]),
    ),
  );
}

onLater({
  "enemy-used-road": ({ road: id }) => {
    const road = roadOf(id);
    if (!road || road.going || road.guard) {
      return null;
    }
    // While they're still on the way there's no time to talk about it.
    if (marching() && march().mineRoad === id) {
      comeBackLater("enemy-used-road", 2, { road: id }, { sure: 1 });
      return null;
    }
    const words = AFTER_ENEMY;
    return withQuestions(
      says(
        "general",
        "calm",
        words.open,
        [
          {
            t: words.tear,
            sub: fill(words.tearSub, { stone: stoneBack(id) }),
            f: () => {
              startTearing(id);
              shiftLoyalty("army", 5);
              return says("general", "pleased", words.tearAnswer);
            },
          },
          {
            t: words.guard,
            sub: words.guardSub,
            f: () => {
              road.guard = 1;
              return says("general", "calm", words.guardAnswer);
            },
          },
          {
            t: words.leave,
            f: () => {
              shiftLoyalty("army", -3);
              return says("general", "hurt", words.leaveAnswer);
            },
          },
        ],
        calm([{ t: words.mine.t, text: usedBy(id) ? words.mine.working : words.mine.dry }]),
      ),
    );
  },
  "road-to-nowhere": ({ road: id }) => {
    const road = roadOf(id);
    if (!road || road.going || usedBy(id)) {
      return null;
    }
    const words = TO_NOWHERE;
    const who = newGuest(words.who, { f: 0, young: 1 });
    return withQuestions(
      says(
        who,
        "calm",
        words.open,
        [
          {
            t: AFTER_ENEMY.tear,
            sub: fill(AFTER_ENEMY.tearSub, { stone: stoneBack(id) }),
            f: () => {
              startTearing(id);
              return says(who, "calm", words.tearAnswer);
            },
          },
          { t: words.leave, f: () => says(who, "calm", words.leaveAnswer) },
        ],
        calm([words.ask]),
      ),
    );
  },
  "wells-are-gone": ({ metal }) => {
    if (isDry(metal) || !state.at[metal === "gold" ? "mine" : "copper"]) {
      return null;
    }
    const words = WELLS_GONE;
    const who = newGuest(fill(words.who, { metal }), { f: 0, old: 1 });
    return says(who, "hurt", words.open, [
      {
        t: words.skins,
        sub: words.skinsSub,
        ...paid(3, () => {
          doDeed("You sent donkeys with water to the miners who had lost their road", { mercy: 2 });
          return says(who, "calm", words.skinsAnswer);
        }),
      },
      {
        t: words.sorry,
        f: () => {
          doDeed("You told the miners why their wells were gone", { truth: 1, mercy: -1 });
          return says(who, "hurt", words.sorryAnswer);
        },
      },
    ]);
  },
});
