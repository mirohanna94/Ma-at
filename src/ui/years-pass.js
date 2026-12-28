// Years go by without leaving the map: the river rises and falls, and a few words stand over it. A tap hurries it along.
import { byId, make } from "../lib/dom.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { refreshHud } from "./hud.js";

const SHORTEST = 2.6;
const EACH_WORD = 0.2;
const FADE = 0.45;
const SEASONS = 3;

// `eachYear` is called as every one of the `years` begins.
export function yearsPass({ title, text, years }, eachYear = () => {}) {
  const seconds = window.__fast ? 0.05 : SHORTEST + EACH_WORD * text.split(" ").length;
  const caption = byId("years");
  const words = make("div");
  words.append(make("h2", "", title), make("p", "", text));
  caption.replaceChildren(words);
  caption.hidden = false;
  sound.sfx("pass");
  const began = performance.now();
  const seasonBefore = state.season;
  let begun = 0;
  return new Promise((done) => {
    const finish = () => {
      clearInterval(timer);
      removeEventListener("pointerdown", hurry, true);
      for (; begun < years; begun++) {
        eachYear();
      }
      state.season = seasonBefore;
      refreshHud();
      caption.classList.add("going");
      setTimeout(
        () => {
          caption.hidden = true;
          caption.classList.remove("going");
          done();
        },
        window.__fast ? 5 : FADE * 1000,
      );
    };
    const hurry = (event) => {
      event.preventDefault();
      event.stopPropagation();
      finish();
    };
    // One flood, one planting and one harvest stand for all of the years.
    const timer = setInterval(() => {
      const part = (performance.now() - began) / 1000 / seconds;
      if (part >= 1) {
        finish();
        return;
      }
      const season = (seasonBefore + 1 + Math.floor(part * SEASONS)) % SEASONS;
      const yearsNow = Math.floor(part * years);
      if (season !== state.season || yearsNow > begun) {
        for (; begun < yearsNow; begun++) {
          eachYear();
        }
        state.season = season;
        refreshHud();
      }
    }, 60);
    setTimeout(
      () => !caption.classList.contains("going") && addEventListener("pointerdown", hurry, true),
      350,
    );
  });
}
