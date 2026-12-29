# New towns

**Status:** asked for by Yousef, and in the game since 2026-12-28. Which towns, the pace and the words are Claude's picks.

![Eight towns on the map](map.jpg)

## Decided

- When Egypt thrives, other towns come up on the map. They have names, their own art, and grow, but nobody can tap or
  visit them.
- They show life, and they show that you're doing well.
- They can ask what they should build. That's only for flavour.
- Sometimes they ask you for something. If you give it, they cheer, and the common people think better of you.

## Built, and not reviewed one by one

All eight are real towns. Each belongs to the farming area it lies in, and does as well as the cities there do.

| Town           | Area   | Known for                                                                             |
| -------------- | ------ | ------------------------------------------------------------------------------------- |
| Buto           | Delta  | The shrine of the cobra goddess, shaped like the old sign for it, and papyrus         |
| Mendes         | Delta  | A temple with two stone rams, and sheep in the street                                 |
| Busiris        | Delta  | The pillar of Osiris, with the ropes that raise it                                    |
| Heliopolis     | Delta  | The open court of the sun and its obelisks                                            |
| Crocodilopolis | Middle | A temple above a lake with crocodiles in it                                           |
| Hardai         | Middle | The black jackal on its chest, as in Tutankhamun's tomb, and dogs. Burned before 1070 |
| Nekheb         | South  | The shrine of the vulture goddess, shaped like the old sign for it                    |
| Ombos          | South  | A temple on a terrace for two gods, the falcon and the crocodile                      |

- **Growing:** families settle where the area's fields are worked and its cities are content. Only one new town at a time.
  It starts with reed huts, finishes the thing it's known for at 8 houses, and is full at 22, after five years or so.
- **Shrinking:** when people are unhappy or hungry, houses empty and fall in, and the temple stands a little longer than
  the houses. If things get better, people come back.
- **Farms make way** for a town that grows over them, on the map only. The harvest doesn't change.
- **At court:** somebody comes about twice a reign. There are fifteen stories. Seven ask what to build or how to settle
  something, and what you say then stands in the town. Eight ask for a little grain, gold, stone or wine. Most of
  them are heard of again some months later. Saying no costs nothing.
- **Cheering:** a gift raises how content the common people are, by about 4 of 100 in every city. Nothing else in the game
  changes.

`node tools/settlements-over-time.mjs` plays 40 games in which every choice is random. Half of them have a first town by
the fifth season, 3 towns after five years and 5 after nine. Later most of them empty again, because random choices make
people unhappy. That is what the towns are for: the map should look full only when Egypt is doing well.

## In the code

`src/rules/settlements.js` lets them grow, `src/text/settlements.js` has the names and every word, and
`src/events/settlement-visitors.js` brings people to court. `src/map/settlement-spots.js` says where they stand,
`src/art/settlement-models.js` and `settlement-marks.js` draw them, and `src/movement/settlement-people.js` moves the people.

## Where it comes from

- Buto's and Nekheb's shrines follow the two hieroglyphs for the shrines of Lower and Upper Egypt.
- Panehsy's soldiers destroyed Hardai a few years before the game begins, as a witness says in the tomb robbery papyri.
- The captain's tomb at Nekheb is that of Ahmose, son of Ibana. He did carve his battles and his rewards on its wall.

## Open

- Which one or two of these should become cities you can visit?
