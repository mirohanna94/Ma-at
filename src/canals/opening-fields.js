// The pharaoh can send people to the new land beside a canal, so that its fields are ready years sooner. They're missed wherever
// they came from, and they eat from the store, so it's for somebody who needs the grain soon. The job is on the scroll of the
// land only while there are fields to make.
import { allRoads, kindOf } from "../roads/roads.js";
import { state } from "../rules/state.js";
import { handsAt, workRate } from "../rules/work.js";
import { hasFieldsToMake, seasonsLeft } from "./making-fields.js";

const A_GROUP = 2; // hundreds of people
const HELPS = 2; // one group makes as many fields as the families there do twice over

/** Where people would be sent: the canal that was begun first and still has land without fields. */
export const canalToOpen = () =>
  state?.roads ? allRoads().find((road) => kindOf(road) === "canal" && hasFieldsToMake(road)) : undefined;

/** How much the people who were sent there add to what the families do. */
export const helpFor = (road) =>
  state.at.newFields && road === canalToOpen()
    ? (HELPS * handsAt("newFields") * workRate("newFields")) / A_GROUP
    : 0;

/** Seasons until all of them are made, with the people who are there now. */
export const fieldsReadyIn = (road = canalToOpen()) => seasonsLeft(road, helpFor(road));

/** What `look` gives once every field there has been made. */
export function withAllFields(look, road = canalToOpen()) {
  const { fields } = road;
  road.fields = road.done;
  try {
    return look();
  } finally {
    road.fields = fields;
  }
}
