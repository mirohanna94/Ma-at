// What the small window over a mine says about how much is left, and the orders you can give there.
import { byId, make } from "../lib/dom.js";
import { fill } from "../guilds/scenes.js";
import { isDry, minesNow, openPlaces, PLACE_OF, richness } from "../mines/mines.js";
import { goTo, whereToLook } from "../mines/scenes.js";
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
    parts.push(make("div", "ill", WINDOW.dry));
  } else if (richness(metal) < 1) {
    parts.push(make("div", "ill", WINDOW.thin));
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
    parts.push(
      button(WINDOW.look, () =>
        showDialog(whereToLook(metal)).then(() => {
          saveGame();
          runQueue();
        }),
      ),
    );
  }
  return parts;
}
