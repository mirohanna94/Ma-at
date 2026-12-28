// The dialog where people speak and you choose an answer.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { sound } from "../sound/music.js";
import { refreshHud } from "./hud.js";
import { personFor, say } from "./people.js";
import { setBusy } from "./session.js";
import { wallPicture } from "./wall-picture.js";

let speaker;
let closeDialog;
let wallShown;

export function showDialog(scene) {
  setBusy(true);
  byId("info").hidden = true;
  byId("tip").hidden = true;
  byId("dlg").hidden = false;
  return new Promise((done) => {
    closeDialog = done;
    fillDialog(scene);
  });
}

function fillDialog(scene) {
  speaker = scene.who;
  showWall(scene.wall);
  const person = personFor(scene.who) || personFor("vizier");
  byId("pic").innerHTML = drawFace(person.look, scene.mood);
  byId("nm").textContent = person.n;
  byId("nm").append(make("small", "", person.r + (person.nick ? ", “" + person.nick + "”" : "")));
  byId("txt").textContent = scene.kind === "crown" ? scene.text : say(scene.text);
  byId("txt").style.fontStyle = scene.letter ? "italic" : "";
  const options =
    scene.opts && scene.opts.length
      ? scene.opts
      : [
          {
            t: "Go on.",
            f: () => null,
          },
        ];
  byId("opts").replaceChildren(
    ...options
      .filter((option) => !option.ok || option.ok())
      .map((option, index) => {
        const button = make("button");
        button.type = "button";
        button.append(scene.kind === "crown" ? option.t : say(option.t));
        if (option.sub) {
          button.append(make("small", "", option.sub));
        }
        button.onclick = () => {
          sound.sfx("page");
          const answer = option.f();
          refreshHud();
          if (answer && answer.text) {
            fillDialog({
              who: scene.who,
              wall: scene.wall,
              ...answer,
            });
          } else {
            byId("dlg").hidden = true;
            closeDialog();
          }
        };
        return button;
      }),
  );
  byId("card").scrollTop = 0;
  if (["angry", "hurt", "afraid"].includes(scene.mood)) {
    sound.sfx("heavy");
  }
}

// The wall stays up while the talk goes on, and is only drawn again when it changes.
function showWall(name) {
  const old = byId("card").querySelector(".carved");
  if (old && name === wallShown) {
    return;
  }
  old?.remove();
  wallShown = name;
  if (name) {
    byId("in").before(wallPicture(name));
  }
}
