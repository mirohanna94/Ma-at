// How strong the army is, and calling a battle.
import { clamp } from "../lib/maths.js";
import { queueScene } from "./chronicle.js";
import { weaponsAfterBattle, weaponsHelp } from "./metals.js";
import { state } from "./state.js";
import { stillServes } from "./upkeep.js";
import { godOf } from "./temples.js";
import { handsAt } from "./work.js";

export function armyStrength(men = handsAt("barracks")) {
  return clamp(
    Math.round(
      men * 0.45 +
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

export function callBattle(battle) {
  const strength = battle.me ?? armyStrength();
  const lead = clamp(strength - battle.foe, -2, 2);
  const support = state.cities.reduce(
    (soFar, city, index) => (city.god > (soFar < 0 ? 58 : state.cities[soFar].god) ? index : soFar),
    -1,
  );
  const summary = {
    lead,
    me: strength,
    foe: battle.foe,
    see: !!battle.see,
    redo: (battle.self ? 1 : 0) + (state.tactic ? 1 : 0),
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
  state.tactic = 0;
  const parts = [];
  parts.push(
    strength > battle.foe
      ? "We’re stronger, so we start further up the field."
      : strength < battle.foe
        ? "They’re stronger, so they start ahead of us."
        : "We’re about even.",
  );
  if (summary.see) {
    parts.push("Senu’s man is in their camp. You’ll see their throw before they make it.");
  }
  if (summary.redo) {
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
    text: battle.text + " They’re a " + battle.foe + " and we’re a " + strength + ". " + parts.join(" "),
    cfg: summary,
    done: (won) => {
      if (battle.place !== "the palace") {
        weaponsAfterBattle(won);
      }
      battle.done(won);
    },
  });
}
