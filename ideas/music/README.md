# Background music

The tunes blend into each other in a shuffle: every tune plays once, in a new order each round, and never twice running.
Nothing is added to the menu. The weighing of the heart keeps Golgotha, and battles keep their war hymn.

## Decided

- All the music is rooted in Coptic hymns, played on the game's own harp and flute.
- The tunes blend from one to the next in a shuffle.
- No drum in the new tunes for now. A made-up frame drum was tried and sounded like a drum machine.
- "Yours is the power" (Holy Week) was tried and dropped. "Doxa Patri" took its place.

## The six new tunes (in the game)

| Name in the code | Hymn                                                   | Page                                                                             |
| ---------------- | ------------------------------------------------------ | -------------------------------------------------------------------------------- |
| `tenti`          | "We give you greeting", Advent                         | [Advent and Christmas](https://www.loc.gov/item/ihas.200155872/), page 3         |
| `esmaroot`       | "Blessed is he"                                        | The same book, page 9                                                            |
| `evlogimenos`    | "Blessed is he who comes", Palm Sunday                 | [Holy Week](https://www.loc.gov/item/ihas.200155901/), page 1                    |
| `osanna`         | "Hosanna, son of David", Palm Sunday                   | The same book, page 14                                                           |
| `doxa`           | "Glory to the Father" (Doxa Patri), end of the Liturgy | [Liturgy of St Basil](https://www.loc.gov/item/ihas.200155867/), pages 84 and 85 |
| `psalm`          | Psalm 150, Saturday nights                             | [Fast of the Apostles](https://www.loc.gov/item/ihas.200155871/), last page      |

Ernest Newlandsmith wrote these down in Cairo for Ragheb Moftah between 1926 and 1936. The melodies are traditional. The
Library of Congress shares the pages for study and does not clear them for other uses, so the game holds only the
melodies, in its own arrangement, and no pictures of the pages.

He used the plain Western scale. The game plays the notes on its own scale, whose thirds sit between major and minor, as
the first three hymns do. Each tune was moved up or down to fit the others, so the blends do not clash.

The same books hold many more hymns if the game needs them.

The code is in `src/sound/cairo-hymns.js` (the notes) and `src/sound/playlist.js` (the shuffle).
