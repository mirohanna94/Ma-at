// Whether somebody has noticed the royal barge, and how they turn towards it.
import { riverZ } from "../map/geography.js";

export const WORKERS_NOTICE = 13;
const LOOK_AFTER_IT = 11;

// How far the barge still has to go before it is level with x. Below zero, it has passed.
export function stillToCome(boat, x) {
  return (x - boat.st.x) * boat.st.dir;
}

export function noticesBarge(boat, x, z, from = WORKERS_NOTICE) {
  if (!boat || !boat.moving) {
    return false;
  }
  const ahead = stillToCome(boat, x);
  return ahead < from && ahead > -LOOK_AFTER_IT && Math.abs(z - bargeZ(boat)) < 9;
}

export function bargeZ(boat) {
  return riverZ(boat.st.x) + boat.st.d;
}

export function turnBetween(from, to, amount) {
  const difference = Math.atan2(Math.sin(to - from), Math.cos(to - from));
  return from + difference * amount;
}
