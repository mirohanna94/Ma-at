// What a guild needs, as people would say it: "20 bolts of linen and weapons for 200 men".
import { inAList } from "../rules/city-crews.js";
import { amountOf, COIL, hundredsOfSacks, unitOf } from "../text/amounts.js";
import { GUILD_STONE } from "./text.js";

function oneThing(thing, amount) {
  if (thing === "weapons") {
    return GUILD_STONE.weapons.replace("{men}", Math.round(amount * 100));
  }
  return thing === "grain"
    ? `${hundredsOfSacks(amount)} ${COIL} of grain`
    : `${amountOf(thing, amount)} ${unitOf(thing)} of ${thing}`;
}

// `needs` is a list of [thing, amount].
export const inWords = (needs) => inAList(needs.map(([thing, amount]) => oneThing(thing, amount)));
