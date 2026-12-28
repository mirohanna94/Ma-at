// The floor of the old pharaoh's temple. src/movement/jobs/old-temple.js draws what still stands on it.
import { SANDSTONE } from "./palette.js";
import { addMesh, box, paintedMaterial } from "./shapes.js";
import { workSpot } from "../map/geography.js";

export function buildOldTemple() {
  const spot = workSpot("old");
  addMesh(box(3.6, 0.08, 1.7, SANDSTONE), paintedMaterial, spot.x, 0.02, spot.z);
}
