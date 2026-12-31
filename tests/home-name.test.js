// The palace is called Per-aa until the player calls it something else, and people use the name where it reads well.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FIRST_NAME, homeName, LONGEST_NAME, nameTheHome, renameHome } from "../src/palace/name.js";
import { newGame } from "../src/rules/new-game.js";
import { state } from "../src/rules/state.js";

test("the palace is Per-aa at first, and in games saved before it had a name", () => {
  newGame();
  assert.equal(homeName(), FIRST_NAME);
  delete state.homeName;
  assert.equal(homeName(), "Per-aa");
});

test("it can be called anything, except what would break the page", () => {
  newGame();
  assert.equal(renameHome("  Home   base "), "Home base");
  assert.equal(nameTheHome("He goes to the palace."), "He goes to Home base.");
  assert.equal(renameHome("<b>$&</b>"), "b$/b");
  assert.equal(nameTheHome("In the palace, my lord?"), "In b$/b, my lord?");
  assert.ok(renameHome("a".repeat(90)).length <= LONGEST_NAME);
  assert.equal(renameHome("   "), FIRST_NAME);
});

test("only the pharaoh's own palace gets the name, and not its doctor or its gate", () => {
  newGame();
  assert.equal(
    nameTheHome("The palace is quiet. I’ve worked in this palace for years."),
    "Per-aa is quiet. I’ve worked in Per-aa for years.",
  );
  assert.equal(nameTheHome("doors in your own palace that close"), "doors in Per-aa that close");
  assert.equal(nameTheHome("the palace’s, and not yours"), "Per-aa’s, and not yours");
  for (const same of [
    "the palace doctor",
    "a stall at the palace gate",
    "the palace of Amenhotep III",
    "This is a palace.",
  ]) {
    assert.equal(nameTheHome(same), same);
  }
});
