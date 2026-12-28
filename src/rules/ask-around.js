// A scene in which the pharaoh can ask each question once, in any order, before giving an answer.
// `questions` have { t, text, mood }, and `answers` is a function, so that they can depend on what has been found out.
export function askAround({ who, mood = "calm", text }, questions, answers) {
  return {
    who,
    mood,
    text,
    opts: [
      ...questions.map((question) => ({
        t: question.t,
        f: () =>
          askAround(
            { who, mood: question.mood, text: question.text },
            questions.filter((other) => other !== question),
            answers,
          ),
      })),
      ...answers(),
    ],
  };
}
