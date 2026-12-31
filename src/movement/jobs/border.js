// The last camp in Egypt, in the far south: tents, a fire, the standard of whoever is on guard, and men who walk up and down.
// Each month something else happens there. In the third the smugglers' donkeys have been caught, and in the last they are gone.
import { workSpot } from "../../map/geography.js";
import { soldierLook } from "../looks.js";
import { workAt } from "../river-clock.js";
import { drawCarrier, landShows, peopleShow } from "../river-people.js";
import { handsIn, JOB_NUMBERS, put, speaksFrom, worker } from "./job-tools.js";

export function animateBorder(time) {
  const { x, z } = workSpot("border");
  if (!landShows(x)) {
    return;
  }
  const now = workAt(x);
  const hands = handsIn("border", now);
  if (!hands) {
    return;
  }
  put("camp", x - 1.5, z - 1.1, { turn: 0.4 });
  put("campFire", x - 0.9, z - 0.2);
  put("shieldRack", x - 0.1, z - 1.5, { turn: 0.2 });
  put("standard", x + 1.4, z - 1.5, { turn: Math.PI / 2 });
  put("waterStore", x - 1.7, z + 0.4, { turn: 1.2 });
  if (now.month === 3) {
    // What the smugglers were carrying.
    put("sack", x - 0.3, z + 1);
    put("pot", x, z + 1.1);
    put("goldBar", x + 0.2, z + 0.95);
    put("goldBar", x + 0.24, z + 1.05, { turn: 0.7 });
  }
  if (!peopleShow(x, 4)) {
    return;
  }
  speaksFrom("border", x + 1.4, z + 0.2);
  const number = JOB_NUMBERS + 260;
  drawCarrier([x + 1.6, z - 1.3], [x + 1.6, z + 1.5], number, time, "spear", {
    speed: 0.4,
    look: soldierLook(number),
  });
  worker(x - 1.25, z - 0.1, [x - 0.9, z - 0.2], "sit", 262, time);
  if (now.month === 1) {
    drawCarrier([x - 1.7, z + 0.9], [x - 1.6, z + 0.5], number + 3, time, "waterYoke");
  } else if (now.month === 3) {
    worker(x - 0.2, z + 1.35, [x, z + 1], "write", 264, time);
    worker(x + 0.5, z + 1.25, [x - 0.2, z + 1.1], "plead", 265, time);
    worker(x + 0.75, z + 0.95, [x + 0.5, z + 1.25], "guard", 266, time, { look: soldierLook(266) });
  } else {
    worker(x - 0.6, z + 0.15, [x - 0.9, z - 0.2], "talk", 267, time);
  }
}
