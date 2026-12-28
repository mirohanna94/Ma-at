// The rooms of the palace, shown behind an ordinary conversation. A scene asks for one with `room`.
// The pictures are in public/rooms/, a wide one and a tall one of each, made by tools/palace-room/.
import { byId, make } from "../lib/dom.js";
import { readyPicture } from "./wall-picture.js";

let shown;

const shape = () => (innerWidth > innerHeight ? "wide" : "tall");
const fileOf = (room) => `rooms/${room}-${shape()}`;

// Gets a room ready, so that it never arrives after the words. Gives back what to call to show it.
export async function readyRoom(room) {
  const picture = room ? await readyPicture(fileOf(room)) : null;
  return () => putUp(picture ? room : undefined, picture);
}

function putUp(room, picture) {
  const dialog = byId("dlg");
  dialog.classList.toggle("at-door", room === "door" || room === "pray"); // she is on the left of these two
  if (room === shown?.room && picture === shown?.picture) {
    return;
  }
  // The new room comes up over the old one, so that the map never shows in between.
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
  if (room === "room") {
    void dialog.offsetWidth; // so that it starts again
    dialog.classList.add("arriving");
  }
  shown = { room, picture };
}

export function leaveRoom() {
  putUp();
}

// Turning a phone needs the other picture.
addEventListener("resize", async () => {
  const room = shown?.room;
  if (room) {
    const show = await readyRoom(room);
    if (shown?.room === room) {
      show();
    }
  }
});
