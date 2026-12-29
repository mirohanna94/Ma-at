// Where a raid happens. The battle and the camera know nothing about Thebes: they read every place from a description like
// this one, so another city needs only its own. The road runs along x, with the river at the low end and the temple at the high end.
const pairs = (from, step, count, z, size) => Array.from({ length: count * 2 }, (_, k) => [from - (k >> 1) * step, k % 2 ? z : -z, 0.35, ...size]);

export const THEBES = {
  name: "Thebes",
  road: { half: 11, rams: 13.5 }, // half its width, and how far out its row of statues stands
  quay: -229, // where the boats are
  camp: -132, // how far the first of them have come when it begins
  line: -58, // where the guard stands
  wall: { x: -70, gap: 4.2, reach: 23.6, high: 3, tower: { from: 3.9, to: 6.5, high: 4.3 } }, // where a city wall would cross the road
  gate: { x: 7, half: 4.2, high: 14.5 }, // the temple gate
  hall: { x0: 17, x1: 57, half: 2.5 }, // the room behind it where men can wait
  front: { x0: 0, x1: 14, reach: 49, high: 32 }, // the walls on both sides of the gate
  market: { x0: -128, x1: -72, z0: 26, z1: 34 },
  granary: { bins: [[-46, 43], [-46, 56], [-46, 69], [-35, 43], [-35, 56]], yard: [-52, 56], door: [-68, 56] },
  flank: [[-120, 28], [-92, 44], [-68, 56]], // the way round the guard, from the quay to the granary
  shelter: [[-44, 25], [-20, 26]], // the way from the market to the back of the guard
  away: [-14, 100], // where people run who don't go into the temple
  treasure: [[-6, -4], [-22, -24], [-20, -80]], // the way the gold is carried out
  clear: [[-14, 70, -4.2, 4.2]], // where a man can walk although the plan of the ground (thebes-ground.json) shows something: the gate stood shut
  ruin: [[2, -18], [2, 16], [2, -34], [2, 30]], // what burns if the city is lost
  // what nobody can walk through: middle x and z, a margin, half its size along x and z
  solids: [
    ...pairs(-24, 6, 34, 13.5, [1.05, 2.8]), ...[-1, 1].flatMap((s) => [[7, s * 26.5, 0.4, 6.5, 22.5], [-8, s * 11.5, 0.4, 4.4, 3.4]]),
    [-27, 56, 0.4, 0.5, 23], [-42, 33.5, 0.4, 15.5, 0.5], [-42, 78.5, 0.4, 15.5, 0.5], [-57.5, 42, 0.4, 0.6, 8.5], [-57.5, 70, 0.4, 0.6, 8.5],
    ...Array.from({ length: 6 }, (_, k) => [-35 - (k % 2) * 11, 43 + Math.floor(k / 2) * 13, 0.4, 4.5, 4.5]),
  ],
};
