// In the room with the crowns: what is written about each, and what can be done with it. The room itself is src/crown-room/.
import { closeRoom, fillRoom, lampsTo, lookAtStand, openRoom } from "../crown-room/room.js";
import { byId, make } from "../lib/dom.js";
import { breakOne, giveToWife } from "../regalia/scenes.js";
import { fill } from "../regalia/season.js";
import { crowns, CROWNS, palaceColour, wifeNow, wifesCrown } from "../regalia/store.js";
import { CROWN_NAMES, ROOM } from "../regalia/text.js";
import { sound } from "../sound/music.js";
import { inUnits } from "../text/amounts.js";
import { readyPicture } from "./wall-picture.js";

const PAINTING = "rooms/throne";
const FADE = 500; // milliseconds, as in style.css
const wait = (time) => new Promise((done) => setTimeout(done, window.__fast ? 0 : time));

let index = 0;
let asking = false; // whether to break it up for good
let picture;
let leave;
let working = false;

function button(text, act, sub) {
  const made = make("button", "", text);
  made.type = "button";
  if (sub) {
    made.append(make("small", "", inUnits(sub)));
  }
  made.onclick = async () => {
    if (working) {
      return;
    }
    working = true;
    sound.sfx("page");
    await act();
    working = false;
  };
  return made;
}

function goTo(next) {
  const many = crowns().length;
  index = (next + many) % many;
  asking = false;
  lookAtStand(index);
  tell();
}

// The lamps go out while the jeweller comes for it. When they are lit again, the stand is empty.
async function intoTheFire(crown) {
  asking = false;
  byId("crownsays").classList.add("quiet");
  await lampsTo(0);
  breakOne(crown.id);
  sound.sfx("heavy");
  fillRoom(crowns(), picture, palaceColour());
  tell();
  await lampsTo(1);
  byId("crownsays").classList.remove("quiet");
}

function whatToDo(crown) {
  if (crown.gone) {
    return [];
  }
  const { melts } = CROWNS[crown.kind];
  if (asking) {
    return [
      make("p", "sure", ROOM.sure),
      button(ROOM.yes, () => intoTheFire(crown), fill(ROOM.meltSub, { gold: melts })),
      button(ROOM.no, () => ((asking = false), tell())),
    ];
  }
  const wife = wifeNow();
  return [
    ...(crown.kind === "vulture" && wife && crown !== wifesCrown()
      ? [button(fill(ROOM.give, { wife }), () => (giveToWife(crown.id), tell()))]
      : []),
    button(ROOM.melt, () => ((asking = true), tell()), fill(ROOM.meltSub, { gold: melts })),
  ];
}

function tell() {
  const all = crowns();
  const crown = all[index];
  const lines = crown.gone
    ? [fill(crown.gone === "bread" ? ROOM.goneBread : ROOM.goneGold, { ruler: crown.broke })]
    : [
        fill(ROOM.made, { year: crown.year, ruler: crown.ruler }),
        ...(crown.kind === "vulture"
          ? [crown === wifesCrown() ? fill(ROOM.worn, { wife: crown.wearer }) : ROOM.onStand]
          : []),
      ];
  byId("crownname").textContent = CROWN_NAMES[crown.kind];
  byId("crownlines").replaceChildren(...lines.map((line) => make("p", "", line)));
  byId("crownopts").replaceChildren(
    ...whatToDo(crown),
    ...(all.length > 1
      ? [button(ROOM.next, () => goTo(index + 1)), button(ROOM.last, () => goTo(index - 1))]
      : []),
    button(ROOM.leave, () => leave()),
  );
}

/** Goes into the room, and finishes when the pharaoh has left it again. */
export async function visitCrowns() {
  picture = await readyPicture(PAINTING);
  if (!picture || !crowns().length) {
    return;
  }
  const page = byId("crowns");
  index = 0;
  asking = false;
  try {
    fillRoom(crowns(), picture, palaceColour());
  } catch {
    return; // no room for another picture on the graphics card
  }
  lookAtStand(0, true);
  tell();
  page.hidden = false;
  openRoom();
  await new Promise((done) => {
    const onKey = (event) => {
      if (working || !["Escape", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        return;
      }
      event.stopPropagation();
      if (event.key === "Escape") {
        leave();
      } else {
        goTo(index + (event.key === "ArrowRight" ? 1 : -1));
      }
    };
    leave = () => {
      removeEventListener("keydown", onKey, true);
      done();
    };
    addEventListener("keydown", onKey, true);
  });
  page.classList.add("leaving");
  await wait(FADE);
  page.classList.remove("leaving");
  page.hidden = true;
  closeRoom();
}
