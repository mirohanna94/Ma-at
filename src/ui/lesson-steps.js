// Lets a lesson wait until the player has done something with the real buttons.

let waiting = null;

export function untilPlayer(what) {
  return new Promise((done) => {
    waiting = { what, done };
  });
}

export function stopWaiting() {
  waiting = null;
}

// The buttons call this. Outside a lesson nothing is waiting, and nothing happens.
export function playerDid(what) {
  if (waiting && waiting.what === what) {
    const { done } = waiting;
    waiting = null;
    done();
  }
}
