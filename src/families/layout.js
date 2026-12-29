// Works out where everybody stands in a family tree. Couples stand side by side, children under their parents, and those
// who belong together end up near each other. It knows nothing about the screen: 1 is the width of one person.
const GAP = 0.22;
const ROUNDS = 40;

// `people` is [{ id, row }], `parentsOf` and `partnerOf` give ids. Gives back { places: { id: { x, row } }, wide, rows,
// unions: [{ parents, children }] }.
export function layOutTree(people, parentsOf, partnerOf) {
  const rowOf = new Map(people.map(({ id, row }) => [id, row]));
  const units = [];
  const unitOf = new Map();
  for (const { id, row } of people) {
    if (unitOf.has(id)) {
      continue;
    }
    const partner = partnerOf(id);
    const pair = partner && rowOf.get(partner) === row && !unitOf.has(partner) ? [id, partner] : [id];
    const unit = { members: pair, row, x: 0 };
    units.push(unit);
    pair.forEach((member) => unitOf.set(member, unit));
  }
  const unions = [];
  for (const { id } of people) {
    const parents = parentsOf(id).filter((parent) => rowOf.has(parent));
    if (!parents.length) {
      continue;
    }
    const found = unions.find((union) => union.parents.join() === parents.join());
    if (found) {
      found.children.push(id);
    } else {
      unions.push({ parents, children: [id] });
    }
  }
  const at = (id) => {
    const unit = unitOf.get(id);
    return unit.x + (unit.members.length > 1 ? (unit.members[0] === id ? -0.5 : 0.5) : 0);
  };
  const middle = (ids) => ids.reduce((sum, id) => sum + at(id), 0) / ids.length;
  const wishes = (unit) =>
    unit.members.flatMap((member) => {
      const off = at(member) - unit.x;
      return unions.flatMap(({ parents, children }) => [
        ...(children.includes(member) ? [middle(parents) - off] : []),
        ...(parents.includes(member) ? [middle(children) - (middle(parents) - unit.x)] : []),
      ]);
    });
  const rows = [...new Set(units.map((unit) => unit.row))].sort((one, other) => one - other);
  const inRow = (row) => units.filter((unit) => unit.row === row);
  const room = (one, other) => (one.members.length + other.members.length) / 2 + GAP;
  // Puts a row where it would like to be, and pushes neighbours apart by the same amount on both sides.
  const settle = (row) => {
    const line = inRow(row).sort((one, other) => one.x - other.x);
    for (let again = 0; again < 30; again++) {
      for (let index = 1; index < line.length; index++) {
        const short = room(line[index - 1], line[index]) - (line[index].x - line[index - 1].x);
        if (short > 0.001) {
          line[index - 1].x -= short / 2;
          line[index].x += short / 2;
        }
      }
    }
    for (let index = 1; index < line.length; index++) {
      line[index].x = Math.max(line[index].x, line[index - 1].x + room(line[index - 1], line[index]));
    }
  };
  const pull = (row) => {
    for (const unit of inRow(row)) {
      const all = wishes(unit);
      if (all.length) {
        unit.wish = all.reduce((sum, wish) => sum + wish, 0) / all.length;
      }
    }
    for (const unit of inRow(row)) {
      unit.x = unit.wish ?? unit.x;
      delete unit.wish;
    }
    settle(row);
  };
  const turnCouples = () => {
    for (const unit of units.filter(({ members }) => members.length > 1)) {
      const [one, other] = unit.members.map((member) => {
        const union = unions.find(({ children }) => children.includes(member));
        return union ? middle(union.parents) : null;
      });
      if ((one ?? unit.x) > (other ?? unit.x) + 0.01) {
        unit.members.reverse();
      }
    }
  };
  // How long all the lines are together. The shortest of a few tries is the easiest to read.
  const length = () =>
    unions.reduce(
      (sum, { parents, children }) =>
        sum + children.reduce((part, child) => part + Math.abs(at(child) - middle(parents)), 0),
      0,
    );
  let best = null;
  for (const start of [1, -1, 0.37]) {
    rows.forEach((row) =>
      inRow(row).forEach(
        (unit, index) => (unit.x = start === 0.37 ? ((index * 7) % 5) * 1.3 : start * index * 1.5),
      ),
    );
    rows.forEach(settle);
    for (let round = 0; round < ROUNDS; round++) {
      (round % 2 ? rows : [...rows].reverse()).forEach(pull);
      if (round < ROUNDS - 6) {
        turnCouples();
      }
    }
    const now = length();
    if (!best || now < best.length - 0.01) {
      best = {
        length: now,
        places: Object.fromEntries(people.map(({ id, row }) => [id, { x: at(id), row: row - rows[0] }])),
      };
    }
  }
  const { places } = best;
  const left = Math.min(...Object.values(places).map(({ x }) => x));
  Object.values(places).forEach((place) => (place.x += 0.5 - left));
  return {
    places,
    unions,
    rows: rows.at(-1) - rows[0] + 1,
    wide: Math.max(...Object.values(places).map(({ x }) => x)) + 0.5,
  };
}
