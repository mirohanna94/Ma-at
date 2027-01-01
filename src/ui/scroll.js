// A papyrus that you unroll by hand. It is read from its right end to its left, so you pull it to the right. What the part
// in front of you says is written underneath, and you can roll it up at any time.
//
// The house's scroll is one long photograph of a real one (tools/scroll/). The pharaoh's own is put together here from
// pieces of it, with the name in the gaps. A poem or a tale from the scribes' guild (src/writings/) is laid out page by page.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { clamp } from "../lib/maths.js";
import { GAPS } from "../rules/books.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { PARTS, passage, PASSAGES, SCROLL_PICTURES } from "../text/coming-forth.js";
import { AFTER_NAME, BEFORE_NAME, signsFor } from "../text/name-signs.js";
import { pagePicture } from "../writings/works.js";
import { personFor, say } from "./people.js";
import { readyHall, readyPicture, readyScroll } from "./wall-picture.js";

const TALL = 1000; // how high the pictures of the long scroll are
const PART_TALL = 700;
const LONG = 15145; // and how long they are together
const READ_IT = 2.5; // seconds in front of a part before it counts as read
const GLANCE = 1; // seconds before it counts as looked at
const A_WHILE = 20; // and before anybody would come and look for you
const SETTLES = 0.25; // and before its words are shown
const SLOWS_DOWN = 0.94;
const WHEEL = 1.2;
const KEY_PULLS = 26;
const ROLL = { thin: 14, thick: 46 };

function name(signs, more) {
  const column = make("span", "name" + (more || ""));
  signs.forEach((sign) => column.append(make("i", "", sign)));
  return column;
}

function gap(written, child) {
  const column = make("div", "gap");
  if (written) {
    column.append(
      name(BEFORE_NAME),
      name(signsFor(written), " cartouche" + (child ? " child" : "")),
      name(AFTER_NAME),
    );
  }
  return column;
}

function picture(file, width, tall) {
  const image = make("img");
  image.src = file + ".webp";
  image.alt = "";
  image.draggable = false;
  image.style.aspectRatio = width + "/" + tall;
  return image;
}

// Both give back the strip, and where in it each passage is, from 0 at the left to 1 at the right.
function houseScroll() {
  const strip = make("div", "strip");
  SCROLL_PICTURES.forEach((file, index) => {
    const edge = (count) => Math.round((count * LONG) / SCROLL_PICTURES.length);
    strip.append(picture("scroll/" + file, edge(index + 1) - edge(index), TALL));
  });
  return { strip, places: () => PASSAGES.map(({ key, at }) => ({ key, at })) };
}

const middleIn = (strip) => (piece) => (piece.offsetLeft + piece.offsetWidth / 2) / strip.offsetWidth;

function pharaohsScroll({ parts, empty, name: filledWith }) {
  const strip = make("div", "strip own");
  const { king } = state;
  const opening = make("div", "opening");
  opening.append(picture("hall/" + (king.f ? "queen" : "king"), king.f ? 661 : 381, king.f ? 993 : 576));
  opening.append(picture("hall/osiris", 642, 810));
  const found = [["osiris", opening]];
  const pieces = [opening];
  const addGap = (index) =>
    pieces.push(gap(index === empty ? filledWith : king.n, index === empty && filledWith !== king.n));
  addGap(0);
  parts.forEach((key, index) => {
    const part = make("div", "part");
    part.append(picture("scroll/part-" + key, PARTS[key].width, PART_TALL));
    found.push([PARTS[key].as, part]);
    pieces.push(part);
    if (index + 1 < GAPS) {
      addGap(index + 1);
    }
  });
  strip.append(...pieces.reverse());
  const middle = middleIn(strip);
  return { strip, places: () => found.map(([key, piece]) => ({ key, at: middle(piece) })) };
}

// One column of writing for each passage. Which pages of handwriting these are goes by the first letter, so that two
// scrolls don't begin alike.
const pageOf = (pages, index) => pagePicture(pages[0].key.charCodeAt(0) + index);
function writtenScroll({ pages }) {
  const strip = make("div", "strip written");
  const columns = pages.map((_, index) => {
    const image = make("img");
    image.src = pageOf(pages, index) + ".webp";
    image.alt = "";
    image.draggable = false;
    image.classList.toggle("added", pages[index].key === "end");
    return image;
  });
  strip.append(...[...columns].reverse());
  const middle = middleIn(strip);
  return { strip, places: () => pages.map(({ key }, index) => ({ key, at: middle(columns[index]) })) };
}

// The map behind it stands still meanwhile.
export const scrollIsOpen = () => !byId("scroll").hidden;

const picturesOf = ({ scroll, parts, pages }) =>
  scroll === "own"
    ? Promise.all([readyScroll(parts.map((key) => "part-" + key)), readyHall()])
    : scroll === "work"
      ? Promise.all(pages.map((_, index) => readyPicture(pageOf(pages, index))))
      : readyScroll(SCROLL_PICTURES);
const LAID_OUT = { own: pharaohsScroll, work: writtenScroll, house: houseScroll };

// Gives back { longest, at } when it is rolled up: the part looked at for longest, or null, and how far along it was.
export async function openScroll(options) {
  const table = byId("scroll");
  table.replaceChildren(make("p", "wait", "The papyrus is being untied …"));
  table.hidden = false;
  await Promise.all([picturesOf(options), document.fonts.load("40px NameSigns", "𓁹")]);
  const { strip, places } = LAID_OUT[options.scroll](options);

  const band = make("div", "papyrus");
  const rolls = [make("div", "roll left"), make("div", "roll right")];
  const hint = make("p", "hint", "Pull the papyrus to the right to read on.");
  const beside = make("div", "beside");
  band.tabIndex = 0;
  band.setAttribute("role", "slider");
  band.setAttribute("aria-label", "The scroll. Use the arrow keys to unroll it.");
  band.append(strip, ...rolls, beside, hint);

  const page = make("div", "reading wall");
  const title = make("h2");
  const words = make("p", "words");
  const talk = make("div", "talk");
  talk.hidden = true;
  const close = make("button", "big", "Roll it up.");
  close.type = "button";
  page.append(title, words, talk, close);
  table.replaceChildren(band, page);
  sound.sfx("page");

  const lookedAt = {};
  let pulled = 0; // how much has been rolled away on the right, in pixels
  let speed = 0;
  let held = null;
  let shown = null;
  let inFront = 0; // seconds with the same part in front
  let talking = false;
  let before = performance.now();
  let furthest = 1;
  let inView = 1;
  let places_ = [];

  function measure() {
    const at = furthest ? pulled / furthest : 0;
    inView = band.clientWidth;
    furthest = Math.max(1, strip.offsetWidth - inView);
    pulled = at * furthest;
    places_ = places();
  }

  function draw() {
    pulled = clamp(pulled, 0, furthest);
    const read = pulled / furthest;
    strip.style.transform = `translate3d(${inView - strip.offsetWidth + pulled}px,0,0)`;
    [1 - read, read].forEach((share, side) => {
      rolls[side].style.width = ROLL.thin + (ROLL.thick - ROLL.thin) * Math.sqrt(share) + "px";
      rolls[side].style.backgroundPositionX = pulled * (side ? 0.6 : -0.6) + "px";
    });
    band.setAttribute("aria-valuenow", Math.round(read * 100));
    return 1 - read;
  }

  const nearest = (at) =>
    places_.reduce((best, place) => (Math.abs(place.at - at) < Math.abs(best.at - at) ? place : best)).key;

  function show(key) {
    const { title: heading, words: text } = options.pages?.find((page) => page.key === key) ?? passage(key);
    title.textContent = heading;
    words.textContent = text;
    page.classList.remove("fresh");
    void page.offsetWidth; // starts the fading in again
    page.classList.add("fresh");
  }

  function sitBeside() {
    const who = options.sits?.();
    if ((beside.dataset.who || null) !== (who || null)) {
      beside.dataset.who = who || "";
      beside.innerHTML = who ? drawFace(personFor(who).look, "calm") : "";
    }
  }

  return new Promise((done) => {
    let open = true;
    const finish = () => {
      if (!open) {
        return;
      }
      open = false;
      removeEventListener("resize", measure);
      const longest = Object.keys(lookedAt).sort((one, other) => lookedAt[other] - lookedAt[one])[0];
      sound.sfx("page");
      table.hidden = true;
      table.replaceChildren();
      done({ longest: lookedAt[longest] >= READ_IT ? longest : null, at: 1 - pulled / furthest });
    };

    // Somebody has something to say. They wait for an answer, and the scroll waits as well.
    function speak(scene) {
      talking = true;
      const person = personFor(scene.who);
      const face = make("div", "face-by");
      face.innerHTML = drawFace(person.look, scene.mood);
      const said = make("div");
      said.append(make("b", "", person.n), make("p", "", say(scene.text)));
      const answers = make("div", "answers");
      const go = (leaving) => {
        talking = false;
        title.hidden = words.hidden = close.hidden = false;
        talk.hidden = true;
        page.classList.remove("talking");
        sitBeside();
        if (leaving) {
          finish();
        } else {
          band.focus({ preventScroll: true });
        }
      };
      for (const option of scene.opts) {
        const button = make("button", "", say(option.t));
        button.type = "button";
        button.onclick = () => {
          sound.sfx("page");
          option.f();
          go(option.leave);
        };
        answers.append(button);
      }
      talk.replaceChildren(face, said, answers);
      title.hidden = words.hidden = close.hidden = true;
      talk.hidden = false;
      page.classList.add("talking");
      page.scrollTop = 0;
      sitBeside();
    }

    function frame(now) {
      if (!open) {
        return;
      }
      requestAnimationFrame(frame);
      const seconds = Math.min(0.1, (now - before) / 1000);
      before = now;
      if (!held) {
        pulled += speed;
        speed = Math.abs(speed) < 0.1 ? 0 : speed * Math.pow(SLOWS_DOWN, seconds * 60);
      }
      const key = nearest(draw());
      inFront = key === frame.key ? inFront + seconds : 0;
      frame.key = key;
      if (talking) {
        return;
      }
      if (key !== shown && (inFront > SETTLES || !shown)) {
        shown = key;
        show(key);
      }
      lookedAt[key] = (lookedAt[key] || 0) + seconds;
      if (inFront > READ_IT && !held && !speed) {
        const times = Object.values(lookedAt);
        const looked = times.filter((time) => time >= GLANCE).length;
        const aWhile = times.reduce((sum, time) => sum + time, 0) >= A_WHILE;
        const scene = options.meanwhile?.(looked, aWhile);
        if (scene) {
          sound.sfx("pick");
          speak(scene);
        }
      }
    }

    band.onpointerdown = (event) => {
      band.setPointerCapture(event.pointerId);
      held = { x: event.clientX, id: event.pointerId };
      speed = 0;
      hint.classList.add("gone");
    };
    band.onpointermove = (event) => {
      if (held?.id === event.pointerId) {
        const moved = event.clientX - held.x;
        held.x = event.clientX;
        pulled += moved;
        speed = speed * 0.5 + moved * 0.5;
      }
    };
    band.onpointerup = band.onpointercancel = () => (held = null);
    band.onwheel = (event) => {
      event.preventDefault();
      hint.classList.add("gone");
      pulled += (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? -event.deltaX : event.deltaY) * WHEEL;
    };
    band.onkeydown = (event) => {
      const way = { ArrowLeft: 1, ArrowRight: -1 }[event.key];
      if (way) {
        event.preventDefault();
        hint.classList.add("gone");
        speed = way * KEY_PULLS;
      }
    };
    close.onclick = finish;
    addEventListener("resize", measure);
    measure();
    pulled = (1 - options.start) * furthest;
    band.focus({ preventScroll: true });
    requestAnimationFrame(frame);
  });
}
