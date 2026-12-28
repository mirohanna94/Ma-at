// The rooms of the palace that have a picture, and where things are in each of them: across and down, from 0 to 1.
// Written by tools/palace-room/convert.py. Run `npx prettier --write src/text/rooms.js` afterwards.
export const ROOMS = {
  door: { wide: {}, tall: {} },
  pray: { wide: {}, tall: {} },
  sit: {
    wide: {
      shrine: [0.036, 0.69],
      bed: [0.7386, 0.6738],
      box: [0.4771, 0.5802],
      window: [0.5739, 0.1547],
      stool: [0.135, 0.8],
    },
    tall: { shrine: [0.135, 0.34], box: [0.7097, 0.3375], window: [0.8573, 0.1371], stool: [0.22, 0.43] },
  },
  dark: { wide: {}, tall: {} },
};

export const roomPictures = (shape) => Object.keys(ROOMS).map((room) => `rooms/${room}-${shape}`);
