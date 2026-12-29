// What people on the map are calling out, written over their heads. A tap closes it, and then that person stays quiet
// for the rest of the season.
import { byId, make } from "../lib/dom.js";
import { screenHeight, screenWidth } from "../movement/camera.js";
import { speakers } from "../movement/jobs/job-tools.js";
import { screenAt } from "../movement/picking.js";
import { voicesNow } from "../rules/map-voices.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { farView } from "./far-view.js";

const MOST = 2;
let bubbles;
let closed = new Set();
let closedIn = null; // the game and the season that they were closed in
let game = null;

function makeBubble() {
  const bubble = make("button", "shouted");
  bubble.type = "button";
  bubble.words = make("span");
  const cross = make("i", "", "×");
  cross.setAttribute("aria-hidden", "true");
  bubble.append(bubble.words, cross);
  bubble.title = "Close";
  bubble.onclick = () => {
    closed.add(bubble.place);
    bubble.hidden = true;
    sound.sfx("page");
  };
  byId("tags").append(bubble);
  return bubble;
}

function place(bubble, { x, z, lift }) {
  const [left, top] = screenAt({ x, y: 0, z }, lift);
  const half = bubble.offsetWidth / 2 + 8;
  const inside = left > -20 && left < screenWidth + 20 && top > 110 && top < screenHeight - 60;
  // On a narrow screen the words stay whole while the speaker is near the edge.
  const middle = Math.min(Math.max(left, half), screenWidth - half);
  bubble.style.transform = `translate(-50%,-100%) translate(${middle}px,${top}px)`;
  bubble.style.visibility = inside ? "" : "hidden";
}

export function positionVoices() {
  bubbles ??= Array.from({ length: MOST }, makeBubble);
  if (!state?.king) {
    return;
  }
  if (game !== state || closedIn !== state.turn) {
    game = state;
    closedIn = state.turn;
    closed = new Set();
  }
  const voices = farView
    ? []
    : voicesNow().filter((voice) => speakers[voice.place] && !closed.has(voice.place));
  bubbles.forEach((bubble, index) => {
    const voice = voices[index];
    bubble.hidden = !voice;
    if (!voice) {
      return;
    }
    bubble.place = voice.place;
    if (bubble.words.textContent !== voice.t) {
      bubble.words.textContent = voice.t;
    }
    place(bubble, speakers[voice.place]);
  });
}
