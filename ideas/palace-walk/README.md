# Palace walk

**Status:** the view of the palace and the flat walls were asked for by Yousef, and are built on a branch, waiting for a
verdict. Which places there are, the layout and the words are Claude's picks.

![The palace from above, and two of its rooms](palace-walk.jpg)

## Decided

- When you walk the palace, you see one good-looking picture of all the places you can go to, and you tap one to go in.
- Each place is a flat painted wall, copied straight from a real one. You come to know a room by its wall.
- The court is the middle of the palace, and hallways lead out of it to the other places. The season's work is given out
  there, on the four [stones in the court](../order-stones/).
- Human artists make the proper rooms later. Until then nothing is invented to fill the space.

## Built

- Tap the palace on the map, or "Walk through the palace" on the court wall.
- The four stones have a doorway on each side for her rooms, the children, the kitchens and the garden
  (`src/ui/court-doors.js`). They show with all four stones in view, on a screen at least 1320 pixels wide. If nothing
  happens in the room, you come back to the stones.
- Nothing here takes any time. You can sit with your wife, each child and the spymaster once a month (`src/evening/visits.js`).

| Place        | Its wall                                                                                                               | What you can do there                                     |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| The court    | [Amenhotep III and his mother in a kiosk](https://www.metmuseum.org/art/collection/search/557768)                      | Give out the season's work, or see who has come           |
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

The model has a hall with columns in the middle, the pharaoh's rooms behind the throne and the family along the side,
like the palace at Malqata. It isn't a copy of its plan. The kitchens and the garden are placed by guess. A phone held
upright gets a second layout of the same rooms.

The code is `src/ui/palace.js` (the picture you walk in), `src/events/palace.js` (who is where) and `src/text/palace.js`
(words). Pictures: `tools/palace-walk/README.md`.

## Not decided

- Whether the wife and the children leave the court wall, now that they can be met here. Yousef has said yes to the idea.
- What happens in the garden, and whether other places are needed, such as a shrine, stables or the roof.
- Whether the wife can ask to have her room repainted. A loose idea of Yousef's.
