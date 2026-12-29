// Lets one look of a building or a statue turn slowly into the next, instead of being swapped between two frames.
// The new one comes up inside the old one first, and then the old one thins away over it, so there is never a gap.
import { landHasTurned } from "../movement/season-turn.js";

const USUAL = 3.2;
const fades = new Set();

// Copies of its materials, so that everything else made of the same stuff stays as it is.
function seeThrough(model) {
  const own = [];
  model.traverse((part) => {
    if (part.isMesh) {
      const before = part.material;
      const look = before.clone();
      look.onBeforeCompile = before.onBeforeCompile;
      look.customProgramCacheKey = before.customProgramCacheKey;
      look.transparent = true;
      part.material = look;
      own.push({ part, before, look });
    }
  });
  return own;
}

const setOpacity = (own, opacity) => own.forEach(({ look }) => (look.opacity = opacity));
const share = (value) => {
  const held = Math.min(1, Math.max(0, value));
  return held * held * (3 - 2 * held);
};

function finish(fade) {
  fades.delete(fade);
  fade.parent.remove(fade.old);
  [...fade.goes, ...fade.comes].forEach(({ part, before, look }) => {
    part.material = before;
    look.dispose();
  });
  fade.next.visible = true;
  fade.whenDone?.();
}

// Both have to be in place in `parent` already. While the barge sails home, it waits until the barge has come by.
export function fadeInto(parent, old, next, x, { seconds = USUAL, whenDone } = {}) {
  const fade = {
    parent,
    old,
    next,
    x,
    seconds,
    whenDone,
    age: 0,
    goes: seeThrough(old),
    comes: seeThrough(next),
  };
  fade.goes.forEach(({ part, look }) => {
    part.renderOrder = 2;
    // Where both have the same wall, the old one is seen until it has gone.
    Object.assign(look, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
  });
  setOpacity(fade.comes, 0);
  next.visible = false;
  fades.add(fade);
  return () => fades.has(fade) && finish(fade);
}

export function animateFading(seconds) {
  for (const fade of fades) {
    if (!fade.age && !landHasTurned(fade.x)) {
      continue;
    }
    fade.age += seconds;
    const done = fade.age / fade.seconds;
    fade.next.visible = true;
    setOpacity(fade.comes, share(done / 0.45));
    setOpacity(fade.goes, 1 - share((done - 0.35) / 0.65));
    if (done >= 1) {
      finish(fade);
    }
  }
}
