// Plays the childhood: the pharaoh's son learns one thing at a time from his father, with the game's own buttons, and only
// the buttons he has learned about are on the screen.
import { leftWaiting } from "../events/as-a-child.js";
import { byId } from "../lib/dom.js";
import { PALACE_X } from "../map/geography.js";
import { backToPalace } from "../movement/camera.js";
import { beginChildhood, grownUp, growTo, leanTowards } from "../rules/childhood.js";
import { MEMPHIS } from "../rules/masons.js";
import { nameOfPost } from "../rules/people-names.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { createCoach } from "../senet/coach.js";
import { winner } from "../senet/rules.js";
import {
  AGES,
  FATHER_AT_SENET,
  HINTS,
  ON_THE_ROOF,
  SENET_LESSONS,
  THE_BOARD,
  THE_CITY,
  THE_COURT,
  THE_WORKERS,
} from "../text/childhood.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { untilPlayer } from "./lesson-steps.js";
import { cityTags } from "./map-tags.js";
import { setNewsSeen } from "./news.js";
import { setBusy } from "./session.js";
import { fromThePalace } from "./sailing.js";
import { openSheet } from "./sheets.js";
import { showPage } from "./story-page.js";
import { playBattle, senetTable } from "./turn.js";

// Gives back what the new reign needs to know about him, or null if the player went straight to the throne.
export async function playChildhood() {
  beginChildhood();
  setNewsSeen(0);
  byId("news").replaceChildren();
  byId("hud").hidden = false;
  byId("tags").hidden = true;
  backToPalace(PALACE_X);
  refreshHud();
  await onTheRoof();
  for (const [lesson, play] of [
    ["workers", theWorkers],
    ["court", theCourt],
    ["city", theCity],
    ["senet", theBoard],
  ]) {
    if (!(await becomes(lesson))) {
      return null;
    }
    await play();
  }
  return grownUp();
}

// A page says how old he is now. It gives back false if the player would rather go straight to the throne.
async function becomes(lesson) {
  const { age, title, wall, text } = AGES[lesson];
  setBusy(true);
  let skipped = false;
  growTo(age);
  byId("news").replaceChildren();
  await showPage(title, [text], "Go on", null, wall, {
    t: "Skip to the throne",
    f: () => (skipped = true),
  });
  refreshHud();
  return !skipped;
}

const fatherSays = (scene) => showDialog(withQuestions({ who: "father", mood: "calm", ...scene }));
const closing = (t) => [{ t, f: () => null }];

// Shows one more thing on the screen, and keeps it there.
function reveal(...things) {
  state.childhood.shown.push(...things);
  refreshHud();
}

// Hands the game to the player until they've done what the lesson is about.
async function letThem(what, hint, next) {
  Object.assign(state.childhood, { hint, next });
  setBusy(false);
  refreshHud();
  await untilPlayer(what);
  setBusy(true);
  Object.assign(state.childhood, { hint: "", next: "" });
  refreshHud();
}

async function onTheRoof() {
  const words = ON_THE_ROOF;
  const theRiver = (before = "") => ({
    text: before + words.answer,
    opts: closing(words.whatDoWeEat),
  });
  await fatherSays({
    text: words.river(state.childhood.n),
    opts: [
      { t: words.willWe, f: () => theRiver() },
      {
        t: words.notAfraid,
        f: () => {
          leanTowards(-1);
          return theRiver(words.notAfraidAnswer);
        },
      },
    ],
  });
  reveal("grain");
  // The count of grain gets a coil of rope beside it in a newer top corner. He only explains it if it's there.
  const coil = !!document.querySelector("#res .coil");
  await fatherSays({
    text: words.grain(coil),
    asks: [
      { t: words.whatIfEmpty, mood: "hurt", text: words.empty },
      { t: words.otherSigns, text: words.signs, does: () => reveal("stores") },
    ],
    opts: closing(words.done),
  });
}

async function theWorkers() {
  const words = THE_WORKERS;
  const before = state.grain;
  const countBefore = grainCount();
  byId("tags").hidden = false;
  reveal("stores");
  await fatherSays({
    text: words.ask,
    asks: [{ t: words.whatIfWrong, text: words.wrong }],
    opts: closing(words.go),
  });
  reveal("s1");
  await letThem("workers", HINTS.workers, "s1");
  const adviser = state.advice;
  await fatherSays({ text: adviser ? words.followed(nameOfPost(adviser)) : words.ownWay });
  reveal("go");
  await letThem("season", HINTS.endFlood, "go");
  await fatherSays({ text: words.planting });
  await letThem("season", HINTS.endPlanting, "go");
  await fatherSays({ mood: "pleased", text: words.harvest });
  await letThem("season", HINTS.endHarvest, "go");
  const fuller = state.grain >= before;
  await fatherSays({
    mood: fuller ? "pleased" : "calm",
    text: (fuller ? words.more : words.less)(countBefore, grainCount()),
    opts: closing(words.done),
  });
}

// The count of grain as the top corner shows it.
const grainCount = () => byId("res").querySelector("b").textContent;

async function theCourt() {
  const words = THE_COURT;
  await fatherSays({
    text: words.ask,
    asks: [{ t: words.whoFirst, text: words.first }],
    opts: closing(words.go),
  });
  state.aud = state.audM = 2;
  state.seen = {};
  reveal("s2");
  await letThem("visit", HINTS.court, "s2");
  await letThem("visit", HINTS.courtAgain, "s2");
  await fatherSays({
    text: words.after(nameOfPost(leftWaiting())),
    opts: closing(words.noTime),
  });
  await fatherSays({
    text: words.never,
    asks: [{ t: words.howChoose, text: words.choose }],
    opts: closing(words.done),
  });
}

async function theCity() {
  await fatherSays({ text: THE_CITY.ask, opts: closing(THE_CITY.go) });
  state.aud = state.audM = 1;
  state.barge = 1;
  reveal("s3");
  cityTags[MEMPHIS].classList.add("wanted");
  await letThem("visit", HINTS.city, "s3");
  cityTags[MEMPHIS].classList.remove("wanted");
  await new Promise((done) => fromThePalace(done));
}

async function theBoard() {
  const words = THE_BOARD;
  let won = false;
  await playBattle({
    who: "father",
    mood: "pleased",
    wall: "senet-fresh",
    practice: 1,
    text: words.ask,
    go: words.go,
    cfg: {
      practice: 1,
      lead: 0,
      coach: createCoach(SENET_LESSONS),
      lines: FATHER_AT_SENET,
    },
    done: (result) => (won = result),
  });
  const stopped = winner(senetTable.st) < 0;
  await fatherSays({
    wall: "senet-fresh",
    mood: won ? "pleased" : "calm",
    text: won ? words.won : stopped ? words.stopped : words.lost,
    asks: [
      { t: words.lastSquare, text: words.sun },
      { t: words.afraid, text: words.notAfraid },
    ],
    opts: [
      {
        t: words.done,
        f: () => ({
          wall: "senet-fresh",
          mood: "pleased",
          text: words.goodnight,
          opts: closing(words.goodnightDone),
        }),
      },
    ],
  });
}
