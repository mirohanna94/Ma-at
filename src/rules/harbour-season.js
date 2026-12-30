// As a season ends, after everything has been put on the boats. Most seasons nobody comes. Only when gold is about to leave on
// a worn boat does the harbour master come to say so, if they like the pharaoh.
import { queueScene } from "./chronicle.js";
import { harbourMasterPassesSeason, harbourMasterSpeaks } from "./harbour-master.js";
import { goldInDanger } from "./loading.js";
import { state } from "./state.js";
import { goldOnAWornBoat } from "../events/harbour.js";

export function harbourPassSeason() {
  if (!state.fleet) {
    return;
  }
  harbourMasterPassesSeason();
  const boat = goldInDanger();
  if (boat && harbourMasterSpeaks() && !(state.away && state.away.king)) {
    queueScene(goldOnAWornBoat(boat));
  }
}
