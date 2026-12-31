// Starting a new game or carrying on with a saved one.
import { mournLand } from "../art/daylight.js";
import { byId, make } from "../lib/dom.js";
import { beginOpening } from "../rules/first-morning.js";
import { LAST_LESSON_AT, newGame } from "../rules/new-game.js";
import { startRandomReign } from "../rules/random-reign.js";
import { state } from "../rules/state.js";
import { beginTowns } from "../rules/towns.js";
import { sound } from "../sound/music.js";
import { accession, yearsGoBy } from "../text/childhood.js";
import { alreadyPharaoh } from "../text/random-reign.js";
import { forgetChanges } from "./center-stage.js";
import { playChildhood } from "./childhood.js";
import { chooseSign, startLooking } from "./first-morning.js";
import { refreshHud } from "./hud.js";
import { setNewsSeen } from "./news.js";
import { loadGame, loadRandomGame, saveGame } from "./saves.js";
import { setBusy } from "./session.js";
import { makeStone } from "./big-stone.js";
import { showPage } from "./story-page.js";
import { glyphText, leaveTitle } from "./title-wall.js";
import { runQueue } from "./turn.js";
import { yearsPass } from "./years-pass.js";

function resumeGame(saved) {
  forgetChanges();
  newGame(saved);
  setNewsSeen(state.log.length);
  byId("news").replaceChildren();
  byId("hud").hidden = false;
  byId("tags").hidden = false;
  setBusy(false);
  if (state.opening) {
    startLooking();
  }
  refreshHud();
}

// `childhood` is who the pharaoh was as a child, if the player played it.
export async function startGame(childhood) {
  byId("hud").hidden = true;
  byId("tags").hidden = true;
  forgetChanges();
  newGame(null, childhood);
  beginTowns();
  beginOpening();
  setNewsSeen(0);
  byId("news").replaceChildren();
  mournLand(false);
  if (childhood) {
    const years = state.king.age - LAST_LESSON_AT;
    await yearsPass({ ...yearsGoBy(years), years });
    setNewsSeen(0);
    byId("news").replaceChildren();
  }
  const { title, text } = accession(state, !!childhood);
  if (childhood) {
    await showPage(title, text, "Take the crown", null, "abydos-fresh");
  } else {
    await chooseSign(title, text);
  }
  startLooking();
  byId("hud").hidden = false;
  byId("tags").hidden = false;
  refreshHud();
  setTimeout(runQueue, 500);
}

// Starts in the middle of a reign, in an Egypt that is different every time.
export async function startInRandomReign() {
  byId("hud").hidden = true;
  byId("tags").hidden = true;
  const egypt = startRandomReign();
  if (!egypt) {
    return startGame();
  }
  const { title, text } = alreadyPharaoh(state, egypt);
  mournLand(false);
  await showPage(title, text, "Go on", null, "abydos-fresh");
  resumeGame(JSON.parse(JSON.stringify(state)));
  saveGame();
}

function offerToCarryOn(button, saved) {
  if (!saved.scribe) {
    saved.scribe = {
      n: "Ankhu",
      age: 55,
      warm: 0,
      since: 1,
    };
  }
  button.hidden = false;
  glyphText(button, "Carry on");
  button.append(make("small", "", saved.king.n + ", year " + (saved.year - saved.king.start + 1)));
  button.onclick = () => {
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
    playChildhood().then(startGame);
  };
  byId("grown").onclick = () => {
    sound.sfx("page");
    byId("intro").hidden = true;
    startGame();
  };
  glyphText(byId("random"), "Random reign");
  byId("random").onclick = () => {
    sound.start();
    sound.sfx("drop");
    leaveTitle();
    startInRandomReign();
  };
  const saved = loadGame();
  const savedRandom = loadRandomGame();
  if (savedRandom?.king) {
    offerToCarryOn(byId("carryrandom"), savedRandom);
  }
  if (saved?.king) {
    offerToCarryOn(byId("carry"), saved);
    glyphText(byId("begin"), "Start again");
  } else {
    byId("begin").classList.add("first");
    glyphText(byId("begin"), "Take the throne");
  }
}
