// Builds the whole 3D map, in order. Keep this order: map/scatter.js depends on it.
import { buildChannels } from "./channels.js";
import { buildCities } from "./city-models.js";
import { buildFields } from "./fields.js";
import { buildDesertEdge, buildGround } from "./ground.js";
import { buildLivingLand } from "./living-land.js";
import { buildRiverLife } from "./river-life-models.js";
import { makeRoomForMonuments } from "./monuments.js";
import { buildOldTemple } from "./old-temple.js";
import { buildPalace, buildPalaceQuay } from "./palace.js";
import { buildPeople } from "./people-models.js";
import { plantPalmsAndReeds } from "./plants.js";
import { buildPyramids } from "./pyramids.js";
import { loadModels } from "./shapes.js";
import { buildSphinx } from "./sphinx.js";
import { buildStage } from "./stage.js";
import { buildThebesTemple } from "./thebes-temple.js";
import { buildWater } from "./water.js";
import { buildWorkplaces } from "./workplaces.js";
import { buildBoats } from "../movement/boats.js";
import { buildFerries } from "../movement/ferries.js";
import { buildDust } from "../movement/dust.js";

export function buildWorld() {
  buildStage();
  loadModels();
  buildGround();
  buildWater();
  buildDesertEdge();
  buildFields();
  buildChannels();
  plantPalmsAndReeds();
  buildPyramids();
  buildSphinx();
  buildOldTemple();
  buildPalace();
  buildThebesTemple();
  buildCities();
  buildWorkplaces();
  makeRoomForMonuments();
  buildPeople();
  buildDust();
  buildPalaceQuay();
  buildBoats();
  buildFerries();
  buildLivingLand();
  buildRiverLife();
}
