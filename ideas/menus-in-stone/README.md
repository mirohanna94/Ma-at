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

## The workers' menu with numbers, replaced before it went in

- It is one stone. The four advisers stand on a line as they do on the wall of the court, and the name of the one whose
  plan you follow is engraved.
- The plus and minus signs work at once, because they are pressed many times. Only "So be it" is engraved first.
- Words smaller than 20 pixels aren't cut letter by letter, because they blur. They get an edge of shadow instead.

Asked for on 2026-12-28, after seeing it ("I like it"):

- "So be it" makes the plus and minus signs disappear, and the numbers are cut into the stone one after another. The menu
  stays open for a moment so that this can be seen. Opening it again that season shows the carved orders.
- A second button beside it says "I am still weighing this". It closes the menu, keeps the numbers and costs nothing.
- Orders can still be changed, with "Change your orders", but somebody who keeps doing it is seen as indecisive.

How changing your mind works (`src/rules/changed-orders.js`). These numbers are a first guess and nobody has reviewed them:

- The first change is free. The next ones cost the high priest, the commander and the governor 3, 6 and then 9 loyalty
  each, and the family, the cities and the people less. Whoever likes things done as they always were minds more.
- A steady season wins back half a change. One change every season gets worse, and one every third season doesn't.
- The words in the menu warn you before you do it, and people at court bring it up later. No number is ever shown.
- Looking at the orders and letting them stand is free, and so is changing them after a new building was begun.
- The next pharaoh starts with a clean name.

`orders-carved.jpg` shows the menu just after "So be it".

## The numbers are kept for other menus

Decided on 2026-12-28: workers are no longer placed by number. Each city's crew is a banner that you move, so the menu above
won't go into the game with its plus and minus signs. The look is kept for anything else that needs it, in
`src/ui/stone-amounts.js`: rows with an amount, and a `carve` that removes the signs and cuts the numbers.
`amounts-example.jpg` shows it with a made-up question (`tools/stone-amounts/example.js`).

Nothing else in the game asks for an amount today. Every other price or gift is one fixed choice in a conversation. These
would fit if they ever become a matter of how much, and none of them has been approved:

- A hungry year (`src/rules/hunger.js`): today one group goes hungry. Sharing the missing grain out between the villages,
  the gods' tables, the soldiers and the palace is the best fit, because there is one total and everybody minds.
- A caravan (`src/rules/trade.js`): how much of each thing to load.
- A gift to a god (`src/rules/temples.js`), or paying an enemy to go home (`src/invasion/talks.js`): how much to offer. These
  are talks with a person, so fixed offers may read better.

## Next

- Choosing a site for a building, the list of cities and the scribe's book.
- Conversations stay on papyrus, because they are people talking and not menus. This is a suggestion, not a decision.

`opening-option-chosen.jpg` shows the stone with one option just chosen. Its words come from the childhood opening, which is
on a branch of its own.
