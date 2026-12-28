// What the old priest is shouting, written over his head while the masons take his temple apart.
import { byId, make } from "../lib/dom.js";
import { screenHeight, screenWidth } from "../movement/camera.js";
import { priest } from "../movement/jobs/old-temple.js";
import { screenAt } from "../movement/picking.js";
import { monthNow } from "../rules/time.js";
import { PRIEST_PLEADS } from "../text/old-temple.js";
import { farView } from "./far-view.js";

let words;

export function positionPriestsWords() {
  if (!words) {
    words = make("div", "shouted");
    byId("tags").append(words);
  }
  const line = PRIEST_PLEADS[monthNow() - 1];
  words.hidden = farView || !priest.pleading || !line;
  if (words.hidden) {
    return;
  }
  if (words.textContent !== line) {
    words.textContent = line;
  }
  const [left, top] = screenAt({ x: priest.x, y: 0, z: priest.z }, 1.25);
  const half = words.offsetWidth / 2 + 8;
  const inside = left > -20 && left < screenWidth + 20 && top > 110 && top < screenHeight - 60;
  // On a narrow screen the words stay whole while he is near the edge.
  const middle = Math.min(Math.max(left, half), screenWidth - half);
  words.style.transform = `translate(-50%,-100%) translate(${middle}px,${top}px)`;
  words.style.visibility = inside ? "" : "hidden";
}
