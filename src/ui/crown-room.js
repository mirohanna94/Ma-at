// In the room with the crowns: what is written about each, and what can be done with it. The room itself is src/crown-room/.
import { closeRoom, fillRoom, lampsTo, lookAtStand, openRoom, whenTapped } from "../crown-room/room.js";
import { byId, make } from "../lib/dom.js";
import { askAboutOldCrown, breakOne, giveToDaughter, giveToWife, putOn, takeOff } from "../regalia/scenes.js";
import { fill } from "../regalia/season.js";
import {
  crowns,
  CROWNS,
  daughters,
  isInherited,
  palaceColour,
  PHARAOHS,
  pharaohsCrown,
  wifeNow,
  wifesCrown,
} from "../regalia/store.js";
import { CROWN_NAMES, ROOM } from "../regalia/text.js";
import { sound } from "../sound/music.js";
import { state } from "../rules/state.js";
import { inUnits } from "../text/amounts.js";
import { readyPicture } from "./wall-picture.js";

const PAINTING = "rooms/throne";
const FADE = 500; // milliseconds, as in style.css
const wait = (time) => new Promise((done) => setTimeout(done, window.__fast ? 0 : time));

let index = null; // none while you stand at the door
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
  index = next === null ? null : (next + many) % many;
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
      make("p", "sure", isInherited(crown) ? ROOM.sureInherited : ROOM.sure),
      button(ROOM.yes, () => intoTheFire(crown), fill(ROOM.meltSub, { gold: melts })),
      button(ROOM.no, () => ((asking = false), tell())),
    ];
  }
  const wife = wifeNow();
  return [
    ...(PHARAOHS.includes(crown.kind)
      ? [
          crown === pharaohsCrown()
            ? button(ROOM.takeOff, () => (takeOff(), tell()))
            : button(ROOM.putOn, () => (putOn(crown.id), tell())),
        ]
      : []),
    ...(crown.kind === "vulture" && wife && crown !== wifesCrown()
      ? [button(fill(ROOM.give, { wife }), () => (giveToWife(crown.id), tell()))]
      : []),
    ...(crown.kind === "circlet" ? daughters().slice(0, 3) : [])
      .filter((child) => child.n !== crown.wearer)
      .map((child) =>
        button(fill(ROOM.give, { wife: child.n }), () => (giveToDaughter(crown.id, child), tell())),
      ),
    button(ROOM.melt, () => ((asking = true), tell()), fill(ROOM.meltSub, { gold: melts })),
  ];
}

const whoseItWas = ({ from, ruler, year }) =>
  from === "nobody"
    ? ROOM.nobodys
    : from === "father"
      ? state.reign === 1
        ? ROOM.fathers
        : fill(ROOM.theFathers, { ruler })
      : fill(ROOM.made, { year, ruler });

function tell() {
  const all = crowns();
  byId("crownsays").classList.toggle("atdoor", index === null);
  if (index === null) {
    byId("crownname").textContent = ROOM.title;
    byId("crownlines").replaceChildren(
      ...[all.length > 2 ? ROOM.many : ROOM.few, ROOM.about].map((line) => make("p", "", line)),
    );
    byId("crownopts").replaceChildren(button(ROOM.leave, () => leave()));
    return;
  }
  const crown = all[index];
  const lines = crown.gone
    ? [fill(crown.gone === "bread" ? ROOM.goneBread : ROOM.goneGold, { ruler: crown.broke })]
    : [
        whoseItWas(crown),
        ...(crown.taste ? [fill(ROOM.tastes[crown.taste], { ruler: crown.ruler })] : []),
        ...(crown === pharaohsCrown() ? [ROOM.yours] : []),
        ...(crown.kind === "vulture"
          ? [crown === wifesCrown() ? fill(ROOM.worn, { wife: crown.wearer }) : ROOM.onStand]
          : []),
        ...(crown.kind === "circlet"
          ? [crown.wearer ? fill(ROOM.wornGirl, { girl: crown.wearer }) : ROOM.onStand]
          : []),
      ];
  byId("crownname").textContent = CROWN_NAMES[crown.kind];
  byId("crownlines").replaceChildren(...lines.map((line) => make("p", "", line)));
  byId("crownopts").replaceChildren(
    ...whatToDo(crown),
    ...(all.length > 1
      ? [button(ROOM.next, () => goTo(index + 1)), button(ROOM.last, () => goTo(index - 1))]
      : []),
    button(ROOM.back, () => goTo(null)),
  );
}

/** Goes into the room, and finishes when the pharaoh has left it again. */
export async function visitCrowns() {
  picture = await readyPicture(PAINTING);
  if (!picture || !crowns().length) {
    return;
  }
  const page = byId("crowns");
  index = null;
  asking = false;
  try {
    fillRoom(crowns(), picture, palaceColour());
  } catch {
    return; // no room for another picture on the graphics card
  }
  lookAtStand(null, true);
  whenTapped((stand) => {
    if (!working) {
      sound.sfx("page");
      goTo(stand);
    }
  });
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
        if (index === null) {
          leave();
        } else {
          goTo(null);
        }
      } else {
        goTo((index ?? (event.key === "ArrowRight" ? -1 : 0)) + (event.key === "ArrowRight" ? 1 : -1));
      }
    };
    leave = () => {
      removeEventListener("keydown", onKey, true);
      done();
    };
    addEventListener("keydown", onKey, true);
  });
  askAboutOldCrown();
  page.classList.add("leaving");
  await wait(FADE);
  page.classList.remove("leaving");
  page.hidden = true;
  closeRoom();
}
