// The Medjay at home: the watch in front of the royal tombs, the children of the scouts' school who learn to read the ground, and
// the two who stand at the palace gate.
import { drawScene, drawSmall } from "../art/small-scenes.js";
import { GATE_POSTS, MEDJAY_POST, TOMBS, YARD } from "../map/medjay-spots.js";
import { schoolLevel } from "../medjay/scouts.js";
import { childLook, medjayLook } from "./looks.js";
import { drawAtWork, drawWalking, goBetween, landShows, peopleShow } from "./river-people.js";
import { awake } from "./skeleton.js";

const NUMBERS = 36000; // tells these people apart from everybody else
const APART = 0.42;
const { x: X, z: Z } = MEDJAY_POST;

const watchman = (x, z, turn, job, number, time) =>
  drawAtWork(x, z, turn, job, number, time * 3 + number, { look: medjayLook(number) });

// Three of them walk past the doors of the tombs and back, and look out over the sand at each end. They're up all night.
function watch(time) {
  const way = goBetween([X - 3.2, Z - 1.9], [X + 3, Z - 1.9], time, 0.45, 8);
  const [ahead, aside] = [Math.sin(way.turn), Math.cos(way.turn)];
  for (let i = 0; i < 3; i++) {
    const [x, z] = [way.x - ahead * i * APART, way.z - aside * i * APART];
    const number = NUMBERS + i;
    if (way.resting) {
      watchman(x, z, way.turn + (i - 1) * 0.7, ["guard", "peer", "guard"][i], number, time);
    } else {
      drawWalking(x, z, way.turn, way.walked, number, {
        load: "spear",
        look: medjayLook(number),
        beat: time * 3,
      });
    }
  }
  const [along, away] = TOMBS[1];
  watchman(X + along - 0.55, Z + away + 0.75, 0.2, "guard", NUMBERS + 3, time);
  watchman(X + along + 0.55, Z + away + 0.75, -0.2, "guard", NUMBERS + 4, time);
}

// An old Medjay shows them footprints in the sand of the yard. They bend down to look, one after the other, and argue about it.
const LESSON = 24; // seconds that one of them has a turn
function lesson(time, level) {
  const [middleX, middleZ] = [X + YARD.x, Z + YARD.z + YARD.tracks];
  const pupils = 2 + level * 2;
  watchman(middleX - 0.05, middleZ - 0.5, 0, "talk", NUMBERS + 10, time);
  for (let i = 0; i < pupils; i++) {
    // They stand round the footprints in half a circle that is open at the back, where the old man is.
    const angle = -1.35 + (i / (pupils - 1)) * 2.7;
    const [x, z] = [middleX + Math.sin(angle) * 0.72, middleZ + Math.cos(angle) * 0.5];
    const turn = Math.atan2(middleX - x, middleZ - z);
    const now = (time / LESSON + i / pupils) % 1;
    const looks = now < 0.3;
    drawAtWork(x, z, turn, looks ? "peer" : i % 3 ? "watch" : "talk", NUMBERS + 11 + i, time * 3 + i * 5, {
      child: true,
      look: childLook(NUMBERS + 11 + i),
      eases: true,
    });
  }
}

// The best of them follow one another out past the last hut, with their backs bent, and come back.
function outOnTheSand(time, level) {
  const way = goBetween([X + 3.1, Z + 2.1], [X + 6.4, Z + 1.4], time, 0.34, 6);
  for (let i = 0; i < level; i++) {
    const x = way.x - Math.sin(way.turn) * i * 0.5;
    const z = way.z - Math.cos(way.turn) * i * 0.5;
    const number = NUMBERS + 30 + i;
    const look = childLook(number);
    if (way.resting) {
      drawAtWork(x, z, way.turn, "peer", number, time * 3 + i, { child: true, look });
    } else {
      drawWalking(x, z, way.turn, way.walked, number, { child: true, look, beat: time * 3 });
    }
  }
}

/** `lateTime` goes on at night, and so do they. */
export function animateMedjay(time, lateTime = time) {
  if (landShows(GATE_POSTS[0].x)) {
    awake(() =>
      drawSmall(() =>
        GATE_POSTS.forEach(({ x, z }, i) =>
          watchman(x, z, i ? -0.12 : 0.12, "guard", NUMBERS + 40 + i, lateTime),
        ),
      ),
    );
  }
  if (!peopleShow(X, 4)) {
    return;
  }
  awake(() => drawScene(MEDJAY_POST, () => watch(lateTime)));
  const level = schoolLevel();
  if (level) {
    drawScene(MEDJAY_POST, () => {
      lesson(time, level);
      outOnTheSand(time, level);
    });
  }
}
