// Lets a meeting go on: questions you can ask before you decide. Asking one never ends the scene.

// Each of `asks` is { t: the question, text: the answer, mood, who: only if somebody else answers }.
export function withQuestions({ asks, ...scene }) {
  if (!asks?.length) {
    return scene;
  }
  const choices = (left) => [
    ...left.map((ask) => ({
      t: ask.t,
      f: () => ({
        who: ask.who || scene.who,
        mood: ask.mood,
        text: ask.text,
        opts: choices(left.filter((other) => other !== ask)),
      }),
    })),
    ...scene.opts,
  ];
  return { ...scene, opts: choices(asks) };
}
