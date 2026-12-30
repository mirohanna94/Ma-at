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

- A caravan (`src/rules/trade.js`): how much of each thing to load.
- A gift to a god (`src/rules/temples.js`), or paying an enemy to go home (`src/invasion/talks.js`): how much to offer. These
  are talks with a person, so fixed offers may read better.

## A hungry year, approved and in the game

Asked for on 2026-12-28 ("Yes build the above in the wall carved style. Avoid as much as possible going digital like that,
even a pause menu"). So this wall has no plus and minus signs, no counters and no numbers of people.

- The villages, the gods' tables, the soldiers and builders, and your own palace stand on one wall with their baskets of
  grain. The store below them has an empty place for each basket that is missing.
- You take a basket by touching it. It moves down to the store, and chisel marks are left where it was. Touch the marks to
  give it back. The vizier says in words what each basket will cost.
- "So be it" can only be pressed when the store is full. If there is enough gold, you can still send for grain ships.
- Everybody minds by how much of the missing grain was theirs. People die only if the villages give. If the palace gives,
  the people notice it, and your family and servants feel it. If it doesn't, they notice that too.
- Whoever gave the most comes back two to four months later. A village you give seed to comes back once more.

The palace has 2 baskets, the soldiers 3, the gods 4 and the villages 7, and between 3 and 7 are missing. These numbers are
a first guess. The wall had to say what a basket stands for, so a line under the store says how many sacks it
is: what is missing, shared between the empty places, to the nearest hundred. The rules are in `src/rules/hunger.js`, the wall in `src/ui/hunger-wall.js`, and `hungry-year.jpg` shows it.

## The pause menu, approved and in the game

It is an upright stone with a round top, like those the pharaohs set up beside the river, with a sun in the round part. Each
line has a sign that fits it: a boat, a scribe's pen and palette, a sistrum, a house. The button in the corner has two
strokes, so that it reads as a pause. It had three at first, the Egyptian sign for "many", which looked like a pause sign with
one line too many. `pause.jpg` shows it.

## The bar at the bottom, on a phone

Asked for on 2026-12-30: the bar takes up far too much of a phone, and could be something you bring up. So a phone shows only
a small stone, "What next?". Pressing it brings up the bar with its sentence and four buttons, and the bar goes away again
when you choose something, touch the map or press the stone. The stone is red while there is something left to do before the
season ends. Bigger screens keep the bar, and so do the lessons of the childhood, where the father is talking in it. The code
is in `src/ui/what-next.js`. Approved ("Yes, put it in", 2026-12-30).

## What still looks digital

- The bar at the bottom, the boxes at the top, and the notes when you touch a place on the map.
- Choosing a site for a building, the list of cities, the scribe's book and the flagged lines.

## Next

- Choosing a site for a building, the list of cities and the scribe's book.
- Conversations stay on papyrus, because they are people talking and not menus. This is a suggestion, not a decision.

`opening-option-chosen.jpg` shows the stone with one option just chosen. Its words come from the childhood opening, which is
on a branch of its own.
