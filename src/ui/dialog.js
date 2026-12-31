// The dialog where people speak and you choose an answer.
import { nameTheHome } from "../palace/name.js";
import { inUnits } from "../text/amounts.js";
import { drawFace } from "../art/faces.js";
import { carvedFace, crownedFace } from "../art/forty-faces.js";
import { crownPicture, isTall, withCrown } from "../art/worn-crowns.js";
import { crownOn } from "../regalia/store.js";
import { addCarving } from "../art/carved-face.js";
import { bandsFor, groundFor, pieceOfStone } from "../art/grounds.js";
import { byId, make } from "../lib/dom.js";
import { openFamilies } from "./family-scroll.js";
import { state } from "../rules/state.js";
import { offered } from "../rules/what-you-would-say.js";
import { sound } from "../sound/music.js";
import { noteChanges, rememberEgypt, showChanges, somethingToSee } from "./center-stage.js";
import { cityIsOpen, cityMakesRoom, goToPlace, leaveCity, openCityView, showInCity } from "./city-view.js";
import { refreshHud } from "./hud.js";
import { personFor, say } from "./people.js";
import { meetIn, pageLink } from "./sebayt.js";
import { setBusy } from "./session.js";
import { leaveRoom, readyRoom } from "./palace-room.js";
import { openScroll } from "./scroll.js";
import { fetchPictures, readyPicture, readyWall } from "./wall-picture.js";

let speaker;
let closeDialog;
let wallShown;
let shown; // the scene that is on the card

export function showDialog(scene) {
  setBusy(true);
  byId("info").hidden = true;
  byId("tip").hidden = true;
  return new Promise((done) => {
    closeDialog = done;
    fillDialog(scene);
  });
}

// What the spy has found out: roughly where each person stands, coldest first.
function drawStanding(found) {
  document.querySelectorAll("#standing").forEach((old) => old.remove());
  if (!found || !found.length) {
    return [];
  }
  const list = make("ul");
  list.id = "standing";
  for (const { who, at, place, old } of found) {
    const person = personFor(who);
    const row = make("li", old ? "old" : "");
    const face = make("span", "head");
    face.innerHTML = drawFace(person.look, "calm");
    const name = make("span", "", person.n);
    name.append(make("small", "", place + (old ? ", last he heard" : "")));
    const line = make("span", "line");
    const smudge = make("i");
    smudge.style.left = at + "%";
    line.append(smudge);
    row.append(face, name, line);
    list.append(row);
  }
  return [list];
}

// The face, carved into its own piece of stone. The piece is a new one each season, and stays put while they talk.
function drawPortrait({ who, mood }, person, picture) {
  const portrait = byId("pic");
  if (picture) {
    const face = picture instanceof HTMLCanvasElement ? picture : picture.cloneNode();
    face.className = "face real";
    face.decoding = "sync"; // drawn together with the words, not a moment later
    portrait.replaceChildren(face);
  } else {
    addCarving();
    portrait.innerHTML = drawFace(person.look, mood, { carved: true });
  }
  portrait.dataset.ground = groundFor(who, person.n);
  portrait.style.setProperty("--piece", pieceOfStone(person.n, state.turn));
  for (const [place, band] of Object.entries(bandsFor(who, person.n))) {
    portrait.toggleAttribute("data-" + place, !!band);
    portrait.style.setProperty("--band" + place, band ? `var(--band-${band})` : "none");
  }
}

async function fillDialog(scene) {
  if (scene.families) {
    byId("dlg").hidden = true;
    await openFamilies();
    leaveCity();
    closeDialog();
    return;
  }
  if (scene.read) {
    byId("dlg").hidden = true;
    const after = scene.read.done(await openScroll(scene.read));
    refreshHud();
    if (!after || !after.text) {
      leaveCity();
      closeDialog();
      return;
    }
    scene = { who: scene.who, wall: scene.wall, room: scene.room, ...after };
  }
  if (scene.city && !cityIsOpen()) {
    byId("dlg").hidden = true;
    // If the graphics card gives up, the same conversation goes on without the city behind it.
    await openCityView(scene.city, () => fillDialog(shown));
  }
  shown = scene;
  const showRoom = await readyRoom(scene.room);
  if (scene.wall !== wallShown) {
    // Nothing on the page changes until the new wall can be drawn with it.
    const picture = scene.wall ? await readyWall(scene.wall) : null;
    byId("card").querySelector(".carved")?.remove();
    if (picture) {
      byId("in").before(picture);
    }
    wallShown = picture ? scene.wall : undefined;
  }
  const person = personFor(scene.who) || personFor("vizier");
  const crown = crownOn(scene.who, person.n);
  const worn = crown?.kind;
  const crowned = worn === "vulture";
  const faceIn = (mood) => (crowned ? crownedFace : carvedFace)(scene.who, person, mood);
  const face = faceIn(scene.mood);
  let picture = face && (await readyPicture(face));
  if (picture && worn && !crowned) {
    picture = withCrown(picture, await readyPicture(crownPicture(crown)), worn, face);
  }
  if (face) {
    fetchPictures(["calm", "pleased", "angry", "afraid", "hurt"].map(faceIn)); // for whatever they feel next
  }
  speaker = scene.who;
  showRoom();
  byId("card").classList.toggle("unseen", !!scene.unseen);
  byId("dlg").hidden = false;
  drawPortrait(scene, person, picture);
  byId("card").classList.toggle("crowned", (crowned || isTall(worn)) && !!picture && !scene.unseen);
  byId("nm").textContent = person.n;
  byId("nm").append(make("small", "", person.r + (person.nick ? ", “" + person.nick + "”" : "")));
  byId("txt").textContent = inUnits(scene.kind === "crown" ? scene.text : say(scene.text));
  byId("txt").style.fontStyle = scene.letter ? "italic" : "";
  byId("txt").after(...drawStanding(scene.standing));
  const options =
    scene.opts && scene.opts.length
      ? scene.opts
      : [
          {
            t: "Go on.",
            f: () => null,
          },
        ];
  const choices = offered(options);
  if (!choices.length) {
    // Every answer costs something that the pharaoh hasn't got, and without a button the game would stop here.
    choices.push({ t: "I have nothing to give.", f: () => null });
  }
  const choose = async (option) => {
    const close = closeDialog;
    byId("opts")
      .querySelectorAll("button")
      .forEach((other) => (other.disabled = true));
    sound.sfx("page");
    goToPlace(option.at);
    const before = rememberEgypt();
    const answer = option.f();
    refreshHud();
    // Whatever the pharaoh has just done to Egypt is watched first. Whoever is speaking can wait.
    noteChanges(before);
    if (somethingToSee() && !scene.room) {
      byId("dlg").hidden = true;
      await showChanges();
    }
    if (answer && answer.text) {
      fillDialog({
        who: scene.who,
        wall: scene.wall,
        room: scene.room,
        ...answer,
      });
    } else {
      byId("dlg").hidden = true;
      leaveRoom();
      leaveCity();
      await showChanges();
      close();
    }
  };
  // In a city that you can see, the places are chosen by the signs on them.
  const onSigns = showInCity(scene.signs, choices, choose);
  byId("opts").replaceChildren(
    ...choices
      .filter((option) => !onSigns.includes(option))
      .map((option) => {
        const button = make("button");
        button.type = "button";
        button.append(scene.kind === "crown" ? option.t : say(option.t));
        if (option.sub) {
          button.append(make("small", "", inUnits(nameTheHome(option.sub))));
        }
        button.onclick = () => choose(option);
        return button;
      }),
  );
  pageLink(byId("opts"), meetIn(byId("txt").textContent, scene.who, scene.story));
  byId("card").scrollTop = 0;
  cityMakesRoom();
  if (["angry", "hurt", "afraid"].includes(scene.mood)) {
    sound.sfx("heavy");
  }
}
