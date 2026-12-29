// The small panel in which the family talks while the barge sails home.
import { drawFace } from "../art/faces.js";
import { newsSpot } from "../art/land-marks.js";
import { cityModels } from "../art/city-models.js";
import { byId } from "../lib/dom.js";
import { lerp } from "../lib/maths.js";
import { SITE_SPOTS } from "../map/geography.js";
import { remarksOnTheWay, viewFrom } from "../rules/on-the-water.js";
import { state } from "../rules/state.js";
import { personFor, say } from "./people.js";

const FIRST_WORD = 0.9;
// Long enough to read a line. A shorter trip has fewer of them.
const TIME_TO_READ = 4.8;

let timers = [];

export function hideFamilyTalk() {
  timers.forEach(clearTimeout);
  timers = [];
  byId("sailtalk").hidden = true;
}

function show({ who, mood, text }) {
  const person = personFor(who);
  const panel = byId("sailtalk");
  panel.hidden = true;
  byId("sailface").innerHTML = drawFace(person.look, mood);
  byId("sailwho").textContent = person.n;
  byId("sailsays").textContent = say(text);
  // Starts the way it fades in again for the second speaker.
  void panel.offsetWidth;
  panel.hidden = false;
}

// One line on the way to somewhere. Whoever arrives hides it.
export function sayOnBoard(remark) {
  hideFamilyTalk();
  if (!window.__fast) {
    timers.push(setTimeout(() => show(remark), FIRST_WORD * 500));
  }
}

export function startFamilyTalk(fromX, toX, seconds) {
  hideFamilyTalk();
  const stretches = Math.min(2, Math.floor((seconds - FIRST_WORD) / TIME_TO_READ));
  if (stretches < 1 || window.__fast) {
    return;
  }
  const sights = {
    cityX: cityModels.map((city) => city.x),
    sphinxX: SITE_SPOTS.sphinx.x,
    newHousesX: (state.land?.news ?? [])
      .filter(({ at, bad }) => !bad && ["farm", "city", "town"].includes(at[0]))
      .map(({ at }) => newsSpot(at).x),
  };
  const each = (seconds - FIRST_WORD) / stretches;
  // People talk about what they have just gone past, or can see ahead.
  const views = [...Array(stretches)].map((item, index) =>
    viewFrom(lerp(fromX, toX, index / stretches), lerp(fromX, toX, (index + 0.75) / stretches), sights),
  );
  remarksOnTheWay(views).forEach((remark, index) => {
    timers.push(setTimeout(() => show(remark), (FIRST_WORD + index * each) * 1000));
  });
}
