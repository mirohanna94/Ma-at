// The fight between two boats, placed by hand from the first look to the last pull on the net. `small` is quick and careful.
// `big` is strong and sure of himself, and he is the one who gets wet. Each has a mate at the back of his boat.
//
// Every beat has a number, so that somebody who watches the test copy can say "beat 6, he goes down too late". Change when a beat
// begins in BEATS, and everything in it moves along. What people do is told in seconds since the beginning of the beat.
import { makeTracks } from "../movement/tracks.js";
import { PERSON } from "../movement/keyed-person.js";

export const BEATS = [
  ["nets", 1.7, "Both boats are at work"],
  ["seen", 2.3, "They see each other and take their poles"],
  ["taunt", 1.7, "The big one taps the other's pole"],
  ["windUp", 1.25, "The big one winds up, and his mate has to duck"],
  ["swing", 0.75, "The swing, and the duck under it"],
  ["carried", 0.75, "The swing carries him round"],
  ["jab", 1.35, "The small one thrusts, the big one pulls his belly in"],
  ["slap", 0.95, "The big one knocks the pole down into the water"],
  ["sweep", 1.05, "The low sweep, and the jump over it"],
  ["wobble", 1.75, "Both boats rock, and both men look for their balance"],
  ["clacks", 1.35, "Three quick knocks: high, low, high"],
  ["push", 2.1, "Pole against pole, and they push"],
  ["givesWay", 1.0, "The small one gives way, the big one stumbles"],
  ["shove", 0.55, "The shove"],
  ["teeter", 2.0, "On the edge, with his arms going round"],
  ["fall", 0.75, "He goes in"],
  ["under", 1.5, "Nothing but rings. They look over the side"],
  ["up", 1.2, "Up he comes, and spits out the river"],
  ["laugh", 2.6, "His mate laughs at him"],
  ["hand", 1.4, "And holds out a hand"],
  ["heave", 1.3, "The first pull: halfway, and back he slides"],
  ["again", 1.7, "The second pull gets him over the side"],
  ["stands", 1.5, "He gets to his feet"],
  ["shake", 1.2, "He shakes himself like a dog"],
  ["dries", 3.4, "He dries himself off"],
  ["throws", 1.0, "He throws the cloth down behind him"],
  ["friends", 1.7, "A last knock of the poles, as friends"],
  ["back", 4.6, "The boats part, and the work goes on"],
].reduce((beats, [name, lasts, what]) => {
  const at = beats.length ? beats.at(-1).at + beats.at(-1).lasts : 0;
  return [...beats, { name, at, lasts, what, number: beats.length + 1 }];
}, []);
const PULL = 0.85; // seconds for one pull of one hand
const PUSH = PULL * 3; // and for one push of a mate's pole
/** Their work goes round in so many seconds. The whole fight is a number of times that long, so it ends the way it begins. */
export const WORK_LASTS = PUSH * 2;
export const LASTS = WORK_LASTS * 9;
BEATS.at(-1).lasts = LASTS - BEATS.at(-1).at;

const starts = Object.fromEntries(BEATS.map(({ name, at }) => [name, at]));
/** The second in the fight that comes so long after the beginning of a beat. */
export const when = (beat, after = 0) => starts[beat] + after;

// ---- Moments that others wait for ----
export const TAPS = [when("taunt", 0.62), when("taunt", 0.95)];
export const PASSES = when("swing", 0.3); // the pole goes over the small one's head
export const JAB = when("jab", 0.42);
export const SLAP = when("slap", 0.4);
export const SWEEPS = when("sweep", 0.45); // the pole goes under his feet
export const CLACKS = [when("clacks", 0.3), when("clacks", 0.65), when("clacks", 1.0)];
export const LOCKED = when("push", 0.3);
export const LETS_GO = when("givesWay", 0.05);
export const HIT = when("shove", 0.3);
export const DROPS_POLE = when("teeter", 0.45);
export const LEAVES_THE_BOAT = when("fall", 0.12);
export const SPLASH = when("fall", 0.42);
export const COMES_UP = when("up", 0.12);
export const SLIPS = when("heave", 0.95);
export const ABOARD = when("again", 1.0);

export const PICKS_UP = { small: when("seen", 1.45), big: when("seen", 1.27) };
export const LAYS_DOWN = { small: when("back", 1.0), big: when("back", 0.8) };
export const POLE_FOUND = when("dries", 3.02); // his mate picks up the pole that he dropped
export const POLE_GIVEN = when("friends", 0.36);
export const LEAVES_HIS_POLE = when("hand", 0.15);
export const TAKES_HIS_POLE = when("friends", 1.2);
export const CLOTH_FOUND = when("stands", 1.22);
export const CLOTH_THROWN = when("dries", 0.1);
export const CLOTH_CAUGHT = when("dries", 0.42);
export const CLOTH_BUNDLED = when("throws", 0.28); // all of it is in the hand that throws
export const CLOTH_DROPPED = when("throws", 0.62);
// How he swings the middle of the cloth round himself. `round` goes from in front of his face (0) over his head (1.6) to the
// back of his neck (3.9), `far` is from the middle of his head, `wide` is how much it is spread, and `leads` how much he does.
export const CLOTH_SWING = makeTracks({ round: -0.6, far: 0.2, wide: 1, leads: 0 });
[
  [0.52, { round: -0.6, far: 0.2, leads: 0 }],
  [0.66, { round: 0.5, far: 0.17, leads: 0.4 }],
  [0.8, { round: 1.5, far: 0.1, leads: 1 }],
  [0.92, { round: 1.75, far: 0.04, leads: 1 }],
  [1.05, { leads: 0.5 }],
  [1.42, { round: 1.75, far: 0.04, wide: 1, leads: 0.5 }],
  [1.62, { round: 2.7, far: 0.08, wide: 0.8, leads: 1 }],
  [1.8, { round: 3.85, far: 0.12, wide: 0.6, leads: 1 }],
  [2.0, { leads: 0.5 }],
  [2.5, { round: 3.85, far: 0.12, wide: 0.6, leads: 0.5 }],
  [2.66, { round: 2.2, far: 0.1, wide: 0.8, leads: 1 }],
  [2.78, { round: 0.9, far: 0.09, wide: 0.9, leads: 1 }],
  [2.92, { round: 0.0, far: 0.075, wide: 0.9, leads: 0.8 }],
  [3.05, { round: -0.6, far: 0.12, wide: 1, leads: 0 }],
].forEach(([after, values]) => CLOTH_SWING.key(when("dries", after), values));

export const SPITS = when("up", 0.45);
export const SLAPS_WATER = when("laugh", 1.88);

const EDGE = 0.125; // from the middle of the boat to its side
const IN_THE_WATER = 0.36;

const person = (first) => makeTracks({ ...PERSON, ...first });
// Tells one beat: k(0.3, { … }) is 0.3 seconds into it.
const during = (tracks, beat, tell) =>
  tell(
    (after, values) => tracks.key(when(beat, after), values),
    (from, to, ...names) => tracks.hold(when(beat, from), when(beat, to), ...names),
  );
// Lifts a foot and puts it down somewhere else.
function steps(tracks, foot, from, to, [forward, out], high = 0.045) {
  const now = tracks.read(from)[foot];
  tracks.key(from, { [foot]: now });
  tracks.key((from + to) / 2, { [foot]: [null, 0.03 + high, null] });
  tracks.key(to, { [foot]: [forward, 0.03, out] });
}

const pick = (from, ...names) => Object.fromEntries(names.map((name) => [name, from[name]]));

const GUARD = {
  hip: [0, 0.325, 0],
  bend: 0.2,
  lean: 0,
  twist: 0.3,
  hipTurn: 0.35,
  front: [0.13, 0.03, -0.03],
  back: [-0.13, 0.03, 0.04],
  grip: [0.2, -0.1, 0.06],
  pole: [0, 0.08],
  reach: 0.73,
  apart: 0.22,
  frontFree: 0,
  backFree: 0,
};
// Both of them pull in their nets, hand over hand, turned to the water on the player's side.
const AT_THE_NET = {
  face: 1.15,
  hip: [-0.02, 0.295, 0.0],
  bend: 0.9,
  lean: 0,
  twist: 0,
  hipTurn: 0,
  front: [0.045, 0.03, -0.075],
  back: [-0.05, 0.03, 0.075],
  frontFree: 1,
  backFree: 1,
  fist: 1,
  eyes: 1,
  rope: 1,
  frontRope: [1, 0, 0],
  backRope: [0, 0, 0],
};
const STANDS_THERE = pick(AT_THE_NET, "front", "back", "hipTurn", "frontFree", "backFree");
// One hand takes hold far out while the other keeps the rope close, then the whole back pulls, and the arm only follows.
function pullsNet(tracks, from, to) {
  for (let i = 0, at = from; at < to - 0.2; i++, at += PULL) {
    const [hand, aside] = i % 2 ? ["backRope", 0.05] : ["frontRope", -0.05];
    const turn = i % 2 ? 0.16 : -0.16;
    tracks.key(at, { [hand]: [1, 0, 0], hip: [0.0, 0.28, 0], bend: 0.98, twist: turn });
    tracks.key(at + PULL * 0.2, { [hand]: [0.93, 0, 0] });
    tracks.key(at + PULL * 0.5, { hip: [-0.065, 0.3, 0], bend: 0.52, twist: -turn * 0.7 });
    tracks.key(at + PULL * 0.62, { [hand]: [0, 0, 0] });
    if (at + PULL * 2 < to) {
      tracks.key(at + PULL, { [hand]: [0, 0, 0] });
      tracks.key(at + PULL * 1.5, { [hand]: [0.55, 0.06, aside] });
    }
  }
}
/** Which hand has the weight of the net: 0 is the front one. */
export const handOnTheRope = (second) =>
  second < LASTS - PULL * 6 && second > PULL * 4 ? 0 : Math.floor(second / PULL + 1e-6) & 1;
/** How far they have it out of the river, going up and down with every pull. */
export const netComes = (second) => {
  const share = (((second / PULL) % 1) + 1) % 1;
  return share < 0.62
    ? 0.5 - 0.5 * Math.cos((share / 0.62) * Math.PI)
    : 0.5 + 0.5 * Math.cos(((share - 0.62) / 0.38) * Math.PI);
};

// ---- The big one ----

function big() {
  const t = person({ ...GUARD, ...AT_THE_NET });
  t.key(-PULL * 2, AT_THE_NET);
  pullsNet(t, -PULL * 2, when("seen", 0.1));
  t.key(when("seen", 0.1), STANDS_THERE);

  during(t, "seen", (k) => {
    // Straightens up and nudges his mate with his chin: look who's there.
    k(0.0, { bend: 0.8, face: 1.15, nod: 0, rope: 1 });
    k(0.34, { rope: 0 });
    k(0.5, { hip: [0, 0.372, 0], bend: -0.02, face: 0.35, twist: 0, frontHand: [0.08, -0.24, -0.13] });
    k(0.5, { backHand: [0.08, -0.24, 0.13], fist: 1 });
    k(0.75, { hip: [0, 0.372, 0], bend: -0.04, face: 0.3, fist: 0 });
    // Down for the pole that lies in the boat, and up with it.
    k(1.15, { hip: [-0.02, 0.25, 0], bend: 1.0, face: 0.2, frontHand: [0.14, -0.27, -0.05] });
    k(1.15, { backHand: [0.02, -0.28, 0.08], fist: 1, grip: [0.13, -0.27, 0.03], pole: [0.0, 0.0] });
    k(1.2, { frontFree: 0.3, backFree: 0.3, apart: 0.22, reach: 0.6 });
    k(1.32, { frontFree: 0, backFree: 0 });
    k(1.75, { hip: [-0.01, 0.36, 0], bend: 0.0, face: 0.02, grip: [0.16, 0.02, 0.05], pole: [0.1, 0.85] });
    k(1.75, { twist: 0.1, hipTurn: 0.1, reach: 0.7 });
    k(2.25, { ...GUARD, face: 0, pole: [-0.05, 0.26] });
  });
  steps(t, "front", when("seen", 1.45), when("seen", 1.75), [0.13, -0.03]);
  steps(t, "back", when("seen", 1.75), when("seen", 2.05), [-0.13, 0.04]);

  during(t, "taunt", (k) => {
    k(0.0, { hip: [0, 0.33, 0], bend: 0.12, pole: [-0.05, 0.26], grip: [0.2, -0.1, 0.06], twist: 0.3 });
    // Lifts it, and lets it fall on the other pole. Twice, the second time harder.
    k(0.42, { pole: [-0.04, 0.42], hip: [-0.01, 0.34, 0], bend: 0.08 });
    k(0.62, { pole: [-0.02, 0.2], hip: [0.02, 0.33, 0], bend: 0.17 });
    k(0.8, { pole: [-0.04, 0.46] });
    k(0.95, { pole: [-0.02, 0.17], hip: [0.035, 0.325, 0], bend: 0.2 });
    // Throws his chest out: come on, then.
    k(1.35, { pole: [0.05, 0.5], hip: [0.0, 0.365, 0], bend: -0.14, twist: 0.1, grip: [0.15, -0.08, 0.06] });
    k(1.7, { pole: [0.1, 0.45], hip: [-0.01, 0.355, 0], bend: -0.08, twist: 0.16 });
  });

  during(t, "windUp", (k) => {
    k(0.0, { hipTurn: 0.35, reach: 0.73, apart: 0.22, lean: 0 });
    // The hips go back first, then the shoulders turn, and the pole comes last.
    k(0.35, { hip: [0.02, 0.33, -0.01], hipTurn: 0.4 });
    k(0.75, { hip: [-0.07, 0.31, 0.02], hipTurn: 0.75, bend: -0.02, reach: 0.82, apart: 0.14 });
    k(0.3, { pole: [0.4, 0.5], grip: [0.17, -0.02, 0.1] });
    k(0.62, { pole: [1.7, 0.42], grip: [0.1, 0.07, 0.17] });
    k(0.92, { pole: [2.75, 0.14], grip: [0.0, 0.05, 0.19], twist: 1.0, lean: 0.06 });
    // Gathers himself for a moment, a little further back all the time.
    k(1.25, { pole: [3.02, 0.04], grip: [-0.02, 0.03, 0.18], twist: 1.12, lean: 0.08, bend: 0.02 });
    k(1.25, { hip: [-0.085, 0.3, 0.02], hipTurn: 0.82, reach: 0.84, apart: 0.13 });
  });
  steps(t, "front", when("windUp", 0.4), when("windUp", 0.7), [0.09, -0.03], 0.03);

  during(t, "swing", (k) => {
    k(0.0, { hip: [-0.07, 0.3, 0.015], hipTurn: 0.8 });
    k(0.14, { hip: [0.02, 0.31, 0], hipTurn: 0.15 });
    k(0.3, { hip: [0.1, 0.325, -0.01], hipTurn: -0.15, bend: 0.2, lean: -0.02 });
    k(0.02, { twist: 1.1 });
    k(0.2, { twist: 0.5 });
    k(0.3, { twist: 0.02 });
    k(0.42, { twist: -0.5 });
    k(0.03, { pole: [3.0, 0.04], grip: [-0.02, 0.03, 0.18] });
    k(0.13, { pole: [2.2, 0.03], grip: [0.12, 0.035, 0.16] });
    k(0.22, { pole: [1.05, 0.08], grip: [0.22, 0.05, 0.08] });
    k(0.3, { pole: [0.0, 0.1], grip: [0.24, 0.045, -0.01] });
    k(0.38, { pole: [-0.95, 0.13], grip: [0.18, 0.04, -0.11] });
    k(0.5, { pole: [-1.75, 0.03], grip: [0.08, 0.01, -0.17] });
    k(0.72, { pole: [-2.2, 0.0], grip: [0.03, -0.02, -0.18], twist: -0.75, bend: 0.3 });
    k(0.55, { hip: [0.12, 0.32, -0.02], hipTurn: -0.4 });
  });
  steps(t, "front", when("swing", 0.05), when("swing", 0.27), [0.17, -0.04], 0.05);

  during(t, "carried", (k) => {
    // The weight of the pole pulls him on. He hops on one foot, and comes back.
    k(0.0, { hip: [0.125, 0.325, -0.03], bend: 0.34, lean: -0.14, hipTurn: -0.5, twist: -0.78 });
    k(0.12, { pole: [-2.3, -0.02], grip: [0.03, -0.03, -0.18] });
    k(0.3, { hip: [0.09, 0.34, -0.035], bend: 0.26, lean: -0.2, hipTurn: -0.35 });
    k(0.75, { hip: [-0.01, 0.34, 0], bend: 0.1, lean: 0.03, hipTurn: 0.2, twist: 0.1 });
    k(0.55, { pole: [-1.2, 0.45], grip: [0.12, 0.02, -0.08], reach: 0.78, apart: 0.18 });
    k(0.75, { pole: [-0.4, 0.75], grip: [0.17, 0.02, 0.0], reach: 0.73, apart: 0.22 });
  });
  steps(t, "back", when("carried", 0.05), when("carried", 0.3), [-0.02, 0.07], 0.09);
  steps(t, "back", when("carried", 0.4), when("carried", 0.65), [-0.13, 0.03], 0.05);

  during(t, "jab", (k) => {
    // Sees it coming, throws his hips back and his arms up, and looks down at the pole in front of his belly.
    k(0.2, { hip: [0.0, 0.345, 0], bend: 0.08, twist: 0.1, hipTurn: 0.2, lean: 0.0 });
    k(0.44, { hip: [-0.16, 0.335, -0.035], bend: 0.62, lean: -0.05, hipTurn: 0.1, twist: 0.0 });
    k(0.14, { pole: [-0.3, 0.75], grip: [0.17, 0.02, 0.0] });
    k(0.46, { pole: [0.35, 0.95], grip: [0.16, 0.16, 0.03] });
    k(0.85, { pole: [0.4, 1.0], grip: [0.15, 0.17, 0.03], hip: [-0.165, 0.34, -0.035], bend: 0.6 });
    k(1.1, { pole: [0.38, 1.0], grip: [0.15, 0.17, 0.03], hip: [-0.155, 0.345, -0.03], bend: 0.55 });
    k(1.35, { pole: [0.3, 1.1], grip: [0.13, 0.17, 0.03], hip: [-0.1, 0.355, -0.02], bend: 0.25 });
  });
  steps(t, "back", when("jab", 0.22), when("jab", 0.42), [-0.2, 0.02], 0.03);

  during(t, "slap", (k) => {
    k(0.18, { pole: [0.22, 1.25], grip: [0.11, 0.2, 0.03], hip: [-0.05, 0.375, 0], bend: -0.05 });
    k(0.4, { pole: [0.02, -0.12], grip: [0.23, -0.12, 0.05], hip: [0.06, 0.3, 0], bend: 0.42, twist: 0.15 });
    k(0.52, { pole: [-0.02, -0.3], grip: [0.21, -0.16, 0.05], hip: [0.07, 0.29, 0], bend: 0.5 });
    k(0.95, { pole: [0.35, -0.12], grip: [0.2, -0.13, 0.08], hip: [0.0, 0.3, 0], bend: 0.42 });
    k(0.95, { twist: 0.4, hipTurn: 0.4 });
  });
  steps(t, "back", when("slap", 0.1), when("slap", 0.34), [-0.12, 0.04], 0.03);

  during(t, "sweep", (k) => {
    // Drawn back low on the player's side, and then across just above the deck of the other boat.
    k(0.22, { pole: [1.35, 0.1], grip: [0.13, -0.17, 0.16], twist: 0.85, hipTurn: 0.6 });
    k(0.22, { hip: [-0.04, 0.265, 0.01], bend: 0.62, reach: 0.84, apart: 0.14 });
    k(0.3, { pole: [1.45, 0.08], grip: [0.12, -0.18, 0.16] });
    k(0.45, { pole: [0.0, -0.02], grip: [0.23, -0.135, 0.0], twist: 0.1, hipTurn: 0.05 });
    k(0.45, { hip: [0.08, 0.245, 0], bend: 0.78 });
    k(0.55, { pole: [-0.9, -0.04], grip: [0.17, -0.14, -0.1], twist: -0.35 });
    k(0.78, { pole: [-1.5, -0.1], grip: [0.08, -0.12, -0.15], twist: -0.6, hipTurn: -0.3 });
    k(0.78, { hip: [0.08, 0.28, -0.01], bend: 0.55 });
    k(1.05, { pole: [-1.35, 0.1], grip: [0.08, -0.08, -0.13], hip: [0.05, 0.31, 0], bend: 0.32 });
  });

  during(t, "wobble", (k) => {
    // His boat goes up and down as well. He holds the pole across, like somebody on a rope.
    k(0.25, { pole: [-1.45, 0.25], grip: [0.13, -0.05, -0.1], hip: [-0.02, 0.3, 0.02], bend: 0.12 });
    k(0.25, { lean: 0.16, twist: -0.2, hipTurn: 0, reach: 0.6, apart: 0.22 });
    k(0.6, { pole: [-1.5, -0.22], hip: [0.0, 0.29, -0.02], lean: -0.2, bend: 0.2 });
    k(0.95, { pole: [-1.5, 0.16], hip: [0.0, 0.3, 0.012], lean: 0.12, bend: 0.14 });
    k(1.25, { pole: [-1.2, 0.0], hip: [0, 0.32, 0], lean: -0.03 });
    k(1.75, { ...GUARD, pole: [0.1, 0.5], grip: [0.18, -0.02, 0.06], hip: [-0.02, 0.335, 0], bend: 0.12 });
  });

  during(t, "clacks", (k) => {
    k(0.12, { pole: [0.32, 0.55], grip: [0.17, 0.02, 0.08], twist: 0.45 });
    k(0.3, { pole: [0.04, 0.3], grip: [0.22, 0.0, 0.05], twist: 0.2, hip: [0.03, 0.325, 0], bend: 0.2 });
    k(0.48, { pole: [0.3, 0.12], grip: [0.18, -0.08, 0.08], twist: 0.45, hip: [0.0, 0.31, 0] });
    k(0.65, {
      pole: [0.04, -0.2],
      grip: [0.22, -0.12, 0.05],
      twist: 0.18,
      hip: [0.04, 0.295, 0],
      bend: 0.35,
    });
    k(0.84, { pole: [0.25, 0.75], grip: [0.17, 0.06, 0.08], twist: 0.4, hip: [0.0, 0.345, 0], bend: 0.05 });
    k(1.0, { pole: [0.02, 0.34], grip: [0.22, 0.02, 0.05], twist: 0.15, hip: [0.06, 0.32, 0], bend: 0.28 });
    k(1.35, { pole: [0.02, 0.42], grip: [0.21, 0.02, 0.05], hip: [0.09, 0.315, 0], bend: 0.35 });
  });
  steps(t, "front", when("clacks", 0.8), when("clacks", 0.98), [0.19, -0.03], 0.04);

  during(t, "push", (k) => {
    // He pushes with everything he has.
    k(0.3, { hip: [0.11, 0.3, 0], bend: 0.42, pole: [0.02, 0.62], grip: [0.2, 0.02, 0.05], hipTurn: 0.25 });
    k(0.75, { hip: [0.08, 0.305, 0], bend: 0.36 });
    k(1.25, { hip: [0.14, 0.29, 0], bend: 0.52, pole: [0.02, 0.68], grip: [0.2, 0.04, 0.05] });
    k(1.55, { hip: [0.125, 0.295, 0], bend: 0.47 });
    k(2.1, { hip: [0.17, 0.285, 0], bend: 0.6, pole: [0.02, 0.66], grip: [0.21, 0.04, 0.05] });
  });
  steps(t, "back", when("push", 0.9), when("push", 1.15), [-0.09, 0.045], 0.02);

  during(t, "givesWay", (k) => {
    // There's suddenly nothing to push against.
    k(0.05, { hip: [0.18, 0.285, 0], bend: 0.62, twist: 0.15, nod: 0 });
    k(0.38, {
      hip: [0.22, 0.305, 0.02],
      bend: 0.78,
      twist: -0.1,
      pole: [-0.25, -0.12],
      grip: [0.22, -0.08, 0.0],
    });
    k(0.62, { hip: [0.22, 0.32, 0.03], bend: 0.6, twist: -0.1, lean: 0.12, pole: [-0.5, 0.35], reach: 0.65 });
    k(0.9, {
      hip: [0.12, 0.345, 0.03],
      bend: 0.0,
      lean: 0.06,
      twist: 0.1,
      pole: [-0.55, 0.75],
      grip: [0.14, 0.03, 0.02],
    });
  });
  steps(t, "front", when("givesWay", 0.12), when("givesWay", 0.34), [0.3, -0.02], 0.05);
  steps(t, "back", when("givesWay", 0.36), when("givesWay", 0.62), [0.02, 0.07], 0.06);
  steps(t, "front", when("givesWay", 0.66), when("givesWay", 0.92), [0.17, -0.05], 0.05);

  during(t, "shove", (k) => {
    k(0.0, { hip: [0.1, 0.35, 0.03], bend: -0.02, hipTurn: 0.2 });
    k(0.29, { hip: [0.085, 0.35, 0.035], bend: -0.02, twist: 0.12, lean: 0.03, pole: [-0.5, 0.8] });
    // The chest goes first, and the head and the arms stay behind for a moment.
    k(0.4, { hip: [0.02, 0.345, 0.06], bend: 0.18, twist: 0.5, hipTurn: 0.35, grip: [0.24, 0.0, 0.03] });
    k(0.55, { hip: [-0.05, 0.345, 0.075], bend: -0.12, twist: 0.7, lean: 0.12, pole: [-0.2, 0.95] });
    k(0.55, { frontFree: 0, backFree: 0 });
  });
  steps(t, "back", when("shove", 0.32), when("shove", 0.55), [-0.13, EDGE - 0.02], 0.06);

  during(t, "teeter", (k, hold) => {
    // Turns to the water on the edge of the boat, lets go of the pole, and rows with his arms.
    k(0.0, { face: 0 });
    k(0.3, { face: -0.15, hip: [-0.05, 0.35, 0.1], fall: 0.08, lean: 0.1, bend: 0.0, twist: 0.6 });
    k(0.38, { backFree: 0, backHand: [0.02, -0.05, 0.2] });
    k(0.45, { frontFree: 0, frontHand: [0.12, 0.05, -0.16], pole: [0.0, 1.0] });
    k(0.55, { frontFree: 1, backFree: 1, fist: 0 });
    k(0.6, { face: -0.3, twist: 0.35, hipTurn: 0.2 });
    // The body goes too far, comes back nearly far enough, and stays there for a terrible moment.
    k(0.62, { fall: 0.26, lean: -0.12, bend: 0.25 });
    k(0.95, { fall: 0.12, lean: 0.12, bend: 0.0 });
    k(1.25, { fall: 0.27, lean: -0.2, bend: 0.2 });
    k(1.55, { fall: 0.2, lean: -0.05, bend: 0.05 });
    k(1.8, { fall: 0.24, lean: 0.0, bend: -0.02 });
    k(2.0, { fall: 0.32, lean: 0.05, bend: -0.05 });
    // His arms go round three times, faster and faster, one behind the other.
    const turns = 3.2;
    for (let i = 0; i <= 26; i++) {
      const share = i / 26;
      const angle = share ** 1.0 * turns * Math.PI * 2;
      const wide = 0.2 * Math.min(1, 0.45 + share * 2);
      const at = 0.62 + share * 1.38;
      k(at, {
        frontHand: [0.02 + Math.sin(angle) * wide, 0.03 + Math.cos(angle) * wide, -0.13],
        backHand: [0.02 + Math.sin(angle + 2.4) * wide, 0.03 + Math.cos(angle + 2.4) * wide, 0.13],
      });
    }
    void hold;
  });
  steps(t, "front", when("teeter", 0.08), when("teeter", 0.36), [0.04, EDGE - 0.02], 0.07);
  during(t, "teeter", (k) => {
    // One leg comes off the boat to hold the balance.
    k(0.6, { front: [0.04, 0.03, EDGE - 0.02], back: [-0.13, 0.03, EDGE - 0.02] });
    k(0.85, { front: [0.13, 0.13, 0.0] });
    k(1.2, { front: [0.17, 0.2, -0.04] });
    k(1.5, { front: [0.14, 0.14, -0.02] });
    k(1.75, { front: [0.18, 0.21, -0.05] });
    k(2.0, { front: [0.16, 0.2, -0.03], root: [0, 0, 0] });
  });

  during(t, "fall", (k) => {
    k(0.12, { fall: 0.62, root: [0, 0, 0.0], bend: -0.1, hip: [-0.05, 0.36, 0.11] });
    k(0.28, { fall: 1.1, root: [-0.02, 0.0, 0.05] });
    k(0.42, { fall: 1.5, root: [-0.03, -0.1, 0.11], bend: 0.15, lean: -0.1 });
    k(0.55, { fall: 1.68, root: [-0.03, -0.3, 0.17] });
    k(0.75, { fall: 1.75, root: [-0.03, -0.75, 0.22] });
    k(0.2, { front: [0.22, 0.2, -0.04], back: [-0.12, 0.05, 0.09] });
    k(0.42, { front: [0.2, 0.18, -0.05], back: [-0.16, 0.12, 0.02] });
    // Both arms reach for something that isn't there.
    k(0.14, { frontHand: [0.16, 0.12, -0.12], backHand: [0.08, 0.14, 0.16] });
    k(0.42, { frontHand: [0.14, 0.17, -0.12], backHand: [0.02, 0.21, 0.1] });
  });

  // Under the water he turns to the boat, unseen.
  during(t, "under", (k) => {
    k(0.6, { fall: 1.75, root: [-0.03, -1.1, 0.22], face: -0.3 });
    k(0.7, { fall: 0, dive: 0.15, root: [-0.05, -1.1, IN_THE_WATER + 0.04], face: 0.5, hip: [0, 0.37, 0] });
    k(0.7, {
      bend: 0.1,
      lean: 0,
      twist: 0,
      hipTurn: 0,
      front: [0.05, 0.05, -0.06],
      back: [-0.06, 0.05, 0.06],
    });
    k(0.7, { frontHand: [0.12, 0.02, -0.17], backHand: [0.12, 0.02, 0.17] });
    k(1.5, { root: [-0.05, -0.95, IN_THE_WATER + 0.04] });
  });
  const FLOATS = -0.56;
  during(t, "up", (k) => {
    k(0.0, { root: [-0.05, -0.9, IN_THE_WATER + 0.04], bend: 0.1, nod: 0.2, face: 0.5 });
    // Shoots out to his chest, sinks back and bobs.
    k(0.24, { root: [-0.05, -0.4, IN_THE_WATER + 0.04], bend: -0.2, frontHand: [0.1, -0.02, -0.2] });
    k(0.24, { backHand: [0.1, -0.02, 0.2] });
    k(0.6, { root: [-0.05, -0.61, IN_THE_WATER + 0.04], bend: 0.05, frontHand: [0.17, -0.08, -0.13] });
    k(0.6, { backHand: [0.17, -0.08, 0.13] });
    k(1.0, { root: [-0.05, FLOATS + 0.03, IN_THE_WATER + 0.03] });
    // A hand wipes the water out of his eyes.
    k(0.75, { backHand: [0.13, -0.02, 0.1] });
    k(0.95, { backHand: [0.105, 0.1, 0.045] });
    k(1.15, { backHand: [0.1, 0.075, -0.02] });
  });
  during(t, "laugh", (k) => {
    k(0.1, { backHand: [0.14, 0.0, 0.1], face: 0.5 });
    // Finds his mate laughing, and turns to him: very funny.
    k(0.35, { backHand: [0.17, -0.08, 0.15], root: [-0.05, FLOATS - 0.02, IN_THE_WATER + 0.02] });
    k(0.8, { face: 2.7, root: [-0.08, FLOATS + 0.02, IN_THE_WATER + 0.02], frontHand: [0.14, -0.07, -0.18] });
    for (let i = 0; i < 4; i++) {
      const out = i % 2 ? 0.05 : -0.03;
      k(0.9 + i * 0.4, { frontHand: [0.14, -0.07, -0.16 - out], backHand: [0.14, -0.07, 0.16 + out] });
      k(0.9 + i * 0.4, { root: [-0.09, FLOATS + (i % 2 ? 0.015 : -0.015), IN_THE_WATER + 0.02] });
      k(0.9 + i * 0.4, { front: [0.05 + out, 0.06, -0.06], back: [-0.06 - out, 0.06, 0.06] });
    }
    // Slaps water at him.
    k(1.75, { backHand: [0.02, 0.0, 0.2], twist: 0.35 });
    k(1.93, { backHand: [0.22, -0.02, 0.06], twist: -0.35 });
    k(2.25, { backHand: [0.15, -0.07, 0.14], twist: 0 });
    k(2.6, { frontHand: [0.14, -0.07, -0.16], root: [-0.1, FLOATS, IN_THE_WATER] });
  });
  during(t, "hand", (k) => {
    // Swims up, one hand on the side of the boat, and the other in his mate's.
    k(0.45, { root: [-0.1, FLOATS - 0.02, 0.32], frontHand: [0.12, -0.02, -0.12], face: 2.95 });
    k(0.75, { root: [-0.1, FLOATS, 0.29], frontHand: [0.2, 0.0, -0.09], fist: 1 });
    k(0.85, { backHand: [0.14, 0.05, 0.12] });
    k(1.1, { backHand: [0.19, 0.12, 0.06] });
    k(1.4, {
      root: [-0.1, FLOATS - 0.02, 0.29],
      frontHand: [0.2, 0.0, -0.09],
      backHand: [0.19, 0.12, 0.06],
      bend: 0.1,
    });
  });
  during(t, "heave", (k) => {
    // Down to get ready, up to his waist, and that's as far as it goes.
    k(0.2, { root: [-0.1, FLOATS - 0.07, 0.29], backHand: [0.17, 0.16, 0.06], bend: 0.05 });
    k(0.65, {
      root: [-0.1, FLOATS + 0.17, 0.24],
      frontHand: [0.16, -0.13, -0.1],
      backHand: [0.19, 0.0, 0.06],
      bend: 0.35,
    });
    k(0.85, { root: [-0.1, FLOATS + 0.18, 0.235], bend: 0.4 });
    k(0.65, { front: [0.02, 0.09, -0.05], back: [-0.12, 0.05, 0.05] });
    k(0.75, { front: [-0.06, 0.05, -0.05], back: [0.02, 0.1, 0.05] });
    k(0.95, { front: [0.02, 0.1, -0.05], back: [-0.1, 0.05, 0.05] });
    k(1.2, {
      root: [-0.1, FLOATS - 0.08, 0.3],
      bend: 0.05,
      frontHand: [0.19, 0.02, -0.09],
      backHand: [0.18, 0.15, 0.06],
    });
    k(1.3, { root: [-0.1, FLOATS - 0.07, 0.3] });
  });
  during(t, "again", (k) => {
    // Three nods to count, and this time everything goes into it.
    k(0.18, { root: [-0.1, FLOATS - 0.02, 0.29] });
    k(0.36, {
      root: [-0.1, FLOATS - 0.09, 0.3],
      bend: 0.0,
      frontHand: [0.19, 0.04, -0.09],
      backHand: [0.17, 0.17, 0.06],
    });
    k(0.75, {
      root: [-0.1, FLOATS + 0.24, 0.2],
      bend: 0.6,
      frontHand: [0.15, -0.16, -0.1],
      backHand: [0.2, -0.03, 0.05],
    });
    k(0.75, { front: [0.0, 0.08, -0.05], back: [-0.14, 0.06, 0.05], hip: [0, 0.37, 0], dive: 0.1 });
    // Over the side on his belly, with his legs still in the air.
    k(1.05, { root: [-0.08, -0.12, 0.12], dive: 0.7, bend: 0.75, hip: [0, 0.34, 0], face: 3.0 });
    k(1.05, { front: [-0.16, 0.09, -0.06], back: [-0.2, 0.2, 0.05], frontHand: [0.18, -0.12, -0.1] });
    k(1.05, { backHand: [0.19, -0.1, 0.1], fist: 0 });
    k(1.4, { root: [-0.06, 0.0, 0.02], dive: 0.2, bend: 1.05, hip: [0, 0.17, 0], face: 2.6 });
    k(1.4, {
      front: [0.06, 0.03, -0.06],
      back: [-0.17, 0.05, 0.05],
      frontHand: [0.16, -0.2, -0.1],
      backHand: [0.16, -0.2, 0.1],
    });
    k(1.7, { root: [-0.04, 0.0, 0.0], dive: 0, bend: 0.95, hip: [-0.02, 0.17, 0], face: 2.2 });
  });
  during(t, "stands", (k) => {
    // Gets his breath on hands and knees, then up, one leg at a time.
    k(0.25, {
      bend: 0.85,
      hip: [-0.02, 0.175, 0],
      frontHand: [0.15, -0.2, -0.09],
      backHand: [0.13, -0.2, 0.1],
    });
    k(0.5, { bend: 0.92, hip: [-0.02, 0.18, 0], face: 1.9 });
    k(1.0, {
      bend: 0.65,
      hip: [-0.01, 0.29, 0],
      face: 1.2,
      frontHand: [0.12, -0.24, -0.08],
      backHand: [0.1, -0.24, 0.09],
    });
    k(1.4, {
      bend: 0.12,
      hip: [0, 0.36, 0],
      face: 0.95,
      frontHand: [0.07, -0.25, -0.17],
      backHand: [0.06, -0.25, 0.17],
    });
    k(1.5, { root: [0, 0, 0], twist: 0, fist: 0 });
  });
  steps(t, "back", when("stands", 0.65), when("stands", 0.95), [-0.03, 0.07], 0.05);
  steps(t, "front", when("stands", 1.05), when("stands", 1.3), [0.03, -0.07], 0.03);

  during(t, "shake", (k) => {
    // It begins at the head, goes down to his hips, and stops.
    k(0.0, { bend: 0.18, hip: [0, 0.35, 0], frontHand: [0.08, -0.24, -0.18], backHand: [0.08, -0.24, 0.18] });
    k(0.2, { bend: 0.42, hip: [-0.02, 0.33, 0] });
    for (let i = 0; i < 12; i++) {
      const way = i % 2 ? 1 : -1;
      const strong = Math.sin(((i + 0.7) / 12.4) * Math.PI);
      const at = 0.2 + i * 0.066;
      k(at, { look: way * 0.6 * strong });
      k(at + 0.03, { twist: -way * 0.5 * strong });
      k(at + 0.06, { hipTurn: way * 0.28 * strong });
      k(at + 0.045, {
        frontHand: [0.08 + way * 0.05 * strong, -0.2, -0.21],
        backHand: [0.08 - way * 0.05 * strong, -0.2, 0.21],
      });
    }
    k(0.98, { bend: 0.4, look: 0 });
    k(1.02, { twist: 0, hipTurn: 0 });
    k(1.2, { bend: 0.05, hip: [0, 0.37, 0], frontHand: [0.08, -0.22, -0.15], backHand: [0.1, -0.2, 0.13] });
  });

  during(t, "dries", (k) => {
    // Catches the cloth, rubs his hair, then his face, and wipes his chest and his arm.
    k(0.0, { fist: 1, face: 0.95 });
    k(0.28, { frontHand: [0.2, -0.02, -0.07], backHand: [0.2, -0.02, 0.07], bend: 0.0 });
    k(0.45, { frontHand: [0.18, -0.05, -0.05], backHand: [0.18, -0.05, 0.05] });
    k(0.75, { frontHand: [0.04, 0.17, -0.08], backHand: [0.04, 0.17, 0.08], bend: 0.22, nod: 0.2 });
    for (let i = 0; i < 7; i++) {
      const way = i % 2 ? 0.045 : -0.045;
      k(0.82 + i * 0.09, {
        frontHand: [0.02 + way, 0.115, -0.085],
        backHand: [0.02 - way, 0.115, 0.085],
        twist: way * 3,
      });
    }
    // Back over his head it goes, and round his neck.
    k(1.6, { frontHand: [-0.03, 0.14, -0.1], backHand: [-0.03, 0.14, 0.1], bend: 0.1, nod: 0.3, twist: 0 });
    k(1.8, { frontHand: [0.08, 0.0, -0.085], backHand: [0.08, 0.0, 0.085], bend: 0.12 });
    // One hand pulls while the other gives, to and fro.
    for (let i = 0; i < 4; i++) {
      const [high, low] = [0.06, -0.09];
      k(1.97 + i * 0.19, {
        frontHand: [0.1, i % 2 ? high : low, -0.085],
        backHand: [0.1, i % 2 ? low : high, 0.085],
        twist: i % 2 ? 0.16 : -0.16,
        lean: i % 2 ? 0.06 : -0.06,
      });
    }
    // Up over his head again, down his face, and over his chest and belly.
    k(2.72, {
      frontHand: [0.0, 0.18, -0.09],
      backHand: [0.0, 0.18, 0.09],
      twist: 0,
      lean: 0,
      bend: 0.16,
      nod: 0.35,
    });
    k(2.9, { frontHand: [0.15, 0.06, -0.07], backHand: [0.15, 0.06, 0.07], bend: 0.12, nod: 0.1 });
    k(3.15, { frontHand: [0.13, -0.1, -0.08], backHand: [0.13, -0.1, 0.08], bend: 0.08 });
    k(3.4, { frontHand: [0.14, -0.13, -0.07], backHand: [0.12, -0.15, 0.08], face: 0.95 });
  });

  during(t, "throws", (k) => {
    // Bundles it up, looks where it can go, winds up across his belly, and throws it down behind him with a turn of his back.
    k(0.0, { bend: 0.1, twist: 0, lean: 0, hip: [0, 0.37, 0] });
    k(0.24, { frontHand: [0.14, -0.1, -0.03], backHand: [0.14, -0.1, 0.02], bend: 0.16 });
    k(0.4, { hip: [0.015, 0.355, -0.02], twist: -0.5, lean: -0.08, frontHand: [0.12, -0.12, -0.1] });
    k(0.46, { backHand: [0.13, -0.13, -0.09] });
    k(0.58, { hip: [-0.01, 0.365, 0.025], lean: 0.1 });
    k(0.66, { twist: 0.45, backHand: [0.13, -0.02, 0.2], frontHand: [0.06, -0.15, -0.13], fist: 1 });
    k(0.76, { backHand: [0.05, 0.04, 0.24], twist: 0.55, fist: 0.2 });
    k(1.0, {
      backHand: [0.08, -0.13, 0.15],
      twist: 0.15,
      lean: 0,
      bend: 0.06,
      hip: [0, 0.37, 0],
      face: 0.75,
    });
  });

  during(t, "friends", (k) => {
    // Reaches back for the pole that his mate holds out, brings it round, and holds it up for a last knock.
    k(0.24, {
      frontHand: [0.12, -0.1, -0.06],
      backHand: [-0.15, -0.05, 0.15],
      twist: 0.6,
      lean: 0.2,
      hip: [-0.05, 0.36, 0.01],
      face: 0.45,
      fist: 0.2,
    });
    k(0.32, { fist: 1 });
    k(0.3, { grip: [0.14, -0.08, 0.0], pole: [0.1, 0.9], reach: 0.6, apart: 0.2 });
    k(0.42, { frontFree: 0.3, backFree: 0.3, bend: 0.08, frontHand: [0.14, -0.08, -0.06] });
    k(0.54, { frontFree: 0, backFree: 0, face: 0.3, twist: 0.2, lean: 0.04 });
    k(0.62, {
      face: 0.0,
      pole: [0.1, 1.0],
      grip: [0.14, 0.02, 0.05],
      hip: [-0.01, 0.37, 0],
      bend: -0.04,
      reach: 0.73,
    });
    k(0.9, { pole: [0.0, 0.5], grip: [0.21, 0.02, 0.05], hip: [0.03, 0.36, 0], bend: 0.12 });
    k(1.15, { pole: [0.08, 0.85], grip: [0.16, 0.02, 0.05], hip: [0, 0.37, 0], bend: 0.0 });
    k(1.7, { pole: [0.1, 0.95], grip: [0.15, 0.0, 0.05], hip: [0, 0.372, 0], bend: 0.02, reach: 0.65 });
  });

  during(t, "back", (k) => {
    // Lays the pole down, and picks the net up again.
    k(0.1, { face: 0 });
    k(0.75, { hip: [-0.02, 0.25, 0], bend: 1.0, face: 0.25, pole: [0.0, 0.0], grip: [0.13, -0.27, 0.03] });
    k(0.75, { frontHand: [0.14, -0.27, -0.05], backHand: [0.02, -0.28, 0.08] });
    k(0.76, { frontFree: 0, backFree: 0 });
    k(0.86, { frontFree: 1, backFree: 1 });
    k(1.45, {
      hip: [0, 0.355, 0],
      bend: 0.25,
      face: 0.95,
      rope: 0,
      frontHand: [0.13, -0.18, -0.09],
      backHand: [0.13, -0.18, 0.09],
    });
    k(1.95, { ...AT_THE_NET, twist: 0 });
  });
  steps(t, "front", when("back", 0.9), when("back", 1.15), [0.05, -0.05]);
  steps(t, "back", when("back", 1.15), when("back", 1.4), [-0.06, 0.06]);
  pullsNet(t, LASTS - PULL * 4, LASTS + WORK_LASTS + PULL);
  return t;
}

// ---- The small one ----

function small() {
  const t = person({ ...GUARD, ...AT_THE_NET });
  t.key(-PULL * 2, AT_THE_NET);
  pullsNet(t, -PULL * 2, when("seen", 0.35));
  t.key(when("seen", 0.35), STANDS_THERE);
  during(t, "seen", (k) => {
    k(0.35, { bend: 0.8, face: 1.15, rope: 1 });
    k(0.7, { rope: 0 });
    k(0.8, {
      hip: [0, 0.365, 0],
      bend: 0.04,
      face: 0.4,
      frontHand: [0.1, -0.23, -0.1],
      backHand: [0.1, -0.23, 0.12],
    });
    k(1.0, { hip: [0, 0.365, 0], bend: 0.02, face: 0.35, fist: 1 });
    k(1.35, { hip: [-0.02, 0.24, 0], bend: 1.02, face: 0.15, frontHand: [0.14, -0.27, -0.05] });
    k(1.35, { backHand: [0.02, -0.28, 0.08], grip: [0.13, -0.27, 0.03], pole: [0, 0] });
    k(1.4, { frontFree: 0.3, backFree: 0.3 });
    k(1.5, { frontFree: 0, backFree: 0 });
    k(1.8, { hip: [-0.01, 0.35, 0], bend: 0.1, face: 0.0, grip: [0.16, -0.02, 0.05], pole: [0.15, 0.6] });
    // Spins it once round his hand before he stands ready.
    k(2.3, { ...GUARD, face: 0, pole: [0.05, 0.05] });
  });
  steps(t, "front", when("seen", 1.5), when("seen", 1.78), [0.13, -0.03]);
  steps(t, "back", when("seen", 1.8), when("seen", 2.1), [-0.13, 0.04]);

  during(t, "taunt", (k) => {
    k(0.0, { ...GUARD, pole: [0.04, 0.05], hip: [0, 0.32, 0] });
    k(0.61, { pole: [0.04, 0.05] });
    k(0.72, { pole: [0.05, -0.05], hip: [-0.01, 0.315, 0] });
    k(0.9, { pole: [0.04, 0.05] });
    k(1.06, { pole: [0.05, -0.1], hip: [-0.02, 0.31, 0] });
    k(1.3, { pole: [0.03, 0.08], hip: [0, 0.32, 0], bend: 0.18 });
    k(1.7, { pole: [0.03, 0.06], hip: [0.01, 0.315, 0], bend: 0.22 });
  });

  during(t, "windUp", (k) => {
    // Shifts from foot to foot and doesn't take his eyes off that pole.
    k(0.35, { hip: [0.015, 0.325, 0.01], pole: [0.02, 0.1] });
    k(0.7, { hip: [-0.015, 0.315, -0.01], pole: [0.05, 0.03], bend: 0.2 });
    k(1.1, { hip: [0.0, 0.325, 0], bend: 0.2, pole: [0.04, 0.08], grip: [0.19, -0.09, 0.06] });
    // Now it comes: a breath up before he goes down.
    k(1.25, { hip: [-0.005, 0.335, 0], bend: 0.14 });
  });

  during(t, "swing", (k) => {
    k(0.24, { hip: [-0.05, 0.175, 0.0], bend: 0.78, lean: 0.04 });
    k(0.3, { hip: [-0.055, 0.155, 0.0], bend: 0.92, lean: 0.05 });
    k(0.42, { hip: [-0.055, 0.15, 0.0], bend: 0.95 });
    k(0.06, { pole: [0.05, 0.08], grip: [0.19, -0.09, 0.06] });
    k(0.28, { pole: [0.1, -0.3], grip: [0.14, -0.12, 0.09], reach: 0.6 });
    k(0.55, { hip: [-0.05, 0.155, 0], bend: 0.85, pole: [0.1, -0.22], grip: [0.14, -0.1, 0.09] });
    k(0.75, { hip: [-0.05, 0.165, 0], bend: 0.72 });
  });

  during(t, "carried", (k) => {
    // Still low, he looks up and sees that the other one is open.
    k(0.35, {
      hip: [-0.05, 0.19, 0],
      bend: 0.62,
      pole: [0.03, -0.02],
      grip: [0.13, -0.09, 0.08],
      reach: 0.7,
    });
    k(0.75, {
      hip: [-0.075, 0.195, 0],
      bend: 0.55,
      pole: [0.0, 0.08],
      grip: [0.05, -0.1, 0.08],
      twist: 0.55,
    });
  });

  during(t, "jab", (k) => {
    k(0.18, { hip: [-0.09, 0.19, 0], bend: 0.52, pole: [0.0, 0.08], grip: [0.02, -0.11, 0.08], twist: 0.62 });
    // The back leg pushes, the hips go, and the arms shoot out last.
    k(0.42, {
      hip: [0.12, 0.27, 0],
      bend: 0.55,
      twist: -0.05,
      hipTurn: 0.0,
      grip: [0.26, -0.07, 0.09],
      pole: [0.045, -0.04],
    });
    k(0.42, { reach: 0.8, apart: 0.2 });
    k(0.55, {
      hip: [0.13, 0.27, 0],
      bend: 0.55,
      grip: [0.265, -0.04, 0.09],
      pole: [0.045, 0.01],
      reach: 0.82,
    });
    // It isn't there. He pokes about a little to be sure.
    k(0.85, { hip: [0.12, 0.275, 0], pole: [0.03, 0.0], bend: 0.5 });
    k(1.1, { hip: [0.12, 0.275, 0], pole: [0.06, -0.03], bend: 0.5 });
    k(1.35, { hip: [0.1, 0.285, 0], pole: [0.045, 0.03], bend: 0.45, grip: [0.25, -0.05, 0.09] });
  });
  steps(t, "front", when("jab", 0.2), when("jab", 0.41), [0.24, -0.03], 0.04);

  during(t, "slap", (k) => {
    k(0.38, { hip: [0.07, 0.295, 0], pole: [0.045, 0.03], grip: [0.23, -0.06, 0.08], bend: 0.42 });
    // His pole goes down, and he after it.
    k(0.5, { pole: [0.0, -0.42], grip: [0.23, -0.14, 0.06], bend: 0.75, hip: [0.09, 0.28, 0] });
    k(0.62, { pole: [0.0, -0.48], grip: [0.22, -0.16, 0.06], bend: 0.8 });
    k(0.95, { pole: [0.03, -0.38], grip: [0.18, -0.15, 0.07], bend: 0.5, hip: [0.02, 0.28, 0], reach: 0.72 });
  });
  steps(t, "front", when("slap", 0.62), when("slap", 0.85), [0.12, -0.03], 0.03);

  during(t, "sweep", (k) => {
    // Down, up with both knees, and down again.
    k(0.2, { hip: [0, 0.235, 0], bend: 0.68, pole: [0.02, -0.1], grip: [0.17, -0.12, 0.07] });
    k(0.32, { hip: [0, 0.365, 0], bend: 0.25, front: [0.11, 0.03, -0.03], back: [-0.1, 0.03, 0.04] });
    k(0.3, { root: [0, 0, 0] });
    k(0.38, { root: [0, 0.075, 0], front: [0.09, 0.08, -0.03], back: [-0.07, 0.08, 0.04] });
    k(0.47, {
      root: [0, 0.115, 0],
      front: [0.08, 0.13, -0.04],
      back: [-0.05, 0.14, 0.05],
      hip: [0, 0.31, 0],
      bend: 0.5,
    });
    k(0.45, { pole: [0.1, 0.5], grip: [0.17, 0.05, 0.07] });
    k(0.57, { root: [0, 0.07, 0], front: [0.1, 0.07, -0.04], back: [-0.08, 0.08, 0.05] });
    k(0.65, { root: [0, 0, 0], front: [0.11, 0.03, -0.04], back: [-0.1, 0.03, 0.05], hip: [0, 0.32, 0] });
    k(0.8, { hip: [0.01, 0.225, 0], bend: 0.7, pole: [0.1, 0.1], grip: [0.18, -0.05, 0.08] });
    k(1.05, { hip: [0, 0.29, 0.01], bend: 0.35, twist: 0.2 });
  });

  during(t, "wobble", (k) => {
    // The boat answers him. One arm goes out, then the other way, and he hangs on one leg.
    k(0.0, { frontFree: 0, backFree: 0, backHand: [0.0, 0.0, 0.2] });
    k(0.22, {
      lean: 0.22,
      hip: [0.0, 0.31, -0.025],
      bend: 0.15,
      backFree: 1,
      backHand: [-0.02, 0.06, 0.22],
      pole: [0.15, 0.4],
    });
    k(0.0, { reach: 0.62 });
    k(0.55, { reach: 0.5 });
    k(1.2, { reach: 0.55 });
    k(0.22, { reach: 0.5, apart: 0.22, grip: [0.18, -0.02, -0.04] });
    k(0.6, {
      lean: -0.42,
      hip: [0.0, 0.325, 0.03],
      bend: 0.1,
      backHand: [0.05, 0.16, 0.18],
      pole: [-0.35, 0.05],
    });
    k(0.6, { back: [-0.2, 0.19, 0.15], grip: [0.18, -0.02, -0.12] });
    k(0.95, { lean: 0.2, hip: [0.0, 0.31, -0.02], backHand: [-0.03, 0.02, 0.23], pole: [0.1, 0.35] });
    k(0.95, { back: [-0.14, 0.05, 0.06] });
    k(1.05, { back: [-0.13, 0.03, 0.045] });
    k(1.3, { lean: -0.06, hip: [0, 0.32, 0.005], backHand: [0.03, -0.1, 0.18], pole: [0.0, 0.2] });
    k(1.5, { backFree: 0.3 });
    k(1.6, { backFree: 0 });
    k(1.75, { ...GUARD, pole: [0.05, 0.4], grip: [0.19, -0.04, 0.06] });
  });
  steps(t, "front", when("wobble", 1.2), when("wobble", 1.45), [0.13, -0.03], 0.03);

  during(t, "clacks", (k) => {
    k(0.12, { pole: [0.35, 0.5], grip: [0.17, -0.02, 0.08], twist: 0.45 });
    k(0.3, { pole: [0.04, 0.32], grip: [0.21, 0.0, 0.05], twist: 0.2, hip: [0.02, 0.32, 0] });
    k(0.48, { pole: [0.3, 0.1], grip: [0.17, -0.08, 0.08], twist: 0.45, hip: [-0.01, 0.3, 0] });
    k(0.65, {
      pole: [0.04, -0.12],
      grip: [0.21, -0.1, 0.05],
      twist: 0.18,
      hip: [0.02, 0.295, 0],
      bend: 0.32,
    });
    k(0.84, { pole: [0.28, 0.65], grip: [0.16, 0.04, 0.08], twist: 0.42, hip: [0.0, 0.33, 0], bend: 0.1 });
    k(1.0, { pole: [0.02, 0.4], grip: [0.21, 0.04, 0.05], twist: 0.15, hip: [0.03, 0.315, 0], bend: 0.24 });
    k(1.35, { pole: [0.02, 0.5], grip: [0.2, 0.05, 0.05], hip: [0.05, 0.305, 0], bend: 0.3 });
  });

  during(t, "push", (k) => {
    // He gives a little each time, and his back foot slips.
    k(0.3, { hip: [0.07, 0.29, 0], bend: 0.36, pole: [0.02, 0.65], grip: [0.19, 0.06, 0.05], hipTurn: 0.25 });
    k(0.75, { hip: [0.09, 0.285, 0], bend: 0.4 });
    k(1.25, { hip: [0.0, 0.28, 0], bend: 0.28, grip: [0.17, 0.07, 0.05] });
    k(1.55, { hip: [0.02, 0.275, 0], bend: 0.33 });
    k(1.95, { hip: [-0.06, 0.27, 0], bend: 0.16, grip: [0.15, 0.08, 0.05] });
    k(2.1, { hip: [-0.065, 0.275, 0.0], bend: 0.15, pole: [0.02, 0.75], lean: 0 });
  });
  steps(t, "back", when("push", 1.15), when("push", 1.35), [-0.19, 0.045], 0.02);

  during(t, "givesWay", (k) => {
    // Turns aside like a door, and lets him come past.
    k(0.05, { twist: 0.15 });
    k(0.32, {
      hip: [-0.1, 0.3, -0.05],
      bend: 0.05,
      lean: -0.22,
      twist: 0.75,
      hipTurn: 0.6,
      pole: [0.75, 0.95],
    });
    k(0.32, { grip: [0.1, -0.02, 0.09], reach: 0.7 });
    k(0.6, {
      hip: [-0.11, 0.3, -0.045],
      bend: 0.12,
      lean: -0.15,
      twist: 0.8,
      pole: [0.5, 0.45],
      grip: [0.03, -0.07, 0.11],
    });
    k(0.95, { hip: [-0.12, 0.27, 0], bend: 0.3, lean: 0, twist: 0.75, hipTurn: 0.55, pole: [-0.04, 0.12] });
    k(0.95, { grip: [-0.01, -0.08, 0.1], reach: 0.76, apart: 0.2 });
  });

  during(t, "shove", (k) => {
    k(0.06, {
      hip: [-0.125, 0.265, 0],
      bend: 0.3,
      twist: 0.78,
      grip: [-0.02, -0.08, 0.1],
      pole: [-0.04, 0.12],
    });
    k(0.3, {
      hip: [0.09, 0.29, 0],
      bend: 0.42,
      twist: 0.0,
      hipTurn: 0.1,
      grip: [0.24, -0.05, 0.07],
      pole: [-0.03, 0.1],
    });
    // Keeps on pushing after it has landed.
    k(0.55, { hip: [0.15, 0.29, 0], bend: 0.6, twist: -0.2, grip: [0.265, -0.04, 0.05], pole: [0.02, 0.12] });
  });
  steps(t, "front", when("shove", 0.08), when("shove", 0.29), [0.22, -0.03], 0.04);

  during(t, "teeter", (k) => {
    k(0.35, {
      hip: [0.09, 0.31, 0],
      bend: 0.35,
      twist: 0.1,
      grip: [0.18, -0.06, 0.07],
      pole: [0.1, 0.4],
      reach: 0.73,
    });
    // Watches with his head on one side. Nearly holds out his pole to help him.
    k(1.0, {
      hip: [0.03, 0.34, 0],
      bend: 0.15,
      twist: 0.2,
      pole: [0.15, 0.7],
      grip: [0.17, -0.05, 0.07],
      lean: 0.05,
    });
    k(1.6, { hip: [0.05, 0.34, 0], bend: 0.22, twist: 0.15, pole: [0.15, 0.65], lean: 0.1 });
    k(2.0, { hip: [0.02, 0.35, 0], bend: 0.05, lean: 0.02, pole: [0.18, 0.75] });
  });
  steps(t, "front", when("teeter", 0.5), when("teeter", 0.75), [0.13, -0.03], 0.03);

  during(t, "fall", (k) => {
    // Pulls his head in when the water comes.
    k(0.35, { hip: [0, 0.35, -0.005], bend: 0.0, lean: 0 });
    k(0.6, {
      hip: [-0.03, 0.31, -0.03],
      bend: 0.35,
      lean: -0.15,
      twist: -0.1,
      pole: [0.2, 0.95],
      grip: [0.13, 0.02, 0.05],
    });
    k(0.75, { hip: [-0.03, 0.315, -0.03], bend: 0.32 });
  });
  during(t, "under", (k) => {
    // Leans over to see where he is.
    k(0.25, {
      hip: [0.0, 0.34, 0],
      bend: 0.2,
      lean: 0,
      twist: 0.1,
      pole: [0.2, 1.1],
      grip: [0.14, 0.0, 0.05],
    });
    k(0.8, {
      hip: [0.03, 0.32, -0.01],
      bend: 0.5,
      lean: 0.24,
      twist: 0.35,
      hipTurn: 0.4,
      pole: [0.1, 1.25],
      grip: [0.15, -0.03, 0.02],
    });
    k(1.4, { hip: [0.035, 0.315, -0.01], bend: 0.56, lean: 0.28 });
  });
  during(t, "up", (k) => {
    k(0.1, { hip: [0.035, 0.315, -0.01], bend: 0.56, lean: 0.28 });
    k(0.35, { hip: [-0.02, 0.36, 0], bend: -0.08, lean: 0.0, pole: [0.1, 1.35], grip: [0.14, 0.03, 0.03] });
    k(0.9, { hip: [0, 0.36, 0], bend: 0.05, lean: 0.04 });
  });
  // Laughs with his pole for a stick, and shakes from the belly.
  const laughs = (from, to, strong) => {
    for (let at = from, i = 0; at < to; at += 0.125, i++) {
      const wave = Math.sin(((at - from) / (to - from)) * Math.PI * 3);
      t.key(at, { bend: 0.16 + wave * 0.2 * strong + (i % 2 ? 0.035 : -0.035) * strong });
      t.key(at, { hip: [0, 0.35 + (i % 2 ? 0.006 : -0.004), 0] });
    }
  };
  laughs(when("laugh", 0.45), when("laugh", 2.5), 0.9);
  during(t, "laugh", (k) => {
    k(0.35, { pole: [0.1, 1.42], grip: [0.15, 0.02, 0.0], twist: 0.3, hipTurn: 0.35 });
    k(2.4, { pole: [0.1, 1.42], grip: [0.15, -0.02, 0.0], twist: 0.25 });
  });
  during(t, "hand", (k) =>
    k(0.4, { bend: 0.1, hip: [0, 0.36, 0] }).key(when("hand", 1.2), { bend: 0.12, twist: 0.35 }),
  );
  during(t, "heave", (k) => {
    k(0.7, { bend: 0.05, hip: [0, 0.365, 0] });
    k(1.05, { bend: 0.12, hip: [-0.01, 0.355, 0] });
  });
  laughs(when("heave", 1.1), when("again", 0.7), 0.6);
  during(t, "again", (k) =>
    k(1.1, { bend: 0.05, hip: [0, 0.365, 0] }).key(when("again", 1.6), { bend: 0.08 }),
  );
  during(t, "shake", (k) => {
    // Turns away from the drops.
    k(0.2, { bend: 0.08, twist: 0.3, lean: 0 });
    k(0.45, { bend: 0.2, twist: 0.05, lean: -0.12, hip: [-0.03, 0.345, -0.01] });
    k(1.0, { bend: 0.18, twist: 0.08, lean: -0.1 });
    k(1.2, { bend: 0.06, twist: 0.25, lean: 0, hip: [0, 0.365, 0] });
  });
  during(t, "dries", (k) => {
    k(0.9, { hip: [0.01, 0.365, 0.01], bend: 0.05, twist: 0.3 });
    k(1.9, { hip: [-0.01, 0.365, -0.01], bend: 0.08, twist: 0.2 });
    k(3.4, { hip: [0, 0.365, 0], bend: 0.05, twist: 0.25, pole: [0.1, 1.35], grip: [0.15, 0.0, 0.02] });
  });
  during(t, "friends", (k) => {
    k(0.6, { pole: [0.12, 1.0], grip: [0.15, 0.02, 0.05], twist: 0.3, hip: [-0.01, 0.365, 0], bend: 0.0 });
    k(0.9, { pole: [0.0, 0.52], grip: [0.21, 0.02, 0.05], hip: [0.03, 0.355, 0], bend: 0.14 });
    k(1.15, { pole: [0.08, 0.9], grip: [0.16, 0.02, 0.05], hip: [0, 0.365, 0], bend: 0.02 });
    // A nod of the whole back: until next month.
    k(1.45, { bend: 0.3, nod: 0.1 });
    k(1.7, { bend: 0.06, nod: 0, pole: [0.1, 0.95], grip: [0.15, 0, 0.05] });
  });
  during(t, "back", (k) => {
    k(0.3, { face: 0, bend: 0.05, hip: [0, 0.365, 0], reach: 0.65 });
    k(0.95, { hip: [-0.02, 0.24, 0], bend: 1.02, face: 0.25, pole: [0, 0], grip: [0.13, -0.27, 0.03] });
    k(0.95, { frontHand: [0.14, -0.27, -0.05], backHand: [0.02, -0.28, 0.08], fist: 1 });
    k(0.96, { frontFree: 0, backFree: 0 });
    k(1.06, { frontFree: 1, backFree: 1 });
    k(1.65, {
      hip: [0, 0.35, 0],
      bend: 0.25,
      face: 0.95,
      rope: 0,
      frontHand: [0.13, -0.18, -0.09],
      backHand: [0.13, -0.18, 0.09],
    });
    k(2.0, { ...AT_THE_NET, twist: 0 });
  });
  steps(t, "front", when("back", 1.1), when("back", 1.35), [0.05, -0.05]);
  steps(t, "back", when("back", 1.35), when("back", 1.6), [-0.06, 0.06]);
  pullsNet(t, LASTS - PULL * 4, LASTS + WORK_LASTS + PULL);
  return t;
}

// ---- The mates ----

// Stands with one hand high and one low on a pole that is planted beside the boat.
const AT_THE_POLE = {
  hip: [0, 0.36, 0.01],
  bend: 0.08,
  twist: 0.35,
  hipTurn: 0.35,
  front: [0.07, 0.03, -0.045],
  back: [-0.07, 0.03, 0.045],
  grip: [0.13, 0.0, 0.13],
  pole: [0.0, 1.5],
  reach: 0.36,
  apart: 0.17,
};
// Pushes the boat along: the hands go up the pole and the body leans on it.
function punts(t, from, to) {
  for (let at = from; at < to - 0.4; at += PUSH) {
    t.key(at, {
      ...AT_THE_POLE,
      hip: [0.02, 0.372, 0.01],
      bend: 0.0,
      grip: [0.14, 0.1, 0.12],
      pole: [0.0, 1.45],
    });
    t.key(at + PUSH * 0.45, {
      hip: [-0.03, 0.33, 0.01],
      bend: 0.36,
      grip: [0.13, -0.02, 0.12],
      pole: [0.0, 1.3],
      reach: 0.42,
    });
    t.key(at + PUSH * 0.7, {
      hip: [-0.01, 0.345, 0.01],
      bend: 0.22,
      grip: [0.13, 0.0, 0.12],
      pole: [0.0, 1.42],
      reach: 0.4,
    });
  }
  t.key(to, {
    ...AT_THE_POLE,
    hip: [0.02, 0.372, 0.01],
    bend: 0.0,
    grip: [0.14, 0.1, 0.12],
    pole: [0.0, 1.45],
  });
}

function mateOfBig() {
  const t = person(AT_THE_POLE);
  punts(t, -PUSH, PUSH);
  during(t, "seen", (k) => {
    k(1.4, { ...AT_THE_POLE });
    k(2.2, { ...AT_THE_POLE, hip: [0.01, 0.36, 0.01] });
  });
  during(t, "windUp", (k) => {
    // The end of the pole comes round to where his head was.
    k(0.35, { hip: [0, 0.36, 0.01], bend: 0.08, lean: 0 });
    k(0.62, { hip: [-0.02, 0.36, 0], bend: 0.0, lean: -0.05 });
    k(0.86, { hip: [-0.06, 0.2, -0.02], bend: 0.72, lean: -0.3, grip: [0.14, 0.08, 0.13] });
    k(1.25, { hip: [-0.06, 0.19, -0.02], bend: 0.75, lean: -0.32 });
  });
  during(t, "swing", (k) => {
    k(0.12, { hip: [-0.06, 0.19, -0.02], bend: 0.75, lean: -0.3 });
    k(0.6, { hip: [-0.02, 0.3, 0], bend: 0.35, lean: -0.05, grip: [0.14, 0.03, 0.13] });
  });
  during(t, "carried", (k) => k(0.6, { ...AT_THE_POLE, lean: 0 }));
  during(t, "jab", (k) => {
    k(0.35, { bend: 0.08, hip: [0, 0.36, 0.01] });
    k(0.6, { bend: 0.26, lean: 0.12, hip: [0.02, 0.35, 0.01] });
    k(1.3, { bend: 0.24, lean: 0.12, hip: [0.02, 0.35, 0.01] });
  });
  during(t, "slap", (k) => k(0.6, { bend: 0.05, lean: 0, hip: [0, 0.365, 0.01] }));
  holdsOn(t, 0.22);
  during(t, "push", (k) => {
    k(0.4, { ...AT_THE_POLE });
    // Leans with him, as if that helped.
    k(1.25, { bend: 0.3, hip: [0.04, 0.34, 0.01] });
    k(1.6, { bend: 0.24, hip: [0.02, 0.345, 0.01] });
    k(2.1, { bend: 0.36, hip: [0.05, 0.335, 0.01] });
  });
  during(t, "givesWay", (k) => {
    k(0.35, { bend: 0.05, hip: [-0.02, 0.35, 0.01] });
    k(0.9, { bend: 0.1, hip: [0, 0.355, 0.01] });
  });
  during(t, "shove", (k) => {
    k(0.3, { bend: 0.08, hip: [0, 0.36, 0.01], lean: 0 });
    k(0.52, { bend: -0.12, hip: [-0.03, 0.35, 0], lean: -0.08 });
  });
  during(t, "teeter", (k) => {
    // Leans the other way to keep the boat up.
    k(0.62, { lean: -0.32, hip: [-0.01, 0.33, -0.05], bend: 0.1 });
    k(0.95, { lean: -0.12, hip: [0, 0.34, -0.02] });
    k(1.25, { lean: -0.34, hip: [-0.01, 0.325, -0.05], bend: 0.12 });
    k(2.0, { lean: -0.36, hip: [-0.01, 0.32, -0.055], bend: 0.12 });
  });
  during(t, "fall", (k) => {
    k(0.3, { lean: -0.3, hip: [-0.01, 0.32, -0.05], bend: 0.15 });
    // Hangs on to his pole while the boat jumps.
    k(0.5, { lean: 0.12, hip: [-0.01, 0.28, 0.0], bend: 0.42, grip: [0.13, 0.05, 0.13] });
    k(0.75, { lean: -0.12, hip: [-0.02, 0.29, 0], bend: 0.36 });
  });
  during(t, "under", (k) => {
    k(0.3, { lean: 0.05, hip: [0, 0.34, 0], bend: 0.2, grip: [0.13, 0.0, 0.13] });
    k(0.85, { lean: 0.3, hip: [0.02, 0.33, -0.01], bend: 0.42, twist: 0.25 });
    k(1.4, { lean: 0.34, hip: [0.03, 0.325, -0.01], bend: 0.48 });
  });
  during(t, "up", (k) => {
    k(0.12, { lean: 0.34, hip: [0.03, 0.325, -0.01], bend: 0.48 });
    k(0.34, { lean: -0.05, hip: [-0.02, 0.36, 0], bend: -0.12 });
    k(1.0, { lean: 0.0, hip: [0, 0.36, 0], bend: 0.0, twist: 0.3 });
  });
  during(t, "laugh", (k) => {
    // Points at him, doubles over, slaps his knee twice, and wipes his eyes.
    k(0.0, { backFree: 0, backHand: [0.05, -0.1, 0.16], face: 0 });
    k(0.12, { backFree: 0.4 });
    k(0.25, { backFree: 1, backHand: [0.17, 0.02, 0.16], twist: 0.2, face: 0.2 });
    k(0.7, { backHand: [0.18, 0.0, 0.17], face: 0.3 });
    for (let i = 0; i < 17; i++) {
      const at = 0.3 + i * 0.125;
      const over = Math.min(1, Math.max(0, (at - 0.6) / 0.35)) * Math.min(1, Math.max(0, (2.35 - at) / 0.4));
      const shake = i % 2 ? 0.045 : -0.045;
      k(at, {
        bend: -0.1 + over * 0.85 + shake,
        hip: [-0.03 * over, 0.36 - over * 0.05 + (i % 2 ? 0.008 : -0.005), 0],
      });
      k(at, { nod: -0.12 + over * 0.05 });
    }
    k(1.0, { backHand: [0.13, 0.02, 0.12] });
    k(1.16, { backHand: [0.1, -0.22, 0.07] });
    k(1.32, { backHand: [0.15, -0.05, 0.12] });
    k(1.48, { backHand: [0.1, -0.22, 0.07] });
    k(1.85, { backHand: [0.09, -0.2, 0.08] });
    k(2.25, { backHand: [0.1, 0.09, 0.045] });
    k(2.5, { backHand: [0.1, 0.085, -0.005], bend: 0.05 });
  });
  during(t, "hand", (k) => {
    // Lets the pole lean, comes forward, kneels and reaches down.
    k(0.0, { frontFree: 0, backFree: 1, nod: 0, root: [0, 0, 0] });
    k(0.1, { frontFree: 0.4 });
    k(0.2, { frontFree: 1, frontHand: [0.1, -0.16, -0.12], backHand: [0.08, -0.15, 0.13], face: 0.4 });
    k(0.5, { root: [0.16, 0, -0.02], bend: 0.2, hip: [0, 0.35, 0], face: 0.75, twist: 0, hipTurn: 0 });
    k(0.9, { root: [0.24, 0, -0.05], bend: 0.72, hip: [-0.05, 0.19, 0], face: 1.1 });
    k(0.9, { frontHand: [0.2, -0.17, -0.06], backHand: [0.2, -0.17, 0.05] });
    k(1.15, { bend: 0.95, frontHand: [0.21, -0.15, -0.04], backHand: [0.2, -0.17, 0.05], fist: 1 });
    k(1.4, { bend: 0.92, hip: [-0.05, 0.19, 0], face: 1.1 });
  });
  steps(t, "front", when("hand", 0.18), when("hand", 0.42), [0.06, -0.05], 0.05);
  steps(t, "back", when("hand", 0.42), when("hand", 0.66), [-0.07, 0.06], 0.05);
  steps(t, "front", when("hand", 0.66), when("hand", 0.86), [0.09, -0.06], 0.04);
  during(t, "heave", (k) => {
    k(0.2, { bend: 1.02, hip: [-0.03, 0.185, 0] });
    k(0.65, {
      bend: 0.5,
      hip: [-0.11, 0.215, 0],
      frontHand: [0.19, -0.13, -0.05],
      backHand: [0.18, -0.14, 0.05],
    });
    k(0.85, { bend: 0.44, hip: [-0.12, 0.215, 0] });
    k(1.05, {
      bend: 1.05,
      hip: [-0.01, 0.185, 0],
      frontHand: [0.21, -0.15, -0.05],
      backHand: [0.21, -0.17, 0.05],
    });
    k(1.3, { bend: 0.95, hip: [-0.03, 0.185, 0] });
  });
  during(t, "again", (k) => {
    k(0.18, { bend: 0.82, hip: [-0.05, 0.2, 0] });
    k(0.36, { bend: 1.04, hip: [-0.02, 0.18, 0] });
    k(0.75, {
      bend: 0.35,
      hip: [-0.12, 0.235, 0],
      frontHand: [0.19, -0.12, -0.06],
      backHand: [0.18, -0.13, 0.05],
    });
    k(1.0, { bend: -0.05, hip: [-0.13, 0.27, 0], root: [0.17, 0, -0.06], frontHand: [0.19, -0.1, -0.08] });
    k(1.0, { backHand: [0.18, -0.1, 0.07] });
    k(1.35, {
      bend: 0.15,
      hip: [-0.04, 0.32, 0],
      root: [0.08, 0, -0.03],
      frontHand: [0.12, -0.15, -0.12],
      fist: 0,
    });
    k(1.35, { backHand: [0.12, -0.15, 0.12], face: 0.7 });
    k(1.7, { bend: 0.05, hip: [0, 0.36, 0], root: [0, 0, 0], face: 0.35, frontHand: [0.05, -0.23, -0.13] });
    k(1.7, { backHand: [0.05, -0.23, 0.13] });
  });
  steps(t, "back", when("again", 0.85), when("again", 1.05), [-0.13, 0.06], 0.03);
  steps(t, "front", when("again", 1.1), when("again", 1.35), [0.06, -0.05], 0.05);
  steps(t, "back", when("again", 1.4), when("again", 1.6), [-0.06, 0.05], 0.04);
  during(t, "stands", (k) => {
    // A pat on the back of whoever is still down there, and then he bends for the cloth that lies behind him.
    k(0.1, { bend: 0.15, root: [0.0, 0, 0] });
    k(0.35, { bend: 0.45, root: [0.05, 0, 0], frontHand: [0.22, -0.1, -0.02] });
    k(0.47, { frontHand: [0.22, -0.17, -0.02] });
    k(0.59, { frontHand: [0.22, -0.1, -0.02] });
    k(0.71, { frontHand: [0.22, -0.17, -0.02] });
    k(0.8, { bend: 0.4, hip: [0, 0.35, 0], frontHand: [0.12, -0.18, -0.1], backHand: [0.08, -0.22, 0.12] });
    k(1.2, { bend: 1.02, hip: [-0.02, 0.24, 0], root: [0, 0, 0], backHand: [0.13, -0.27, 0.05], fist: 1 });
    k(1.25, { bend: 1.02, frontHand: [0.05, -0.23, -0.13] });
    k(1.5, { bend: 0.4, hip: [0, 0.34, 0], backHand: [0.1, -0.2, 0.1] });
  });
  during(t, "shake", (k) => {
    // Both arms up in front of his face.
    k(0.12, { frontHand: [0.06, -0.2, -0.13], backHand: [0.06, -0.2, 0.13], bend: 0.05 });
    k(0.35, {
      frontHand: [0.14, 0.09, -0.04],
      backHand: [0.13, 0.05, 0.06],
      bend: -0.05,
      lean: -0.12,
      hip: [-0.05, 0.34, -0.01],
    });
    k(1.0, { frontHand: [0.14, 0.08, -0.04], backHand: [0.13, 0.04, 0.06], lean: -0.1 });
    k(1.2, {
      frontHand: [0.1, -0.15, -0.1],
      backHand: [0.1, -0.2, 0.12],
      lean: 0,
      hip: [0, 0.35, 0],
      bend: 0.12,
    });
  });
  during(t, "dries", (k) => {
    // Throws him a cloth.
    k(-0.02, { backHand: [0.04, -0.24, 0.13], twist: 0.35, fist: 1 });
    k(0.12, { backHand: [0.21, -0.08, 0.08], twist: -0.05, bend: 0.1 });
    k(0.5, { backHand: [0.06, -0.23, 0.13], twist: 0.2, bend: 0.04, fist: 0 });
    // Hands on his hips, shaking his head.
    k(0.95, {
      frontHand: [0.02, -0.2, -0.105],
      backHand: [0.02, -0.2, 0.105],
      bend: -0.03,
      hip: [0, 0.368, 0],
    });
    k(1.3, { look: 0.25 });
    k(1.55, { look: -0.25 });
    k(1.8, { look: 0.2 });
    k(2.1, { look: 0 });
  });
  during(t, "dries", (k) => {
    // Then he bends for the pole that was dropped, and gives it back.
    k(2.6, { hip: [0, 0.365, 0], bend: 0.05 });
    k(3.0, {
      hip: [-0.02, 0.23, 0],
      bend: 1.05,
      frontHand: [0.14, -0.27, -0.02],
      backHand: [0.03, -0.22, 0.13],
      fist: 1,
    });
  });
  during(t, "throws", (k) => {
    k(0.1, { frontHand: [0.16, -0.08, -0.05], backHand: [0.06, -0.2, 0.13], bend: 0.1, hip: [0, 0.36, 0] });
    // Leans back a little from what lands at his feet.
    k(0.75, { bend: 0.04 });
    k(0.95, { bend: -0.05, hip: [-0.02, 0.365, 0] });
  });
  during(t, "friends", (k) => {
    k(0.0, {
      frontHand: [0.16, -0.08, -0.05],
      backHand: [0.06, -0.2, 0.13],
      fist: 1,
      bend: 0.1,
      hip: [0, 0.36, 0],
    });
    k(0.24, { frontHand: [0.23, -0.02, 0.13], bend: 0.3, twist: -0.3, hip: [0.05, 0.35, 0] });
    k(0.36, { frontHand: [0.23, -0.02, 0.13] });
    k(0.6, { frontHand: [0.08, -0.15, -0.08], bend: 0.04, twist: 0.2, face: 0.1, hip: [0, 0.36, 0] });
    k(1.0, { frontHand: [0.1, 0.0, 0.08], backHand: [0.12, -0.1, 0.15] });
    k(1.1, { frontFree: 1, backFree: 1, ...pick(AT_THE_POLE, "grip", "pole", "reach", "apart") });
    k(1.3, { frontFree: 0, backFree: 0, face: 0 });
  });
  punts(t, LASTS - PUSH * 2, LASTS + WORK_LASTS + PUSH);
  return t;
}

// What both mates do when the boats rock after the jump: bend their knees and hold on to the pole.
function holdsOn(t, late) {
  during(t, "sweep", (k) => k(0.6, { hip: [0, 0.36, 0.01], bend: 0.08, lean: 0 }));
  during(t, "wobble", (k) => {
    k(late - 0.1, { hip: [-0.01, 0.29, 0], bend: 0.32, lean: 0.16, grip: [0.13, 0.05, 0.13] });
    k(late + 0.28, { hip: [0, 0.28, 0], bend: 0.36, lean: -0.2 });
    k(late + 0.65, { hip: [0, 0.3, 0], bend: 0.28, lean: 0.12 });
    k(late + 1.1, { hip: [0, 0.35, 0.01], bend: 0.12, lean: 0, grip: [0.13, 0.0, 0.13] });
  });
}

function mateOfSmall() {
  const t = person(AT_THE_POLE);
  punts(t, -PUSH, PUSH);
  during(t, "seen", (k) => k(1.8, { ...AT_THE_POLE }));
  during(t, "swing", (k) => {
    k(0.1, { ...AT_THE_POLE });
    // Pulls his head in too, although it's nowhere near him.
    k(0.32, { hip: [-0.02, 0.3, 0], bend: 0.3, lean: -0.1 });
    k(0.75, { hip: [0, 0.355, 0.01], bend: 0.1, lean: 0 });
  });
  during(t, "jab", (k) => {
    k(0.3, { hip: [0, 0.36, 0.01], bend: 0.08 });
    k(0.5, { hip: [0.03, 0.35, 0.01], bend: 0.25 });
    k(1.2, { hip: [0.01, 0.36, 0.01], bend: 0.12 });
  });
  holdsOn(t, 0.05);
  during(t, "push", (k) => {
    k(0.4, { ...AT_THE_POLE });
    k(1.3, { bend: 0.02, hip: [-0.03, 0.35, 0.01] });
    k(2.1, { bend: -0.02, hip: [-0.05, 0.345, 0.01] });
  });
  during(t, "shove", (k) => {
    k(0.0, { bend: 0.1, hip: [0, 0.355, 0.01] });
    k(0.32, { bend: 0.3, hip: [0.04, 0.34, 0.01] });
  });
  during(t, "teeter", (k) => {
    // Beats the air with a fist: go on, go on.
    k(0.0, { backFree: 0, backHand: [0.1, -0.05, 0.14] });
    k(0.3, { backFree: 1, bend: 0.1, hip: [0, 0.36, 0.01], fist: 1 });
    for (let i = 0; i < 6; i++) {
      k(0.4 + i * 0.25, { backHand: i % 2 ? [0.13, -0.02, 0.13] : [0.07, 0.17, 0.13] });
    }
    k(2.0, { backHand: [0.1, 0.1, 0.13], bend: 0.05 });
  });
  during(t, "fall", (k) => {
    k(0.35, { backHand: [0.08, 0.14, 0.13], bend: -0.05, hip: [0, 0.372, 0.01] });
    // Both arms up.
    k(0.55, { backHand: [0.03, 0.24, 0.12], bend: -0.12 });
  });
  during(t, "under", (k) => {
    k(0.35, { backHand: [0.03, 0.22, 0.12], bend: -0.1, hip: [0, 0.37, 0.01] });
    k(0.9, { backHand: [0.1, -0.1, 0.13], bend: 0.22, lean: 0.2, hip: [0.02, 0.35, 0] });
    k(1.4, { backHand: [0.1, -0.12, 0.13], bend: 0.28, lean: 0.24 });
  });
  during(t, "up", (k) => {
    k(0.15, { bend: 0.28, lean: 0.24 });
    k(0.4, { bend: -0.05, lean: 0, hip: [0, 0.37, 0.01], fist: 0 });
  });
  during(t, "laugh", (k) => {
    k(0.2, { backHand: [0.09, -0.16, 0.03] });
    for (let i = 0; i < 18; i++) {
      const at = 0.3 + i * 0.125;
      k(at, {
        bend: 0.1 + Math.sin(i * 0.5) * 0.14 + (i % 2 ? 0.03 : -0.03),
        hip: [0, 0.355 + (i % 2 ? 0.006 : -0.004), 0.01],
      });
    }
    k(2.6, { backHand: [0.1, -0.12, 0.12], bend: 0.08 });
  });
  during(t, "hand", (k) => {
    k(0.3, { backFree: 1 });
    k(0.5, { backFree: 0, ...AT_THE_POLE });
  });
  during(t, "again", (k) => {
    k(0.3, { ...AT_THE_POLE });
    k(0.8, { bend: -0.04, hip: [-0.02, 0.365, 0.01] });
    k(1.4, { bend: 0.06, hip: [0, 0.36, 0.01] });
  });
  punts(t, LASTS - PUSH * 2, LASTS + WORK_LASTS + PUSH);
  return t;
}

export const CAST = { big: big(), small: small(), mateOfBig: mateOfBig(), mateOfSmall: mateOfSmall() };
Object.values(CAST).forEach((tracks) => tracks.beginAsItEnds(LASTS, when("seen"), when("seen", 0.9)));

// ---- Who looks at what, from when. A place is somebody's head or chest, the end of a pole, or a spot on the water. ----
const looks = (list) => list.map(([at, target]) => ({ at, target }));
export const EYES = {
  big: looks([
    [0, "net"],
    [when("seen", 0.15), "small.head"],
    [when("seen", 0.85), "pole"],
    [when("seen", 1.5), "small.head"],
    [when("carried", 0.0), "pole"],
    [when("carried", 0.35), "small.head"],
    [when("jab", 0.38), "small.tip"],
    [when("jab", 1.05), "small.head"],
    [when("slap", 0.25), "small.tip"],
    [when("sweep", 0.0), "small.feet"],
    [when("wobble", 0.1), "water"],
    [when("wobble", 1.1), "small.head"],
    [when("givesWay", 0.2), "water"],
    [when("givesWay", 0.65), "small.head"],
    [when("teeter", 0.3), "water"],
    [when("teeter", 1.35), "mateOfBig.head"],
    [when("fall", 0.0), "sky"],
    [when("up", 0.1), "sky"],
    [when("up", 0.7), "player"],
    [when("laugh", 0.25), "mateOfBig.head"],
    [when("again", 1.05), "deck"],
    [when("stands", 0.9), "player"],
    [when("shake", 0.0), "ahead"],
    [when("shake", 1.1), "mateOfBig.head"],
    [when("dries", 0.55), "ahead"],
    [when("dries", 2.7), "deck"],
    [when("throws", 0.2), "heap"],
    [when("throws", 1.0), "mateOfBig.head"],
    [when("friends", 0.4), "small.head"],
    [when("back", 0.35), "deck"],
    [when("back", 1.0), "net"],
  ]),
  small: looks([
    [0, "net"],
    [when("seen", 0.55), "big.head"],
    [when("seen", 1.1), "pole"],
    [when("seen", 1.75), "big.head"],
    [when("windUp", 0.45), "big.tip"],
    [when("swing", 0.12), "deck"],
    [when("swing", 0.4), "big.tip"],
    [when("carried", 0.1), "big.head"],
    [when("jab", 0.1), "big.belly"],
    [when("jab", 0.7), "big.head"],
    [when("slap", 0.4), "tip"],
    [when("sweep", 0.05), "big.tip"],
    [when("wobble", 0.05), "water"],
    [when("wobble", 1.0), "big.head"],
    [when("shove", 0.0), "big.chest"],
    [when("teeter", 0.2), "big.head"],
    [when("under", 0.3), "splash"],
    [when("up", 0.15), "big.head"],
    [when("shake", 0.3), "deck"],
    [when("shake", 0.95), "big.head"],
    [when("back", 0.55), "deck"],
    [when("back", 1.2), "net"],
  ]),
  mateOfBig: looks([
    [0, "ahead"],
    [when("seen", 0.3), "small.head"],
    [when("windUp", 0.2), "big.tip"],
    [when("swing", 0.35), "big.head"],
    [when("jab", 0.4), "small.tip"],
    [when("slap", 0.6), "small.head"],
    [when("shove", 0.2), "big.head"],
    [when("under", 0.2), "splash"],
    [when("up", 0.15), "big.head"],
    [when("throws", 0.68), "heap"],
    [when("friends", 0.05), "big.head"],
    [when("friends", 0.7), "small.head"],
    [when("back", 0.6), "ahead"],
  ]),
  mateOfSmall: looks([
    [0, "ahead"],
    [when("seen", 0.6), "big.head"],
    [when("under", 0.2), "splash"],
    [when("up", 0.15), "big.head"],
    [when("back", 0.6), "ahead"],
  ]),
};

// ---- What a pole has to touch, and from when to when. Before and after that, it goes where the keys above put it. ----
// `meets` is a place between the two: how far from the middle towards the big one, how high above the water, and how far out.
export const TOUCHES = [
  { who: "small", at: HIT, until: when("teeter", 0.12), before: 0.14, after: 0.25, target: "big.chest" },
  ...[
    [TAPS[0], 0.02, 0.62],
    [TAPS[1], 0.02, 0.6],
    [SLAP, 0.05, 0.5],
    [CLACKS[0], 0, 0.78],
    [CLACKS[1], 0, 0.36],
    [CLACKS[2], 0, 0.84],
  ].map(([at, along, high]) => ({
    who: "both",
    at,
    until: at,
    before: 0.17,
    after: 0.16,
    meets: [along, high, 0.06],
  })),
  { who: "both", at: LOCKED, until: LETS_GO, before: 0.4, after: 0.15, meets: [0, 0.82, 0.05] },
];

// How far the middle of each boat is from the middle between them.
export const BOATS = makeTracks({ apart: 1.5 })
  .key(0, { apart: 1.5 })
  .key(when("seen", 0.3), { apart: 1.47 })
  .key(when("seen", 1.9), { apart: 0.93 })
  .key(when("taunt", 0.6), { apart: 0.895 })
  .key(when("clacks", 0.9), { apart: 0.895 })
  .key(when("push", 1.0), { apart: 0.85 })
  .key(when("givesWay", 0.1), { apart: 0.845 })
  .key(when("givesWay", 0.9), { apart: 0.895 })
  .key(when("teeter", 0), { apart: 0.9 })
  .key(when("friends", 0.9), { apart: 0.9 })
  .key(when("friends", 1.6), { apart: 0.92 })
  .key(LASTS - 0.7, { apart: 1.49 })
  .key(LASTS, { apart: 1.5 });

// What pushes the boats besides the people who stand in them: `nose` down, `side` down towards the player, all of it `up`, and
// `back` away from the other boat. `boat` is 0 for the small one's and 1 for the big one's.
export const KNOCKS = [
  { at: PASSES, boat: 1, nose: 0.15, side: -0.5 },
  { at: SLAP, boat: 0, nose: 0.35, side: 0 },
  { at: SWEEPS, boat: 1, side: -0.35 },
  { at: HIT, boat: 1, nose: -0.25, side: 0.5, back: 0.35 },
  { at: HIT, boat: 0, nose: 0.15, back: 0.12 },
  { at: LEAVES_THE_BOAT + 0.05, boat: 1, side: 1.6, back: 0.1 },
  { at: SPLASH + 0.12, boat: 1, side: -2.2, up: 0.35 },
  { at: SPLASH + 0.55, boat: 0, side: -0.9, up: 0.2 },
  { at: SLIPS, boat: 1, side: -0.6 },
];
