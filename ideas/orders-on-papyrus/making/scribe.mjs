// Takes one man out of the game's people (src/assets/people) for the scribe: his body without hands, his hair and his kilt.
// Run from the top of the repository: node ideas/orders-on-papyrus/making/scribe.mjs
import fs from "node:fs";
const list = JSON.parse(fs.readFileSync("src/assets/people/shapes.json"));
const file = fs.readFileSync("src/assets/people/shapes.bin");
const bytes = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
const HANDS = [8, 12];
const chunks = [];
let at = 0;
const parts = {};
const add = (numbers) => {
  const start = at;
  const bits = Buffer.from(numbers.buffer, numbers.byteOffset, numbers.byteLength);
  chunks.push(bits, Buffer.alloc((4 - (bits.length % 4)) % 4));
  at += bits.length + ((4 - (bits.length % 4)) % 4);
  return start;
};
for (const [name, part] of [
  ["body", "man"],
  ["hair", "man.cap"],
  ["kilt", "man.kilt"],
]) {
  const level = list.parts[part].levels[0];
  const read = (Type, key, each) => new Type(bytes, level[key], level.points * each);
  const [bones, holds] = [read(Uint8Array, "bones", 4), read(Uint8Array, "holds", 4)];
  const inHand = (point) =>
    [0, 1, 2, 3].reduce(
      (sum, i) => sum + (HANDS.includes(bones[point * 4 + i]) ? holds[point * 4 + i] : 0),
      0,
    ) > 90;
  const all = new Uint16Array(bytes, level.order, level.corners);
  const order = [];
  for (let i = 0; i < all.length; i += 3) {
    if (![0, 1, 2].some((corner) => inHand(all[i + corner]))) order.push(all[i], all[i + 1], all[i + 2]);
  }
  parts[name] = {
    points: level.points,
    corners: order.length,
    place: add(read(Uint16Array, "place", 3)),
    facing: add(read(Int8Array, "facing", 4)),
    picture: add(read(Uint16Array, "picture", 2)),
    bones: add(bones),
    holds: add(holds),
    order: add(Uint16Array.from(order)),
  };
}
const out = new URL("../table/", import.meta.url);
fs.writeFileSync(new URL("scribe-body.bin", out), Buffer.concat(chunks));
fs.writeFileSync(
  new URL("scribe-body.json", out),
  JSON.stringify({ low: list.low, high: list.high, joints: list.bodies.man.joints, parts }),
);
console.log(at);
