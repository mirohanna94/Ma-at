// What a birth has to do with the night at Hathor's house in Edfu (src/events/hathor.js), if the pharaoh went there.
import { queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { comeBackLater } from "./later.js";
import { heShe, HeShe, himHer } from "./pronouns.js";
import { state } from "./state.js";
import { BABY, DID_YOU_SEND_IT } from "../text/hathor.js";

const words = (child) => child && { n: child.n, he: heShe(child), him: himHer(child), He: HeShe(child) };

// The words for showing the baby to the pharaoh, or nothing if this child has nothing to do with Edfu.
export function bornAfterEdfu(baby) {
  const trip = state.king.edfu;
  if (!trip || !trip.child || trip.born) {
    return "";
  }
  trip.born = baby.id;
  comeBackLater("edfu-born", [2, 4]);
  return BABY({ baby: words(baby), lost: words(state.kids.find((child) => child.id === trip.lost)) });
}

// A child was lost, and a statue was promised.
export function askWhetherItWasSent() {
  const trip = state.king.edfu;
  if (!trip || trip.gift !== "statue" || trip.sent) {
    return;
  }
  const text = DID_YOU_SEND_IT;
  queueScene({
    who: "queen",
    mood: "hurt",
    text: text.text,
    opts: [
      { t: text.no, f: () => ({ mood: "hurt", text: text.noHeard }) },
      {
        t: text.yes,
        unlike: "very open",
        sub: text.sub,
        f: () => {
          recordDeed("lie");
          shiftLoyalty("family", 2);
          comeBackLater("edfu-lie", [2, 4]);
          return { mood: "calm", text: text.yesHeard };
        },
      },
    ],
  });
}
