// Nubia, the land up the river: how it stands with Egypt, the yearly trade, a marriage between the two houses, and what
// happens once an Egyptian rules it for the pharaoh. The scenes are in nubia-scenes.js.
import { clamp } from "../lib/maths.js";
import { ENEMIES, rememberWrong } from "../invasion/enemies.js";
import { note } from "../rules/chronicle.js";
import { pick, randInt, random } from "../rules/random.js";
import { rollNature } from "../rules/sliders.js";
import { state } from "../rules/state.js";

export const HARVEST = 2;
export const TRADE = { grain: 8, gold: 3 };
export const TRIBUTE = 5;
export const GARRISON_GRAIN = 3;
const [BRAVE, GENTLE, , GENEROUS, OPEN] = [0, 1, 2, 3, 4];

const newKing = (not) => ({
  ...rollNature(),
  n: pick(ENEMIES.kush.names.filter((name) => name !== not)),
  age: randInt(30, 54),
});

// Saves made before the lands existed have none.
export function nubia() {
  state.lands ??= {};
  state.lands.nubia ??= { tie: randInt(42, 58), king: newKing(), deal: 0, wed: null, under: null, seen: -9 };
  return state.lands.nubia;
}

export const shiftTie = (change) => (nubia().tie = clamp(nubia().tie + change, 0, 100));

export const kushIsYours = () => !!nubia().under;
// Their king doesn't march on a land that he trades with gladly, or that his daughter or son lives in.
export const kushKeepsPeace = () => kushIsYours() || !!nubia().wed || nubia().tie >= 60;

// What anybody can see of it from Egypt. A guarded king shows the same face whatever he thinks.
export function standingWords() {
  const land = nubia();
  if (land.under) {
    const { gov } = land.under;
    return gov.own
      ? `${gov.n} rules in Napata, and he has bowed to you.`
      : `${gov.n} of ${gov.from} rules it for you, as King’s Son of Kush.`;
  }
  const shown = land.king.tr[OPEN] >= 2 ? clamp(land.tie, 40, 60) : land.tie;
  const letters =
    shown >= 68
      ? "calls you his brother in his letters"
      : shown >= 45
        ? "writes to you politely, and not often"
        : shown >= 28
          ? "has stopped answering your letters"
          : "has sent your last messenger home without his gifts";
  return `${land.king.n} is king in Napata, and he ${letters}.`;
}

export function otherWords() {
  const land = nubia();
  return [
    ...(land.deal && !land.under
      ? ["Your grain goes up the river every harvest, and their gold comes down."]
      : []),
    ...(land.wed ? [land.wed.words] : []),
  ];
}

export const canConquerNubia = () => !nubia().under && !nubia().wed;

function tradePasses(land) {
  if (state.grain < TRADE.grain + 6) {
    shiftTie(-6);
    note("There was no grain to spare for Kush this year. Their boats went home empty.", "bad");
    return;
  }
  const gold = TRADE.gold + (land.tie >= 65 ? 1 : 0);
  state.grain -= TRADE.grain;
  state.gold += gold;
  shiftTie(2);
  note(`As agreed, ${TRADE.grain} grain went up the river to Kush, and ${gold} gold came back.`, "good");
}

// How restless the land is under its governor. A hard man, a thief and strange priests all make it worse.
function unrestPasses(under, land) {
  const { gov } = under;
  under.unrest = clamp(
    under.unrest +
      (gov.tr[GENTLE] - 1.4) * 3 +
      (gov.greed > 0.6 ? 2 : 0) +
      (land.gods === "torn" ? 2 : land.gods === "ours" ? 1 : -1) -
      (gov.own ? 2 : 0) -
      (state.turn - land.seen < 4 ? 3 : 0) +
      random() * 3 -
      1.5,
    0,
    100,
  );
}

// What comes down the river at harvest, and what stayed in his own storeroom.
function tributePasses(under) {
  const { gov } = under;
  const years = Math.floor((state.turn - under.since) / 3);
  if (!gov.own && !under.cold && years >= 3 && gov.tr[BRAVE] <= 1 && gov.tr[OPEN] >= 2 && random() < 0.3) {
    under.cold = 1;
  }
  if (under.cold) {
    under.cold++;
    return { gold: 0, kept: 0 };
  }
  const kept = gov.greed > 0.6 ? 2 : gov.tr[GENEROUS] >= 2 && random() < 0.5 ? 1 : 0;
  const gold = (gov.own ? 3 : TRIBUTE) - kept - (under.unrest > 60 ? 1 : 0);
  under.kept = (under.kept || 0) + kept;
  state.gold += gold;
  if (!gov.own) {
    state.grain = Math.max(0, state.grain - GARRISON_GRAIN);
  }
  note(
    gov.own
      ? `Napata sent ${gold} gold, as its king promised.`
      : `${gov.n} sent ${gold} gold from Kush. The men who hold it for you ate ${GARRISON_GRAIN} grain.`,
    "good",
  );
  return { gold, kept };
}

export function loseNubia(how) {
  const land = nubia();
  land.under = null;
  land.deal = 0;
  land.gods = null;
  land.king = newKing(land.king.n);
  land.tie = how === "revolt" ? 14 : 30;
  if (how === "revolt") {
    rememberWrong("kush");
  }
}

export function kingDies() {
  const land = nubia();
  const old = land.king;
  land.king = newKing(old.n);
  if (land.wed) {
    // The new king is your child's husband, or your son's wife's brother.
    land.king.tr[BRAVE] = Math.max(land.king.tr[BRAVE], 1);
    shiftTie(8);
  } else {
    land.tie = clamp(land.tie + randInt(-18, 12), 10, 80);
  }
  return old;
}

// Once a season. Returns what has to be told: { kind, ...facts }, or nothing.
export function nubiaPassesSeason() {
  const land = nubia();
  const harvest = state.season === HARVEST;
  if (land.under) {
    unrestPasses(land.under, land);
    if (land.under.unrest >= 82) {
      const { gov } = land.under;
      loseNubia("revolt");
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
      return { kind: "death", old: kingDies().n };
    }
  }
  land.tie += land.tie < 50 ? 0.4 : land.tie > 60 && !land.deal && !land.wed ? -0.5 : 0;
  if (!land.met && state.turn >= 5 && !state.childhood) {
    land.met = state.turn;
    return { kind: "envoy" };
  }
  if (!kushKeepsPeace() && land.tie < 32 && land.king.tr[BRAVE] <= 1 && !state.grudge && random() < 0.22) {
    rememberWrong("kush");
    return { kind: "gathering" };
  }
  return null;
}
