// Repeatable random numbers for placing plants and houses. The order the map is built in decides
// where they land, so adding a scatter() call early on moves everything after it.

let seed = 7;

export function scatter() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
