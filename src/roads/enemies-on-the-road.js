// An enemy who comes by a road that the pharaoh has laid for soldiers. Yousef: if there are strong patrols and people on the
// border they're usually dealt with there, and nobody marches on a city. A big army can still break through, and a runner gets
// to the pharaoh first. If nobody is in the forts, the road only brings the enemy sooner.
import { companiesAt, strengthOfCompanies } from "../army/companies.js";
import { sizeInWords } from "../army/words.js";
import { fill, march, rememberWrong } from "../invasion/enemies.js";
import { calmAsks, says } from "../guilds/scenes.js";
import { clamp } from "../lib/maths.js";
import { note, queueScene, shiftLoyalty } from "../rules/chronicle.js";
import { crewsOf, crewWorth } from "../rules/city-crews.js";
import { peopleDie } from "../rules/deaths.js";
import { doDeed } from "../rules/feelings.js";
import { newGuest } from "../rules/later.js";
import { withQuestions } from "../rules/questions.js";
import { randInt, random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { CITIES } from "../text/cities.js";
import { roadIsWorth, roadOf } from "./roads.js";
import { ROAD_NOTES, SCENES } from "./text.js";

const OPEN = 0.4; // how clear of sand a road must be, to be a road
const EMPTY = 0.6; // fewer soldiers than this, in crews, and the forts can only watch
// The cities whose companies are near enough to stand in the forts.
const NEAR = { libya: ["sai", "her"], kush: ["ele", "edf"], coast: ["bub", "mem"] };

// How many are on the border and in the forts, where 1 is an ordinary crew.
export function soldiersOnTheRoad(foe) {
  const crews = crewsOf("border").reduce((sum, crew) => sum + crewWorth(crew, "border"), 0);
  const near = NEAR[foe].flatMap((id) => companiesAt(CITIES.findIndex((city) => city.id === id)));
  return crews + strengthOfCompanies(near) * 1.5;
}

export const chanceOfStopping = (soldiers, enemies) =>
  clamp(0.72 + 0.24 * (soldiers - enemies * 0.75), 0.12, 0.94);

// Called once, when somebody has just set out. Gives back whether they've been stopped.
export function meetOnTheRoad() {
  const { foe, n } = march();
  if (!roadOf(foe) || roadIsWorth(foe) < OPEN) {
    return false;
  }
  const soldiers = soldiersOnTheRoad(foe);
  if (soldiers < EMPTY) {
    march().at = state.turn + 1;
    march().byRoad = "empty"; // what the runner says is in warning.js
    march().seenBy = "border";
    return false;
  }
  const stopped = random() < chanceOfStopping(soldiers, n);
  const dead = peopleDie(stopped ? randInt(4, 14) : randInt(25, 45), "border");
  if (stopped) {
    note(fill(ROAD_NOTES.stopped), "good");
    march().over = "road";
    state.lastMarch = state.turn;
    shiftLoyalty("army", 4);
    queueScene(theyWereStopped(dead));
    return true;
  }
  note(fill(ROAD_NOTES.through), "bad");
  march().n = Math.max(1, n - 1);
  march().byRoad = "through";
  march().seenBy = "border";
  return false;
}

function theyWereStopped(dead) {
  const words = SCENES.stopped;
  const { foe } = march();
  const who = newGuest(words.who, { f: 0, young: 1 });
  const facts = { dead: dead ? `${dead} of ours` : "nobody", n: sizeInWords(march().n) };
  return withQuestions(
    says(
      who,
      "pleased",
      fill(words.open, facts),
      [
        {
          t: words.home,
          unlike: "very harsh",
          f: () => {
            doDeed("You sent beaten enemies home with water", { mercy: 2 });
            return says(who, "calm", words.homeAnswer);
          },
        },
        {
          t: words.road,
          f: () => {
            state.stone += 1;
            doDeed("You made prisoners carry stone for your road", { wealth: 1, mercy: -1 });
            rememberWrong(foe);
            return says(who, "calm", words.roadAnswer);
          },
        },
        {
          t: words.feast,
          sub: words.feastSub,
          ok: () => state.grain >= 2,
          f: () => {
            state.grain -= 2;
            shiftLoyalty("army", 6);
            return says(who, "pleased", words.feastAnswer);
          },
        },
      ],
      calmAsks([{ t: words.ask.t, text: fill(words.ask.text) }]),
    ),
  );
}
