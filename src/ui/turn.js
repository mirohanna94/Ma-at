// The End season button, and running the scenes that wait their turn.
import { nobodyAskedFor, sendToTheLine } from "../audience/line.js";
import { byId, make } from "../lib/dom.js";
import { PALACE_QUAY_X, PALACE_X } from "../map/geography.js";
import { barge } from "../movement/boats.js";
import { screenHeight, screenWidth, viewGoal } from "../movement/camera.js";
import { atTheWall } from "../movement/court-flight.js";
import { storyOnTheRiver } from "../events/from-writings.js";
import { firstPlan, firstPlanIsDue } from "../rules/first-plan.js";
import { crewsAskForMore } from "../rules/hungry-crews.js";
import { crewsCarryOn } from "../rules/orders.js";
import { passSeason } from "../rules/season.js";
import { state } from "../rules/state.js";
import { workResult } from "../rules/work.js";
import { createSenetTable } from "../senet/table.js";
import { sound } from "../sound/music.js";
import { amountOf, COIL, hundredsOfSacks } from "../text/amounts.js";
import { noteChanges, rememberEgypt, showChanges } from "./center-stage.js";
import { chooseSite } from "./choose-site.js";
import { showDialog } from "./dialog.js";
import { shareOutHunger } from "./hunger-wall.js";
import { refreshHud, YIELD_GLYPHS } from "./hud.js";
import { playerDid } from "./lesson-steps.js";
import { clearLandNews, lookAtLand, lookWhere, watchLandFromBarge } from "./land-news.js";
import { placeTags } from "./map-tags.js";
import { personFor } from "./people.js";
import { endReign } from "./reign-end.js";
import { sailHome, sailInScene } from "./sailing.js";
import { saveGame } from "./saves.js";
import { busy, setBusy } from "./session.js";
import { openSheet } from "./sheets.js";

export let senetTable = null;

export async function playBattle(scene) {
  await showDialog({
    ...scene,
    opts: [
      {
        t: scene.go || (scene.practice ? "Sit down and play." : "Sound the horns."),
        f: () => null,
      },
    ],
  });
  setBusy(true);
  senetTable = senetTable || createSenetTable();
  if (window.maat) {
    window.maat.table = senetTable;
  }
  sound.mode(scene.practice ? "hall" : "war");
  byId("hud").hidden = true;
  byId("tags").hidden = true;
  const person = personFor(scene.who);
  const won = await senetTable.play(scene.cfg, {
    n: person.n + (scene.practice ? "" : ", " + (person.r || "").toLowerCase()),
    look: person.look,
  });
  byId("hud").hidden = false;
  byId("tags").hidden = false;
  scene.done(won);
  refreshHud();
}

// What happens out on the river or the land has to be seen from there, and not from in front of the wall of the court.
const needsTheMap = ({ kind, look }) => look || ["battle", "place", "sail", "end", "crown"].includes(kind);

export async function runQueue() {
  for (setBusy(true); state.q.length;) {
    // Those whom nobody sent for wait at the door until the pharaoh wants to see them.
    sendToTheLine();
    const next = state.q.shift();
    if (!next) {
      break;
    }
    if (needsTheMap(next) && atTheWall()) {
      await openSheet(null);
    }
    if (next.kind === "battle") {
      await playBattle(next);
      continue;
    }
    if (next.kind === "place") {
      await chooseSite(next);
      continue;
    }
    if (next.kind === "hunger") {
      const shared = await shareOutHunger(next);
      const hearTowns = await lookWhere(shared.look);
      await showDialog(shared);
      await hearTowns();
      continue;
    }
    if (next.kind === "sail") {
      if (next.reign === state.reign) {
        await sailInScene(next.city);
        setBusy(true);
        await showDialog(next.arrive());
      }
      continue;
    }
    if (next.kind === "end") {
      await endReign();
      continue;
    }
    if (next.kind === "crown" && state.reign === 1 && !state.king.oath) {
      viewGoal.x = PALACE_X;
    }
    const lookAgain = await lookWhere(next.look);
    await showDialog(next);
    await lookAgain();
  }
  let choosing = false;
  if (firstPlanIsDue()) {
    const plan = firstPlan(() => (choosing = true));
    if (plan) {
      await showDialog(plan);
    }
  }
  await showChanges();
  setBusy(false);
  // The plan that is on the stones stays there until it has been looked at.
  if (!choosing && state.put !== state.turn && !(state.away && state.away.king)) {
    crewsCarryOn();
  }
  refreshHud();
  saveGame();
  if (choosing) {
    byId("s1").click();
  }
  playerDid(state.childhood?.next === "go" ? "season" : "visit");
}

export function setUpTurnButtons() {
  byId("go").onclick = () => {
    if (busy) {
      return;
    }
    openSheet(null);
    clearLandNews();
    setBusy(true);
    byId("info").hidden = true;
    byId("tip").hidden = true;
    sound.sfx("pass");
    let resultIndex = 0;
    Object.keys(placeTags)
      .filter((place) => state.at[place] && !placeTags[place].hidden)
      .map((place) => [place, workResult(place)])
      .filter(([, result]) => result.v && result.t !== "at harvest" && result.t !== "built")
      .forEach(([place, gain]) => {
        const bounds = placeTags[place].getBoundingClientRect();
        const hidden = placeTags[place].style.visibility === "hidden";
        const float = make("div", "float");
        float.append(
          gain.u === "%" ? "" : make("i", "hg", YIELD_GLYPHS[gain.u]),
          "+" +
            (gain.u === "%"
              ? gain.v + "%"
              : gain.u === "grain"
                ? hundredsOfSacks(gain.v)
                : amountOf(gain.u, gain.v)),
          gain.u === "grain" ? make("i", "hg coil", COIL) : "",
        );
        float.style.left =
          (hidden ? screenWidth / 2 + (resultIndex - 2) * 70 : bounds.x + bounds.width / 2) + "px";
        float.style.top = (hidden ? screenHeight * 0.4 : bounds.y) + "px";
        float.style.animationDelay = resultIndex * 0.13 + "s";
        document.body.append(float);
        setTimeout(() => sound.sfx("pick"), resultIndex * 130);
        setTimeout(() => float.remove(), 1500 + resultIndex * 130);
        resultIndex++;
      });
    const before = [state.grain, state.stone, state.gold];
    setTimeout(
      () => {
        const egypt = rememberEgypt();
        passSeason();
        const { port } = state;
        const abroad = port != null;
        state.port = null;
        if (!(state.away && state.away.king)) {
          crewsCarryOn();
          crewsAskForMore();
          nobodyAskedFor();
          sendToTheLine();
        }
        const sailing = abroad && !(state.away && state.away.king);
        if (sailing) {
          watchLandFromBarge(barge.st.x, PALACE_QUAY_X);
        }
        refreshHud();
        noteChanges(egypt, { statues: false }); // the news from the land shows those
        [...byId("res").children].slice(0, 3).forEach((element, index) => {
          const after = [state.grain, state.stone, state.gold][index];
          if (after !== before[index]) {
            element.classList.add(after > before[index] ? "up" : "dn");
          }
        });
        // The pharaoh comes home from a city before anything happens at the palace.
        if (sailing) {
          // Now and then something happens on the boat first.
          const story = storyOnTheRiver(port);
          const setOff = () => sailHome(() => lookAtLand().then(runQueue));
          if (story) {
            showDialog(story).then(setOff);
          } else {
            setOff();
          }
        } else {
          lookAtLand().then(() => setTimeout(runQueue, state.q.length ? 450 : 100));
        }
      },
      resultIndex ? 620 + resultIndex * 130 : 120,
    );
  };
}
