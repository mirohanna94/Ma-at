// Somebody who stands beside the player and talks, in the panel at the bottom, while Egypt stays in view. The player can
// answer, or do what the panel asks for with the buttons under it.
import { drawFace } from "../art/faces.js";
import { byId, make } from "../lib/dom.js";
import { withQuestions } from "../rules/questions.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { refreshHud } from "./hud.js";
import { personFor, say } from "./people.js";

let answered = null; // what to do once the last answer has been given

export const isTalking = () => !!answered;

// Waits for an answer. A scene is written like any other: { who, mood, text, asks, opts }.
export function talkBeside(scene) {
  return new Promise((done) => {
    answered = done;
    speak(withQuestions(scene));
  });
}

// Only talks, while the player does something else. Questions can still be asked.
export function standBeside(scene) {
  answered = null;
  speak(withQuestions({ opts: [], ...scene }));
}

export function stepAway() {
  answered = null;
  state.childhood.talking = false;
  refreshHud();
}

function speak({ who, mood, text, opts }) {
  const person = personFor(who);
  byId("beface").innerHTML = drawFace(person.look, mood || "calm");
  byId("bename").textContent = person.n;
  byId("bename").append(make("small", "", person.r));
  const words = make("p", "", say(text));
  words.id = "besays";
  byId("besays").replaceWith(words); // a new one, so that it fades in again
  byId("beopts").replaceChildren(
    ...opts.map((option) => {
      const button = make("button", "", say(option.t));
      button.type = "button";
      button.onclick = () => {
        sound.sfx("page");
        const next = option.f();
        if (next?.text) {
          speak({ who, ...next });
          return;
        }
        const done = answered;
        answered = null;
        done?.();
      };
      return button;
    }),
  );
  state.childhood.talking = true;
  refreshHud();
}
