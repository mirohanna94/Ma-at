// The page itself: a story page or the opening must never end up inside something that is hidden.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

test("every part of the page is closed where it should be", async () => {
  const page = await readFile(new URL("../src/page/index.html", import.meta.url), "utf8");
  const inside = [];
  const around = {};
  for (const [tag, id] of page.matchAll(/<\/div>|<div\b(?:[^>]*?\bid="([^"]+)")?[^>]*>/g)) {
    if (tag === "</div>") {
      assert.ok(inside.length, "one </div> too many");
      inside.pop();
    } else {
      around[id] = [...inside];
      inside.push(id);
    }
  }
  assert.deepEqual(inside, []);
  for (const id of ["dlg", "endc", "intro", "title", "book", "hall"]) {
    assert.deepEqual(around[id], [], `#${id} is inside something else`);
  }
});
