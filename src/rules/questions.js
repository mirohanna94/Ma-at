// Lets a meeting go on: questions you can ask before you decide. Asking one never ends the scene.

// Each of `asks` is { t: the question, text: the answer, mood, who: only if somebody else answers, unseen: if it is something you see, does: what asking changes }.
export function withQuestions({ asks, ...scene }) {
  if (!asks?.length) {
    return scene;
  }
  const choices = (left) => [
    ...left.map((ask) => ({
      t: ask.t,
      f: () => {
        ask.does?.();
        return {
          who: ask.who || scene.who,
          mood: ask.mood,
          text: ask.text,
          ...(ask.unseen ? { unseen: 1 } : {}),
          opts: choices(left.filter((other) => other !== ask)),
        };
      },
    })),
    ...scene.opts,
  ];
  return { ...scene, opts: choices(asks) };
}
