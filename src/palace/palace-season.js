// What changes in the palace at the end of a season. One thing at most, and not every season, so that each is noticed.
import { note } from "../rules/chronicle.js";
import { random } from "../rules/random.js";
import { state } from "../rules/state.js";
import { giftGrows, giftIsOffered, giftsWork } from "./gifts.js";
import { lodgerDoesHarm } from "./harm.js";
import { heirPutsOut, somebodyAsks } from "./lodgers.js";
import { palace, settleRooms } from "./store.js";
import { MADE_WAY, MADE_WAY_WHAT } from "./text.js";

const SETTLING_IN = 2; // seasons at the start of a reign
const BETWEEN = 2;
const OFTEN = 0.55;
const FEW_SCENES = 2; // when there's more going on than this, the house is quiet

export function palacePassesSeason() {
  if (state.childhood || (state.away && state.away.king)) {
    return;
  }
  const madeWay = settleRooms();
  if (madeWay) {
    note(MADE_WAY.replace("{what}", madeWay.n ?? MADE_WAY_WHAT[madeWay.is]), "odd");
    return;
  }
  giftsWork();
  if (state.q.length >= FEW_SCENES || state.turn - state.king.t0 < SETTLING_IN || lodgerDoesHarm()) {
    return;
  }
  const { changed, spoke = 0 } = palace();
  if (state.turn - Math.max(changed, spoke) < BETWEEN || random() > OFTEN) {
    return;
  }
  const might =
    random() < 0.5 ? [giftGrows, giftIsOffered, somebodyAsks] : [giftGrows, somebodyAsks, giftIsOffered];
  if ([heirPutsOut, ...might].some((happens) => happens())) {
    palace().spoke = state.turn;
  }
}
