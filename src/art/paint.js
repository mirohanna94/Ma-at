// Gives every corner of a shape one colour, in the form that all the game's models share.
import { BufferAttribute, Color } from "three";

export function paint(shape, colour) {
  const flat = shape.index ? shape.toNonIndexed() : shape;
  const { r, g, b } = new Color(colour);
  const numbers = new Float32Array(flat.attributes.position.count * 3);
  for (let i = 0; i < numbers.length; i += 3) {
    numbers.set([r, g, b], i);
  }
  flat.setAttribute("color", new BufferAttribute(numbers, 3));
  flat.deleteAttribute("uv");
  return flat;
}
