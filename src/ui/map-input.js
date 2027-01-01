// Touch, mouse and keyboard on the map: moving people, panning, turning and zooming.
import { coveredByCity } from "../art/great-city.js";
import { citySpot, lossStoneSpot, oldCitySpot, siteSpot } from "../art/spots.js";
import { byId } from "../lib/dom.js";
import { fromRiver, PALACE_X, riverZ, WORK_SPOTS, workSpot } from "../map/geography.js";
import { OSIRIS_SPOT } from "../map/land-spots.js";
import { COURT, PALACE_SPOT, ROOMS_SIDE } from "../map/palace-spot.js";
import { askAbout } from "../events/animal-warnings.js";
import { backToPalace, flying, levelView, panView, turnView, view, zoomView } from "../movement/camera.js";
import { metalBoats } from "../movement/metal-boats.js";
import { gatheringAt } from "../movement/animal-attacks.js";
import { groundAt } from "../movement/picking.js";
import { raid } from "../movement/raid-clock.js";
import { roomOf } from "../map/statue-ground.js";
import { lostStones } from "../rules/lost-temples.js";
import { placedStatues } from "../rules/placed-statues.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { WORKPLACES } from "../text/places.js";
import { isGrownCity } from "../growing-towns/store.js";
import { showDialog } from "./dialog.js";
import { hasSeen } from "./first-morning.js";
import { refreshHud } from "./hud.js";
import { growingTownUnder, pointAtGrowingTown, showGrownCity } from "./growing-town-info.js";
import {
  showBuildingInfo,
  showCityInfo,
  showLossStoneInfo,
  showOsirisInfo,
  showPlaceInfo,
  showRuinInfo,
  showStatueInfo,
} from "./map-info.js";
import { cityTags, placeTags } from "./map-tags.js";
import { walkThePalace } from "./palace.js";
import { PALACE, pointAt } from "./pointed-place.js";
import { openQuay } from "./quay-view.js";
import { raidIsSteered } from "./raid-view.js";
import {
  carry,
  holdsSomething,
  isMovingGardens,
  letGo,
  pickUp,
  pointAt as pointAtGarden,
} from "./move-gardens.js";
import { busy } from "./session.js";
import { runQueue } from "./turn.js";
import { openWorkers } from "./workers-sheet.js";

export let drag = null;
const pointers = new Map();
const REACH = 1.3; // how far from the middle of a workplace you can still point at it
let pinchGap = 0;
let turning = null;
let pinchTurn = null;
let carrier; // the finger that holds something from a garden
export let cityDragged = 0;

function placeNear(x, y, reach = 2.6) {
  const ground = groundAt(x, y);
  if (!ground) {
    return null;
  }
  let nearest = null;
  let nearestGap = reach;
  for (const place in WORK_SPOTS) {
    if (placeTags[place].hidden) {
      continue;
    }
    const spot = workSpot(place);
    const halfWidth = WORKPLACES[place].field ? 3.2 : 1.7;
    const gapX = Math.max(0, Math.abs(ground.x - spot.x) - (WORKPLACES[place].field ? halfWidth : 0.6));
    const gapZ = WORKPLACES[place].field
      ? Math.max(0, Math.abs(ground.z - riverZ(ground.x)) - fromRiver(3.6))
      : Math.abs(ground.z - spot.z) * 0.8;
    const distance = Math.hypot(gapX, gapZ);
    if (distance < nearestGap) {
      nearestGap = distance;
      nearest = place;
    }
  }
  return nearest;
}

// The cedar boat that is being loaded here, if there is one.
const boatAt = ({ x, z }) =>
  metalBoats().find((boat) => boat.quay && Math.abs(boat.x - x) < 1.2 && Math.abs(boat.z - z) < 0.8)?.quay;

function pointerDown(event, place) {
  sound.start();
  if (holdsSomething()) {
    return;
  }
  if (event.button === 2 || event.button === 1 || (event.button === 0 && event.altKey)) {
    turning = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
    byId("info").hidden = true;
    byId("c").classList.add("turning");
    return;
  }
  if (!pointers.size && pickUp(event.clientX, event.clientY)) {
    carrier = event.pointerId;
    return;
  }
  const choosing = !byId("placeb").hidden;
  if (!(busy && !choosing) || raid.city >= 0) {
    byId("mpop").hidden = true;
    pointers.set(event.pointerId, [event.clientX, event.clientY]);
    if (pointers.size > 1) {
      drag = null;
      pinchGap = 0;
      pinchTurn = null;
      return;
    }
    byId("info").hidden = true;
    drag = {
      x: event.clientX,
      y: event.clientY,
    };
  }
}

function pointerMove(event) {
  if (holdsSomething()) {
    if (event.pointerId === carrier) {
      carry(event.clientX, event.clientY);
    }
    return;
  }
  if (turning && turning.id === event.pointerId) {
    raidIsSteered();
    turnView(-(event.clientX - turning.x) * 0.0062, (event.clientY - turning.y) * 0.0045);
    turning.x = event.clientX;
    turning.y = event.clientY;
    return;
  }
  const last = pointers.get(event.pointerId);
  if (!last) {
    if (event.pointerType === "mouse") {
      lookUnder(event);
    }
    return;
  }
  const dx = event.clientX - last[0];
  const dy = event.clientY - last[1];
  pointers.set(event.pointerId, [event.clientX, event.clientY]);
  if (pointers.size === 2) {
    const [first, second] = [...pointers.values()];
    const distance = Math.hypot(first[0] - second[0], first[1] - second[1]);
    const angle = Math.atan2(second[1] - first[1], second[0] - first[0]);
    const midX = (first[1] + second[1]) / 2;
    if (pinchGap) {
      raidIsSteered();
      zoomView(pinchGap / distance);
    }
    if (pinchGap && pinchTurn) {
      let turnedBy = angle - pinchTurn[0];
      if (turnedBy > Math.PI) {
        turnedBy -= 2 * Math.PI;
      }
      if (turnedBy < -Math.PI) {
        turnedBy += 2 * Math.PI;
      }
      turnView(turnedBy, (midX - pinchTurn[1]) * 0.0045);
    }
    pinchGap = distance;
    pinchTurn = [angle, midX];
    return;
  }
  if (!drag) {
    return;
  }
  if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 7) {
    drag.pan = 1;
    pointAt(null);
  }
  if (drag.pan) {
    raidIsSteered();
    panView(dx, dy);
  }
}

// What the mouse points at, unless something else lies there. Its name is shown until the mouse moves on.
function lookUnder(event) {
  if (isMovingGardens()) {
    pointAtGarden(event.clientX, event.clientY);
    return;
  }
  const ground = !busy && !flying() && event.target === byId("c") && groundAt(event.clientX, event.clientY);
  const city =
    ground &&
    CITIES.some((place, index) => {
      const spot = citySpot(index);
      return (
        !state.cities[index].dead && Math.abs(ground.x - spot.x) < 1.9 && Math.abs(ground.z - spot.z) < 1.4
      );
    });
  const town = pointAtGrowingTown(!city && ground);
  const place = town
    ? null
    : ground && onPalace(ground)
      ? PALACE
      : placeNear(event.clientX, event.clientY, REACH);
  pointAt(ground && !city ? place : null, ground);
}

function pointerUp(event) {
  if (holdsSomething()) {
    if (event.pointerId === carrier) {
      letGo(event.type === "pointerup");
    }
    return;
  }
  if (turning && turning.id === event.pointerId) {
    turning = null;
    byId("c").classList.remove("turning");
    return;
  }
  if (!pointers.delete(event.pointerId)) {
    return;
  }
  pinchGap = 0;
  if (drag) {
    if (
      raid.city < 0 &&
      !drag.pan &&
      !drag.city &&
      event.type === "pointerup" &&
      !busy &&
      !isMovingGardens()
    ) {
      const ground = groundAt(event.clientX, event.clientY);
      const placeIndex =
        ground && !drag.k
          ? CITIES.findIndex((place, index) => {
              const spot = citySpot(index);
              return (
                !state.cities[index].dead &&
                ((Math.abs(ground.x - spot.x) < 1.9 && Math.abs(ground.z - spot.z) < 1.4) ||
                  coveredByCity(index, ground.x, ground.z))
              );
            })
          : -1;
      const buildingIndex =
        ground && !drag.k && placeIndex < 0
          ? state.built.findIndex((building) => {
              const [spotX, spotZ] = siteSpot(building.at);
              const [wide, front, back] = building.great ? [1.9, 2, -2.9] : [1.25, 1.2, -1.9];
              return Math.abs(ground.x - spotX) < wide && ground.z - spotZ < front && ground.z - spotZ > back;
            })
          : -1;
      const placeIndex2 =
        ground && !drag.k && placeIndex < 0 && buildingIndex < 0
          ? CITIES.findIndex((place, index) => {
              const spot = oldCitySpot(index);
              return (
                state.cities[index].dead &&
                Math.abs(ground.x - spot.x) < 1.9 &&
                Math.abs(ground.z - spot.z) < 1.4
              );
            })
          : -1;
      const loading = ground && !drag.k && boatAt(ground);
      const gathering = ground && !drag.k && placeIndex < 0 && buildingIndex < 0 && gatheringAt(ground);
      if (loading) {
        openQuay(loading);
      } else if (gathering) {
        sound.sfx("page");
        showDialog(askAbout(gathering)).then(() => {
          refreshHud();
          runQueue();
        });
      } else if (ground && !drag.k && onPalace(ground)) {
        if (state.opening) {
          openWorkers();
        } else {
          walkThePalace();
        }
      } else if (ground && !drag.k && onOsiris(ground)) {
        showOsirisInfo(event.clientX, event.clientY);
      } else if (ground && !drag.k && lossStoneUnder(ground)) {
        showLossStoneInfo(lossStoneUnder(ground), event.clientX, event.clientY);
      } else if (ground && !drag.k && statueUnder(ground)) {
        showStatueInfo(statueUnder(ground), event.clientX, event.clientY);
      } else if (!drag.k && isGrownCity(growingTownUnder(ground))) {
        showGrownCity(growingTownUnder(ground), event.clientX, event.clientY);
      } else if (placeIndex2 >= 0) {
        showRuinInfo(placeIndex2, event.clientX, event.clientY);
      } else if (buildingIndex >= 0) {
        showBuildingInfo(state.built[buildingIndex], buildingIndex, event.clientX, event.clientY);
      } else if (placeIndex >= 0) {
        hasSeen("city" + placeIndex);
        showCityInfo(placeIndex, event.clientX, event.clientY);
      } else {
        const from = drag.k || placeNear(event.clientX, event.clientY, REACH);
        if (from) {
          pointAt(from, ground, event.pointerType !== "mouse");
          showPlaceInfo(from, event.clientX, event.clientY);
        }
      }
    }
    drag = null;
  }
}

// He's tall, so a tap on his crown lands on the ground behind him.
const onOsiris = ({ x, z }) =>
  Math.abs(x - OSIRIS_SPOT.x) < 0.8 && z < OSIRIS_SPOT.z + 0.9 && z > OSIRIS_SPOT.z - 2.6;

const CLOSE_TO_A_STATUE = 16; // from further away a tap is for the whole city
// The higher it is, the further behind it a tap on its head lands.
const statueUnder = ({ x, z }) =>
  view.d < CLOSE_TO_A_STATUE &&
  placedStatues().find(({ work: { spot, much, fallen } }) => {
    const wide = roomOf(much) + 0.08;
    const [aside, behind] = [Math.abs(x - spot[0]), spot[1] - z];
    return aside < wide && behind > -wide && behind < wide + (fallen ? 0 : 0.8 * much);
  });

const lossStoneUnder = ({ x, z }) =>
  lostStones().find(({ at }) => {
    const [stoneX, stoneZ] = lossStoneSpot(at);
    return Math.abs(x - stoneX) < 0.4 && z - stoneZ < 0.4 && z - stoneZ > -0.75;
  });

function onPalace(ground) {
  const x = PALACE_SPOT.x - ground.x; // as on the stage, where the rooms are on the right
  const z = ground.z - PALACE_SPOT.z;
  return (
    (Math.abs(x) < COURT.halfWidth && z > COURT.back && z < 0.5) ||
    (x > ROOMS_SIDE.near && x < ROOMS_SIDE.far && z > ROOMS_SIDE.from && z < ROOMS_SIDE.to)
  );
}

export function setUpMapInput() {
  byId("c").addEventListener("pointerdown", (event) => {
    byId("c").setPointerCapture(event.pointerId);
    pointerDown(event, null);
  });
  for (const place in placeTags) {
    placeTags[place].addEventListener("pointerdown", (event) => {
      placeTags[place].setPointerCapture(event.pointerId);
      pointerDown(event, place);
    });
  }
  for (const tag of cityTags) {
    tag.addEventListener("pointerdown", (event) => {
      tag.setPointerCapture(event.pointerId);
      cityDragged = 0;
      pointerDown(event, null);
      if (drag) {
        drag.k = null;
        drag.city = 1;
      }
    });
    tag.addEventListener("pointermove", (event) => {
      pointerMove(event);
      if ((drag && drag.pan) || pointers.size > 1) {
        cityDragged = 1;
      }
    });
    tag.addEventListener("contextmenu", (event) => event.preventDefault());
  }
  for (const target of [byId("c"), ...Object.values(placeTags), ...cityTags]) {
    if (!cityTags.includes(target)) {
      target.addEventListener("pointermove", pointerMove);
    }
    target.addEventListener("pointerup", pointerUp);
    target.addEventListener("pointercancel", pointerUp);
  }
  byId("c").addEventListener(
    "wheel",
    (event) => {
      event.preventDefault();
      raidIsSteered();
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey) {
        panView(-(event.deltaX || event.deltaY), 0);
      } else {
        zoomView(Math.exp(event.deltaY * 0.0011));
      }
    },
    {
      passive: false,
    },
  );
  byId("c").addEventListener("pointerleave", (event) => event.pointerType === "mouse" && pointAt(null));
  byId("c").addEventListener("contextmenu", (event) => event.preventDefault());
  for (const place in placeTags) {
    placeTags[place].addEventListener("contextmenu", (event) => event.preventDefault());
  }
  byId("rback").onclick = () => {
    sound.sfx("page");
    backToPalace(PALACE_X);
  };
  byId("turn").onclick = () => {
    sound.sfx("page");
    levelView();
  };
  addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (key === "q") {
      turnView(-0.26);
    }
    if (key === "e") {
      turnView(0.26);
    }
    if (key === "r") {
      turnView(0, 0.12);
    }
    if (key === "f") {
      turnView(0, -0.12);
    }
    if (event.key === "ArrowUp") {
      panView(0, 60);
    }
    if (event.key === "ArrowDown") {
      panView(0, -60);
    }
    if (event.key === "ArrowLeft") {
      panView(80, 0);
    }
    if (event.key === "ArrowRight") {
      panView(-80, 0);
    }
    if (!byId("dlg").hidden && /^[1-9]$/.test(event.key)) {
      const element = byId("opts").children[+event.key - 1];
      if (element) {
        element.click();
      }
    }
  });
}
