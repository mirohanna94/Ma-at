// The hallways out of the court: a doorway for each of the family's rooms on the left of the stones, and for the kitchens
// and the garden on the right. They're there while all four stones are in view, if the screen is wide enough.
import { canWalkThePalace, placeName } from "../events/palace.js";
import { GIFTS, LODGERS, roomOf } from "../palace/store.js";
import { byId, make } from "../lib/dom.js";

const WIDE_ENOUGH = 1320;
const LOWEST = 420; // on a lower screen there's no room for them under the heading
// Beside hers, the children, or somebody else who lives here if there are none.
const sides = () => ({
  left: ["hers", ["children", ...LODGERS, "second", ...GIFTS].find(roomOf) ?? "yours"],
  right: ["kitchen", "garden"],
});
export const DOORWAYS_TAKE = 176; // pixels on each side

let goThrough = () => {};

export const hasDoorways = () =>
  innerWidth >= WIDE_ENOUGH && byId("room").clientHeight >= LOWEST && canWalkThePalace();

export function showDoorways(open) {
  const hallways = Object.entries(sides()).map(([side, places]) => {
    const hallway = make("div", "hallways " + side);
    hallway.append(
      ...places.map((place) => {
        const door = make("button", "doorway stays");
        door.type = "button";
        door.append(make("span", "", placeName(place)));
        door.onclick = () => goThrough(place);
        return door;
      }),
    );
    return hallway;
  });
  byId("doors").replaceChildren(...(open ? hallways : []));
}

export function setUpDoorways(enter) {
  goThrough = enter;
}
