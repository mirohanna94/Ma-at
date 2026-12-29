// Where each place in Thebes is. `at` is where its sign points, `eye` and `look` are the camera while you talk there, and
// somebody walks out of the door at `from` to `stand` and meets you.
import { HOMES, river } from "./land.js";
import { place } from "./quarters.js";

const DOCK = river(66);
const inStreet = (x, y, z) => [HOMES.x + x, y, HOMES.z + z];

const quarterSpot = (side) => ({
  quarter: side,
  at: place(side, 0, 21, 8),
  eye: place(side, -5, 11.5, -69),
  look: place(side, 1, 5, -30),
  from: place(side, -8, 0, -34),
  stand: place(side, 1.2, 0, -52),
  cloth: "#d9b04a",
});

export const SPOTS = {
  house: { at: [-61, 4.5, 7], eye: [-71.5, 3, -1.6], look: [-61, 1.5, 5.4] },
  market: { at: [-178, 4, 66], eye: [-214, 11, 88], look: [-176, 1.5, 62], wide: true },
  temple: {
    at: [-2, 13, 0],
    eye: [-41, 4.2, 8],
    look: [-13, 7.6, -5.5],
    from: [-4, 0.1, 0],
    stand: [-28.5, 0.1, 2.6],
    priest: true,
    cloth: "#f4eddc",
  },
  quay: {
    at: [DOCK + 132, 5, 66],
    eye: [DOCK + 158, 7.6, 79],
    look: [DOCK + 139, 1.6, 67],
    from: [DOCK + 163, 0.3, 60],
    stand: [DOCK + 146.5, 0.42, 69],
  },
  lessons: { at: [-40, 5, -48], eye: [-52, 6.5, -26], look: [-37, 1.2, -50], wide: true },
  life: {
    at: [-28, 9, -66],
    eye: [-41, 2.8, -54.4],
    look: [-33, 2.6, -64],
    from: [-34, 0.4, -65],
    stand: [-33, 0.4, -59],
    priest: true,
    cloth: "#f4eddc",
  },
  granary: {
    at: [-46, 4, 56],
    eye: [-76.5, 7.4, 63],
    look: [-55, 1.2, 56.5],
    from: [-52, 0, 56],
    stand: [-66.5, 0, 58.6],
  },
  camp: { at: [-33, 6, 107], eye: [-60, 5.4, 112], look: [-34, 1.4, 106] },
  south: quarterSpot("south"),
  north: quarterSpot("north"),
  streets: { at: inStreet(0, 9, 0), eye: inStreet(-9, 21, 42), look: inStreet(0, 0, 0), wide: true },
  bread: { at: inStreet(-14, 3.6, -8), eye: inStreet(-10.4, 2.5, -0.2), look: inStreet(-13.4, 1.2, -8) },
  well: { at: inStreet(-2, 3.2, 3), eye: inStreet(-6.4, 2.6, 9.4), look: inStreet(-1.6, 1.1, 3) },
  fight: { at: inStreet(13, 3, -7), eye: inStreet(9.8, 2.7, 0.4), look: inStreet(13.2, 1.2, -7.4) },
  child: { at: inStreet(13, 2.4, 6.4), eye: inStreet(9.8, 2.9, 11.6), look: inStreet(12.6, 0.5, 6.2) },
  // the girl once she has grown up
  grown: { at: inStreet(3.6, 3.2, 15), eye: inStreet(9.4, 2.6, 19), look: inStreet(3.6, 1.3, 15) },
};

// The view from above, with every sign to choose from. `tall` is for a phone held upright.
export const VIEWS = {
  thebes: {
    eye: [-432, 172, 58],
    look: [-134, 0, 50],
    tall: { eye: [-196, 236, 500], look: [-136, 0, 104] },
  },
  street: {
    eye: SPOTS.streets.eye,
    look: SPOTS.streets.look,
    tall: { eye: inStreet(-13, 34, 62), look: inStreet(0, 0, 0) },
  },
};
