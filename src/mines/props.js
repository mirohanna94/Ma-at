// Timber that keeps a dying mine open. The old miners left pillars of good rock standing to hold the roof up. When everything else has
// been dug out, props of acacia can take the weight, and then the pillars can be dug as well. Only a woodcutters' guild cuts
// timber that holds, and miners who have learned it in a guild know where to put it. The scenes are in props-scenes.js.
import { guildsOf, isWholeGuild } from "../guilds/guilds.js";
import { state } from "../rules/state.js";
import { isDry, isThin, minesNow } from "./mines.js";

export const PROPS_TAKE = 3; // acacia
const PILLARS = { guild: 0.3, others: 0.15 }; // of all that there ever was in the rock
const A_CREW = 2; // what is dug in a season

const whole = (trade) => guildsOf(trade).some(isWholeGuild);
export const woodcuttersCutProps = () => whole("woodcutters");
export const minersSetProps = () => whole("miners");
const seamNow = (metal) => minesNow().seams[minesNow().at[metal]];
export const isPropped = (id) => !!minesNow().seams[id]?.props;

// Whether the pillars are still there to be dug. A mine is only propped once, and never while it's still rich.
export const couldUseProps = (metal) => {
  const seam = seamNow(metal);
  return !!seam && !isDry(metal) && !seam.props && isThin(seam);
};
export const canBePropped = (metal) => couldUseProps(metal) && woodcuttersCutProps();
export const hasTimber = () => (state.acacia || 0) >= PROPS_TAKE;

export function propUp(metal) {
  const seam = seamNow(metal);
  const more = seam.was * PILLARS[minersSetProps() ? "guild" : "others"];
  state.acacia = Math.round((state.acacia - PROPS_TAKE) * 10) / 10;
  seam.left = Math.round((seam.left + more) * 100) / 100;
  seam.props = state.turn || 1;
  // What the master of the miners said about it isn't true any more. If he lied, he said it about a mine that wasn't dying.
  delete seam.word;
  if (seam.said && !seam.said.lie) {
    seam.said.until += Math.round(more / (seam.pace || A_CREW));
  }
}

// The roof comes down on part of what was left.
export function roofFalls(metal) {
  const seam = seamNow(metal);
  seam.left = Math.round((seam.left / 2) * 100) / 100;
}
