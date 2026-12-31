// How strong the army is, and calling a battle.
import { companiesAt, mixOf, steadyMen, strengthOfCompanies, THEBES } from "../army/companies.js";
import { characterInBattle } from "../army/character.js";
import { afterTheBattle } from "../army/army-season.js";
import { armyInWords, comparedInWords } from "../army/words.js";
import { commanderHesitates, hesitationIsHeardOf } from "../gods/beliefs.js";
import { clamp } from "../lib/maths.js";
import { queueScene } from "./chronicle.js";
import { weaponsAfterBattle, weaponsHelp } from "./metals.js";
import { state } from "./state.js";
import { stillServes } from "./upkeep.js";
import { godOf } from "./temples.js";
import { handsAt } from "./work.js";

// `list` is the companies that would be there, besides the crews in the barracks.
export function armyStrength(men = handsAt("barracks"), list = companiesAt(THEBES)) {
  return clamp(
    Math.round(
      men * 0.45 +
        strengthOfCompanies(list) +
        state.training * 2.2 +
        (state.know.bow ? 0.6 : 0) +
        weaponsHelp(men) +
        Math.min(
          1.2,
          state.built.filter((building) => building.type === "fort" && stillServes(building)).length * 0.6,
        ) +
        (state.fac.army.L > 66 ? 0.6 : 0) * (state.sick && state.sick.g === "army" ? 0.5 : 1) -
        (state.sick && state.sick.g === "army" ? 0.8 : 0),
    ),
    1,
    5,
  );
}

// Spears and bows together are worth more than either alone.
const MIX = { both: 0.5, noSpears: -0.5, noBows: -0.5 };

// `companies` are those who fight in it, and `defend` is true when they stand in front of their own city. `done` gets whether it was won, and how many of those men died.
export function callBattle(battle) {
  const inPalace = battle.place === "the palace";
  const list = battle.companies ?? (inPalace ? [] : companiesAt(THEBES));
  const strength = battle.me ?? armyStrength();
  const men = characterInBattle(list, battle.defend);
  const lead = clamp(strength - battle.foe + (MIX[mixOf(list)] ?? 0) + men.lead, -2, 2);
  const support = state.cities.reduce(
    (soFar, city, index) => (city.god > (soFar < 0 ? 58 : state.cities[soFar].god) ? index : soFar),
    -1,
  );
  // He says nothing about it, and nothing on screen does either.
  const hesitates =
    !inPalace && !battle.self && (battle.who ?? "general") === "general" && commanderHesitates();
  const summary = {
    lead: hesitates ? Math.max(-2, lead - 1) : lead,
    me: strength,
    foe: battle.foe,
    see: !!battle.see,
    redo: (battle.self ? 1 : 0) + (state.tactic ? 1 : 0) + (steadyMen(list) ? 1 : 0) + men.again,
    safe:
      support >= 0
        ? {
            g: godOf(support).g,
            i: support,
          }
        : null,
    mud: state.season === 0,
    hungry: state.grain < 14,
    self: !!battle.self,
    why: battle.why,
    place: battle.place,
  };
  const senet = state.tactic;
  state.tactic = 0;
  const parts = [];
  parts.push(
    strength > battle.foe
      ? "So we start further up the field."
      : strength < battle.foe
        ? "So they start ahead of us."
        : "So nobody starts ahead.",
  );
  if (armyInWords(list)) {
    parts.push(armyInWords(list));
  }
  if (men.says) {
    parts.push(men.says);
  }
  if (summary.see) {
    parts.push("Senu’s man is in their camp. You’ll see their throw before they make it.");
  }
  if (battle.self || senet) {
    parts.push(
      battle.self
        ? "You’re here yourself, so you can call for one throw again."
        : "Those evenings on the senet board helped. You can call for one throw again.",
    );
  }
  if (summary.safe) {
    parts.push(summary.safe.g + " stands on the field with us. Nobody can push you off that square.");
  }
  if (summary.mud) {
    parts.push("It’s the flood. The middle of the field is mud, and nobody can stop there.");
  }
  if (summary.hungry) {
    parts.push("The men haven’t eaten. We start a step behind.");
    summary.lead -= 0.5;
  }
  queueScene({
    kind: "battle",
    who: battle.who || "general",
    mood: strength < battle.foe ? "afraid" : "calm",
    text: `${battle.text} ${comparedInWords(strength, battle.foe)} ${parts.join(" ")}`,
    cfg: summary,
    done: (won) => {
      if (hesitates) {
        hesitationIsHeardOf(won);
      }
      if (!inPalace) {
        weaponsAfterBattle(won);
      }
      battle.done(won, afterTheBattle(list, won, battle.self ? "you" : "them"));
    },
  });
}
