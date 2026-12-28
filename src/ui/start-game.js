// Starting a new game or carrying on with a saved one.
import { skyLight, sunLight } from "../art/stage.js";
import { byId, make } from "../lib/dom.js";
import { followAdvice } from "../rules/advisers.js";
import { newGame } from "../rules/new-game.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { refreshHud } from "./hud.js";
import { setNewsSeen } from "./news.js";
import { loadGame } from "./saves.js";
import { setBusy } from "./session.js";
import { makeStone } from "./big-stone.js";
import { glyphText, leaveTitle } from "./title-wall.js";
import { runQueue } from "./turn.js";

function resumeGame(saved) {
  newGame(saved);
  setNewsSeen(state.log.length);
  byId("news").replaceChildren();
  byId("hud").hidden = false;
  byId("tags").hidden = false;
  setBusy(false);
  refreshHud();
}

export function startGame() {
  newGame();
  followAdvice("vizier");
  setNewsSeen(0);
  byId("news").replaceChildren();
  skyLight.intensity = 1.75;
  sunLight.intensity = 2.3;
  byId("hud").hidden = false;
  byId("tags").hidden = false;
  refreshHud();
  setTimeout(runQueue, 500);
}

export function setUpStart() {
  makeStone(byId("intro"));
  makeStone(byId("endc"));
  byId("begin").onclick = () => {
    sound.start();
    sound.sfx("drop");
    leaveTitle();
    byId("intro").hidden = false;
  };
  byId("rise").onclick = () => {
    sound.sfx("page");
    byId("intro").hidden = true;
    startGame();
  };
  {
    const saved = loadGame();
    if (saved && saved.king) {
      byId("carry").hidden = false;
      if (!saved.scribe) {
        saved.scribe = {
          n: "Ankhu",
          age: 55,
          warm: 0,
          since: 1,
        };
      }
      glyphText(byId("carry"), "Carry on");
      byId("carry").append(make("small", "", saved.king.n + ", year " + (saved.year - saved.king.start + 1)));
      byId("carry").onclick = () => {
        sound.start();
        sound.sfx("drop");
        leaveTitle();
        try {
          resumeGame(saved);
        } catch (problem) {
          console.error(problem);
          startGame();
        }
      };
      glyphText(byId("begin"), "Start again");
    } else {
      byId("begin").classList.add("first");
      glyphText(byId("begin"), "Take the throne");
    }
  }
}
