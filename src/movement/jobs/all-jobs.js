// Every place the pharaoh sends people to, and what each month of their work does to it.
// The fields of the farms are in src/movement/river-fields.js, and how big a place has grown is in src/art/land-marks.js.
import { awake } from "../skeleton.js";
import { animateBorder } from "./border.js";
import { animateBuildingSite } from "./building-site.js";
import { animateCanal } from "./canal.js";
import { nobodySpeaks } from "./job-tools.js";
import { animateMetalShops } from "./metal-shops.js";
import { animateMines } from "./mines.js";
import { animateOldTemple } from "./old-temple.js";
import { animateBakery } from "./ovens.js";
import { animateQuarry } from "./quarry.js";
import { animateSoldiers } from "./soldiers.js";
import { animatePropSetters } from "../prop-setters.js";
import { animateSecretMiners } from "../secret-miners.js";
import { animateWaitingStone } from "../waiting-stone.js";
import { animateVineyard } from "./vineyard.js";

export function animateJobs(time, lateTime = time) {
  nobodySpeaks();
  animateVineyard(time);
  animateCanal(time);
  animateOldTemple(time);
  animateQuarry(time);
  animateWaitingStone(time);
  animateMines(time);
  animatePropSetters(time);
  animateSecretMiners(time);
  animateSoldiers(time);
  awake(() => animateBorder(lateTime)); // the border is watched at night too
  animateBakery(time);
  animateBuildingSite(time);
  animateMetalShops(time);
}
