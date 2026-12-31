// What the small window over a mine says about how much is left, and the orders you can give there.
import { byId, make } from "../lib/dom.js";
import { fill } from "../guilds/scenes.js";
import { isDry, minesNow, openPlaces, PLACE_OF, richness } from "../mines/mines.js";
import { askForProps, goTo, whereToLook } from "../mines/scenes.js";
import { MINER_WINDOW } from "../mines/miners-text.js";
import { lookAtOldMine, peopleGoBack } from "../mines/secret-digging.js";
import { calledFinished, isShut, mayBeLookedAt } from "../mines/shut-mines.js";
import { canBePropped } from "../mines/props.js";
import { PROPS } from "../mines/props-text.js";
import { WHERE, WINDOW } from "../mines/text.js";
import { sound } from "../sound/music.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { saveGame } from "./saves.js";
import { busy } from "./session.js";
import { runQueue } from "./turn.js";

function button(text, act) {
  const element = make("button", "goto", text);
  element.type = "button";
  element.onclick = () => {
    if (!busy) {
      byId("info").hidden = true;
      sound.sfx("page");
      act();
    }
  };
  return element;
}

const metalOf = (place) => Object.keys(PLACE_OF).find((name) => PLACE_OF[name] === place);
export const isEmptyMine = (place) => !!metalOf(place) && isDry(metalOf(place));

export function mineLines(place) {
  const metal = metalOf(place);
  if (!metal) {
    return [];
  }
  const parts = [];
  if (isDry(metal)) {
    parts.push(make("div", "ill", isShut(metal) ? MINER_WINDOW.shut : WINDOW.dry));
  } else if (richness(metal) < 1) {
    parts.push(make("div", "ill", WINDOW.thin));
  }
  const talk = (scene) =>
    showDialog(scene).then(() => {
      saveGame();
      runQueue();
    });
  if (canBePropped(metal)) {
    parts.push(button(PROPS.window, () => talk(askForProps(metal))));
  }
  if (isShut(metal)) {
    parts.push(
      button(MINER_WINDOW.back, () => {
        const scene = peopleGoBack(minesNow().at[metal]);
        refreshHud();
        saveGame();
        if (scene) {
          talk(scene);
        }
      }),
    );
  }
  if (metal === "gold" && mayBeLookedAt()) {
    parts.push(button(MINER_WINDOW.look, () => talk(lookAtOldMine())));
  } else if (metal === "gold" && calledFinished().length) {
    parts.push(make("div", "", MINER_WINDOW.sent));
  }
  const [other] = openPlaces(metal);
  if (other) {
    parts.push(
      make("div", "", fill(WINDOW.others, { metal, where: WHERE[other] })),
      button(WINDOW.move, () => {
        goTo(metal, other);
        refreshHud();
        saveGame();
      }),
    );
  } else if (minesNow().looking) {
    parts.push(make("div", "", WINDOW.looking));
  } else {
    parts.push(button(WINDOW.look, () => talk(whereToLook(metal))));
  }
  return parts;
}
