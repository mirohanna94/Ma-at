// The names of the towns that grow by themselves, the one line that says why each is there, and the window about one that has a
// governor. Until then there is nothing to open: the town grows, and the pharaoh watches.
import { drawFace } from "../art/faces.js";
import { governorTalks } from "../growing-towns/scenes.js";
import { growingTown, growingTowns, isGrownCity, wayOf } from "../growing-towns/store.js";
import { labelOf, TOWN_WINDOW, whyItGrew } from "../growing-towns/text.js";
import { byId, make } from "../lib/dom.js";
import { GROWING_IDS, insideGrowingTown } from "../map/growing-town-spots.js";
import { screenHeight, screenWidth } from "../movement/camera.js";
import { sound } from "../sound/music.js";
import { inUnits } from "../text/amounts.js";
import { showDialog } from "./dialog.js";
import { busy } from "./session.js";
import { runQueue } from "./turn.js";

export const growingTags = {};
const READ_FOR = 5000; // after a tap, because a finger can't point

export function buildGrowingTags(isDragged) {
  for (const id of GROWING_IDS) {
    const tag = make("button", "settlement growing");
    tag.type = "button";
    tag.hidden = true;
    tag.label = make("b");
    tag.why = make("span", "why");
    tag.append(tag.label, tag.why);
    let timer = 0;
    tag.onclick = (event) => {
      if (busy || isDragged()) {
        return;
      }
      if (isGrownCity(id)) {
        sound.start();
        showGrownCity(id, event.clientX || tag.getBoundingClientRect().x, event.clientY || 200);
        return;
      }
      tag.classList.add("told");
      clearTimeout(timer);
      timer = setTimeout(() => tag.classList.remove("told"), READ_FOR);
    };
    byId("tags").append(tag);
    growingTags[id] = tag;
  }
}

/** Puts the right words on a name, whenever it's shown. */
export function wordsOnTag(id) {
  const tag = growingTags[id];
  const label = labelOf(id);
  const why = whyItGrew(id);
  if (tag.label.textContent !== label) {
    tag.label.textContent = label;
  }
  if (tag.why.textContent !== why) {
    tag.why.textContent = why;
  }
  tag.classList.toggle("grown", isGrownCity(id));
}

/** The town that lies under this place on the ground. */
export const growingTownUnder = (ground) =>
  ground &&
  Object.keys(growingTowns()).find(
    (id) => growingTown(id).size > 0 && insideGrowingTown(id, growingTown(id).size, ground.x, ground.z),
  );

/** Pointing at the houses says the same as pointing at the name. */
export function pointAtGrowingTown(ground) {
  const under = growingTownUnder(ground);
  for (const id in growingTags) {
    growingTags[id].classList.toggle("pointed", id === under);
  }
  return under;
}

function whatItBrought(id) {
  const { grain, gold, acacia } = growingTown(id).brought ?? {};
  const [thing, amount] = grain ? ["grain", grain] : acacia ? ["acacia", acacia] : ["gold", gold];
  return Math.floor(amount || 0)
    ? TOWN_WINDOW.brought.replace("{things}", `${Math.floor(amount)} ${thing}`)
    : TOWN_WINDOW.nothing;
}

export function showGrownCity(id, x, y) {
  const { person } = growingTown(id).governor;
  const info = byId("info");
  const top = make("div", "tw");
  top.innerHTML = drawFace(person.look, "calm");
  const names = make("div");
  names.append(make("h3", "", labelOf(id)), make("div", "", `${TOWN_WINDOW.governor}: ${person.n}`));
  top.append(names);
  const send = make("button", "goto", TOWN_WINDOW.send);
  send.type = "button";
  send.onclick = () => {
    if (!busy) {
      info.hidden = true;
      sound.sfx("page");
      showDialog(governorTalks(id)).then(runQueue);
    }
  };
  const does = { fort: TOWN_WINDOW.fort, mine: TOWN_WINDOW.metal }[wayOf(id)] ?? inUnits(whatItBrought(id));
  info.replaceChildren(top, make("div", "", whyItGrew(id)), make("div", "", does), send);
  byId("tip").hidden = true;
  info.hidden = false;
  const { width, height } = info.getBoundingClientRect();
  info.style.left = Math.max(8, Math.min(screenWidth - width - 8, x - width / 2)) + "px";
  info.style.top = Math.max(84, Math.min(screenHeight - height - 10, y + 22)) + "px";
}
