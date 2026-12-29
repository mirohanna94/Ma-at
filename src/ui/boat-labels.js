// What each boat or line of donkeys carries and where it's going, written above it on the map.
import { byId, make } from "../lib/dom.js";
import { donkeyTrains } from "../movement/donkey-trains.js";
import { screenHeight, screenWidth } from "../movement/camera.js";
import { metalBoats } from "../movement/metal-boats.js";
import { screenAt } from "../movement/picking.js";
import { boatOf, goalName } from "../rules/boats.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { QUAY_PANEL } from "../text/harbour-master.js";
import { farView } from "./far-view.js";
import { openQuay } from "./quay-view.js";

const labels = [];

// "30 deben of gold and 5 bolts of linen for Edfu"
function cargoText(loads) {
  const goals = [...new Set(loads.map(({ to }) => to))];
  return goals
    .map((goal) => {
      const things = loads
        .filter(({ to }) => to === goal)
        .map(({ metal, n }) => `${amountOf(metal, n)} ${unitOf(metal)} of ${metal}`);
      return `${things.join(" and ")} for ${goalName(goal)}`;
    })
    .join(", ");
}

export function positionBoatLabels() {
  const boats = farView ? [] : [...metalBoats(), ...donkeyTrains()];
  while (labels.length < boats.length) {
    labels.push(make("div", "settlement"));
    byId("tags").append(labels.at(-1));
  }
  labels.forEach((label, index) => {
    const boat = boats[index];
    label.hidden = !boat;
    if (!boat) {
      return;
    }
    const { x, z, loads, donkeys, quay } = boat;
    const text =
      quay === undefined
        ? cargoText(loads) + (donkeys ? ", by donkey" : "")
        : QUAY_PANEL.loading.replace("{boat}", boatOf({ boat: quay })?.n);
    label.classList.toggle("quay", quay !== undefined);
    label.onclick = quay === undefined ? null : () => openQuay(quay);
    if (label.textContent !== text) {
      label.textContent = text;
    }
    const [left, top] = screenAt({ x, y: 0, z }, 1.5);
    label.style.transform = `translate(-50%,-50%) translate(${left}px,${top}px)`;
    label.style.visibility =
      left < -60 || left > screenWidth + 60 || top < 70 || top > screenHeight - 60 ? "hidden" : "";
  });
}
