// The carved walls from public/walls/, shown above a scene or in a small window. A page with a wall opens only once its
// picture is ready to draw, so nobody sees it arrive late.
import { make } from "../lib/dom.js";
import { everyWall } from "../text/walls.js";

const LONGEST_WAIT = 10000; // after this the page opens without its picture

const pictures = new Map();

function load(name) {
  if (!pictures.has(name)) {
    const picture = make("img", "carved");
    picture.alt = "";
    const loaded = new Promise((done) => {
      picture.onload = () => done(true);
      picture.onerror = () => {
        pictures.delete(name); // with no connection, try again next time
        done(false);
      };
    });
    picture.src = "walls/" + name + ".webp";
    pictures.set(name, { picture, loaded });
  }
  return pictures.get(name);
}

// Gives back the picture, fully drawn and ready, or null if there isn't one to show.
export async function readyWall(name) {
  if (!name) {
    return null;
  }
  const { picture, loaded } = load(name);
  const tooLong = new Promise((done) => setTimeout(done, LONGEST_WAIT, false));
  const ready = loaded.then((ok) =>
    ok
      ? picture.decode().then(
          () => true,
          () => false,
        )
      : false,
  );
  return (await Promise.race([ready, tooLong])) ? picture : null;
}

// Fetches every wall quietly, one at a time, starting with the temples.
export async function loadWallsEarly() {
  for (const name of everyWall()) {
    await load(name).loaded;
  }
}
