// What a king can do with the buildings of the kings before: restore them, take them over, hack them out or pull
// them down.
import { MONUMENTS } from "../map/sites.js";
import { pullDown, stoneFrom } from "./building.js";
import { note, recordDeed, shiftLoyalty } from "./chronicle.js";
import { oathProgress } from "./king.js";
import { cheerEveryone } from "./moods.js";
import { state } from "./state.js";
import { BUILDINGS } from "../text/places.js";
import { buildingWall, wallFading } from "../text/walls.js";

const CARVE_AGAIN = 5;

// A building is the king's own if they raised it, or if their name is on it now.
export function isForebears(building) {
  return building.r !== state.reign && !(building.cut && building.king === state.king.n);
}

// The more has gone, the more there is to paint. Nothing to pay means nothing needs doing.
export function restoringCost(building) {
  if (building.hacked) {
    return CARVE_AGAIN;
  }
  const fading = wallFading(building, state.reign);
  return fading && fading + 1;
}

export function goldOnWall(building) {
  return MONUMENTS.includes(building.type) ? 2 : 1;
}

// The scribe asks what is to be done with it.
export function askAboutForebear(building) {
  const kind = BUILDINGS[building.type].n;
  const kindInside = kind[0].toLowerCase() + kind.slice(1);
  const cost = restoringCost(building);
  const wall = () => buildingWall(building, state.reign);
  return {
    who: "scribe",
    wall: wall(),
    mood: "calm",
    text: building.hacked
      ? "There was a king here, my king. You can still see the shape of one. What should we do with it?"
      : building.king + " had this carved to last for ever. It’s yours to look after now, my king. Or not.",
    opts: [
      {
        t: building.hacked ? "Carve it again, name and all." : "Restore the paintings.",
        sub: "Costs " + cost + " gold, for the scribes and the paint",
        ok: () => cost > 0 && state.gold >= cost,
        f: () => {
          const wasHacked = building.hacked;
          state.gold -= cost;
          building.hacked = 0;
          building.restored = { k: state.king.n, r: state.reign };
          note("The scribes restored the paintings: " + kindInside + ".", "good");
          shiftLoyalty("family", 4);
          // Once in a reign is enough to be remembered for, however many walls there are.
          if (!state.deeds.some((deed) => deed.k === "restored" && deed.r === state.reign)) {
            recordDeed("restored", 1);
          }
          return {
            mood: "pleased",
            wall: wall(),
            text: wasHacked
              ? "The name was still in the old rolls, my king. " +
                building.king +
                ". The faces are a guess, but they’re a kind guess."
              : "We only painted where there was paint before. It looks the way it did when " +
                building.king +
                " first saw it. Mind your sleeve, it’s still wet.",
          };
        },
      },
      {
        t: "Cut out the name and carve mine.",
        sub: "Everyone who passes will read it",
        ok: () => !building.hacked,
        f: () => {
          const before = building.king;
          building.cut = 1;
          building.king = state.king.n;
          recordDeed("name");
          shiftLoyalty("family", -12);
          cheerEveryone(3);
          if (MONUMENTS.includes(building.type)) {
            oathProgress("build");
          }
          note(kind + " has a new name on it.", "odd");
          return {
            mood: "hurt",
            text:
              "It’s done. The masons cut yours deeper than " +
              before +
              "’s, so that it would be harder to do again. They always do that.",
          };
        },
      },
      {
        t: "Hack out the faces and the name, and scrape off the gold.",
        sub: "Brings " + goldOnWall(building) + " gold",
        ok: () => !building.hacked,
        f: () => {
          state.gold += goldOnWall(building);
          building.hacked = { k: state.king.n, r: state.reign };
          recordDeed("name");
          shiftLoyalty("family", -15);
          if (building.type === "temple") {
            shiftLoyalty("priests", -8);
          }
          note("The faces and the name were hacked off the walls: " + kindInside + ".", "bad");
          return {
            mood: "afraid",
            wall: wall(),
            text: "They started with the eyes, my king, so that nobody could watch them do the rest. If nobody can say the name, there’s nobody there to feed. That’s how the dead die.",
          };
        },
      },
      {
        t: "Pull it down for the stone.",
        sub: "Brings " + stoneFrom(building) + " stone",
        f: () => {
          pullDown(state.built.indexOf(building));
          return {
            mood: "hurt",
            text: building.hacked
              ? "It came down easily. There was nobody left in it to mind."
              : "The blocks with " +
                building.king +
                " on them will go in face down. Somebody will find them one day and wonder what we were thinking.",
          };
        },
      },
      { t: "Leave it as it is.", f: () => null },
    ],
  };
}
