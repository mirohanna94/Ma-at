// A carved wall from public/walls/, shown above a scene or in a small window.
import { make } from "../lib/dom.js";

export function wallPicture(name) {
  const picture = make("img", "carved");
  picture.alt = "";
  picture.src = "walls/" + name + ".webp";
  // With no connection the scene goes on without its picture.
  picture.onerror = () => picture.remove();
  return picture;
}
