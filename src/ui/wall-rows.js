// How the people on the wall of the court are shared out over its rows.

// How many people fit side by side: eight on a computer or a phone on its side, four on a phone held upright.
export function mostInARow(width, height) {
  if (width >= 900 || (height <= 480 && width >= 600)) {
    return 8;
  }
  return width >= 620 ? 5 : 4;
}

// Shares everybody out over at least two rows, as evenly as it goes, so nobody is left in a corner of the wall. When it
// doesn't come out even, the lower rows have one more, because the children are there and they are small.
export function evenRows(everybody, most) {
  const count = Math.max(2, Math.ceil(everybody.length / most));
  const rows = [];
  let from = 0;
  for (let row = 0; row < count; row++) {
    const size = Math.floor((everybody.length + row) / count);
    rows.push(everybody.slice(from, from + size));
    from += size;
  }
  return rows;
}
