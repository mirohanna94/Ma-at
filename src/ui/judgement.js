// The weighing of the heart: the scales and the forty-two gods.
import { byId, make } from "../lib/dom.js";
import { claimsBeforeGods } from "../rules/reign.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { CONFESSIONS } from "../text/oaths.js";
import { meetPage } from "./sebayt.js";
import { readyHall } from "./wall-picture.js";
import { buildScene } from "./weighing-scene.js";

const SCALE_LIMIT = 2.4;

export async function weighHeart(verdict) {
  const hwEl = byId("hw");
  const claims = claimsBeforeGods(verdict);
  let badWeight = Math.max(0, 0.9 - Math.min(2, verdict.good.length * 0.4) * 0.45);
  const goodWeight = Math.min(2, verdict.good.length * 0.4);
  badWeight = 0;
  let scarab = state.scarab;
  meetPage("weighing");
  await readyHall();
  const picture = make("div");
  picture.id = "scene";
  const words = make("div");
  const tip = buildScene(picture, state.king.f);
  hwEl.replaceChildren(picture, words);
  byId("hall").hidden = false;
  const ask = (note, choices) =>
    new Promise((done) => {
      tip(badWeight - goodWeight * 0.5, SCALE_LIMIT);
      words.innerHTML = note;
      const box = make("div");
      box.id = "hopts";
      choices.forEach((item, index) => {
        const button = make("button");
        button.type = "button";
        button.append(item[0]);
        if (item[1]) {
          button.append(make("small", "", item[1]));
        }
        button.onclick = () => done(index);
        box.append(button);
      });
      words.append(box);
    });
  await ask(
    '<div id="claim">My heart, my mother; my heart, my mother. My heart whereby I come into being.</div><div id="mem" style="color:var(--dim)">Forty-two judges are listening, one from every province you ruled. Your heart is on the scale, and a feather is on the other side. Say what you did not do.</div>',
    [["Begin"]],
  );
  for (const claim of claims) {
    const confession = CONFESSIONS[claim.k];
    const when = claim.sin ? "Year " + (claim.sin.y - state.king.start + 1) + ". " + confession.m : "";
    const parts = [["Swear it", ""]];
    parts.push(["Confess", ""]);
    if (scarab && claim.sin) {
      parts.push(["Let the scarab speak", "It works once"]);
    }
    const chosen = await ask(
      '<div id="claim">“' + confession.d + '”</div><div id="mem">' + when + "</div>",
      parts,
    );
    let message;
    if (claim.sin) {
      if (chosen === 2) {
        scarab = 0;
        state.scarab = 0;
        message =
          "The green stone says nothing, and your heart says nothing. Thoth’s pen hangs in the air, and then moves on.";
      } else if (chosen === 1) {
        badWeight += confession.w;
        message = "You say it out loud. The heart sinks a little, and stops.";
        sound.sfx("heavy");
      } else {
        badWeight += confession.w * 2;
        message = "The heart knows. It drops, hard.";
        sound.sfx("gong");
      }
    } else {
      if (chosen === 1) {
        badWeight += 0.15;
        message = "You confess to something you never did. Thoth stops writing and looks at you for a while.";
      } else {
        message = "It’s true. The scale doesn’t move.";
      }
    }
    await ask('<div id="claim">' + message + '</div><div id="mem"></div>', [["Go on"]]);
  }
  const tilt = badWeight - goodWeight;
  const pure = tilt <= SCALE_LIMIT;
  badWeight = tilt + goodWeight * 0.5;
  sound.sfx(pure ? "good" : "bad");
  await ask(
    '<div id="claim">' +
      (pure
        ? "The heart rises. The feather is heavier. Anubis lets go of the cord, and somebody opens a door behind him."
        : "It does not come back up. Ammit has been sitting there the whole time, watching you. She stands.") +
      '</div><div id="mem" style="color:var(--dim)">' +
      (goodWeight > 0.3 ? "What you gave away was counted too." : "") +
      "</div>",
    [[pure ? "Go in" : "Close your eyes"]],
  );
  byId("hall").hidden = true;
  return [tilt, pure];
}
