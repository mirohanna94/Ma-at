// Choosing what and where to build, and pulling things down.
import { buildingCost, MONUMENTS, SITE_BY_ID } from "../map/sites.js";
import { note, queueScene, recordDeed, shiftLoyalty } from "./chronicle.js";
import { freeSites } from "./river.js";
import { state } from "./state.js";
import { SHARED } from "../guilds/great-works-text.js";
import { BUILDINGS } from "../text/places.js";

export function askWhatToBuild() {
  const kinds = Object.entries(BUILDINGS).filter(([type]) => freeSites(type).length);
  if (kinds.length) {
    queueScene({
      kind: "build",
      who: "vizier",
      wall: "masons-fresh",
      mood: "calm",
      text: state.built.length
        ? "The builders have finished their beer and they’re looking at me. What’s next, Pharaoh?"
        : "The ropes are cut and the builders are waiting, Pharaoh. What will you build?",
      opts: [
        ...kinds.map(([type, kind]) => {
          const costs = freeSites(type).map((site) => buildingCost(type, site));
          const lowest = Math.min(...costs);
          const highest = Math.max(...costs);
          return {
            t: kind.n + ".",
            sub:
              kind.t +
              " " +
              (lowest === highest ? lowest : lowest + " to " + highest) +
              " stone, depending on where." +
              (MONUMENTS.includes(type) ? " " + SHARED.takes : ""),
            f: () => {
              askWhereToBuild(type);
              return null;
            },
          };
        }),
        {
          t: "Nothing, for a year.",
          f: () => {
            state.rest = state.turn + 3;
            return {
              mood: "pleased",
              text: "They’ll be delighted. Their wives won’t be.",
            };
          },
        },
      ],
    });
  }
}

function askWhereToBuild(type) {
  queueScene({
    kind: "place",
    type,
    who: "vizier",
    text: "Where will it stand?",
    list: freeSites(type).map((site) => ({
      id: site.id,
      cost: buildingCost(type, site) + " stone",
    })),
    pick: (siteId) => {
      state.site = {
        type,
        p: 0,
        c: buildingCost(type, SITE_BY_ID[siteId]),
        at: siteId,
      };
    },
    back: () => {
      askWhatToBuild();
      state.q.unshift(state.q.pop());
    },
  });
  state.q.unshift(state.q.pop());
}

// Under half of the stone comes back.
// A building's gold: some on the walls, and one more that only comes out when it's all in pieces.
export function goldOnWall(building) {
  return building.hacked || building.bare ? 0 : MONUMENTS.includes(building.type) ? 2 : 1;
}

export function goldFrom(building) {
  return goldOnWall(building) + 1;
}

export function stoneFrom(building) {
  return Math.round(buildingCost(building.type, SITE_BY_ID[building.at]) * 0.45);
}

export function pullDown(index) {
  const building = state.built[index];
  if (!building) {
    return 0;
  }
  const stoneBack = stoneFrom(building);
  state.built.splice(index, 1);
  state.stone += stoneBack;
  state.gold += goldFrom(building);
  recordDeed("strip");
  note(BUILDINGS[building.type].n + " was pulled down for its stone and gold.", "bad");
  return stoneBack;
}

// Pulling down what you built yourself only upsets the god's own people.
export function pullDownOwn(index) {
  const isTemple = state.built[index]?.type === "temple";
  pullDown(index);
  if (isTemple) {
    shiftLoyalty("priests", -14);
  }
}
