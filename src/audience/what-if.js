// Trying something out and taking it back. Everything in the game is put back just as it was, in the same objects, because
// the people waiting to speak hold on to those.

export function remember(...roots) {
  const kept = new Map();
  const left = [...roots];
  while (left.length) {
    const thing = left.pop();
    if (!thing || typeof thing !== "object" || kept.has(thing)) {
      continue;
    }
    kept.set(thing, Array.isArray(thing) ? thing.slice() : { ...thing });
    left.push(...Object.values(thing));
  }
  return function putBack() {
    for (const [thing, before] of kept) {
      if (Array.isArray(thing)) {
        thing.length = before.length;
        before.forEach((item, index) => (thing[index] = item));
        continue;
      }
      for (const key of Object.keys(thing)) {
        if (!(key in before)) {
          delete thing[key];
        }
      }
      Object.assign(thing, before);
    }
  };
}
