// The green of the delta and the edge of the cities are painted by putting work in front of one line of the worn look. If that line
// changes, nothing fails: the land is only bare sand.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { wearDown, WEARS_DOWN } from "../src/art/worn.js";

test("the worn look has the line that other materials put their work in front of", () => {
  globalThis.document ??= { createElement: () => ({ getContext: () => null }) };
  const shader = { uniforms: {}, vertexShader: "", fragmentShader: "#include <color_fragment>" };
  const look = wearDown({}, { strength: 0.6 });
  look.onBeforeCompile(shader);
  assert.equal(shader.fragmentShader.split(WEARS_DOWN).length, 2);
});

test("the land and the floor of the cities use that line, and not a copy of it", async () => {
  for (const file of ["ground", "great-city"]) {
    const code = await readFile(new URL(`../src/art/${file}.js`, import.meta.url), "utf8");
    assert.match(code, /replace\(\s*WEARS_DOWN,/);
  }
});
