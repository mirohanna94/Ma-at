// At the end of a season the view glides to what changed most on the land, with a few words standing over it.
// Then the view goes back, and the words stay on the map for a little while.
import { newsSpot } from "../art/land-marks.js";
import { groundHeight } from "../art/ground.js";
import { byId, make } from "../lib/dom.js";
import { riverZ, VIEW_MAX_X, VIEW_MIN_X } from "../map/geography.js";
import { clamp } from "../lib/maths.js";
import { screenHeight, screenWidth, viewGoal } from "../movement/camera.js";
import { screenAt } from "../movement/picking.js";
import { state } from "../rules/state.js";
import { farView } from "./far-view.js";

const MOST_LABELS = 3;
const LOOK_TIME = 2600;
const LABEL_TIME = 9000;
const WORTH_A_LOOK = 3;
const TOO_CLOSE = 5;

let labels = [];

export function clearLandNews() {
  labels.forEach(({ element }) => element.remove());
  labels = [];
}

function addLabels() {
  clearLandNews();
  for (const news of state.land.news) {
    const { x, z } = newsSpot(news.at);
    if (labels.length < MOST_LABELS && !labels.some((label) => Math.abs(label.spot.x - x) < TOO_CLOSE)) {
      const element = make("div", "land" + (news.bad ? " bad" : ""), news.t);
      element.style.animationDelay = 0.5 + labels.length * 0.35 + "s";
      byId("landnews").append(element);
      labels.push({ element, spot: { x, y: groundHeight(x, z), z } });
    }
  }
  const shown = labels;
  setTimeout(() => shown === labels && clearLandNews(), LABEL_TIME);
}

export function positionLandNews() {
  const covered = farView || !byId("dlg").hidden || byId("hud").hidden;
  for (const { element, spot } of labels) {
    const [left, top] = screenAt(spot, 1.7);
    const half = element.offsetWidth / 2 + 8;
    const inside = left > -half && left < screenWidth + half && top > 120 && top < screenHeight - 40;
    element.style.transform = `translate(-50%,-100%) translate(${clamp(left, half, screenWidth - half)}px,${top}px)`;
    element.style.visibility = inside && !covered ? "" : "hidden";
  }
}

// Finishes when the look is over, or as soon as the player taps.
export function lookAtLand() {
  const [first] = state.land?.news ?? [];
  const leaving = state.q.some((scene) => scene.kind === "end") || (state.away && state.away.king);
  if (!first || first.w < WORTH_A_LOOK || leaving || farView || window.__fast) {
    clearLandNews();
    return Promise.resolve();
  }
  addLabels();
  const before = { x: viewGoal.x, z: viewGoal.z, d: viewGoal.d };
  const { x, z } = newsSpot(first.at);
  viewGoal.x = clamp(x, VIEW_MIN_X, VIEW_MAX_X);
  viewGoal.z = clamp((z - riverZ(x) * 0.6) * 0.6, -9, 8);
  viewGoal.d = Math.min(before.d, screenWidth < screenHeight ? 36 : 27);
  return new Promise((done) => {
    const finish = (event) => {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      clearTimeout(timer);
      removeEventListener("pointerdown", finish, true);
      Object.assign(viewGoal, before);
      setTimeout(done, 350);
    };
    const timer = setTimeout(() => finish(), LOOK_TIME);
    setTimeout(() => addEventListener("pointerdown", finish, true), 300);
  });
}
