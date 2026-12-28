// What each boat of metal or papyrus carries and where it's going, written above it on the map.
import { byId, make } from "../lib/dom.js";
import { screenHeight, screenWidth } from "../movement/camera.js";
import { metalBoats } from "../movement/metal-boats.js";
import { screenAt } from "../movement/picking.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { CITIES } from "../text/cities.js";
import { farView } from "./far-view.js";

const labels = [];

export function positionBoatLabels() {
  const boats = farView ? [] : metalBoats();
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
    const { x, z, metal, amount, to } = boat;
    const text = `${amountOf(metal, amount)} ${unitOf(metal)} of ${metal} for ${CITIES[to]?.n ?? "the palace"}`;
    if (label.textContent !== text) {
      label.textContent = text;
    }
    const [left, top] = screenAt({ x, y: 0, z }, 1.5);
    label.style.transform = `translate(-50%,-50%) translate(${left}px,${top}px)`;
    label.style.visibility =
      left < -60 || left > screenWidth + 60 || top < 70 || top > screenHeight - 60 ? "hidden" : "";
  });
}
