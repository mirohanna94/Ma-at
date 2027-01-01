// The shape of the scribe's door on the screen, however close you are to it.
const NEAREST = 0.004;

// The part of a flat shape that lies in front of the camera. Its corners are measured from the camera, which looks along -z.
export function inFront(corners) {
  return corners.flatMap((here, index) => {
    const last = corners.at(index - 1);
    const shown = here.z < -NEAREST;
    if (shown === last.z < -NEAREST) {
      return shown ? [here] : [];
    }
    const edge = last.clone().lerp(here, (-NEAREST - last.z) / (here.z - last.z));
    return shown ? [edge, here] : [edge];
  });
}

// Where the corners are on the screen, in hundredths of its width and height from the top left. One lonely corner shows nothing.
export function outline(corners, lens) {
  const places = corners.map((corner) => {
    const { x, y } = corner.clone().applyMatrix4(lens);
    return [50 + x * 50, 50 - y * 50];
  });
  const offScreen = [0, 1].some(
    (way) => places.every((place) => place[way] < 0) || places.every((place) => place[way] > 100),
  );
  return places.length < 3 || offScreen ? [[0, 0]] : places;
}
