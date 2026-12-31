// What the pharaoh's marriages bring at the end of a season. One thing at most, so that each gets its own scene.
import { vizierAsks, weddingAndBirth } from "./again.js";
import { herReignPassesSeason } from "./her-reign.js";
import { grudgePassesSeason } from "./hurt.js";
import { state } from "../rules/state.js";

export function marriagePassesSeason() {
  if (state.childhood) {
    return;
  }
  weddingAndBirth() || herReignPassesSeason() || grudgePassesSeason() || (!state.king.f && vizierAsks());
}
