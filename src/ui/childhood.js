// Plays the childhood: the pharaoh's son learns one thing at a time, with the game's own buttons, while his father stands
// beside him and talks. Egypt stays in view the whole time, and only the buttons he has learned about are on the screen.
import { byId } from "../lib/dom.js";
import { PALACE_X } from "../map/geography.js";
import { backToPalace } from "../movement/camera.js";
import { beginChildhood, grownUp, growTo, leanTowards } from "../rules/childhood.js";
import { MEMPHIS } from "../rules/masons.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { createCoach } from "../senet/coach.js";
import { winner } from "../senet/rules.js";
import {
  AGES,
  FATHER_AT_SENET,
  ON_THE_ROOF,
  SENET_LESSONS,
  THE_BOARD,
  THE_CITY,
  THE_COURT,
  THE_WORKERS,
} from "../text/childhood.js";
import { isTalking, standBeside, stepAway, talkBeside } from "./beside-you.js";
import { showDialog } from "./dialog.js";
import { refreshHud } from "./hud.js";
import { clearLandNews } from "./land-news.js";
import { stopWaiting, untilPlayer } from "./lesson-steps.js";
import { cityTags } from "./map-tags.js";
import { setNewsSeen } from "./news.js";
import { sayOnBoard } from "./on-the-water.js";
import { busy, setBusy } from "./session.js";
import { fromThePalace } from "./sailing.js";
import { openSheet } from "./sheets.js";
import { playBattle, senetTable } from "./turn.js";
import { yearsPass } from "./years-pass.js";

// Gives back what the new reign needs to know about him, or null if the player went straight to the throne.
export async function playChildhood() {
  beginChildhood();
  setNewsSeen(0);
  byId("news").replaceChildren();
  byId("hud").hidden = false;
  byId("tags").hidden = false;
  backToPalace(PALACE_X);
  const skipped = new Promise((skip) => {
    byId("skip").onclick = () => {
      // Not while a season is turning, because that has to finish first.
      if (busy && !isTalking()) {
        return;
      }
      stopWaiting();
      stepAway();
      openSheet(null);
      cityTags[MEMPHIS].classList.remove("wanted");
      setBusy(true);
      skip(null);
    };
  });
  return Promise.race([skipped, growUp()]);
}

async function growUp() {
  await theWorkers();
  await becomes("court");
  await theCourt();
  await theCity();
  await becomes("senet");
  await theBoard();
  return grownUp();
}

async function becomes(lesson) {
  const { age, title, text } = AGES[lesson];
  const { age: before } = state.childhood;
  stepAway();
  clearLandNews();
  byId("news").replaceChildren();
  let now = before;
  await yearsPass({ title, text, years: age - before }, () => growTo(++now));
}

const father = (scene) => ({ who: "father", mood: "calm", ...scene });

// Shows one more thing on the screen, and keeps it there.
function reveal(...things) {
  state.childhood.shown.push(...things);
  refreshHud();
}

// His father says what to do, and the player does it with the button `next`.
async function letThem(what, next, scene) {
  state.childhood.next = next;
  standBeside(father(scene));
  setBusy(false);
  await untilPlayer(what);
  setBusy(true);
  state.childhood.next = "";
}

async function theWorkers() {
  const roof = ON_THE_ROOF;
  const words = THE_WORKERS;
  const before = state.grain;
  let answer = roof.willWeAnswer;
  await talkBeside(
    father({
      text: roof.river(state.childhood.n),
      opts: [
        { t: roof.willWe, f: () => null },
        {
          t: roof.notAfraid,
          f: () => {
            leanTowards(-1);
            answer = roof.notAfraidAnswer;
          },
        },
      ],
    }),
  );
  state.childhood.pointAt = "grain";
  reveal("grain", "s1");
  const countBefore = grainCount();
  await letThem("workers", "s1", {
    text: answer + words.ask,
    asks: [
      { t: words.whatIfEmpty, mood: "hurt", text: words.empty },
      { t: words.otherSigns, mood: "calm", text: words.signs, does: () => reveal("stores") },
    ],
  });
  state.childhood.pointAt = "";
  reveal("stores", "go");
  await letThem("season", "go", { text: words.flood });
  await letThem("season", "go", { text: words.planting });
  await letThem("season", "go", { mood: "pleased", text: words.harvest });
  const fuller = state.grain >= before;
  await talkBeside(
    father({
      mood: fuller ? "pleased" : "calm",
      text: (fuller ? words.more : words.less)(countBefore, grainCount()),
      opts: [{ t: words.done, f: () => null }],
    }),
  );
}

// The count of grain as the top corner shows it.
const grainCount = () => byId("res").querySelector("b").textContent;

async function theCourt() {
  const words = THE_COURT;
  state.aud = state.audM = 2;
  state.seen = {};
  reveal("s2");
  await letThem("visit", "s2", {
    text: words.ask,
    asks: [{ t: words.whoFirst, mood: "calm", text: words.first }],
  });
}

async function theCity() {
  const words = THE_CITY;
  state.barge = 1;
  reveal("s3");
  cityTags[MEMPHIS].classList.add("wanted");
  await letThem("visit", "s3", {
    text: words.ask,
    asks: [{ t: words.others, mood: "calm", text: words.never }],
  });
  cityTags[MEMPHIS].classList.remove("wanted");
  stepAway();
  await new Promise((done) => {
    fromThePalace(done);
    sayOnBoard(father({ text: words.goingHome }));
  });
}

async function theBoard() {
  const words = THE_BOARD;
  const wall = "senet-fresh";
  let won = false;
  await playBattle({
    who: "father",
    mood: "pleased",
    wall,
    practice: 1,
    text: words.ask,
    go: words.go,
    cfg: {
      practice: 1,
      lead: 0,
      from: 17,
      needed: 1,
      coach: createCoach(SENET_LESSONS),
      lines: FATHER_AT_SENET,
    },
    done: (result) => (won = result),
  });
  const stopped = winner(senetTable.st) < 0;
  await showDialog(
    withQuestions({
      ...father({ wall, mood: won ? "pleased" : "calm" }),
      text: won ? words.won : stopped ? words.stopped : words.lost,
      asks: [
        { t: words.lastSquare, mood: "calm", text: words.sun },
        { t: words.afraid, mood: "calm", text: words.notAfraid },
      ],
      opts: [{ t: words.done, f: () => null }],
    }),
  );
}
