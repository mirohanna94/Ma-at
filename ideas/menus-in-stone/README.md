# Menus in stone

Asked for on 2026-12-28: menus should keep the look of something carved into the wall, as much as possible. A menu can be
one big stone and not a popup with a button. The options you choose become engraved, and the others lie on top and flash
without getting in the way.

## In the game since 2026-12-28

- The page that opens a new game, and the story pages between reigns, are one big stone on the wall of the title page.
- An option is painted on the stone in a thin royal ring, and a soft light passes over it every few seconds. The one you
  choose is cut into the stone in red, the others fade, and then the game goes on.
- The menu in the corner is a small stone. Music stays engraved for as long as it is on.
- Somebody whose device asks for less motion sees a still light.

The code is in `src/ui/big-stone.js`. `makeStone` turns any box with buttons in it into a stone.

## The workers' menu, on a branch and waiting for a verdict

- It is one stone. The four advisers stand on a line as they do on the wall of the court, and the name of the one whose
  plan you follow is engraved.
- The plus and minus signs work at once, because they are pressed many times. Only "So be it" is engraved first.
- Words smaller than 20 pixels aren't cut letter by letter, because they blur. They get an edge of shadow instead.

## Next

- Choosing a site for a building, the list of cities and the scribe's book.
- Conversations stay on papyrus, because they are people talking and not menus. This is a suggestion, not a decision.

`opening-option-chosen.jpg` shows the stone with one option just chosen. Its words come from the childhood opening, which is
on a branch of its own.
