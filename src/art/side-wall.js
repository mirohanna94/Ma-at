// The painted wall along the left side of the palace court. Whoever goes to the scribe to give out the season's work walks up to it
// first (src/ui/scribe-visit.js).
import { Group } from "three";
import { COURT, COURT_WALL, SCRIBES_SIDE } from "../map/palace-spot.js";
import { paintedWall } from "./court-wall.js";
import { stage } from "./stage.js";

export function buildSideWall() {
  const row = new Group();
  row.position.set(
    COURT_WALL.x + SCRIBES_SIDE.wall,
    COURT_WALL.y,
    COURT_WALL.z - COURT.back + SCRIBES_SIDE.middle,
  );
  row.rotation.y = Math.PI / 2;
  const wall = paintedWall(2.62, COURT.wallHeight, -0.1);
  wall.position.set(SCRIBES_SIDE.middle + 1.79, COURT.wallHeight / 2, 0);
  row.add(wall);
  stage.add(row);
}
