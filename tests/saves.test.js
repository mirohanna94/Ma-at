// Games saved before a town was renamed.
import assert from "node:assert/strict";
import { test } from "node:test";
import { withNewNames } from "../src/ui/saves.js";

test("an older game says Shedet, and keeps the town's key", () => {
  const saved = { log: ["People have come back to Crocodilopolis"], towns: { crocodilopolis: 3 } };
  assert.deepEqual(JSON.parse(withNewNames(JSON.stringify(saved))), {
    log: ["People have come back to Shedet"],
    towns: { crocodilopolis: 3 },
  });
});
