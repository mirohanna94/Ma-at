// The carved walls from public/walls/, shown above a scene or in a small window. A page with a wall opens only once its
// picture is ready to draw, so nobody sees it arrive late.
import { furnishRoom } from "../art/palace-rooms.js";
import { paintedIn, whatIsIn } from "../events/palace.js";
import { make } from "../lib/dom.js";
import { everyWall } from "../text/walls.js";
import { figuresNow } from "../rules/court-figures.js";
import { state } from "../rules/state.js";
import { boatOfReign, COURT_PICTURES, LATER_COURT_PICTURES } from "../text/court-wall.js";
import { ROOMS } from "../map/palace-spot.js";
import { palace } from "../palace/store.js";
import { PAINTED_ROOMS, roomPictures } from "../text/rooms.js";
import { SCROLL_PICTURES } from "../text/coming-forth.js";
import { HALL_PICTURES } from "./weighing-scene.js";

const LONGEST_WAIT = 10000; // after this the page opens without its picture

const pictures = new Map();

function load(file) {
  if (!pictures.has(file)) {
    const picture = make("img");
    picture.alt = "";
    const loaded = new Promise((done) => {
      picture.onload = () => done(true);
      picture.onerror = () => {
        pictures.delete(file); // with no connection, try again next time
        done(false);
      };
    });
    picture.src = file + ".webp";
    pictures.set(file, { picture, loaded });
  }
  return pictures.get(file);
}

// Gives back the wall, fully drawn and ready, or null if there isn't one to show.
export async function readyWall(name) {
  const picture = name ? await ready("walls/" + name) : null;
  picture?.classList.add("carved");
  return picture;
}

// Any other picture in public/, ready to draw, or null.
export const readyPicture = (file) => ready(file);

// Starts fetching pictures that may be wanted soon.
export const fetchPictures = (files) => files.forEach(load);

// Waits until every picture in the hall of the weighing can be drawn.
export const readyHall = () => Promise.all(HALL_PICTURES.map((name) => ready("hall/" + name)));

// Waits until everybody on the wall of the court can be drawn.
export function readyCourt() {
  const now = [...figuresNow(), boatOfReign(state.reign)].flatMap((figure) => [figure, figure + "-bare"]);
  return Promise.all([...new Set([...COURT_PICTURES, ...now])].map((name) => ready("court/" + name)));
}

// Waits until the pictures of a scroll can be drawn, all the way to its end.
export const readyScroll = (names) => Promise.all(names.map((name) => ready("scroll/" + name)));

// A picture for the wall of the court, or null if it hasn't come yet.
export function courtPicture(name) {
  const { picture } = load("court/" + name);
  return picture.complete && picture.naturalWidth ? picture : null;
}

async function ready(file) {
  const { picture, loaded } = load(file);
  const tooLong = new Promise((done) => setTimeout(done, LONGEST_WAIT, false));
  const drawn = loaded.then((ok) =>
    ok
      ? picture.decode().then(
          () => true,
          () => false,
        )
      : false,
  );
  return (await Promise.race([drawn, tooLong])) ? picture : null;
}

// Furnishes the rooms of the 3D palace for whoever lives there now, and hangs their paintings. Finishes when it's all there.
export const readyRooms = (slowly) =>
  Promise.all(
    Object.keys(ROOMS).map(async (room) =>
      furnishRoom(
        room,
        {
          what: whatIsIn(room),
          name: paintedIn(room),
          corner: room === "middle" ? palace().corner : null,
          picture: await ready("rooms/" + PAINTED_ROOMS[paintedIn(room)]),
        },
        slowly,
      ),
    ),
  );

// Fetches the court first, because it opens in the first season, and the rooms of the palace. Then every wall quietly, one at a time, starting with the
// temples, and then the hall of the weighing.
export async function loadWallsEarly() {
  await readyCourt();
  await readyRooms();
  await Promise.all(LATER_COURT_PICTURES.map((name) => load("court/" + name).loaded));
  await Promise.all(roomPictures().map((file) => load(file).loaded));
  for (const name of everyWall()) {
    await load("walls/" + name).loaded;
  }
  for (const name of HALL_PICTURES) {
    await load("hall/" + name).loaded;
  }
  for (const name of SCROLL_PICTURES) {
    await load("scroll/" + name).loaded;
  }
}
