# Palace walk

**Status:** the painted walls are live. The camera that rises over the rooms was asked for by Yousef on 2026-12-29, and is
built on a branch, waiting for a verdict. Which places there are, the layout and the words are Claude's picks.

![The garden, up over it, the rooms, and on the way into one](palace-walk.jpg)

## Decided

- When you walk the palace, there are two steps. First the camera turns to the right from the court wall and stops, so that
  you fully see a space. Then it lifts up and goes over, and you look down on the places you can go to. Tap one, and it
  zooms into that room. You still end up in front of the painted wall.
- Yousef's verdict on the first try (2026-12-29): it went straight up without a space to turn to, and the bare, roofless
  boxes looked "busted" next to everything else.
- Each place is a flat painted wall, copied straight from a real one. You come to know a room by its wall.
- The court is the middle of the palace, and hallways lead out of it to the other places. The season's work is given out
  there, on the four [stones in the court](../order-stones/).
- No box of text over a room. Each has its hieroglyphs, with the English in a fitting style (2026-12-29). Yousef's verdict on
  the first try, signs that floated over the rooms like stickers: "do better in terms of the UI". On the second, names carved into stones in the palace: yes, but with only the English on
  the stone, so that it's narrower, and the hieroglyphs sticking up from the top of it.
- Human artists make the proper rooms later. Until then nothing is invented to fill the space.

## Built

- Tap the palace on the map, or "Walk through the palace" on the court wall.
- What you turn to is a garden court on the right side of the court, seen between two rows of columns: a pool, palms,
  covered walks, and its painting on the far wall. The kitchens and an orchard lie beside it, and the family's three rooms
  behind it (`src/art/palace-rooms.js`, laid out in `src/map/palace-spot.js`).
- The furniture is simple and copied in shape from what was found in tombs and at Amarna: low beds, chests, stools, mats,
  jars and clay ovens. It stays low, so that it never hides the painting.
- Farms near the rooms moved, and the new town of Busiris stands further back. The grain stands in ten bins and not
  fifteen, because the garden begins behind them, so a bin holds more.
- The camera is `src/movement/palace-camera.js`. From the map it rises straight from the Nile, and goes back there. A tap
  hurries it. For her rooms it stops before going in when she is praying, and you are still outside the door.
- The names are carved into stones that lean on the walls, in the palace itself (`src/art/room-signs.js`). They get up as the
  camera arrives and lie down when it goes into a room. Point at a room, and lamplight falls into it, its name turns to gold
  and everything else grows dim. The way out is cut from the same stone.

  ![The names in stone, and one room lit](carved-names.jpg)

- They are words of the time: "great
  house" (which became "pharaoh") for your rooms, "wife", "child", "bread and beer", and "seat" for the court. The garden has
  a pool and a tree, which isn't a word. Nobody who reads Egyptian has checked them. How they are made: `tools/palace-signs/`.
- "The court" goes down to the real court wall, so the painting of Amenhotep III and his mother isn't shown any more.
- There is no guest room yet, for the [night before a judgement](../night-before-judging/).
- The four stones have a doorway on each side for her rooms, the children, the kitchens and the garden
  (`src/ui/court-doors.js`, taken out on 2026-12-30 together with the stones; the way in is from the court). They show with all four stones in view, on a screen at least 1320 pixels wide. If nothing
  happens in the room, you come back to the stones.
- Nothing here takes any time. You can sit with your wife, each child and the spymaster once a month (`src/evening/visits.js`).

| Place        | Its wall                                                                                                               | What you can do there                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| The court    | [Amenhotep III and his mother in a kiosk](https://www.metmuseum.org/art/collection/search/557768)                      | See who has come to court                                 |
| Your rooms   | [Ceiling from the palace of Amenhotep III](https://www.metmuseum.org/art/collection/search/566618) at Malqata          | Talk to the barber or the spymaster, or slip out at night |
| Her rooms    | [The Green Room](https://www.metmuseum.org/art/collection/search/548565) of the North Palace at Amarna                 | See [her rooms](../her-room/)                             |
| The children | [A cat killing a serpent](https://www.metmuseum.org/art/collection/search/548564), from the tomb of Sennedjem          | Sit with one of them                                      |
| Kitchens     | [Bakers preparing dough](https://www.metmuseum.org/art/collection/search/544622), from the tomb of the vizier Rekhmire | Talk to the cook                                          |
| Garden       | [A man raising water beside a pool](https://www.metmuseum.org/art/collection/search/557816), from the tomb of Ipuy     | Nothing yet                                               |

Two of the walls come from real palaces. No painted throne hall, kitchen or garden wall from a palace was found that is
free to use, so those three come from tombs. The children had a calf from the palace of Amenhotep III at first. So little
of its paint survives that Yousef found the room plain (2026-12-29), so they now have the great cat of the sun god fighting
the serpent, also from a tomb. All are painted copies marked Public Domain (CC0) by the Met, restored to look newly painted. What was redrawn is
listed in `tools/palace-room/README.md`.

The plan is a guess, and not that of a real palace.

The code is `src/ui/palace.js` (the names over the rooms, and going in), `src/events/palace.js` (who is where) and
`src/text/palace.js` (words).

## Not decided

- Whether the wife and the children leave the court wall, now that they can be met here. Yousef has said yes to the idea.
- What happens in the garden, and whether other places are needed, such as a shrine, stables or the roof.
- Whether the wife can ask to have her room repainted. A loose idea of Yousef's.
