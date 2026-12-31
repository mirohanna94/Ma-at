// How a building or the great Osiris is wearing, and the buttons to have it mended and looked after.
import { make } from "../lib/dom.js";
import {
  canMend,
  howWorn,
  isInEnemyHands,
  keepPeopleAt,
  mend,
  mendingCost,
  needsMending,
  sendPeopleHome,
} from "../rules/upkeep.js";
import { sound } from "../sound/music.js";
import { inUnits } from "../text/amounts.js";
import { CARE } from "../text/upkeep.js";
import { refreshHud } from "./hud.js";
import { busy } from "./session.js";

// `again` opens the same window once something has changed.
export function careFor(thing, again) {
  const his = thing.type ? "" : "Osiris";
  const look = CARE.looks[thing.type || "osiris"][howWorn(thing)];
  const lines = [
    thing.down ? CARE.down(thing.down.foe) : look,
    thing.torn && CARE.torn,
    thing.kept && !isInEnemyHands(thing) && CARE["kept" + his],
  ].filter(Boolean);
  const parts = lines.map((text, i) => make("div", !i && needsMending(thing) ? "ill" : "", text));
  if (isInEnemyHands(thing)) {
    return [...parts, make("div", "ill", CARE.held)];
  }
  const button = (words, cost, does, allowed = true) => {
    const element = make("button", "goto", words);
    element.type = "button";
    element.disabled = !allowed || busy;
    if (cost) {
      element.append(make("small", "", inUnits(cost)));
    }
    element.onclick = () => {
      if (!busy) {
        does();
        sound.sfx("drop");
        refreshHud();
        again();
      }
    };
    return element;
  };
  if (needsMending(thing)) {
    const cost = "Costs " + mendingCost(thing) + " stone";
    parts.push(button(thing.down ? CARE.raise : CARE["mend" + his], cost, () => mend(thing), canMend(thing)));
  }
  if (thing.kept) {
    parts.push(button(CARE["stop" + his], "", () => sendPeopleHome(thing)));
  } else if (!thing.down) {
    parts.push(button(CARE["keep" + his], CARE.keepCost, () => keepPeopleAt(thing)));
  }
  return parts;
}
