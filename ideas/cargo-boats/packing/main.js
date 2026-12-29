// The loading trial: goods move between the quay and the hold, and then she sails.
import { Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, Vector3 } from "three";
import { clearDivers, diversNear, drawDivers, moveDivers, sendDown, sendHome, WRECK } from "./divers.js";
import { boatShape, HEIGHT, makeGoods, QUAY } from "./models.js";
import {
  cells,
  fits,
  high,
  HOLDS,
  inside,
  inTheWay,
  KINDS,
  NAMES,
  now,
  pack,
  packHerself,
  SINKS,
  spots,
  waiting,
  wide,
} from "./rules.js";
import {
  boat,
  buildScene,
  calm,
  cast,
  clearWater,
  drawScene,
  followBoat,
  frame,
  moorBoat,
  moveBoat,
  onScreen,
  place,
  pointAt,
  thingAt,
  upright,
} from "./scene.js";

const $ = (id) => document.getElementById(id);
const canvas = $("view");

// ---- Where goods lie ----

const across = () => HOLDS[now.size][0].length;
const down = () => HOLDS[now.size].length;
const inHold = (piece) => ({
  x: boat.x - across() / 2 + piece.x + wide(piece) / 2,
  y: 0.02,
  z: piece.y + high(piece) / 2 - down() / 2,
  turn: piece.turn,
});

// The piles on the quay: rows of places on the ground, filled from the edge, and then a second layer.
const PILES = {
  stone: { from: -6.45, columns: [-3.05], rows: 2, step: 2.12, turn: 1, tag: -2.75, middle: -5.4 },
  copper: { from: -1.05, columns: [-2.1, -4.05], rows: 1, step: 1.02, turn: 1, tag: -0.05, middle: -1.05 },
  linen: { from: 1.4, columns: [-1.95, -2.95, -3.95], rows: 2, step: 1.02, turn: 0, tag: 3.4, middle: 1.9 },
  gold: { from: 4.75, columns: [-1.95, -2.95, -3.95], rows: 2, step: 1.02, turn: 0, tag: 6.75, middle: 5.25 },
};
function onQuay(kind, number) {
  const { from, columns, rows, step, turn } = PILES[kind];
  const layer = Math.floor(number / (columns.length * rows));
  const left = number % (columns.length * rows);
  const uneven = Math.sin(number * 12.9 + kind.length * 4.1);
  return {
    x: columns[left % columns.length] + uneven * 0.05,
    y: QUAY + layer * (HEIGHT[kind] - (kind === "gold" ? 0.12 : 0.02)),
    z: from + Math.floor(left / columns.length) * step + uneven * 0.03,
    turn: turn + uneven * 0.035,
  };
}

// ---- The things themselves ----

const things = { stone: [], copper: [], linen: [], gold: [] };
let seconds = 0;
let shipIn = 0; // when she lies at the quay, ready for goods

function newThing(kind, number) {
  const thing = makeGoods(kind);
  const spot = onQuay(kind, number);
  thing.userData = {
    ...thing.userData,
    kind,
    at: new Vector3(spot.x, spot.y, spot.z),
    angle: (spot.turn * Math.PI) / 2,
    size: 1,
    goal: spot,
    wait: 0,
    hop: 0,
  };
  thing.userData.grip.userData.thing = thing;
  place.add(thing);
  return thing;
}

// Gives every piece in the hold a thing, the ones on board already first, and lays the rest on the quay.
function settle() {
  let turn = 0;
  for (const kind of NAMES) {
    const all = things[kind];
    while (all.length > now.goods[kind]) {
      const spare = all.findIndex((thing) => !now.load.some((piece) => piece.thing === thing));
      place.remove(all.splice(Math.max(0, spare), 1)[0]);
    }
    while (all.length < now.goods[kind]) {
      all.push(newThing(kind, all.length));
    }
    const pieces = now.load.filter((piece) => piece.kind === kind);
    const free = all.filter((thing) => !pieces.some((piece) => piece.thing === thing));
    free.sort((one, two) => !!two.userData.piece - !!one.userData.piece);
    for (const piece of pieces) {
      piece.thing ??= free.shift();
    }
    for (const thing of all) {
      const data = thing.userData;
      const piece = pieces.find((one) => one.thing === thing);
      const goal = piece ? inHold(piece) : onQuay(kind, free.indexOf(thing));
      if (
        Math.hypot(goal.x - data.goal.x, goal.z - data.goal.z, goal.y - data.goal.y) > 0.2 &&
        data.settled
      ) {
        data.wait = Math.max(seconds, shipIn) + turn++ * 0.045;
      } else if (!data.settled && piece) {
        data.wait = Math.max(seconds + 0.5, shipIn) + turn++ * 0.06;
      }
      data.settled = true;
      data.goal = goal;
      data.piece = piece;
    }
  }
}

const upwards = new Vector3(0, 1, 0);
const turned = new Quaternion();
const goalAt = new Vector3();
function moveThings(passed) {
  const share = calm ? 1 : 1 - Math.exp(-passed * 7.5);
  for (const kind of NAMES) {
    for (const thing of things[kind]) {
      const data = thing.userData;
      if (data.hauled) {
        continue; // the divers have it
      }
      const held = grip?.thing === thing && grip.at;
      if (held) {
        goalAt.copy(grip.at);
      } else {
        goalAt.set(data.goal.x, data.goal.y + (data.raised ? 0.5 : 0), data.goal.z);
      }
      const angle = ((held ? grip.turn : data.goal.turn) * Math.PI) / 2;
      if (calm || held || seconds >= data.wait) {
        const far = Math.hypot(goalAt.x - data.at.x, goalAt.z - data.at.z);
        data.at.lerp(goalAt, held ? 1 - Math.exp(-passed * 26) : share);
        data.angle += (angle - data.angle) * (held ? 1 - Math.exp(-passed * 16) : share);
        // It's lifted over what lies in between.
        data.hop += ((held || calm ? 0 : Math.min(1.5, far * 0.45)) - data.hop) * Math.min(1, passed * 12);
      }
      thing.position.copy(data.at);
      thing.position.y += data.hop;
      thing.quaternion.setFromAxisAngle(upwards, data.angle);
      const gone = data.piece?.gone;
      data.size += ((gone ? 0 : 1) - data.size) * (calm ? 1 : Math.min(1, passed * (gone ? 1.1 : 8)));
      if (gone) {
        data.at.y -= passed * 0.6;
      }
      thing.scale.setScalar(Math.max(0.001, data.size));
      thing.visible = data.size > 0.03;
      if (now.over && data.piece) {
        thing.position.applyMatrix4(boat.at);
        thing.quaternion.premultiply(turned.setFromRotationMatrix(boat.at));
      }
    }
  }
}

// ---- What the page says ----

const tags = {};
const aboard = new Map();
for (const kind of NAMES) {
  const tag = document.createElement("button");
  tag.type = "button";
  tag.dataset.kind = kind;
  tag.onclick = () => putOn(kind);
  tags[kind] = tag;
  $("tags").append(tag);
}

function draw() {
  settle();
  for (const kind of NAMES) {
    const left = waiting(kind);
    tags[kind].disabled = !left;
    const state = left ? `${left} left` : now.goods[kind] ? "all on" : "none";
    tags[kind].innerHTML = `<b>${KINDS[kind].label}</b> <i>${state}</i>`;
    tags[kind].setAttribute(
      "aria-label",
      `${KINDS[kind].label} ${KINDS[kind].use}, ${state}. Press to put one on board.`,
    );
  }
  $("aboard").replaceChildren(
    ...now.load.map((piece) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute(
        "aria-label",
        `${KINDS[piece.kind].one}, on board. Press to put it back on the quay.`,
      );
      button.onclick = () => takeOff(piece);
      aboard.set(button, piece);
      return button;
    }),
  );
  const behind = NAMES.some(waiting);
  $("how").textContent = !behind
    ? "Everything fits. In the game you wouldn’t be asked, and she’d simply sail."
    : now.nth < now.boats
      ? "What’s left on the quay goes on your second boat. Drag goods on and off, or drop one on another to swap them."
      : "She can’t carry it all. Drag goods on and off, or drop one on another to swap them. A square stands for weight.";
  $("build").hidden = $("cost").hidden = !behind || now.boats > 1;
  $("sail").disabled = $("sink").disabled = !now.load.length;
  for (const one of ["small", "big"]) {
    $(one).setAttribute("aria-pressed", String(now.size === one));
  }
  $("loading").hidden = !!now.over;
  $("result").hidden = !now.over;
  document.body.classList.toggle("plain", !!now.over);
  layOut();
}

function put(element, [x, y]) {
  x = Math.max(x, element.offsetWidth / 2 + 5);
  element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
}
function layOut() {
  if (now.over) {
    return;
  }
  const slab = $("slab").getBoundingClientRect();
  const beside = slab.width < innerWidth / 2 && innerHeight < 520;
  frame({
    top: beside ? 40 : $("sizes").getBoundingClientRect().bottom + 2,
    bottom: beside ? 4 : innerHeight - slab.top + 4,
    right: beside ? innerWidth - slab.left : 0,
  });
  for (const kind of NAMES) {
    const { tag, middle, columns } = PILES[kind];
    put(
      tags[kind],
      upright()
        ? onScreen((columns[0] + columns.at(-1)) / 2, QUAY, tag)
        : onScreen(-0.75, QUAY + 0.1, middle),
    );
  }
  for (const button of $("aboard").children) {
    const spot = inHold(aboard.get(button));
    put(button, onScreen(spot.x, 0.6, spot.z));
  }
}

// ---- Moving things ----

let grip = null; // what is being dragged

function takeOff(piece) {
  now.load = now.load.filter((other) => other !== piece);
  draw();
}

// Everything else moves up to make room, if there is any.
function putOn(kind) {
  const free = [...spots(kind)].find((piece) => fits(piece, now.load));
  const packed = free ? [...now.load, free] : pack([...now.load.map((piece) => piece.kind), kind]);
  if (packed) {
    now.load = packed;
    draw();
  } else {
    $("how").textContent = "She’s full. Take something off first, or drop it on what it should replace.";
  }
}

const lights = [];
const GOLD = new MeshBasicMaterial({ color: "#ffd65a", transparent: true, opacity: 0.6, depthWrite: false });
const RED = new MeshBasicMaterial({ color: "#c22f14", transparent: true, opacity: 0.5, depthWrite: false });
function lightUp(piece) {
  lights.forEach((light) => (light.visible = false));
  if (!piece) {
    return;
  }
  const good = inside(piece);
  cells(piece).forEach(([x, y], i) => {
    if (HOLDS[now.size][y]?.[x] !== "o") {
      return;
    }
    lights[i] ??= new Mesh(new PlaneGeometry(0.93, 0.93).rotateX(-Math.PI / 2), GOLD);
    place.add(lights[i]);
    lights[i].material = good ? GOLD : RED;
    lights[i].visible = true;
    lights[i].position.set(boat.x - across() / 2 + x + 0.5, 0.04, y + 0.5 - down() / 2);
  });
}

const grips = () => NAMES.flatMap((kind) => things[kind].map((thing) => thing.userData.grip));

canvas.onpointerdown = (event) => {
  if (event.button || now.over || grip) {
    return;
  }
  const found = thingAt(event.clientX, event.clientY, grips())?.userData.thing;
  if (found) {
    const { kind, piece } = found.userData;
    // From a pile, the last one comes off first.
    const pile = things[kind].filter((thing) => !thing.userData.piece);
    pickUp(event, piece ?? { kind, turn: 0, x: -9, y: -9 }, piece ? found : pile.at(-1), !!piece);
  }
};
canvas.onpointermove = (event) => {
  if (!grip && event.pointerType === "mouse" && !now.over) {
    canvas.style.cursor = thingAt(event.clientX, event.clientY, grips()) ? "grab" : "default";
  }
};
for (const kind of NAMES) {
  tags[kind].onpointerdown = (event) => {
    const pile = things[kind].filter((thing) => !thing.userData.piece);
    if (pile.length && !event.button && !grip) {
      pickUp(event, { kind, turn: 0, x: -9, y: -9 }, pile.at(-1), false);
    }
  };
  // A press is handled by pickUp, and this is for the keyboard.
  tags[kind].onclick = (event) => event.detail === 0 && putOn(kind);
}

function pickUp(event, piece, thing, wasAboard) {
  event.preventDefault();
  const start = [event.clientX, event.clientY];
  const lift = event.pointerType === "touch" ? 46 : 0; // so that the finger doesn't cover it
  const others = now.load.filter((other) => other !== piece);
  const pointer = event.pointerId;
  let target = null;
  let ashore = false;
  grip = { thing, at: null, turn: piece.turn };

  const show = (at) => {
    const over = pointAt(at.clientX, at.clientY - lift, 0.35);
    let next;
    // It turns by itself where that makes it fit.
    for (const turn of [piece.turn, piece.turn ? 0 : 1]) {
      const tried = { kind: piece.kind, turn };
      tried.x = Math.round(over.x - boat.x + across() / 2 - wide(tried) / 2);
      tried.y = Math.round(over.z + down() / 2 - high(tried) / 2);
      if (!next || (!inside(next) && inside(tried))) {
        next = tried;
      }
    }
    grip.turn = next.turn;
    grip.at = pointAt(at.clientX, at.clientY - lift, 1.15);
    const { beam, bow, stern } = boatShape(now.size);
    ashore = Math.abs(over.x - boat.x) > beam || over.z < bow || over.z > stern;
    target = inside(next) ? next : null;
    lightUp(ashore ? null : next);
    const swapped = target ? inTheWay(target, others) : [];
    others.forEach((other) => (other.thing.userData.raised = swapped.includes(other)));
  };
  const move = (at) => {
    if (at.pointerId !== pointer) {
      return;
    }
    if (grip.at || Math.hypot(at.clientX - start[0], at.clientY - start[1]) >= 7) {
      canvas.classList.add("holding");
      show(at);
    }
  };
  const end = (at) => {
    if (at.pointerId !== pointer) {
      return;
    }
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", end);
    removeEventListener("pointercancel", end);
    const moved = !!grip.at;
    grip = null;
    canvas.classList.remove("holding");
    lightUp(null);
    others.forEach((other) => (other.thing.userData.raised = false));
    thing.userData.wait = 0;
    if (at.type === "pointercancel") {
      draw();
    } else if (!moved) {
      wasAboard ? takeOff(piece) : putOn(piece.kind);
    } else {
      if (target) {
        const swapped = inTheWay(target, others);
        now.load = [...others.filter((other) => !swapped.includes(other)), { ...target, thing }];
      } else if (ashore) {
        now.load = others;
      }
      draw();
    }
  };
  addEventListener("pointermove", move);
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
}

// ---- How she moves ----

let trip = null; // { how: "in" | "away" | "under", since }
const eased = (part) => {
  const held = Math.min(1, Math.max(0, part));
  return held * held * (3 - 2 * held);
};
const goes = (how) => {
  trip = { how, since: seconds };
};
function moveShip() {
  if (!trip) {
    return;
  }
  const gone = calm ? 99 : seconds - trip.since;
  if (trip.how === "in") {
    const left = 1 - eased(gone / 1.6);
    moveBoat({ x: left * 3, z: left * 22 });
    followBoat(0, 0);
    clearWater(0);
    if (!left) {
      trip = null;
    }
  } else if (trip.how === "away") {
    const out = eased(gone / 3.5);
    moveBoat({ x: out * 3.4, z: -0.42 * gone ** 2, roll: Math.sin(gone * 1.3) * 0.012 });
    boat.all.visible = gone < 14;
  } else {
    const out = eased(gone / 3.6);
    const under = eased((gone - 3) / 3.6);
    const [x, z] = [out * WRECK.x, out * WRECK.z];
    moveBoat({
      x,
      z,
      y: WRECK.y * under,
      roll: under * 0.3 + Math.sin(gone * 2) * 0.02 * (1 - under),
      pitch: under * 0.1,
    });
    // The mast breaks and goes over the bow, and leaves the hold open to look into.
    boat.mast.rotation.x = -1.5 * eased((gone - 3.4) / 1.8) ** 2;
    boat.mast.userData.stays.forEach((stay) => (stay.visible = boat.mast.rotation.x > -0.3));
    const close = diversNear();
    if (upright()) {
      followBoat(x + out * 2.2 - close * 1.3, z + close * 0.8, close * 0.27);
    } else {
      followBoat(x + out * 2.2 + close * 1.4, z, close * 0.13);
    }
    clearWater(under);
  }
}

const waits = [];
const later = (wait, does) => (calm ? does() : waits.push({ at: seconds + wait, does }));
function forward(passed) {
  seconds += passed;
  for (const one of waits.filter(({ at }) => at <= seconds)) {
    waits.splice(waits.indexOf(one), 1);
    one.does();
  }
  moveShip();
  moveThings(passed);
  moveDivers(seconds);
}

// ---- The voyage ----

const NUMBERS = [
  "no",
  "one",
  "two",
  "three",
  "four",
  "five",
  "six",
  "seven",
  "eight",
  "nine",
  "ten",
  "eleven",
  "twelve",
];
const capital = (text) => text[0].toUpperCase() + text.slice(1);
const listOf = (pieces) => {
  const parts = NAMES.map((kind) => [kind, pieces.filter((piece) => piece.kind === kind).length])
    .filter(([, n]) => n)
    .map(([kind, n]) => (n === 1 ? `a ${KINDS[kind].one}` : `${NUMBERS[n] ?? n} ${KINDS[kind].many}`));
  return parts.length > 1 ? parts.slice(0, -1).join(", ") + " and " + parts.at(-1) : (parts[0] ?? "nothing");
};

function say(text, ...choices) {
  $("said").textContent = text;
  $("next").replaceChildren(
    ...choices.map(([label, does, main]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = main ? "main" : "";
      button.textContent = label;
      button.onclick = does;
      return button;
    }),
  );
}

const upTo = (most, least = 0) => least + Math.floor(Math.random() * (most - least + 1));
const leftOver = () => NAMES.some(waiting);
const goOn = () => [
  now.nth < now.boats && leftOver() ? "Load your second boat" : "Next season",
  () => {
    if (now.nth < now.boats && leftOver()) {
      now.nth++;
      now.goods = Object.fromEntries(NAMES.map((kind) => [kind, waiting(kind)]));
    } else {
      now.nth = 1;
      // Stone is too heavy for donkeys, so what was left is still there.
      now.goods = {
        stone: Math.min(5, waiting("stone") + upTo(3)),
        copper: upTo(6, 1),
        linen: upTo(12),
        gold: upTo(5, 1),
      };
    }
    now.over = null;
    clearDivers();
    boat.all.visible = true;
    cast(false);
    boat.mast.rotation.x = 0;
    boat.mast.userData.stays.forEach((stay) => (stay.visible = true));
    goes("in");
    shipIn = seconds + (calm ? 0 : 1.6);
    packHerself();
    draw();
  },
  true,
];

function whatIsLeft() {
  if (now.nth < now.boats && leftOver()) {
    return " Your second boat takes what she couldn’t.";
  }
  const left = NAMES.flatMap((kind) => Array.from({ length: waiting(kind) }, () => ({ kind })));
  const stone = left.filter(({ kind }) => KINDS[kind].waits);
  const rest = left.filter(({ kind }) => !KINDS[kind].waits);
  return (
    (rest.length ? ` Donkeys are taking ${listOf(rest)}, and they need about a season.` : "") +
    (stone.length ? ` ${capital(listOf(stone))} will wait on the quay for the next boat.` : "")
  );
}

function leave(sinks) {
  now.over = { sank: sinks ?? Math.random() < SINKS, dives: 0, up: [], mud: [], drowned: 0 };
  cast(true);
  goes(now.over.sank ? "under" : "away");
  draw();
  say("She’s out on the river.");
  if (!now.over.sank) {
    const told = whatIsLeft();
    later(2.6, () => say(`She got there in a month, with ${listOf(now.load)}.${told}`, goOn()));
    return;
  }
  const spoiled = now.load.filter((piece) => KINDS[piece.kind].spoils);
  now.over.down = now.load.filter((piece) => !KINDS[piece.kind].spoils);
  later(6.4, () => {
    spoiled.forEach((piece) => vanish(piece));
    say(
      "She’s sunk. " +
        (spoiled.length ? `The river has ruined ${listOf(spoiled)}, and nobody will get that back. ` : "") +
        (now.over.down.length
          ? `On the bottom: ${listOf(now.over.down)}.`
          : "There’s nothing on the bottom worth diving for."),
      ...(now.over.down.length
        ? [
            ["Send divers down", dive, true],
            ["Leave it there", finish],
          ]
        : [goOn()]),
    );
  });
}

function vanish(piece) {
  piece.gone = true;
}

const take = (list) => list.splice(Math.floor(Math.random() * list.length), 1)[0];

// Each dive brings up one thing. The rest sinks deeper, and the men get more tired.
function dive() {
  now.over.dives++;
  const found = take(now.over.down);
  now.over.up.push(found);
  let slides = null;
  let drowns = false;
  let text = `They brought up a ${KINDS[found.kind].one}. `;
  if (now.over.down.length && Math.random() < 0.35) {
    const lost = take(now.over.down);
    now.over.mud.push(lost);
    slides = lost;
    text += `A ${KINDS[lost.kind].one} slid down into the mud, and it’s gone. `;
  }
  if (Math.random() < 0.04 + 0.05 * now.over.dives) {
    now.over.drowned++;
    drowns = true;
    text += "One of the divers didn’t come up. ";
  }
  say("The divers are going down.");
  sendDown({
    thing: found.thing,
    drowns,
    lose: () => slides && vanish(slides),
    done: () =>
      now.over.down.length
        ? say(
            `${text}Still down there: ${listOf(now.over.down)}. ${now.over.dives > 2 ? "The men are very tired." : "The men are getting tired."}`,
            ["Send them down again", dive, true],
            ["Call them back", finish],
          )
        : finish(text),
  });
}

function finish(before) {
  sendHome();
  const lost = [...now.over.mud, ...now.over.down];
  const men =
    now.over.drowned === 0
      ? "Every diver came home."
      : `${now.over.drowned === 1 ? "One diver" : capital(NUMBERS[now.over.drowned]) + " divers"} drowned for it.`;
  say(
    (typeof before === "string" ? before : "") +
      (now.over.dives
        ? `You got back ${listOf(now.over.up)}${lost.length ? `, and the river kept ${listOf(lost)}` : ""}. ${men}`
        : `The river keeps ${listOf(lost)}, and nobody else was put in danger.`) +
      whatIsLeft(),
    goOn(),
  );
}

function choose(next) {
  if (now.size === next || now.over) {
    return;
  }
  now.size = next;
  moorBoat();
  packHerself();
  draw();
}

$("small").onclick = () => choose("small");
$("big").onclick = () => choose("big");
$("auto").onclick = () => {
  packHerself();
  draw();
};
$("build").onclick = () => {
  now.boats = 2;
  draw();
};
$("sail").onclick = () => leave();
$("sink").onclick = () => leave(true);

// Keeps the hold as it is when the page is updated.
window.claude?.hot?.snapshot?.(() => ({
  size: now.size,
  goods: now.goods,
  boats: now.boats,
  nth: now.nth,
  load: now.load.map(({ kind, x, y, turn }) => ({ kind, x, y, turn })),
}));
function start(saved) {
  if (saved?.goods) {
    const { size, goods, load, boats = 1, nth = 1 } = saved;
    Object.assign(now, { size, goods, load, boats, nth });
  } else {
    packHerself();
  }
  moorBoat();
  draw();
}

try {
  buildScene(canvas);
  document.fonts.load("17px Caudex").finally(() => {
    start();
    window.claude?.hot?.ready?.((saved) => saved?.goods && start(saved));
    addEventListener("resize", layOut);
    new ResizeObserver(layOut).observe($("slab"));
    let before = 0;
    const tick = (stamp) => {
      forward(Math.min(0.1, (stamp - before) / 1000));
      before = stamp;
      drawScene(seconds, drawDivers);
      requestAnimationFrame(tick);
    };
    if (location.search === "?hold") {
      // For taking pictures of a certain moment: time stands still until it's told to go on.
      window.trial = {
        run(time) {
          for (let i = 0; i < time * 30; i++) {
            forward(1 / 30);
          }
          drawScene(seconds, drawDivers);
        },
      };
      window.trial.run(0.1);
      return;
    }
    requestAnimationFrame(tick);
  });
} catch (error) {
  console.error(error);
  $("loading").innerHTML = "<p>This page needs 3D pictures, and they’re turned off in this browser.</p>";
  document.body.classList.add("plain");
}
