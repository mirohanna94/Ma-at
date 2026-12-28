// The dialog where people speak and you choose an answer.
import { inUnits } from "../text/amounts.js";
import { drawFace } from "../art/faces.js";
import { addCarving } from "../art/carved-face.js";
import { groundFor, pieceOfStone } from "../art/grounds.js";
import { byId, make } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { refreshHud } from "./hud.js";
import { personFor, say } from "./people.js";
import { meetIn, pageLink } from "./sebayt.js";
import { setBusy } from "./session.js";
import { leaveRoom, readyRoom } from "./palace-room.js";
import { openScroll } from "./scroll.js";
import { readyWall } from "./wall-picture.js";

let speaker;
let closeDialog;
let wallShown;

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
function drawPortrait({ who, mood }, person) {
  const portrait = byId("pic");
  addCarving();
  portrait.innerHTML = drawFace(person.look, mood, { carved: true });
  portrait.dataset.ground = groundFor(who, person.n);
  portrait.style.setProperty("--piece", pieceOfStone(person.n, state.turn));
}

async function fillDialog(scene) {
  if (scene.read) {
    byId("dlg").hidden = true;
    const after = scene.read.done(await openScroll(scene.read));
    refreshHud();
    if (!after || !after.text) {
      closeDialog();
      return;
    }
    scene = { who: scene.who, wall: scene.wall, ...after };
  }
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
  speaker = scene.who;
  showRoom();
  byId("card").classList.toggle("unseen", !!scene.unseen);
  byId("dlg").hidden = false;
  const person = personFor(scene.who) || personFor("vizier");
  drawPortrait(scene, person);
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
  const choices = options.filter((option) => !option.ok || option.ok());
  if (!choices.length) {
    // Every answer costs something that the pharaoh hasn't got, and without a button the game would stop here.
    choices.push({ t: "I have nothing to give.", f: () => null });
  }
  byId("opts").replaceChildren(
    ...choices.map((option) => {
      const button = make("button");
      button.type = "button";
      button.append(scene.kind === "crown" ? option.t : say(option.t));
      if (option.sub) {
        button.append(make("small", "", inUnits(option.sub)));
      }
      button.onclick = () => {
        byId("opts")
          .querySelectorAll("button")
          .forEach((other) => (other.disabled = true));
        sound.sfx("page");
        const answer = option.f();
        refreshHud();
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
          closeDialog();
        }
      };
      return button;
    }),
  );
  pageLink(byId("opts"), meetIn(byId("txt").textContent, scene.who, scene.story));
  byId("card").scrollTop = 0;
  if (["angry", "hurt", "afraid"].includes(scene.mood)) {
    sound.sfx("heavy");
  }
}
