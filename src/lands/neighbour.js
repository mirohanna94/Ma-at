// What Libya and Canaan have in common: how each stands with Egypt, the yearly trade, a marriage, and what happens once an
// Egyptian holds it for the pharaoh. What is different about each is in libya.js and canaan.js, and Nubia has its own.
import { ENEMIES, rememberWrong } from "../invasion/enemies.js";
import { clamp } from "../lib/maths.js";
import { note } from "../rules/chronicle.js";
import { pick, randInt, random } from "../rules/random.js";
import { rollNature } from "../rules/sliders.js";
import { state } from "../rules/state.js";

const HARVEST = 2;
const [BRAVE, GENTLE, , GENEROUS, OPEN] = [0, 1, 2, 3, 4];
const amount = ([thing, number]) => `${number} ${thing}`;

// `foe` is who they are when they march (invasion/enemies.js). `trade` and `tribute` are { give, get } and what comes each
// year, as [thing, amount]. `upkeep` is the grain your own men there eat. `firstRuler` is a name, if history gives one.
export function makeNeighbour({ id, foe, place, firstRuler, trade, tribute, upkeep, godsUnrest }) {
  const newRuler = (not) => ({
    ...rollNature(),
    n: pick(ENEMIES[foe].names.filter((name) => name !== not)),
    age: randInt(30, 54),
  });

  // Saves made before the lands existed have none.
  function store() {
    state.lands ??= {};
    state.lands[id] ??= {
      tie: randInt(40, 56),
      king: { ...newRuler(), ...(firstRuler ? { n: firstRuler } : {}) },
      deal: 0,
      wed: null,
      under: null,
      seen: -9,
    };
    return state.lands[id];
  }
  const shiftTie = (change) => (store().tie = clamp(store().tie + change, 0, 100));
  const keepsPeace = () =>
    !!store().under || !!store().wed || store().tie >= 60 || (store().quiet || 0) > state.turn;
  const canConquer = () => !store().under && !store().wed;

  function tradePasses(land) {
    const [giveThing, giveAmount] = trade.give;
    const [getThing] = trade.get;
    if (state[giveThing] < giveAmount + (giveThing === "grain" ? 6 : 0)) {
      shiftTie(-6);
      note(`There was no ${giveThing} to spare for ${place} this year, and nothing came back.`, "bad");
      return;
    }
    const got = trade.get[1] + (land.tie >= 65 ? 1 : 0);
    state[giveThing] -= giveAmount;
    state[getThing] = (state[getThing] || 0) + got;
    shiftTie(2);
    note(`As agreed, ${amount(trade.give)} went to ${place}, and ${got} ${getThing} came back.`, "good");
  }

  function unrestPasses(under, land) {
    const { gov } = under;
    under.unrest = clamp(
      under.unrest +
        (gov.tr[GENTLE] - 1.4) * 3 +
        (gov.greed > 0.6 ? 2 : 0) +
        (godsUnrest[land.gods] ?? -1) -
        (gov.own ? 2 : 0) -
        (state.turn - land.seen < 4 ? 3 : 0) +
        random() * 3 -
        1.5,
      0,
      100,
    );
  }

  function tributePasses(under) {
    const { gov } = under;
    const years = Math.floor((state.turn - under.since) / 3);
    const [thing, full] = tribute;
    if (!gov.own && !under.cold && years >= 3 && gov.tr[BRAVE] <= 1 && gov.tr[OPEN] >= 2 && random() < 0.3) {
      under.cold = 1;
    }
    if (under.cold) {
      under.cold++;
      return { sent: 0, kept: 0, thing };
    }
    if (under.storm) {
      under.storm = 0;
      note(
        `A storm broke up the boats from ${place}, and this year’s ${thing} is at the bottom of the sea.`,
        "bad",
      );
      return { sent: 0, kept: 0, thing, storm: 1 };
    }
    const kept = gov.greed > 0.6 ? 2 : gov.tr[GENEROUS] >= 2 && random() < 0.5 ? 1 : 0;
    const sent = Math.max(0, (gov.own ? full - 2 : full) - kept - (under.unrest > 60 ? 1 : 0));
    under.kept = (under.kept || 0) + kept;
    state[thing] = (state[thing] || 0) + sent;
    if (!gov.own) {
      state.grain = Math.max(0, state.grain - upkeep);
    }
    note(
      gov.own
        ? `${gov.n} sent ${sent} ${thing} from ${place}, as he promised.`
        : `${gov.n} sent ${sent} ${thing} from ${place}. The men who hold it for you ate ${upkeep} grain.`,
      "good",
    );
    return { sent, kept, thing };
  }

  function lose(how) {
    const land = store();
    land.under = null;
    land.deal = 0;
    land.gods = null;
    land.king = newRuler(land.king.n);
    land.tie = how === "revolt" ? 14 : 30;
    if (how === "revolt") {
      rememberWrong(foe);
    }
  }

  function rulerDies() {
    const land = store();
    const old = land.king;
    land.king = newRuler(old.n);
    if (land.wed) {
      land.king.tr[BRAVE] = Math.max(land.king.tr[BRAVE], 1);
      shiftTie(8);
    } else {
      land.tie = clamp(land.tie + randInt(-18, 12), 10, 80);
    }
    return old;
  }

  // Once a season. Returns what has to be told: { kind, ...facts }, or nothing.
  function passSeason(firstEnvoyTurn) {
    const land = store();
    const harvest = state.season === HARVEST;
    if (land.under) {
      unrestPasses(land.under, land);
      if (land.under.unrest >= 82) {
        const { gov } = land.under;
        lose("revolt");
        return { kind: "revolt", gov };
      }
      if (!harvest) {
        return null;
      }
      const sent = tributePasses(land.under);
      return land.under.cold === 2 ? { kind: "cold" } : { kind: "report", ...sent };
    }
    if (harvest) {
      if (land.deal) {
        tradePasses(land);
      }
      land.king.age++;
      if (land.king.age > 58 && random() < 0.22) {
        return { kind: "death", old: rulerDies().n };
      }
    }
    land.tie += land.tie < 50 ? 0.4 : land.tie > 60 && !land.deal && !land.wed ? -0.5 : 0;
    if (!land.met && state.turn >= firstEnvoyTurn && !state.childhood) {
      land.met = state.turn;
      return { kind: "envoy" };
    }
    if (!keepsPeace() && land.tie < 32 && land.king.tr[BRAVE] <= 1 && !state.grudge && random() < 0.22) {
      rememberWrong(foe);
      return { kind: "gathering" };
    }
    return null;
  }

  function install(gov, words) {
    const land = store();
    land.under = { gov, since: state.turn, unrest: gov.own ? 12 : 30, kept: 0 };
    land.deal = 0;
    note(words, "good");
  }

  return {
    store,
    shiftTie,
    keepsPeace,
    canConquer,
    lose,
    passSeason,
    install,
    trade,
    tribute,
    upkeep,
    place,
  };
}
