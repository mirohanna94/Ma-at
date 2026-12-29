// "Go to war", on the war stone: the commander says where the army could march, or why it can't yet.
import { inWords } from "../text/childhood.js";
import { heldCity, marching } from "../invasion/enemies.js";
import { planRaid, raidIsOut, whoCouldRaid } from "../guilds/border.js";
import { RAID } from "../guilds/border-text.js";
import { state } from "../rules/state.js";
import { planWar } from "../rules/war.js";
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
  const raid = raiders && !raidIsOut() ? [{ t: RAID.option, sub: RAID.optionSub, f: () => planRaid(raiders) }] : [];
  if (state.at.barracks < 2 && raid.length) {
    return { ...notNow(FEW_MEN), opts: [...raid, ...notNow("").opts] };
  }
  if (state.at.barracks < 2) {
    return notNow(
      "I’d need two hundred men in the barracks before I could march anywhere, Pharaoh. Carve crews under the barracks on this stone, and ask me again when they’ve learned which end of a spear to hold.",
    );
  }
  return {
    who: "general",
    mood: "pleased",
    text:
      `There are ${inWords(state.at.barracks)} hundred men in the barracks, Pharaoh, and they’d rather march than drill. Kush is the war that I know how to fight. We can go up the river for its gold and come home again, or we can go to stay.` +
      (nubia().wed
        ? " I won’t take Napata itself, though, while your own family lives in the king’s house."
        : nubia().under
          ? " Kush is yours already, so this would be against whoever is robbing your mines."
          : ""),
    opts: [
      { t: "March for the gold of Kush.", sub: "A raid. They will be gone two seasons", f: () => planWar() },
      ...(canConquerNubia()
        ? [
            {
              t: "Take Kush itself, and keep it.",
              sub: "A harder war. If you win, you choose who rules it",
              f: () => {
                state.conquest = "nubia";
                return planWar();
              },
            },
          ]
        : []),
      ...raid,
      { t: "Not this season.", f: () => null },
    ],
  };
}
