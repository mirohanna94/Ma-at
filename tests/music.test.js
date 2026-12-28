// The tunes: each one adds up, uses notes the instruments know, and gets its turn.
import assert from "node:assert/strict";
import { test } from "node:test";

const { HYMN_ORDER, HYMNS, NOTE_STEPS } = await import("../src/sound/songs.js");
const { CAIRO_HYMNS } = await import("../src/sound/cairo-hymns.js");
const { makePlaylist } = await import("../src/sound/playlist.js");

test("every tune in the order exists and is written in known notes", () => {
  assert.equal(new Set(HYMN_ORDER).size, HYMN_ORDER.length);
  for (const name of HYMN_ORDER) {
    const hymn = HYMNS[name];
    assert.ok(hymn, name);
    assert.ok(hymn.home in NOTE_STEPS, name);
    for (const [note, beats] of hymn.t) {
      assert.ok(note === 0 || note in NOTE_STEPS, `${name}: ${note}`);
      assert.ok(beats > 0, name);
    }
  }
});

test("every tune plays before any comes back, and none plays twice running", () => {
  const tunes = ["a", "b", "c", "d", "e"];
  const playlist = makePlaylist(tunes);
  let previous = playlist.current;
  const firstRound = new Set([previous]);
  for (let i = 1; i < 200; i++) {
    const tune = playlist.next();
    assert.notEqual(tune, previous);
    if (i < tunes.length) {
      firstRound.add(tune);
    }
    previous = tune;
  }
  assert.equal(firstRound.size, tunes.length);
});

test("the hymns from Cairo fill whole bars and last about a minute", () => {
  for (const [name, hymn] of Object.entries(CAIRO_HYMNS)) {
    let beats = 0;
    for (const [, length] of hymn.t) {
      const barLeft = 4 - (beats % 4);
      assert.ok(length <= barLeft, `${name}: a note crosses a bar at ${beats}`);
      beats += length;
    }
    assert.equal(beats % 4, 0, name);
    const seconds = beats * hymn.e * hymn.x;
    assert.ok(seconds > 40 && seconds < 110, `${name}: ${seconds} seconds`);
  }
});
