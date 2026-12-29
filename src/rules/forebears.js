// What a king can do with the buildings of the kings before: look after them, carve over them, or loot them.
import { MONUMENTS } from "../map/sites.js";
import { goldFrom, goldOnWall, pullDown, stoneFrom } from "./building.js";
import { note, recordDeed } from "./chronicle.js";
import { oathProgress } from "./king.js";
import { forebearDefaced, forebearRestored } from "./legacy.js";
import { state } from "./state.js";
import { BUILDINGS } from "../text/places.js";
import { buildingWall, wallFading } from "../text/walls.js";

const CARVE_AGAIN = 5;
const CARVE_OVER = 3;

// A building is the king's own if they raised it, or if their name is on it now.
export function isForebears(building) {
  return building.r !== state.reign && !(building.cut && building.king === state.king.n);
}

// The more has gone, the more there is to paint. Nothing to pay means nothing needs doing.
export function restoringCost(building) {
  if (building.hacked || building.bare) {
    return CARVE_AGAIN;
  }
  const fading = wallFading(building, state.reign);
  return fading && fading + 1;
}

// The scribe asks what is to be done with it.
export function askAboutForebear(building) {
  const kind = BUILDINGS[building.type].n;
  const kindInside = kind[0].toLowerCase() + kind.slice(1);
  const cost = restoringCost(building);
  const before = building.king;
  const temple = building.type === "temple";
  const wall = () => (building.bare ? undefined : buildingWall(building, state.reign));
  return {
    who: "scribe",
    wall: wall(),
    mood: "calm",
    text: building.hacked
      ? "There was somebody here, Pharaoh. You can still see the shape of them. What should we do with it?"
      : building.bare
        ? building.king +
          " built this, Pharaoh, and there was nobody to carve it. People ask me whose it is. What should we do with it?"
        : building.king + " had this carved to last for ever. It’s yours to look after now, Pharaoh. Or not.",
    opts: [
      {
        t: building.hacked
          ? "Carve it again, name and all."
          : building.bare
            ? "Carve it for them, name and all."
            : "Restore the paintings.",
        sub: "Costs " + cost + " gold, for the scribes and the paint",
        ok: () => cost > 0 && state.gold >= cost,
        f: () => {
          const wasHacked = building.hacked;
          const wasBare = building.bare;
          delete building.bare;
          state.gold -= cost;
          building.hacked = 0;
          building.restored = { k: state.king.n, r: state.reign };
          note(
            (wasBare ? "The bare walls were carved at last: " : "The scribes restored the paintings: ") +
              kindInside +
              ".",
            "good",
          );
          forebearRestored(before);
          // Once in a reign is enough to be remembered for, however many walls there are.
          if (!state.deeds.some((deed) => deed.k === "restored" && deed.r === state.reign)) {
            recordDeed("restored", 1);
          }
          return {
            mood: "pleased",
            wall: wall(),
            text: wasHacked
              ? "The name was still in the old rolls, Pharaoh. " +
                building.king +
                ". The faces are a guess, but they’re a kind guess."
              : wasBare
                ? "It has a name now, Pharaoh, and it isn’t yours. The carvers asked me twice whether I’d read the order properly."
                : "We only painted where there was paint before. It looks the way it did when " +
                  building.king +
                  " first saw it. Mind your sleeve, it’s still wet.",
          };
        },
      },
      {
        t: "Plaster over it, and carve me there instead.",
        sub: "Costs " + CARVE_OVER + " gold. Everyone who passes will read your name",
        ok: () => state.gold >= CARVE_OVER,
        f: () => {
          state.gold -= CARVE_OVER;
          building.cut = 1;
          delete building.bare;
          building.king = state.king.n;
          building.hacked = 0;
          building.over = { k: state.king.n, r: state.reign };
          recordDeed("name");
          if (MONUMENTS.includes(building.type)) {
            oathProgress("build");
          }
          note(kind + " has a new pharaoh on its walls.", "odd");
          forebearDefaced(before, "legacy", { temple, did: "You carved yourself over " + before });
          return {
            mood: "calm",
            wall: wall(),
            text:
              "It’s a good likeness, Pharaoh. They filled the old lines with plaster. In the evening, when the light comes in sideways, you can still see " +
              before +
              " underneath.",
          };
        },
      },
      {
        t: "Scrape the gold off the walls, faces and all.",
        sub: "Brings " + goldOnWall(building) + " gold",
        ok: () => !building.hacked && !building.bare,
        f: () => {
          state.gold += goldOnWall(building);
          building.hacked = { k: state.king.n, r: state.reign };
          recordDeed("name");
          note("The faces and the gold were broken off the walls: " + kindInside + ".", "bad");
          forebearDefaced(before, "loot", {
            temple,
            did: "You had " + before + " broken off the walls for the gold",
          });
          return {
            mood: "afraid",
            wall: wall(),
            text: "They started with the eyes, Pharaoh, so that nobody could watch them do the rest. If nobody can say the name, there’s nobody there to feed. That’s how the dead die.",
          };
        },
      },
      {
        t: "Pull it all down for what it’s made of.",
        sub: "Brings " + stoneFrom(building) + " stone and " + goldFrom(building) + " gold",
        f: () => {
          pullDown(state.built.indexOf(building));
          forebearDefaced(before, "loot", { temple, did: "You pulled down what " + before + " built" });
          return {
            mood: "hurt",
            text: building.hacked
              ? "It came down easily. There was nobody left in it to mind."
              : "The blocks with " +
                before +
                " on them will go in face down. Somebody will find them one day and wonder what we were thinking.",
          };
        },
      },
      { t: "Leave it as it is.", f: () => null },
    ],
  };
}
