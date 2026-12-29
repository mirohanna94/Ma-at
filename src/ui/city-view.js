// A city drawn at its true size, behind the conversation, while the pharaoh is there. The drawing is a bundle of its own
// (src/cities/view.js), which is only loaded on the way. Without it (an old phone, no connection) the stay is an ordinary
// conversation over the map, so nothing here may ever stop the game.
import { byId, make } from "../lib/dom.js";
import { thebesLook } from "../events/thebes-look.js";
import { CITIES } from "../text/cities.js";
import { THEBES } from "../rules/thebes.js";

const DRAWN = { thebes: { index: THEBES, folder: "thebes/", look: thebesLook } };
const TOO_LONG = 40; // seconds before we go on without it
const FADE = 650; // as in style.css

let loaded; // the bundle, or a promise of it
let open; // { view, name, signs } while a city is showing
let broken = false; // it has failed once, so it isn't tried again until the page is opened afresh

export const cityIsOpen = () => !!open;

const wait = (time) => new Promise((done) => setTimeout(done, time));
const isPhone = () => Math.min(innerWidth, innerHeight) < 600 || matchMedia("(pointer: coarse)").matches;
const settingsFor = ({ folder }) => ({
  files: new URL(folder, document.baseURI).href,
  version: "?v=" + document.querySelector('meta[name="build"]').content,
  phone: isPhone(),
});

function load(city) {
  const settings = settingsFor(city);
  loaded ??= import(settings.files + "city.js" + settings.version);
  return loaded;
}

// While the boat is on its way.
export function loadCityEarly(cityIndex) {
  const city = Object.values(DRAWN).find(({ index }) => index === cityIndex);
  if (city && !broken) {
    load(city)
      .then((drawing) => drawing.fetchEarly(settingsFor(city)))
      .catch(() => (loaded = undefined)); // it's tried again on arrival
  }
}

// Comes back once the city can be seen, or once it's clear that it can't be. `onLost` is for if it stops working later.
export async function openCityView(name, onLost) {
  if (broken || !DRAWN[name]) {
    return;
  }
  const city = DRAWN[name];
  const box = byId("city");
  const veil = byId("cityveil");
  const canvas = make("canvas");
  canvas.setAttribute("aria-label", CITIES[city.index].n);
  veil.firstElementChild.textContent = CITIES[city.index].n;
  veil.classList.add("on");
  box.prepend(canvas);
  box.hidden = false;
  let view;
  let late = false;
  try {
    void box.offsetWidth; // so that it fades in
    box.classList.add("on");
    await wait(FADE);
    const making = load(city).then((drawing) =>
      drawing.openCity({
        ...settingsFor(city),
        canvas,
        signs: byId("citysigns"),
        look: city.look(),
        calm: matchMedia("(prefers-reduced-motion: reduce)").matches,
        patient: !!window.__fast, // the tests draw it without a graphics card
        onTap: (spot) => open?.tap?.(spot),
        onLost: () => {
          broken = true;
          leaveCity(true);
          onLost();
        },
      }),
    );
    making.then((made) => late && made?.close()).catch(() => {});
    view = await Promise.race([
      making,
      wait(TOO_LONG * 1000).then(() => {
        late = true;
        throw new Error("The city took too long");
      }),
    ]);
  } catch (error) {
    console.warn(error);
    broken = true;
    loaded = undefined;
    putAway(canvas);
    return;
  }
  document.body.classList.add("incity");
  open = { view, city, canvas };
  await wait(200);
  veil.classList.remove("on");
  await wait(FADE + 500); // the city by itself for a moment, before anybody speaks
}

function putAway(canvas) {
  const box = byId("city");
  document.body.classList.remove("incity", "bysigns");
  box.classList.remove("on");
  setTimeout(() => {
    canvas.remove();
    box.hidden = !box.querySelector("canvas");
  }, FADE);
}

export function leaveCity(atOnce) {
  if (!open) {
    return;
  }
  const { view, canvas } = open;
  open = undefined;
  view.overview("thebes", null);
  putAway(canvas);
  setTimeout(() => view.close(), atOnce ? 0 : FADE);
}

// Flies to where the pharaoh is going.
export const goToPlace = (at) => at && open?.view.visit(at);

// Shows what has changed, and puts up the signs if this is where you choose a place. Gives back the options that are on them.
export function showInCity(signs, options, choose) {
  if (!open) {
    return [];
  }
  const { view, city } = open;
  const places = signs ? options.filter(({ at }) => at) : [];
  document.body.classList.toggle("bysigns", !!places.length);
  view.update(city.look(), behindVeil);
  if (places.length) {
    view.overview(
      signs,
      places.map(({ at, sign, needs }) => ({ at, sign, needs })),
    );
  }
  open.tap = (spot) => {
    const place = places.find(({ at }) => at === spot);
    if (place) {
      open.tap = undefined;
      choose(place);
    }
  };
  return places;
}

async function behindVeil(change) {
  const veil = byId("cityveil");
  veil.firstElementChild.textContent = "";
  veil.classList.add("on");
  await wait(FADE);
  if (open) {
    change();
  }
  await wait(120);
  veil.classList.remove("on");
}

// Tells the city which part of the screen the words cover.
export function cityMakesRoom() {
  if (!open) {
    return;
  }
  const card = byId("card").getBoundingClientRect();
  const top = Math.max(...["who", "res"].map((name) => byId(name).getBoundingClientRect().bottom));
  open.view.covered(
    innerWidth > innerHeight
      ? { top, left: card.right, bottom: 0 }
      : { top, left: 0, bottom: innerHeight - card.top },
  );
}
