// Everything that can move on somebody in a scene that is placed by hand, and where it is when nobody says anything about it.
/** What moves on somebody. Forward, up and out, in that order, wherever there are three numbers. */
export const PERSON = {
  hip: [0, 0.37, 0],
  bend: 0.05,
  lean: 0, // the back, out
  twist: 0,
  hipTurn: 0,
  nod: 0,
  look: 0,
  front: [0.05, 0.03, -0.045],
  back: [-0.05, 0.03, 0.045],
  // The pole: where the front hand holds it, seen from the middle of the shoulders, which way it points (round to the player, and
  // up), how much of it is in front of the front hand, and how far behind that the other hand is.
  grip: [0.2, -0.1, 0.07],
  pole: [0, 0.1],
  reach: 0.73,
  apart: 0.22,
  // How far each hand has let go, and where it goes instead, seen from the middle of the shoulders.
  frontFree: 0,
  frontHand: [0.04, -0.27, -0.12],
  backFree: 0,
  backHand: [0.02, -0.27, 0.12],
  fist: 0,
  // How much they have a rope, and where each hand is on it: from close by (0) to as far as they reach (1), above it, and beside it.
  rope: 0,
  frontRope: [1, 0, 0],
  backRope: [0, 0, 0],
  root: [0, 0, 0],
  face: 0, // the whole body turns to the player
  fall: 0, // the whole body tips over towards the player, round the feet
  dive: 0, // and forwards
  aim: 0, // how much the pole is held to its target
  eyes: 1, // how much the head follows what the scene says they look at
};
