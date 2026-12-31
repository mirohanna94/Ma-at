// How big the wake is behind a boat of this size at this speed.
const SLOWEST = 0.06; // nobody sees a wake behind her below this speed
const FULL_SPEED = 0.35;

const clamp = (value) => Math.min(1, Math.max(0, value));
export const eased = (value) => clamp(value) ** 2 * (3 - 2 * clamp(value));

/** From 0 when she lies still to 1 at full speed. */
export const strength = (speed) => eased((speed - SLOWEST) / (FULL_SPEED - SLOWEST));
/** `long` is half as long as the boat. */
export const wakeLength = (long, speed) => long * (4.5 + 3.5 * Math.sqrt(long)) * strength(speed);
