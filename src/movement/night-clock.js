// When people go home and when they get up. While they are away their work stands still, at the same moment for the whole
// land, so that each of them comes back to exactly what they left. It is the trick that raid-clock.js uses too.

const BEDTIME = 0.65; // of a day (src/art/hours.js), just after the sun has set
const UP_AGAIN = 0.905;
/** The furthest that anybody walks, in seconds. Whoever is further from a house sleeps by a fire. */
export const WALKS = 13;
export const PUTS_DOWN = 0.75; // until what they hold is on the ground
export const STRAIGHTENS = 0.45;
export const LEAVES_WITHIN = 3;
const READY = 0.4; // between the last of them coming back and going on
export const COMES_BACK = WALKS + PUTS_DOWN + STRAIGHTENS + LEAVES_WITHIN;

/** `bed` is how many seconds ago they stopped working, and `up` how many seconds ago they got up, or -1. */
export const night = { is: false, bed: 0, up: -1, slept: 0 };

export const isNightAt = (at) => at >= BEDTIME && at < UP_AGAIN;

/** Lets time pass. `at` is the hour of the day. While `isBusy`, such as in a raid, nobody goes to bed and nobody gets up. */
export function passNight(seconds, at, isBusy = false) {
  if (!night.is) {
    if (isBusy || !isNightAt(at)) {
      return;
    }
    Object.assign(night, { is: true, bed: 0, up: -1 });
  }
  night.slept += seconds;
  if (night.up < 0 && (isBusy || isNightAt(at))) {
    night.bed += seconds;
    return;
  }
  night.up = Math.max(0, night.up) + seconds;
  if (night.up > COMES_BACK + READY) {
    Object.assign(night, { is: false, bed: 0, up: -1 });
  }
}

/** How far ropes have been let down for the night: 0 while they pull, and 1 on the ground. */
export const ropesDown = () =>
  !night.is
    ? 0
    : night.up < 0
      ? Math.min(1, night.bed / 1.5)
      : within((COMES_BACK + READY - night.up) / 1.5, 1);

/** Whoever has something half lifted when it gets dark puts it back, or puts it down. `half` is where it lies still, and this
 * gives how far they are now, for a movement that is `since` seconds old. */
export function settles(movement, half, lifts, seconds) {
  if (night.is && night.up < 0) {
    if (lifts) {
      movement.since = Math.min(movement.since, Math.max(half - 0.01, movement.since - seconds));
    } else {
      movement.since = Math.max(movement.since, Math.min(half, movement.since + seconds));
    }
  }
}

const within = (value, most) => Math.max(0, Math.min(most, value));

/**
 * How far somebody has come who lives `walk` seconds away. `luck`, from 0 to 1, is when they leave. `bent` goes from 0 to 1 as
 * they put down what they hold, `straight` as they get up again, `walked` is in seconds, and `back` says which way they go.
 */
export function wayHome(walk, luck, { bed, up } = night) {
  const leaves = luck * LEAVES_WITHIN;
  const busy = PUTS_DOWN + STRAIGHTENS;
  let done = within(bed - leaves, busy + walk);
  const back = up >= 0;
  if (back) {
    // They get up so that they are all back at their work at about the same time.
    const starts = COMES_BACK - luck * LEAVES_WITHIN * 0.6 - done;
    done -= within(up - starts, done);
  }
  return {
    back,
    bent: within(done / PUTS_DOWN, 1),
    straight: within((done - PUTS_DOWN) / STRAIGHTENS, 1),
    walked: Math.max(0, done - busy),
    isThere: walk > 0 && done >= busy + walk,
    since: Math.max(0, bed - leaves - busy - walk),
  };
}
