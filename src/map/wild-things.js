// Every palm and rock that has always been there, for whoever has to walk or build round them. src/art/plants.js fills it.
export const wildThings = [];

export function remember(kind, spots) {
  wildThings.push(...spots.map(([x, , z, size]) => ({ kind, x, z, size })));
  return spots;
}
