// Which tune plays next: every tune once, in a new order each time round, and never the same one twice running.

export function makePlaylist(tunes, random = Math.random) {
  let waiting = tunes.slice(1);
  let current = tunes[0];
  return {
    get current() {
      return current;
    },
    next() {
      if (!waiting.length) {
        waiting = tunes.filter((tune) => tune !== current);
      }
      [current] = waiting.splice(Math.floor(random() * waiting.length), 1);
      return current;
    },
  };
}
