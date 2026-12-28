// People from the towns that came up by themselves, at court. The pharaoh can't go to them, so they come here: to ask what
// they should build, or for something they need. What they build only changes the map. Giving them what they need makes
// them cheer, and the common people everywhere think better of the pharaoh. Saying no costs nothing.
import { note, queueScene } from "../rules/chronicle.js";
import { doDeed } from "../rules/feelings.js";
import { comeBackLater, newGuest, onLater } from "../rules/later.js";
import { pick, random } from "../rules/random.js";
import { livingSettlements, settlements } from "../rules/settlements.js";
import { state } from "../rules/state.js";
import { crocodileCanCome, crocodileComes } from "./sacred-crocodile.js";
import { CHEERING, SETTLEMENT_VISITS, SETTLEMENTS } from "../text/settlements.js";

const SEASONS_BETWEEN = 3;
const BIG_ENOUGH = 5; // houses before a town has anybody to send
const CHANCE = 0.6;
const CHEER = 6;
const GOOD_HARVEST = 50;

const CONDITIONS = {
  goodYear: () => state.lastYield >= GOOD_HARVEST && !state.hungryYear,
};

const named = (text, town) => text.replaceAll("{town}", SETTLEMENTS[town].n);

const canCome = (key, town) => {
  const visit = SETTLEMENT_VISITS[key];
  const { heard = [], built } = settlements()[town];
  return (
    (!visit.town || visit.town === town) &&
    (!visit.when || CONDITIONS[visit.when]()) &&
    !heard.includes(key) &&
    !(built && visit.opts?.some((option) => option.built))
  );
};

// Somebody else has already told this story in another town, so it only comes again when nothing new is left.
const toldBefore = (key) => Object.values(settlements()).some(({ heard = [] }) => heard.includes(key));

export function chooseVisit() {
  const possible = livingSettlements()
    .filter((town) => settlements()[town].size >= BIG_ENOUGH)
    .flatMap((town) =>
      Object.keys(SETTLEMENT_VISITS)
        .filter((key) => canCome(key, town))
        .map((key) => ({ key, town })),
    );
  const fresh = possible.filter(({ key }) => !toldBefore(key));
  return possible.length ? pick(fresh.length ? fresh : possible) : null;
}

export function settlementVisit(key, town) {
  const visit = SETTLEMENT_VISITS[key];
  const place = settlements()[town];
  const guest = newGuest("From " + SETTLEMENTS[town].n, visit.from);
  (place.heard ??= []).push(key);
  const says = (text, mood) => ({ who: guest, mood, text: named(text, town) });
  const hearAgain = (answer) => comeBackLater("settlement-again", [4, 9], { guest, town, key, answer });
  const { give, yes, no, deed } = visit;
  const opts = give
    ? [
        {
          t: yes.t,
          sub:
            "Costs " +
            Object.keys(give)
              .map((goods) => give[goods] + " " + goods)
              .join(" and "),
          ok: () => Object.keys(give).every((goods) => state[goods] >= give[goods]),
          f: () => {
            for (const goods in give) {
              state[goods] -= give[goods];
            }
            place.cheer = state.turn;
            doDeed(named(deed, town), {}, { to: { folk: CHEER } });
            note(named(CHEERING, town), "good");
            hearAgain(0);
            return says(yes.text, "pleased");
          },
        },
        { t: "I can’t spare it.", f: () => says(no, "hurt") },
      ]
    : visit.opts.map((option, index) => ({
        t: option.t,
        f: () => {
          if (option.built) {
            place.built = option.built;
          }
          hearAgain(index);
          return says(option.text, "pleased");
        },
      }));
  return {
    ...says(visit.text, "calm"),
    asks: visit.asks.map((ask) => ({ t: ask.t, mood: "calm", text: named(ask.text, town) })),
    opts,
  };
}

onLater({
  "settlement-again": ({ guest, town, key, answer }) => {
    const visit = SETTLEMENT_VISITS[key];
    if (!settlements()[town]?.size) {
      return null;
    }
    return { who: guest, mood: "pleased", text: named((visit.opts?.[answer] ?? visit).later, town) };
  },
});

export function settlementsSendSomebody() {
  const { land } = state;
  if (
    state.q.length > 1 ||
    state.turn - (land.visited ?? -SEASONS_BETWEEN) < SEASONS_BETWEEN ||
    random() > CHANCE
  ) {
    return;
  }
  if (crocodileCanCome()) {
    land.visited = state.turn;
    crocodileComes();
    return;
  }
  const visit = chooseVisit();
  if (visit) {
    land.visited = state.turn;
    queueScene(settlementVisit(visit.key, visit.town));
  }
}
