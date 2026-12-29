// What the stones say about work that a guild leads: what it is, how long it takes, and who is helping.
import { boatReadyIn } from "../rules/boats.js";
import { CITIES } from "../text/cities.js";
import { seasonsLeft } from "../guilds/city-walls.js";
import { expertsAt, helpersAt, jobAt } from "../guilds/guild-tasks.js";
import { HELPERS, NOBODY_LEADS, TASKS, TIME, TIME_ALONE } from "../guilds/guild-tasks-text.js";
import { capital } from "../roads/scenes.js";
import { roadOf, seasonsToGo } from "../roads/roads.js";
import { ROAD_NAMES } from "../roads/text.js";
import { make } from "../lib/dom.js";
import { workTime } from "./city-work-panel.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name] ?? whole);

export function taskName(task) {
  const job = jobAt(task);
  return job?.road
    ? capital(ROAD_NAMES[job.road])
    : job?.what
      ? fill(TASKS[task][job.what], { city: CITIES[job.city].n })
      : TASKS[task].n;
}

export function taskLines(task) {
  const line = (text, kind = "") => make("small", kind, text);
  const job = jobAt(task);
  if (!job) {
    return [line(TASKS[task].nothing)];
  }
  const experts = expertsAt(task).length;
  if (!experts) {
    return [line(NOBODY_LEADS, "cost")];
  }
  const seasons = job.road
    ? (seasonsToGo(roadOf(job.road)) ?? 1)
    : task === "works"
      ? seasonsLeft(job.what, job.city)
      : boatReadyIn();
  const helpers = helpersAt(task).length;
  return [
    line(fill(helpers ? TIME : TIME_ALONE, { time: workTime(seasons) }), "gain"),
    ...(helpers ? [line(HELPERS[Math.min(helpers, HELPERS.length - 1)] + TASKS[task].helping)] : []),
  ];
}
