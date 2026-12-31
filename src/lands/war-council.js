// "Go to war", on the war stone: the commander says where the army could march, or why it can't yet.
import { hundredsToMarch } from "../army/companies.js";
import { sizeInWords } from "../army/words.js";
import { armyStrength } from "../rules/battle.js";
import { heldCity, marching } from "../invasion/enemies.js";
import { planRaid, raidIsOut, whoCouldRaid } from "../guilds/border.js";
import { RAID } from "../guilds/border-text.js";
import { state } from "../rules/state.js";
import { planWar } from "../rules/war.js";
import { canConquerCanaan } from "./canaan.js";
import { canConquerLibya } from "./libya.js";
import { canConquerNubia, nubia } from "./nubia.js";

const FEW_MEN =
  "I’d need two hundred men in the barracks before I could march anywhere, Pharaoh. But the spearmen’s guild could be over the border and home again in one season, if all that you want is somebody else’s gold.";

const notNow = (text) => ({
  who: "general",
  mood: "calm",
  text,
  opts: [{ t: "Then not yet.", f: () => null }],
});

export function goToWar() {
  if (state.away) {
    return notNow(
      "The army is already in the field, Pharaoh. I can’t march the same men in two directions, and I wouldn’t if I could.",
    );
  }
  if (marching() || heldCity() >= 0) {
    return notNow(
      "There’s an enemy inside our own country, Pharaoh. Until that’s settled, I won’t take a single man out of it to fight somewhere else.",
    );
  }
  const raiders = whoCouldRaid();
  const raid =
    raiders && !raidIsOut() ? [{ t: RAID.option, sub: RAID.optionSub, f: () => planRaid(raiders) }] : [];
  if (hundredsToMarch() < 2 && raid.length) {
    return { ...notNow(FEW_MEN), opts: [...raid, ...notNow("").opts] };
  }
  if (hundredsToMarch() < 2) {
    return notNow(
      "I’d need two hundred men in the barracks before I could march anywhere, Pharaoh. Carve crews under the barracks on this stone, and ask me again when they’ve learned which end of a spear to hold.",
    );
  }
  return {
    who: "general",
    mood: "pleased",
    text:
      `What we have is ${sizeInWords(armyStrength())}, Pharaoh, and the men would rather march than drill. We can go up the river for the gold of Kush and come home again. Or we can go to stay, there or in the west or along the coast.` +
      (nubia().wed
        ? " I won’t take Napata itself, though, while your own family lives in the king’s house."
        : nubia().under
          ? " Kush is yours already, so this would be against whoever is robbing your mines."
          : ""),
    opts: [
      {
        t: "March for the gold of Kush.",
        unlike: "very timid",
        sub: "A raid. They will be gone two seasons",
        f: () => planWar(),
      },
      ...[
        [canConquerNubia(), "nubia", "Take Kush itself, and keep it."],
        [canConquerLibya(), "libya", "March west, and break the Meshwesh."],
        [canConquerCanaan(), "canaan", "Take Gaza, and the coast behind it."],
      ].flatMap(([can, land, t]) =>
        can
          ? [
              {
                t,
                sub: "A harder war. If you win, you choose who holds it",
                f: () => {
                  state.conquest = land;
                  return planWar();
                },
              },
            ]
          : [],
      ),
      ...raid,
      { t: "Not this season.", f: () => null },
    ],
  };
}
