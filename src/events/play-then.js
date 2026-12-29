// Plays a scene to its end, whatever the player picks, and then carries on with something else.
export function playThen(scene, next) {
  if (!scene) {
    return next();
  }
  if (scene.read) {
    const { read } = scene;
    scene = { ...scene, read: { ...read, done: (result) => playThen(read.done(result), next) } };
  }
  const options = scene.opts && scene.opts.length ? scene.opts : [{ t: "Go on.", f: () => null }];
  return {
    ...scene,
    opts: options.map((option) => ({
      ...option,
      t: option.t === "Back to the boat." ? "Go on." : option.t,
      f: () => {
        const answer = option.f();
        return playThen(answer && { who: scene.who, wall: scene.wall, ...answer }, next);
      },
    })),
  };
}
