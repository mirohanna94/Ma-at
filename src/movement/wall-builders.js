// The people who build the high wall round a city that grows (src/art/great-wall.js), one length after the other.
import { lengthsBeingBuilt, siteOf } from "../art/great-wall.js";
import { drawBuilders } from "./builders-at-work.js";
import { peopleShow } from "./river-people.js";

const NUMBERS = 33000;

export function animateWallBuilders(seconds, time) {
  for (const { index, length, number, built } of lengthsBeingBuilt()) {
    if (peopleShow(length.x, 8)) {
      drawBuilders(
        "wall" + index + "." + number,
        {
          ...siteOf(length),
          gangs: 2,
          mixer: true,
          number: NUMBERS + index * 20,
          time,
          seconds,
          atOnce: true,
        },
        built,
      );
    }
  }
}
