// Helps the tests walk through a stay in a city.

// Gets past whoever is talking, without a child, until an option with these words turns up, and picks it.
export function goTo(scene, words) {
  for (let count = 0; scene && count < 20; count++) {
    const option = scene.opts.find((item) => item.t.includes(words));
    if (option) {
      return option.f();
    }
    scene = (
      scene.opts.find((item) => /The children stayed|Go on|That’s all|I hear you/.test(item.t)) ||
      scene.opts[0]
    ).f();
  }
  throw new Error("Never came to: " + words);
}
