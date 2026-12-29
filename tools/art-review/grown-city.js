// A city that has had years to build, for the clips that need one.
import { cityModels } from "../../src/art/city-models.js";
import { cityBuildsForItself } from "../../src/rules/city-growth.js";
import { landMemory } from "../../src/rules/land.js";
import { state } from "../../src/rules/state.js";

export function growCity(index, seasons, feelings) {
  const home = landMemory().cities[index];
  const turn = state.turn;
  for (let i = 0; i < seasons; i++) {
    state.turn = turn - seasons + i;
    home.size = home.most = 6 + Math.min(26, i * 0.8);
    cityBuildsForItself(index, home, () => {});
  }
  state.turn = turn;
  if (feelings) {
    Object.assign(state.cities[index], feelings);
    cityBuildsForItself(index, home, () => {});
  }
  state.cities[index].statue = { k: state.king.n, r: 1, cut: 0 };
}

export const frontOf = (index) => () => {
  const { x, z } = cityModels[index];
  return [x, z + 0.9];
};
