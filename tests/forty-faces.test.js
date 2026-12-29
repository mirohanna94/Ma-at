// Checks the forty shared faces: every picture is there, people keep their face, and foreigners keep the drawn one.
import { test } from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { carvedFace, EVERY_FACE } from "../src/art/forty-faces.js";

const MOODS = ["calm", "pleased", "angry", "afraid", "hurt"];
const man = (n) => ({ n, look: { hat: "wig" } });

test("every face has a picture for each mood and paint", async () => {
  assert.equal(Object.keys(EVERY_FACE).length, 40);
  for (const [face, paints] of Object.entries(EVERY_FACE)) {
    for (const mood of MOODS) {
      for (const paint of paints) {
        await access(new URL(`../public/faces/${face}-${mood}-${paint}.webp`, import.meta.url));
      }
    }
  }
});

test("somebody keeps the same face in every mood", () => {
  const [face, , paint] = carvedFace("noble3", man("Hori"), "calm").split("-");
  assert.equal(carvedFace("guest1", man("Hori"), "angry"), `${face}-angry-${paint}`);
});

test("women, children, priests and foreigners get faces that suit them", () => {
  const faceOf = (who, person) => carvedFace(who, person)?.split("/")[1].split("-")[0];
  assert.equal(faceOf("kid0", { n: "Pay", look: { hat: "lock", young: true } }), "child");
  assert.equal(faceOf("kid1", { n: "Tiya", look: { hat: "girl", young: true } }), "chubby");
  assert.equal(faceOf("caller3", { n: "Nub", f: 0, look: { hat: "short", young: true } }), "child");
  const grown = { n: "Pay", look: { hat: "lock" } };
  assert.equal(faceOf("kid0", grown), faceOf("kin4", { n: "Pay", look: { hat: "short", young: true } }));
  assert.equal(faceOf("father", { n: "Khay", look: { hat: "short", grey: 1 } }), "king");
  assert.equal(faceOf("medjay", man("Sermontu")), "nubian");
  assert.equal(faceOf("chief", man("Osorkon")), undefined);
  for (const n of ["Hori", "Nub", "Roma", "Wia", "Sebi", "Kaya"]) {
    assert.ok(
      ["gatekeeper", "hatiay", "capped", "longskull"].includes(
        faceOf("priest", { n, look: { hat: "bald" } }),
      ),
    );
    assert.ok(!["official", "stout", "king"].includes(faceOf("caller1", { n, f: 1, look: { hat: "wig" } })));
  }
});
