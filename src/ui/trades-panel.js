// A stone that opens over the court, for what isn't a season's work: the boats that carry goods, and who or what the trades
// make things for. A button beside the orders opens it, once there is something to decide.
import { byId } from "../lib/dom.js";
import { sound } from "../sound/music.js";
import { BOATS_AND_TRADES } from "../text/agendas.js";
import { showBoats } from "./boats-band.js";
import { showChoices } from "./workshop-lines.js";

export function closeTrades() {
  byId("trades").hidden = true;
}

// `redrawStones` is called when a choice changes what the stones say.
export function showTrades(redrawStones) {
  const boats = showBoats();
  const choices = showChoices(() => {
    redrawStones();
    showTrades(redrawStones);
  });
  const name = BOATS_AND_TRADES[boats && choices ? "both" : boats ? "boats" : "choices"];
  byId("trtitle").textContent = byId("tradesb").textContent = name;
  byId("tradesb").hidden = !boats && !choices;
  if (byId("tradesb").hidden) {
    closeTrades();
  }
}

export function setUpTrades() {
  byId("tradesb").onclick = () => {
    sound.sfx("page");
    byId("guilds").hidden = true;
    byId("armies").hidden = true;
    byId("trades").hidden = !byId("trades").hidden;
    byId("trades").scrollTop = 0;
  };
  byId("tradesx").onclick = () => {
    sound.sfx("page");
    closeTrades();
  };
}
