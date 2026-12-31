// The gold refiners, weapon makers and other coppersmiths, each beside an awning outside their own city's gate.
// Piece by piece the metal is melted, poured and hammered, and the finished bars, spears or bowls lie waiting.
import { crewById } from "../../rules/city-crews.js";
import { copperMakes } from "../../rules/copper-goods.js";
import { metalIn } from "../../rules/metals.js";
import { METAL_SHOPS as SHOPS } from "../../rules/workshops.js";
import { bankWork } from "../bank-work.js";
import { workAt } from "../river-clock.js";
import { landShows, peopleShow } from "../river-people.js";
import { roadGoesRound } from "../road.js";
import { drawSmithy } from "../smiths.js";
import { childrenCopy, skillShown } from "../skill-shown.js";
import { worked } from "../trade-times.js";
import { JOB_NUMBERS, put } from "./job-tools.js";

const BEHIND_THE_PALMS = 0.75;
const BEHIND_THE_ROAD = 1.1; // where the awning is on the side of the river
const MEMPHIS = 1; // the Sphinx lies where they would move back to

// As near to the city's gate as there's room, and each one clear of the others and of the weavers and papyrus makers.
const yards = Object.keys(SHOPS).map((shop) =>
  bankWork(
    shop,
    [
      3.6, -3.6, 4.4, -4.4, 5.2, -5.2, 6, -6, 6.7, -6.7, 7.4, -7.4, 8.4, -8.4, 9.6, -9.6, 10.8, -10.8, 12,
      -12,
    ],
  ),
);
// There the road has to pass in front of them. Elsewhere they are behind it.
roadGoesRound(() => yards.flatMap((yard) => yard.places()).filter(({ city }) => city === MEMPHIS));
export const metalYard = (city) =>
  yards.flatMap((yard) => yard.places()).find((place) => place.city === city);

export function animateMetalShops(time) {
  for (const { x, z: edge, side, id } of yards.flatMap((yard) => yard.places())) {
    const crew = crewById(id);
    if (!crew || !landShows(x)) {
      continue;
    }
    const z = edge + side * (crew.city === MEMPHIS ? 0 : side > 0 ? BEHIND_THE_ROAD : BEHIND_THE_PALMS);
    const metal = SHOPS[crew.place];
    const busy = metalIn(crew.city, metal) > 0;
    const place = { x, z, side: 1 };
    put("smithsShade", x, z);
    if (!busy) {
      put("coldHearth", x + 0.72, z - 0.12);
      continue;
    }
    const making = metal === "gold" ? "gold" : crew.place === "crafts" ? copperMakes() : "spears";
    const crowd = peopleShow(x, 4);
    // Whoever is slow has fewer pieces to show at the end of a season.
    const skill = skillShown({ id });
    const number = JOB_NUMBERS + 330 + crew.id * 3;
    drawSmithy(place, making, number, time, worked(workAt(x)) * skill.pace, crowd);
    if (crowd) {
      childrenCopy(
        { ...place, id },
        skill,
        { from: [-1.2, 1.12], job: "hammerOnGround", thing: "childsAnvil" },
        time,
      );
    }
  }
}
