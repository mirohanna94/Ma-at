// What you see zoomed all the way out.
import { byId } from "../lib/dom.js";
import { farness } from "../movement/camera.js";
import { countFarms } from "../rules/land.js";
import { livingSettlements } from "../rules/settlements.js";
import { state } from "../rules/state.js";
import { homeName } from "../palace/name.js";
import { TAP_MEMPHIS } from "../text/childhood.js";
import { workersAtHome } from "../rules/work.js";

export let farView = false;

export function refreshFarView() {
  const hidden = state && !byId("hud").hidden && byId("placeb").hidden && farness() > 0.35;
  if (
    hidden === farView ||
    ((farView = hidden),
    byId("tags").classList.toggle("far", hidden),
    byId("hud").classList.toggle("far", hidden),
    (byId("realm").hidden = !hidden),
    !hidden)
  ) {
    return;
  }
  byId("info").hidden = true;
  // It stays closed until somebody opens it, unless your father is telling you what to do there.
  const lesson = state.childhood?.next === "s3";
  byId("realm").classList.toggle("open", lesson);
  byId("realm").classList.toggle("lesson", lesson);
  byId("rt").textContent = lesson ? TAP_MEMPHIS : "Your Egypt, from the sea to Kush";
  byId("rback").textContent = "Back to " + homeName();
  const citiesAlive = state.cities.filter((city) => !city.dead && !city.held).length;
  const countOf = (types) => state.built.filter((building) => types.includes(building.type)).length;
  const statues = state.cities.filter((city) => city.statue).length;
  const { farms, villages } = countFarms();
  const phrase = (number, one, many) => (number ? [number + " " + (number === 1 ? one : many)] : []);
  byId("rs").textContent = [
    ...phrase(citiesAlive, "city", "cities"),
    ...phrase(livingSettlements().length, "new town", "new towns"),
    (workersAtHome() * 100).toLocaleString("en") + " workers",
    ...phrase(farms, "farm", "farms"),
    ...phrase(villages, "village", "villages"),
    ...phrase(countOf(["pyramid", "temple", "obelisks"]), "monument", "monuments"),
    ...phrase(statues, "golden god", "golden gods"),
    ...phrase(countOf(["fort"]), "fort", "forts"),
    ...phrase(countOf(["quay"]), "quay", "quays"),
  ].join(" · ");
}
