// The crowns on the carved faces. Each picture is taken from the side of the same model that stands in the room of crowns
// (tools/real-faces/make_side_views.cjs), and laid on the brow here, so that any of these faces can wear it. The great wife's crown isn't
// one of them: it was cut from a real wall, and has pictures of its own (make_crown.py).
export const crownPicture = ({ kind, taste }) => "faces/crown-" + kind + (taste ? "-" + taste : "");
export const isTall = (kind) => kind === "blue" || kind === "double";

// Where it crosses the brow and the back of the head, on a face 440 wide.
const SEATS = {
  chubby: [270, 113, 98, 135],
  palm: [285, 84, 66, 104],
  smooth: [284, 124, 92, 140],
  kneeling: [280, 92, 52, 118],
  basket: [290, 95, 53, 121],
  goddess: [291, 101, 62, 112],
  tall: [298, 107, 82, 121],
  flowers: [289, 117, 70, 124],
  veil: [320, 117, 107, 130],
  king: [306, 106, 52, 108],
  nubianwig: [278, 92, 30, 121],
};
// The crowns on their pictures: half of the way from the brow to the back, and how far up each goes, both in the picture's own pixels.
// All of them have the middle of the head at `MIDDLE`.
const MIDDLE = [550, 1200];
const CROWNS = {
  circlet: { half: 361, up: 0 },
  band: { half: 361, up: 0 },
  blue: { half: 351, up: 215 },
  double: { half: 367, up: 372 },
};
// How far the head tilts with each mood, in degrees, as in make_faces.py. It turns round a place in the neck.
const TILTS = { calm: 0, pleased: -2, angry: 3, afraid: -4, hurt: 6 };
const NECK = [196, 420];

export function withCrown(face, crown, kind, file) {
  const [name, mood] = file.slice("faces/".length).split("-");
  const seat = SEATS[name];
  if (!seat || !crown) {
    return face;
  }
  const canvas = document.createElement("canvas");
  canvas.width = face.naturalWidth;
  const { half, up } = CROWNS[kind];
  const size = canvas.width / 440;
  canvas.height = face.naturalHeight + up * size;
  const pen = canvas.getContext("2d");
  pen.translate(0, up * size);
  pen.drawImage(face, 0, 0);
  pen.scale(size, size);
  pen.translate(...NECK);
  pen.rotate((TILTS[mood] * 0.7 * Math.PI) / 180);
  pen.translate(-NECK[0], -NECK[1]);
  const [frontX, frontY, backX, backY] = seat;
  const scale = Math.hypot(frontX - backX, frontY - backY) / (half * 2);
  pen.translate((frontX + backX) / 2, (frontY + backY) / 2);
  pen.rotate(Math.atan2(frontY - backY, frontX - backX));
  pen.scale(scale, scale);
  pen.translate(-MIDDLE[0], -MIDDLE[1]);
  // Its shadow falls only on her head.
  pen.globalCompositeOperation = "source-atop";
  pen.filter = "brightness(0) blur(5px) opacity(0.6)";
  pen.drawImage(crown, 4, 10);
  pen.filter = "none";
  pen.globalCompositeOperation = "source-over";
  pen.drawImage(crown, 0, 0);
  return canvas;
}
