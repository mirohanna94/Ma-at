// The rooms of the palace: a real painted wall behind an ordinary conversation, and the light on it. A scene asks for one with
// `room`. The pictures are in public/rooms/, cut from the museum's by tools/palace-room/, and the light is in style.css.
import { byId, make } from "../lib/dom.js";
import { palaceColour, paletteOf } from "../regalia/store.js";
import { ROOM_WALLS } from "../text/rooms.js";
import { readyPicture } from "./wall-picture.js";

let shown;

// Gets a room ready, so that it never arrives after the words. Gives back what to call to show it.
export async function readyRoom(room) {
  const picture = room ? await readyPicture("rooms/" + ROOM_WALLS[room]) : null;
  return () => putUp(picture ? room : undefined, picture);
}

function putUp(room, picture) {
  const dialog = byId("dlg");
  dialog.style.setProperty("--royal", paletteOf(palaceColour())?.stone ?? "#24407c");
  if (room && picture === shown?.picture) {
    shown.view.className = "room " + room; // the same wall in another light
    return;
  }
  // The new wall comes up over the old one, so that the map never shows in between.
  const old = [...dialog.querySelectorAll(".room")];
  const goAway = () => old.forEach((view) => view.remove());
  shown = undefined;
  dialog.classList.remove("arriving");
  if (!room) {
    goAway();
    return;
  }
  const view = make("div", "room " + room);
  view.append(picture);
  dialog.insertBefore(view, byId("card"));
  view.addEventListener("animationend", goAway, { once: true });
  // Coming in, you see the room by itself for a moment before anybody speaks.
  if (room !== "door" && room !== "dark") {
    void dialog.offsetWidth; // so that it starts again
    dialog.classList.add("arriving");
  }
  shown = { picture, view };
}

export function leaveRoom() {
  putUp();
}
