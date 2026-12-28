// The cargo boats' part of the workers' wall: where each one is, what the donkeys carry instead, and building another.
import { byId, make } from "../lib/dom.js";
import {
  boatOf,
  boatsKnown,
  buildBoat,
  canBuild,
  fleet,
  freeBoats,
  goalName,
  TO_BUILD,
} from "../rules/boats.js";
import { loadsOnTheRiver } from "../rules/metals.js";
import { state } from "../rules/state.js";
import { sound } from "../sound/music.js";
import { amountOf, unitOf } from "../text/amounts.js";
import { BAND } from "../text/boats.js";
import { WHEN } from "../text/metals.js";
import { saveGame } from "./saves.js";

const fill = (text, facts) => text.replace(/\{(\w+)\}/g, (whole, name) => facts[name]);
const things = (thing, amount) =>
  (amount ? `${amountOf(thing, amount)} ${unitOf(thing)}` : "no") + ` of ${thing}`;
const wood = (stock) => ({
  cedar: things("cedar", stock.cedar || 0).replace("no of", "no"),
  linen: things("linen", stock.linen || 0).replace("no of", "no"),
});

export function showBoats() {
  const band = byId("boats");
  // Nobody needs to think about boats before something has been carried.
  band.hidden = !!state.childhood || !boatsKnown();
  if (band.hidden) {
    return;
  }
  const words = make("p");
  words.append(make("b", "", BAND.title), ". ", BAND.about);
  const loads = loadsOnTheRiver();
  const about = (load) => ({
    things: things(load.metal, load.n),
    city: goalName(load.to),
    when: WHEN[load.months],
  });
  const lines = [
    ...loads.filter(boatOf).map((load) => fill(BAND.sailing, { ...about(load), boat: boatOf(load).n })),
    ...freeBoats().map((boat) => fill(BAND.waiting, { boat: boat.n })),
    ...(fleet().boats.length ? [] : [BAND.none]),
    ...loads.filter(({ by }) => by === "donkey").map((load) => fill(BAND.donkeys, about(load))),
    ...(fleet().building ? [BAND.building] : []),
  ].map((text) => make("small", "", text));
  band.replaceChildren(words, ...lines);
  if (!fleet().building) {
    const button = make("button", "", BAND.build);
    button.type = "button";
    button.disabled = !canBuild();
    button.append(make("small", "", fill(BAND.needs, wood(TO_BUILD))));
    button.onclick = () => {
      buildBoat();
      sound.sfx("drop");
      saveGame();
      showBoats();
    };
    band.append(button, make("small", "", `${fill(BAND.have, wood(state))} ${canBuild() ? "" : BAND.where}`));
  }
}
