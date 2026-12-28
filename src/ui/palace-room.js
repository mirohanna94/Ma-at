// The rooms of the palace, shown behind the people who are talking in them. A scene asks for one with `room`, and its answers
// can be touched in the picture as well: `at` on an answer is the name of a thing in the room.
// The pictures are in public/rooms/, a wide one and a tall one of each, made by tools/palace-room/.
import { byId, make } from "../lib/dom.js";
import { ROOMS } from "../text/rooms.js";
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
  dialog.classList.toggle("in-room", !!room);
  if (room === shown?.room && picture === shown?.picture) {
    return;
  }
  // The new room comes up over the old one, so that the map never shows in between.
  const old = [...dialog.querySelectorAll(".room")];
  const goAway = () => old.forEach((view) => view.remove());
  shown = undefined;
  if (!room) {
    goAway();
    return;
  }
  const view = make("div", "room " + room);
  view.append(picture);
  dialog.insertBefore(view, byId("card"));
  view.addEventListener("animationend", goAway, { once: true });
  shown = { room, picture, view };
}

export function leaveRoom() {
  putUp();
}

// Puts a glint on everything in the room that somebody could answer with. `buttons` are the answers, in the same order.
export function touchable(options, buttons) {
  if (!shown) {
    return;
  }
  shown.view.querySelectorAll(".glint").forEach((old) => old.remove());
  const places = ROOMS[shown.room][shape()];
  const card = byId("card").getBoundingClientRect();
  options.forEach((option, index) => {
    const place = option.at && places[option.at];
    if (!place) {
      return;
    }
    const { x, y } = onScreen(place);
    const covered = x > card.left - 24 && x < card.right + 24 && y > card.top - 24;
    if (covered || x < 24 || x > innerWidth - 24 || y < 24) {
      return;
    }
    const glint = make("button", "glint");
    glint.type = "button";
    glint.style.left = x + "px";
    glint.style.top = y + "px";
    glint.title = option.t;
    glint.setAttribute("aria-hidden", "true"); // the same answer is already in the list
    glint.tabIndex = -1;
    glint.onclick = () => buttons[index].click();
    shown.view.append(glint);
  });
}

// The picture fills the screen and is cut off at the edges, as in object-fit: cover with the same position as in style.css.
function onScreen([across, down]) {
  const { naturalWidth: width, naturalHeight: height } = shown.picture;
  const scale = Math.max(innerWidth / width, innerHeight / height);
  const [keepX, keepY] = getComputedStyle(shown.picture)
    .objectPosition.split(" ")
    .map((part) => parseFloat(part) / 100);
  return {
    x: (innerWidth - width * scale) * keepX + across * width * scale,
    y: (innerHeight - height * scale) * keepY + down * height * scale,
  };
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
