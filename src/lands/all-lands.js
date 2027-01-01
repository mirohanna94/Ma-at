// The three lands together: who is speaking, what each season brings, and what a war against each is called.
import { canaanIsTaken, canaanPassesSeason, canaanPerson } from "./canaan.js";
import { libyaIsTaken, libyaPassesSeason, libyaPerson } from "./libya.js";
import { landsAskForScrolls } from "../writings/asked-for.js";
import {
  landPerson as nubiaPerson,
  landsPassSeason as nubiaPassesSeason,
  nubiaIsTaken,
} from "./nubia-scenes.js";

export const landPerson = (who) =>
  who.startsWith("landl") ? libyaPerson(who) : who.startsWith("landc") ? canaanPerson(who) : nubiaPerson(who);

export function landsPassSeason() {
  nubiaPassesSeason();
  libyaPassesSeason();
  canaanPassesSeason();
  landsAskForScrolls();
}

const TAKEN = { nubia: nubiaIsTaken, libya: libyaIsTaken, canaan: canaanIsTaken };
export const landIsTaken = (land) => TAKEN[land]();

// What the commander says of a war to keep a land. A raid for gold always goes to Kush.
export const WARS = {
  libya: {
    foe: "libya",
    place: "the western desert",
    council:
      "The camps of the Meshwesh are nine days west of Sais, Pharaoh, and they’ve no walls at all. Their walls are the distance, and the wells that they know and we don’t.",
    marched: "west",
    meet: "Those are their riders on the ridge, Pharaoh, and the dust behind them is everybody else. They don’t stand in lines. They’ll come at us in pieces, from wherever we aren’t looking.",
    runner:
      "A runner has come from the west, Pharaoh. The Meshwesh have turned to fight at the last well, and Yuput has sent him to ask what you want done.",
  },
  canaan: {
    foe: "coast",
    place: "Gaza",
    council:
      "Gaza is ten days along the coast road, Pharaoh, and its walls were built by our own grandfathers, so I know how thick they are. If Gaza opens, every king north of it will write to say that he was always ours.",
    marched: "east along the coast road",
    meet: "That’s Gaza, Pharaoh. They’ve come out in front of their wall, so they don’t trust it, and those chariots on the left were lent by some other king, who’ll want them back unbroken.",
    runner:
      "A runner has come from the coast road, Pharaoh. The kings have drawn up in front of Gaza, and Yuput has sent him to ask what you want done.",
  },
};
