// What the builders' guild is doing for a city, or could do, in the window that opens when you tap it.
import { make } from "../lib/dom.js";
import {
  buildersFree,
  buildersGuild,
  canPay,
  cityWork,
  highWall,
  isWalled,
  seasonsByThemselves,
  seasonsLeft,
  workCosts,
  workNeeded,
} from "../guilds/city-walls.js";
import { costInWords, orderCityWork } from "../guilds/city-walls-scenes.js";
import { CITY_WORK as WORDS } from "../guilds/city-walls-text.js";
import { jobAt } from "../guilds/guild-tasks.js";
import { ROAD_NAMES } from "../roads/text.js";
import { state } from "../rules/state.js";
import { godOf } from "../rules/temples.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { refreshHud } from "./hud.js";
import { busy } from "./session.js";

const MONTHS = 4; // in a season
const NUMBERS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

export function workTime(seasons) {
  const months = seasons * MONTHS;
  const years = Math.round(months / 12);
  return months < 12
    ? fill(WORDS.time.month, { months })
    : years < 2
      ? WORDS.time.year
      : fill(WORDS.time.years, { years: NUMBERS[years] ?? years });
}

function howItLooks(index) {
  const city = state.cities[index];
  const wall = highWall(index);
  const work = cityWork()?.city === index ? cityWork().what : null;
  const waits = work && !buildersFree();
  const lines = [];
  if (city.wrecked && !city.held) {
    lines.push(["ill", WORDS.wrecked[city.wrecked > 0.6 ? "much" : city.wrecked > 0.25 ? "some" : "little"]]);
    lines.push(
      work === "rebuild" && !waits
        ? ["", fill(WORDS.rebuilding, { time: workTime(seasonsLeft("rebuild", index)) })]
        : ["", fill(WORDS.byThemselves, { time: workTime(seasonsByThemselves(index)) })],
    );
  }
  if (isWalled(index)) {
    lines.push(["", fill(WORDS.wall[wall.name], { pharaoh: wall.by, god: godOf(index).g })]);
  } else if (work === "wall" && !waits) {
    lines.push(["", fill(WORDS.walling, { time: workTime(seasonsLeft("wall", index)) })]);
  } else if (wall && !work) {
    lines.push(["ill", wall.broken ? WORDS.broken : WORDS.stopped]);
  }
  if (waits) {
    lines.push(["ill", WORDS.waiting]);
  }
  return lines;
}

// `done` closes the window and lets the master speak.
export function cityWorkFor(index, done) {
  if (state.childhood) {
    return [];
  }
  const parts = howItLooks(index).map(([kind, text]) => make("div", kind, text));
  const what = workNeeded(index);
  const now = jobAt("works");
  if (!what || !buildersGuild() || now?.city === index) {
    return parts;
  }
  const costs = workCosts(what, index);
  const button = make(
    "button",
    "goto",
    what === "rebuild" ? WORDS.toRebuild : highWall(index) ? WORDS.toFinish : WORDS.toWall,
  );
  button.type = "button";
  button.disabled = busy || !!now || !canPay(costs);
  const time = workTime(seasonsLeft(what, index));
  button.append(
    make(
      "small",
      "",
      now
        ? now.road
          ? fill(WORDS.busyRoad, { road: ROAD_NAMES[now.road] })
          : fill(WORDS.busy, { city: CITIES[now.city].n })
        : fill(costs.length ? WORDS.sub : WORDS.subFree, { things: costInWords(costs), time }),
    ),
  );
  button.onclick = () => {
    if (!busy && orderCityWork(what, index)) {
      sound.sfx("drop");
      refreshHud();
      done();
    }
  };
  return [...parts, button];
}
