// An enemy has been seen: what is known about them, the commander's council, and who else has to be told.
import { hundredsToMarch } from "../army/companies.js";
import { sizeInWords } from "../army/words.js";
import { note, recordDeed, shiftLoyalty } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { newGuest } from "../rules/later.js";
import { deedPullsKing } from "../rules/nature.js";
import { state } from "../rules/state.js";
import { addBond, addTrust } from "../rules/cities.js";
import { clamp } from "../lib/maths.js";
import { pick } from "../rules/random.js";
import { SCENES as ROAD_SCENES } from "../roads/text.js";
import { fill, march, ourStrength } from "./enemies.js";
import { asked, byNature, order, queueMarch, speak } from "./scene.js";
import { RIDER } from "../horses/text.js";
import { SCOUT, SCOUT_SAYS } from "../medjay/text.js";
import {
  CHILD_ASKS,
  COUNCIL,
  FIRST_ORDERS,
  FOUND_OUT,
  HOW_MANY,
  WARNING,
  WHAT_WAS_SEEN,
  WHO_ARE_THEY,
} from "./warning-text.js";

export function warnPharaoh() {
  const { seenBy, foe, why, n } = march();
  const counted = seenBy !== "border";
  // Somebody who ran along the soldiers' road (src/roads/), if there is one.
  const runner = counted ? undefined : ROAD_SCENES[march().byRoad];
  const who =
    seenBy === "eyes"
      ? "eyes"
      : newGuest(
          seenBy === "scouts" ? SCOUT : counted ? RIDER : (runner?.who ?? "Soldier from the last watchtower"),
          { f: 0 },
        );
  const guess = clamp(n + pick([-1, 0, 1]), 1, 5);
  const { talk, fight, hide } = FIRST_ORDERS;
  const scout = seenBy === "scouts" ? SCOUT_SAYS : null;
  if (counted) {
    march().counted = 1;
  }
  note(fill("{Foe} were seen on the way to {city}."), "bad");
  queueMarch(
    speak(who, "afraid", runner?.open ?? scout?.warning[march().at - march().began] ?? WARNING[seenBy], {
      asks: [
        ...(runner ? [asked(runner.ask, runner.ask.text)] : []),
        asked(WHO_ARE_THEY, WHO_ARE_THEY[foe]),
        asked(WHAT_WAS_SEEN, WHAT_WAS_SEEN[why]),
        asked(
          HOW_MANY,
          scout
            ? scout.howMany
            : seenBy === "riders"
              ? HOW_MANY.riders
              : counted
                ? HOW_MANY.counted
                : HOW_MANY.guessed,
          {
            more: { guess: sizeInWords(guess) },
          },
        ),
      ],
      opts: [
        order(
          talk,
          () => {
            march().envoy = 1;
            holdCouncil();
          },
          { says: scout?.talk ?? talk[seenBy] },
        ),
        order(fight, () => void holdCouncil(), { says: scout?.fight ?? fight[seenBy] }),
        order(hide, () => void (march().hidden = 1), { says: scout?.hide ?? hide[seenBy], mood: "hurt" }),
      ],
    }),
  );
}

export function holdCouncil() {
  const general = state.pers.general || {};
  const choosePlan = (name, says) => () => {
    deedPullsKing(says);
    march().plan = name;
  };
  const cousins = march().foe === "libya" && !state.court.general;
  queueMarch(
    speak("general", "calm", hundredsToMarch() ? COUNCIL.ready : COUNCIL.empty, {
      asks: [
        ...(cousins ? [asked(COUNCIL.cousins, byNature(general, COUNCIL.cousins))] : []),
        asked(COUNCIL.choose, byNature(general, COUNCIL.choose)),
        asked(COUNCIL.inside, COUNCIL.inside.text),
      ],
      opts: [
        order(COUNCIL.open, choosePlan("open", "marchesOut"), { mood: "pleased" }),
        order(COUNCIL.walls, choosePlan("walls", "staysBehindWalls")),
        order(
          COUNCIL.shelter,
          () => {
            choosePlan("shelter")();
            state.grain -= 5;
            addTrust(state.cities[march().city], 10);
            doDeed(fill("You brought the villagers in behind the wall at {city}"), { bread: 1, mercy: 2 });
          },
          { ok: () => state.grain >= 5 },
        ),
      ],
    }),
  );
}

export function leaderFindsOut() {
  const { city } = march();
  const tell = () => {
    march().hidden = 0;
    addBond(state.cities[city], -4);
    holdCouncil();
  };
  const lie = () => {
    recordDeed("lie");
    addBond(state.cities[city], -12);
    addTrust(state.cities[city], -8);
    doDeed(fill("You told {city} that there was nothing to be afraid of"), { truth: -2 });
  };
  queueMarch(
    speak("noble" + city, "afraid", FOUND_OUT.open, {
      letter: 1,
      asks: [asked(FOUND_OUT.how, FOUND_OUT.how.text, { mood: "hurt" })],
      opts: [
        order(FOUND_OUT.truth, () => void tell(), { mood: "angry" }),
        order(FOUND_OUT.lie, () => void lie(), { mood: "hurt" }),
      ],
    }),
  );
}

// Returns whether there was a child to ask.
export function childAsks() {
  const child = state.kids.find((item) => item.at === "home" && item.age >= 5 && item.age <= 12);
  if (!child) {
    return false;
  }
  const line = byNature(child, CHILD_ASKS);
  const manner = line === CHILD_ASKS.timid ? "timid" : "any";
  queueMarch(
    speak("kid" + state.kids.indexOf(child), manner === "timid" ? "afraid" : "calm", line, {
      opts: CHILD_ASKS.options.map((option) =>
        order(
          option,
          () => {
            child.love = clamp(child.love + option.love, 0, 100);
          },
          { says: option[manner], mood: option.love > 0 ? "calm" : "hurt" },
        ),
      ),
    }),
  );
  shiftLoyalty("family", 1);
  return true;
}
