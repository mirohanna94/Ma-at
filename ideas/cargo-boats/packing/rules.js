// How goods fit on the boat, and how she packs herself. Nothing here draws anything.
// Each kind of cargo. The squares it covers stand for its weight, so change w and h to change how heavy it is.
export const KINDS = {
  stone: {
    w: 2,
    h: 3,
    one: "block of stone",
    many: "blocks of stone",
    label: "Stone",
    use: "for your temple",
    waits: 1,
  },
  copper: {
    w: 1,
    h: 2,
    one: "stack of copper",
    many: "stacks of copper",
    label: "Copper",
    use: "for spears",
  },
  linen: {
    w: 1,
    h: 1,
    one: "bale of linen",
    many: "bales of linen",
    label: "Linen",
    use: "for sails",
    spoils: 1,
  },
  gold: { w: 1, h: 1, one: "basket of gold", many: "baskets of gold", label: "Gold", use: "for goldsmiths" },
};
export const NAMES = Object.keys(KINDS);
// The hold, seen from above. x is the mast, and a dot is outside the hull.
export const HOLDS = {
  small: [".ooo.", "ooooo", "ooooo", "ooxoo", "ooooo", "ooooo", ".ooo."],
  big: ["..ooo..", ".ooooo.", "ooooooo", "ooooooo", "oooxooo", "ooooooo", "ooooooo", ".ooooo.", "..ooo.."],
};
export const SINKS = 0.25;

export const now = {
  size: "small",
  goods: { stone: 3, copper: 5, linen: 7, gold: 3 }, // what there is to send this season
  load: [],
  boats: 1, // how many the pharaoh has
  nth: 1, // which of them is being loaded
  over: null, // the voyage, once she has left
};

export const wide = ({ kind, turn }) => (turn ? KINDS[kind].h : KINDS[kind].w);
export const high = ({ kind, turn }) => (turn ? KINDS[kind].w : KINDS[kind].h);
export const weight = (kind) => KINDS[kind].w * KINDS[kind].h;
export const cells = (piece) =>
  Array.from({ length: wide(piece) * high(piece) }, (_, i) => [
    piece.x + (i % wide(piece)),
    piece.y + Math.floor(i / wide(piece)),
  ]);
export const onBoard = (kind) => now.load.filter((piece) => piece.kind === kind).length;
export const waiting = (kind) => now.goods[kind] - onBoard(kind);
const room = () => HOLDS[now.size].join("").replace(/[^o]/g, "").length;

export const inside = (piece) => cells(piece).every(([x, y]) => HOLDS[now.size][y]?.[x] === "o");
export function inTheWay(piece, list) {
  const under = new Set(cells(piece).map(String));
  return list.filter((other) => cells(other).some((cell) => under.has(String(cell))));
}
export const fits = (piece, list) => inside(piece) && !inTheWay(piece, list).length;

export function* spots(kind) {
  for (const turn of KINDS[kind].w === KINDS[kind].h ? [0] : [0, 1]) {
    for (let y = 0; y < HOLDS[now.size].length; y++) {
      for (let x = 0; x < HOLDS[now.size][0].length; x++) {
        const piece = { kind, x, y, turn };
        if (inside(piece)) {
          yield piece;
        }
      }
    }
  }
}

// Finds a place for all of these together, the biggest first, or gives up.
export function pack(kinds) {
  if (kinds.reduce((sum, kind) => sum + weight(kind), 0) > room()) {
    return null;
  }
  const order = [...kinds].sort((a, b) => weight(b) - weight(a) || NAMES.indexOf(a) - NAMES.indexOf(b));
  const places = Object.fromEntries(NAMES.map((kind) => [kind, [...spots(kind)]]));
  let tries = 0;
  const next = (list, from) => {
    if (list.length === order.length) {
      return list;
    }
    const kind = order[list.length];
    // Two of a kind in the other order would be the same load again.
    for (let i = list.at(-1)?.kind === kind ? from : 0; i < places[kind].length && tries < 6000; i++) {
      if (fits(places[kind][i], list)) {
        tries++;
        const done = next([...list, places[kind][i]], i + 1);
        if (done) {
          return done;
        }
      }
    }
    return null;
  };
  return next([], 0);
}

// She packs herself with some of everything, until nothing more goes in.
export function packHerself() {
  const chosen = [];
  const left = { ...now.goods };
  for (let more = true; more;) {
    more = false;
    for (const kind of NAMES) {
      if (left[kind] && pack([...chosen, kind])) {
        chosen.push(kind);
        left[kind]--;
        more = true;
      }
    }
  }
  now.load = pack(chosen);
}
