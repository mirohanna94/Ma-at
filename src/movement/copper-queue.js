// The season in which the commander takes people's copper: outside every city that isn't a warrior town they stand in line
// with their plates and mirrors, and a soldier watches the heap grow.
import { cityModels } from "../art/city-models.js";
import { putThing } from "../art/river-life-models.js";
import { hatesKing } from "../rules/cities.js";
import { isWarriorTown, standingCities } from "../rules/city-moods.js";
import { state } from "../rules/state.js";
import { roomAt } from "./angry-city.js";
import { drawAtWork, landShows, peopleShow, standingHeight } from "./river-people.js";

const NUMBERS = 8200; // tells these people apart from everybody else
const LONGEST = 11;
const APART = 0.34;
const ROWS = [2.05, 2.5, 1.65, 3];
const SHUFFLES = 5; // seconds between two steps forward

// Where they can stand, from the heap outwards: the longest line that doesn't run into the water or a statue.
function lineAt(index) {
  const { x, z } = cityModels[index];
  let best = [];
  for (const away of ROWS) {
    for (const way of [1, -1]) {
      const line = [];
      for (let i = 0; i <= LONGEST; i++) {
        const spot = [x + way * (i * APART - 1.5), z + away + Math.sin(i * 1.3) * 0.05];
        if (!roomAt(index, ...spot)) {
          break;
        }
        line.push(spot);
      }
      best = line.length > best.length ? line : best;
    }
  }
  return best;
}

export function animateCopperQueues(time) {
  if (!state.goods || state.goods.taken !== state.turn) {
    return;
  }
  for (const index of standingCities()) {
    const { x } = cityModels[index];
    const city = state.cities[index];
    if (x === undefined || isWarriorTown(index) || hatesKing(city) || city.stage === 2 || !landShows(x)) {
      continue;
    }
    const [heap, ...line] = lineAt(index);
    if (!line.length) {
      continue;
    }
    putThing("bowlsAndMirrors", heap[0], standingHeight(...heap), heap[1], 0.2, 0.95);
    if (!peopleShow(x, 5)) {
      continue;
    }
    const number = NUMBERS + index * 20;
    const ahead = Math.sign(heap[0] - line[0][0]) || 1;
    drawAtWork(heap[0] + ahead * 0.5, heap[1], -ahead * 1.2, "guard", number, time);
    line.forEach(([px, pz], i) => {
      const step = Math.sin(((time + i * 0.4) / SHUFFLES) * Math.PI * 2) * 0.02;
      const turn = ahead * (Math.PI / 2) - ahead * 0.35;
      const job = i % 3 === 1 ? "offerMirror" : "offerPlate";
      drawAtWork(px + step, pz, turn, job, number + 1 + i, time * 1.5 + i * 2, { child: i % 5 === 3 });
    });
  }
}
