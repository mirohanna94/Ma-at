// The scroll of families: pick somebody's face, and see who their relatives are. The faces are the ones they have when they
// speak. People who only stand in between are written as names.
import { carvedFace } from "../art/forty-faces.js";
import { drawFace } from "../art/faces.js";
import {
  ageOf,
  askAbout,
  askingAbout,
  familiesNow,
  hasGap,
  holderKey,
  isCity,
  parentsShown,
  partnerShown,
  personById,
  relativesOf,
  treeAround,
} from "../families/families.js";
import { howRelated, placeOf, relationWord, whoSpeaks, whyTheyFeelSo } from "../families/kinship.js";
import { layOutTree } from "../families/layout.js";
import { SCROLL } from "../families/text.js";
import { fill } from "../guilds/scenes.js";
import { byId, make } from "../lib/dom.js";
import { partnerIs } from "../marriage/store.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CITIES } from "../text/cities.js";
import { refreshHud } from "./hud.js";
import { kingLook, personFor, TITLES } from "./people.js";
import { readyPicture } from "./wall-picture.js";

const WIDE = 104; // pixels for one person
const FACE_TALL = 124;
const NAME_TALL = 56;
const LEVEL = 40; // how far down a face the line to a husband or wife is
const BETWEEN = 44; // between two rows, where the lines go
const COURT = ["priest", "general", "governor", "vizier", "eyes", "doctor", "scribe"];
const ONCE = {
  priest: "once high priest",
  general: "once commander",
  governor: "once governor",
  vizier: "once vizier",
  eyes: "once spymaster",
  doctor: "once doctor",
  scribe: "once scribe",
  queen: "",
};
const FATES = {
  killed: "put to death",
  exile: "sent out of Egypt",
  dismiss: "sent home",
  lost: "gone",
  away: "gone",
  kept: "in the palace",
};

let close;
let pictures = new Map();
let chosen;

const isRoyal = (key) => key === "king" || key === "queen" || key.startsWith("kid") || key.startsWith("kin");
const groupOf = (key) => (isRoyal(key) ? "palace" : isCity(key) ? "cities" : "court");

function speakerFor(key) {
  if (key === "king") {
    return { who: "king", person: { n: state.king.n, f: state.king.f, look: kingLook() } };
  }
  const who = key.startsWith("kid")
    ? "kid" + state.kids.findIndex((child) => "kid" + child.id === key)
    : whoSpeaks(key);
  return { who, person: personFor(who) };
}

function titleOf(key) {
  return key === "king"
    ? "You"
    : isCity(key)
      ? CITIES[+key.slice(4)].n
      : key === "queen"
        ? "Your " + partnerIs()
        : TITLES[key] || speakerFor(key).person.r.split(",")[0];
}

function face(key) {
  const box = make("span", "ground " + groupOf(key));
  const picture = pictures.get(key);
  if (picture) {
    box.append(picture.cloneNode());
  } else {
    box.innerHTML = drawFace(speakerFor(key).person.look, "calm");
  }
  return box;
}

// Every face is fetched before anything is shown, so that none of them comes late.
async function fetchFaces(keys) {
  const found = await Promise.all(
    keys.map(async (key) => {
      const { who, person } = speakerFor(key);
      const file = carvedFace(who, person, "calm");
      return [key, file && (await readyPicture(file))];
    }),
  );
  pictures = new Map(found);
}

function button(className, act) {
  const made = make("button", className);
  made.type = "button";
  made.onclick = act;
  return made;
}

function whoToPick(holders) {
  const line = make("div", "everybody");
  const groups = {
    palace: Object.keys(holders).filter(isRoyal),
    court: COURT.filter((key) => holders[key]),
    cities: Object.keys(holders).filter(isCity),
  };
  for (const [group, keys] of Object.entries(groups)) {
    const part = make("div", "part");
    const row = make("div", "faces");
    row.append(
      ...keys.map((key) => {
        const one = button("one", () => {
          sound.sfx("page");
          show(holders[key]);
        });
        one.dataset.id = holders[key];
        one.append(face(key), make("b", "", personById(holders[key]).n), make("small", "", titleOf(key)));
        return one;
      }),
    );
    part.append(make("h3", "", SCROLL.groups[group]), row);
    line.append(part);
  }
  return line;
}

function underName(id) {
  const person = personById(id);
  const work = ONCE[person.was] || (person.ruled ? "the last pharaoh" : person.work);
  const fate = person.fate ? FATES[person.fate] : person.dead ? "dead" : "";
  // The broken edge says that somebody is dead, so the word is only there when there's nothing else to say.
  return work && fate !== "dead" ? [work, fate].filter(Boolean).join(", ") : work || fate;
}

function card(id) {
  const key = holderKey(id);
  const person = personById(id);
  const box = key ? button("person", () => (sound.sfx("page"), show(id))) : make("div", "person only");
  if (key) {
    box.append(face(key));
  }
  box.append(make("b", "", person.n), make("small", "", key ? titleOf(key) : underName(id)));
  box.classList.toggle("dead", !key && !!person.dead);
  box.classList.toggle("chosen", id === chosen);
  return box;
}

function drawTree(id) {
  const { places, unions, wide, rows } = layOutTree(treeAround(id), parentsShown, partnerShown);
  // A row with only names in it needs less room.
  const talls = Array.from({ length: rows }, (_, row) =>
    Object.keys(places).some((one) => places[one].row === row && holderKey(+one)) ? FACE_TALL : NAME_TALL,
  );
  const top = (row) => talls.slice(0, row).reduce((sum, tall) => sum + tall + BETWEEN, 0);
  const tree = make("div", "tree");
  const tall = top(rows) - BETWEEN;
  tree.style.width = wide * WIDE + "px";
  tree.style.height = tall + "px";
  const x = (one) => places[one].x * WIDE;
  const lines = [];
  const tieAt = (one) =>
    top(places[one].row) + (talls[places[one].row] === FACE_TALL ? LEVEL : NAME_TALL / 2);
  for (const one of Object.keys(places).map(Number)) {
    const partner = partnerShown(one);
    if (partner && places[partner]?.row === places[one].row && x(one) < x(partner)) {
      lines.push(`M${x(one)} ${tieAt(one)}H${x(partner)}`);
    }
  }
  // Two families whose lines cross the same gap keep them at different heights.
  const used = {};
  for (const { parents, children } of unions) {
    const [first] = parents;
    const row = places[first].row;
    const from = parents.reduce((sum, one) => sum + x(one), 0) / parents.length;
    const nth = (used[row] = (used[row] || 0) + 1);
    const bend = top(row + 1) - BETWEEN / 2 + ((nth % 3) - 1) * 9;
    const start = parents.length > 1 ? tieAt(first) : top(row) + talls[row];
    lines.push(`M${from} ${start}V${bend}`);
    children.forEach((child) =>
      lines.push(
        `M${from} ${bend}H${x(child)}V${top(places[child].row) + (holderKey(child) || talls[places[child].row] !== FACE_TALL ? 0 : LEVEL - NAME_TALL / 2)}`,
      ),
    );
  }
  tree.innerHTML = `<svg width="${wide * WIDE}" height="${tall}" aria-hidden="true"><path d="${lines.join("")}"/></svg>`;
  for (const one of Object.keys(places).map(Number)) {
    const box = card(one);
    box.style.left = x(one) - WIDE / 2 + 4 + "px";
    // Names stand level with the faces beside them.
    const lower = !holderKey(one) && talls[places[one].row] === FACE_TALL ? LEVEL - NAME_TALL / 2 : 0;
    box.style.top = top(places[one].row) + lower + "px";
    box.style.width = WIDE - 8 + "px";
    tree.append(box);
  }
  return tree;
}

function whatItSays(id) {
  const person = personById(id);
  const key = holderKey(id);
  const words = make("div", "says");
  const heading = make("h3", "", person.n);
  heading.append(make("small", "", key === "king" ? "You" : titleOf(key) + ", " + ageOf(id)));
  words.append(heading);
  const known = relativesOf(key).filter(({ tie }) => tie.known);
  for (const relative of known) {
    const other = personById(relative.id);
    const line = make("p");
    line.append(
      make(
        "b",
        "",
        `${other.n}, ${placeOf(relative.key)}, is ${person.f ? "her" : "his"} ${relationWord(relative.is, other.f)}. `,
      ),
      `${howRelated(relative.tie)} ${whyTheyFeelSo(relative.tie)}`,
    );
    line.classList.toggle("cold", !!relative.tie.cold);
    words.append(line);
  }
  if (person.taken && key?.startsWith("kid")) {
    const text = SCROLL.taken[person.taken];
    words.append(make("p", "", fill(text, { name: person.n, city: person.town || "another city" })));
  }
  if (hasGap(id)) {
    words.append(make("p", "gap", fill(person.f ? SCROLL.gapHer : SCROLL.gap, { name: person.n })));
    const asking = askingAbout();
    if (asking) {
      const text = asking === id ? SCROLL.finding : SCROLL.busy;
      words.append(make("p", "asking", fill(text, { name: personById(asking).n })));
    } else if (state.gold >= 1) {
      const find = button("find", () => {
        state.gold -= 1;
        askAbout(id);
        sound.sfx("page");
        refreshHud();
        show(id);
      });
      find.append(SCROLL.find, make("small", "", SCROLL.findCost));
      words.append(find);
    }
  } else if (isRoyal(key) && !known.length) {
    words.append(make("p", "", SCROLL.own));
  } else if (!known.length) {
    words.append(make("p", "", fill(SCROLL.nobody, { name: person.n })));
  }
  return words;
}

function show(id) {
  chosen = id;
  const box = byId("families");
  box.querySelectorAll(".one").forEach((one) => one.classList.toggle("chosen", +one.dataset.id === id));
  const view = box.querySelector(".view");
  const tree = drawTree(id);
  view.replaceChildren(tree);
  box.querySelector(".words").replaceChildren(whatItSays(id));
  const mine = tree.querySelector(".chosen");
  view.scrollLeft = mine.offsetLeft + mine.offsetWidth / 2 - view.clientWidth / 2;
  const own = box.querySelector(".one.chosen");
  const line = box.querySelector(".everybody");
  line.scrollLeft = own.offsetLeft + own.offsetWidth / 2 - line.clientWidth / 2;
}

export const familiesAreOpen = () => !byId("families").hidden;

// Opens the scroll, and is done when it's rolled up again.
export async function openFamilies() {
  const families = familiesNow();
  if (!families) {
    return;
  }
  await fetchFaces(Object.keys(families.holders));
  const box = byId("families");
  const inside = make("div", "sheetof");
  const head = make("div", "head");
  const shut = button("lk", () => close());
  shut.append(SCROLL.close);
  head.append(make("h2", "", SCROLL.title), shut);
  const body = make("div", "body");
  body.append(make("div", "view"), make("div", "words"));
  inside.append(head, whoToPick(families.holders), body);
  box.replaceChildren(inside);
  box.hidden = false;
  // It opens at somebody whose family has a place too, so that the first thing you see is what the scroll is for.
  const first = COURT.find((key) => relativesOf(key).some(({ tie }) => tie.known)) || "king";
  show(families.holders[first]);
  shut.focus({ preventScroll: true });
  await new Promise((done) => {
    const escape = (event) => event.key === "Escape" && close();
    close = () => {
      removeEventListener("keydown", escape);
      box.hidden = true;
      sound.sfx("page");
      done();
    };
    addEventListener("keydown", escape);
  });
}
