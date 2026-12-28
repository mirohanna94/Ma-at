// Questions you can ask in a meeting before you decide.
import { test } from "node:test";
import assert from "node:assert/strict";
import { withQuestions } from "../src/rules/questions.js";

const words = (scene) => scene.opts.map((option) => option.t);

test("a question is answered, then the other choices are still there", () => {
  const scene = withQuestions({
    who: "vizier",
    text: "Well?",
    asks: [
      { t: "Why?", text: "Because.", mood: "calm" },
      { t: "Ask the doctor.", text: "I agree.", mood: "calm", who: "doctor" },
    ],
    opts: [{ t: "Yes." }, { t: "No." }],
  });
  assert.deepEqual(words(scene), ["Why?", "Ask the doctor.", "Yes.", "No."]);

  const doctor = scene.opts[1].f();
  assert.equal(doctor.who, "doctor");
  assert.deepEqual(words(doctor), ["Why?", "Yes.", "No."]);

  const vizier = doctor.opts[0].f();
  assert.equal(vizier.who, "vizier");
  assert.deepEqual(words(vizier), ["Yes.", "No."]);
});

test("a scene without questions is left alone", () => {
  const scene = { who: "vizier", text: "Well?" };
  assert.deepEqual(withQuestions(scene), scene);
});
